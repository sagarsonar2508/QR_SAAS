import type { Metadata } from "next";
import Link from "next/link";
import { FileSpreadsheet } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { TIERS, checkQrQuota } from "@/lib/billing";
import BulkCreate from "@/components/qr/BulkCreate";

export const metadata: Metadata = { title: "Create from Excel" };

export default async function BulkPage() {
  const user = await requireUser();
  const { used, limit, bulk } = await checkQrQuota(user.id, user.plan);
  if (bulk) return <BulkCreate left={Math.max(0, limit - used)} />;

  const { business, agency } = TIERS;
  return (
    <div className="card max-w-3xl p-5 sm:p-8">
      <FileSpreadsheet aria-hidden="true" className="h-10 w-10 text-brand-600" />
      <h1 className="sign-type mt-3 text-3xl">Create from Excel</h1>
      <p className="mt-2 text-lg">
        Fill in one Excel or CSV file with your names and links, and get a code for every row. Good for products,
        machines, signs and clients.
      </p>
      <p className="mt-4 text-lg">
        It comes with <strong>{business.name}</strong> ({business.qrLimit} codes) and <strong>{agency.name}</strong>{" "}
        ({agency.qrLimit.toLocaleString("en-US")} codes).
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/billing" className="btn text-lg">See plans</Link>
        <Link href="/qrcodes/new" className="btn-soft">Make one code</Link>
      </div>
      <p className="mt-6 text-gray-600">
        Need a code for each table or room? <Link href="/sets/new" className="link">Set up my business</Link> works on
        every plan.
      </p>
    </div>
  );
}
