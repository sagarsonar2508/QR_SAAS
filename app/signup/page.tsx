import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getSessionUser } from "@/lib/auth";
import { safeNextPath } from "@/lib/next-path";

export const metadata: Metadata = { title: "Sign up free", robots: { index: false, follow: true } };

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getSessionUser();
  const { next } = await searchParams;
  // Already signed in: honour the pricing CTA they clicked rather than dropping
  // them on the dashboard with their plan choice forgotten.
  if (user) redirect(safeNextPath(next));
  return (
    <Suspense>
      <AuthForm mode="signup" googleEnabled={Boolean(process.env.GOOGLE_CLIENT_ID)} />
    </Suspense>
  );
}
