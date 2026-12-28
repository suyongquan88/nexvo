import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/session/get-session";
import type { VisitorSessionWithCounts } from "@/lib/session/repository";

export async function requireVisitorSession(): Promise<
  | { session: VisitorSessionWithCounts }
  | { error: NextResponse<{ error: string }> }
> {
  const session = await getSessionFromCookies();

  if (!session) {
    return {
      error: NextResponse.json({ error: "No active session." }, { status: 401 }),
    };
  }

  return { session };
}
