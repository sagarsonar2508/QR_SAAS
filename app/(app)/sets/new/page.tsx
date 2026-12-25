import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { billingConfigured, checkQrQuota } from "@/lib/billing";
import { SET_KINDS } from "@/lib/sets";
import KindPicker from "@/components/sets/KindPicker";
import SetWizard from "@/components/sets/SetWizard";

export const metadata: Metadata = { title: "Set up my business" };

export default async function NewSetPage({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const user = await requireUser();
  const { kind } = await searchParams;

  if (!kind || !Object.hasOwn(SET_KINDS, kind)) {
    return (
      <div>
        <h1 className="sign-type mb-6 text-3xl">What do you run?</h1>
        <KindPicker />
      </div>
    );
  }
  const { used, limit } = await checkQrQuota(user.id, user.plan, 0);
  return <SetWizard key={kind} kind={kind} left={billingConfigured() ? Math.max(0, limit - used) : null} />;
}
