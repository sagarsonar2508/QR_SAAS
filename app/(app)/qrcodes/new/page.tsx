import NewQrWizard from "@/components/qr/NewQrWizard";
import { requireUser } from "@/lib/auth";
import { appUrl } from "@/lib/qr-image";
import { billingCurrency } from "@/lib/billing";

export default async function NewQrPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; draft?: string }>;
}) {
  await requireUser();
  const { type, draft } = await searchParams;
  // UPI only exists in India, so nobody else is offered it.
  const hide = (await billingCurrency()) === "INR" ? [] : ["upi"];
  return <NewQrWizard appUrl={appUrl()} initialType={type} useDraft={draft === "1"} hide={hide} />;
}
