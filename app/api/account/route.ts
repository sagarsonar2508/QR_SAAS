import { NextResponse } from "next/server";
import { destroySession, getSessionUser } from "@/lib/auth";
import { isAdminUser } from "@/lib/admin/auth";
import { CancelFailed, deleteAccount } from "@/lib/delete-account";
import { POLICIES, enforce } from "@/lib/rate-limit";

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  const limited = enforce(req, "account-delete", POLICIES.reset, user.id);
  if (limited) return limited;

  const body = await req.json().catch(() => null);
  if (typeof body?.confirm !== "string" || body.confirm.trim().toUpperCase() !== "DELETE") {
    return NextResponse.json({ error: "Type DELETE to confirm." }, { status: 400 });
  }
  if (isAdminUser(user)) {
    return NextResponse.json({ error: "Admin accounts can't be deleted here." }, { status: 403 });
  }

  try {
    await deleteAccount(user);
  } catch (e) {
    if (!(e instanceof CancelFailed)) throw e;
    return NextResponse.json(
      { error: "We couldn't stop your payments, so nothing was deleted. Try again in a minute, or write to us and we'll do it." },
      { status: 502 }
    );
  }
  await destroySession();
  return NextResponse.json({ ok: true });
}
