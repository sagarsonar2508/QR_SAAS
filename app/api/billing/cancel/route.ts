import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { cancelAll } from "@/lib/billing/change";

/** Stops future payments. The user keeps the plan until the time they paid for
 *  runs out. */
export async function POST() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    if (!(await cancelAll(user.id))) {
      return NextResponse.json({ error: "You have no plan to cancel." }, { status: 404 });
    }
  } catch (e) {
    console.error("[billing] cancel failed", user.id, (e as Error).message);
    return NextResponse.json(
      { error: "We couldn't cancel it just now. Try again in a minute, or write to us and we'll do it." },
      { status: 502 }
    );
  }
  return NextResponse.json({ ok: true });
}
