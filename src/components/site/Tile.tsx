export const TONES = {
  green: "bg-brand-100 text-brand-700",
  peach: "bg-[#ffe8da] text-[#96431a]",
  sky: "bg-[#dfeefb] text-[#1d5785]",
  lilac: "bg-[#ebe6fb] text-[#56429a]",
  butter: "bg-[#fcf0c9] text-[#745300]",
  rose: "bg-[#fde4e9] text-[#972d48]",
} as const;
export type Tone = keyof typeof TONES;

/** A soft coloured square behind an icon, so choices are easy to tell apart. */
export default function Tile({
  icon: Icon,
  tone = "green",
  small = false,
}: {
  icon: React.ComponentType<{ className?: string }>;
  tone?: Tone;
  small?: boolean;
}) {
  return (
    <span className={`inline-flex shrink-0 items-center justify-center ${small ? "h-10 w-10 rounded-xl" : "h-13 w-13 rounded-2xl"} ${TONES[tone]}`}>
      <Icon className={small ? "h-5 w-5" : "h-6 w-6"} />
    </span>
  );
}
