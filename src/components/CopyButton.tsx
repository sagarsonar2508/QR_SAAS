"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="btn-soft btn-sm shrink-0"
      title="Copy link"
    >
      {copied ? <Check className="w-5 h-5 " /> : <Copy className="w-5 h-5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
