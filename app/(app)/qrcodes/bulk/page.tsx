import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { checkQrQuota } from "@/lib/billing";
import BulkCreate from "@/components/qr/BulkCreate";

export const metadata: Metadata = { title: "Make many codes" };

export default async function BulkPage() {
  const user = await requireUser();
  const { used, limit } = await checkQrQuota(user.id, user.plan);
  return <BulkCreate left={Math.max(0, limit - used)} />;
}
