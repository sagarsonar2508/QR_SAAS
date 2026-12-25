"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

export default function DeleteSetButton({ setId, name }: { setId: string; name: string }) {
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  async function onDelete() {
    if (!confirm(`Delete "${name}" and all its codes? Printed codes will stop working. This can't be undone.`)) return;
    const res = await fetch(`/api/suites/${setId}`, { method: "DELETE" }).catch(() => null);
    if (!res?.ok) return setFailed(true);
    router.push("/sets");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={onDelete}
      className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 font-bold text-red-700 hover:bg-red-50"
    >
      <Trash2 className="h-5 w-5" /> {failed ? "Couldn't delete. Try again" : `Delete ${name}`}
    </button>
  );
}
