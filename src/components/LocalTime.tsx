"use client";

import { useEffect, useState } from "react";

const FORMAT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" };

/** A moment in the viewer's own time zone and date style. The server doesn't
 *  know either, so it sends UTC and the browser corrects it. */
export default function LocalTime({ iso }: { iso: string }) {
  const [text, setText] = useState(
    () => `${new Date(iso).toLocaleString("en-GB", { ...FORMAT, timeZone: "UTC" })} UTC`
  );
  useEffect(() => setText(new Date(iso).toLocaleString(undefined, FORMAT)), [iso]);
  return <time dateTime={iso}>{text}</time>;
}
