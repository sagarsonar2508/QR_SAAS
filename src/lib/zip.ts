import { deflateRawSync } from "node:zlib";

const CRC = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Collects files into one zip. Compresses as it goes, so memory holds only the
 *  small compressed copies. */
export class Zip {
  private parts: Buffer[] = [];
  private index: Buffer[] = [];
  private offset = 0;

  add(name: string, text: string) {
    const raw = Buffer.from(text, "utf8");
    const data = deflateRawSync(raw);
    const file = Buffer.from(name, "utf8");
    // Fields shared by the local header and the index entry.
    const meta = Buffer.alloc(26);
    meta.writeUInt16LE(20, 0); // version needed
    meta.writeUInt16LE(0x0800, 2); // names are UTF-8
    meta.writeUInt16LE(8, 4); // deflate
    meta.writeUInt16LE(0, 6); // time
    meta.writeUInt16LE(0x21, 8); // 1 Jan 1980
    meta.writeUInt32LE(crc32(raw), 10);
    meta.writeUInt32LE(data.length, 14);
    meta.writeUInt32LE(raw.length, 18);
    meta.writeUInt16LE(file.length, 22);

    const entry = Buffer.alloc(16);
    entry.writeUInt32LE(this.offset, 12);
    this.index.push(Buffer.from("504b01021400", "hex"), meta, entry.subarray(2), file);

    const local = [Buffer.from("504b0304", "hex"), meta, file, data];
    this.parts.push(...local);
    this.offset += local.reduce((n, b) => n + b.length, 0);
  }

  finish(): Buffer {
    const index = Buffer.concat(this.index);
    const count = this.index.length / 4;
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0);
    end.writeUInt16LE(count, 8);
    end.writeUInt16LE(count, 10);
    end.writeUInt32LE(index.length, 12);
    end.writeUInt32LE(this.offset, 16);
    return Buffer.concat([...this.parts, index, end]);
  }
}
