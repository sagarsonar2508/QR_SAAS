import type { Metadata } from "next";
import Link from "next/link";
import { and, count, eq, inArray } from "drizzle-orm";
import { Download, LogOut } from "lucide-react";
import { db, qrCodes, subscriptions } from "@/db";
import DeleteAccount from "@/components/account/DeleteAccount";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Your account" };

export default async function AccountPage() {
  const user = await requireUser();
  const [[{ codes }], [{ live }]] = await Promise.all([
    db.select({ codes: count() }).from(qrCodes).where(eq(qrCodes.userId, user.id)),
    db
      .select({ live: count() })
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.userId, user.id),
          inArray(subscriptions.status, ["active", "trialing", "past_due", "paused", "halted", "cancelling"])
        )
      ),
  ]);

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="sign-type text-3xl">Your account</h1>

      <div className="card flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
        <div className="min-w-0">
          <p className="truncate text-xl font-bold">{user.name}</p>
          <p className="break-all text-gray-600">{user.email}</p>
        </div>
        <form action="/api/auth/logout" method="POST">
          <button className="btn-soft">
            <LogOut className="h-5 w-5" /> Log out
          </button>
        </form>
      </div>

      <div className="card space-y-3 p-5 sm:p-6">
        <p>
          <Link href="/billing" className="link">See your plan</Link>
        </p>
        <p>
          <Link href="/forgot" className="link">Change your password</Link>
        </p>
        {codes > 0 && (
          <p>
            <a href="/api/qrcodes/export" className="link">
              <Download className="mr-1.5 inline h-5 w-5" />
              Download all your codes
            </a>
          </p>
        )}
      </div>

      <DeleteAccount codes={codes} paying={live > 0} />
    </div>
  );
}
