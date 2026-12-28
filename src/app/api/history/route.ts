import { NextResponse } from "next/server";
import {
  clearSearchHistoryForSession,
  listSearchHistory,
} from "@/lib/history/repository";
import { requireVisitorSession } from "@/lib/history/require-session";
import { DEFAULT_HISTORY_PAGE_SIZE } from "@/lib/history/constants";

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(req: Request) {
  try {
    const auth = await requireVisitorSession();
    if ("error" in auth) return auth.error;

    const { searchParams } = new URL(req.url);
    const limitParam = searchParams.get("limit");
    const cursor = searchParams.get("cursor") ?? undefined;

    let limit = DEFAULT_HISTORY_PAGE_SIZE;
    if (limitParam) {
      const parsed = Number.parseInt(limitParam, 10);
      if (!Number.isNaN(parsed) && parsed > 0) {
        limit = Math.min(parsed, 50);
      }
    }

    const result = await listSearchHistory(auth.session.id, { limit, cursor });
    return NextResponse.json(result);
  } catch (error) {
    console.error("[NEXVO API] GET /api/history", error);
    return errorResponse("Unable to load search history.", 500);
  }
}

export async function DELETE() {
  try {
    const auth = await requireVisitorSession();
    if ("error" in auth) return auth.error;

    const deleted = await clearSearchHistoryForSession(auth.session.id);
    return NextResponse.json({ deleted });
  } catch (error) {
    console.error("[NEXVO API] DELETE /api/history", error);
    return errorResponse("Unable to clear search history.", 500);
  }
}
