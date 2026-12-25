import NewQrWizard from "@/components/qr/NewQrWizard";
import { requireUser } from "@/lib/auth";
import { appUrl } from "@/lib/qr-image";

export default async function NewQrPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; draft?: string }>;
}) {
  await requireUser();
  const { type, draft } = await searchParams;
  return <NewQrWizard appUrl={appUrl()} initialType={type} useDraft={draft === "1"} />;
}
