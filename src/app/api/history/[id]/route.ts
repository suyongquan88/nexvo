import { NextResponse } from "next/server";
import {
  deleteSearchHistoryForSession,
  getSearchHistoryForSession,
} from "@/lib/history/repository";
import { requireVisitorSession } from "@/lib/history/require-session";

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, context: RouteContext) {
  try {
    const auth = await requireVisitorSession();
    if ("error" in auth) return auth.error;

    const { id } = await context.params;
    const detail = await getSearchHistoryForSession(auth.session.id, id);

    if (!detail) {
      return errorResponse("History entry not found.", 404);
    }

    return NextResponse.json({
      ...detail.item,
      snapshot: detail.snapshot,
    });
  } catch (error) {
    console.error("[NEXVO API] GET /api/history/[id]", error);
    return errorResponse("Unable to load history entry.", 500);
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  try {
    const auth = await requireVisitorSession();
    if ("error" in auth) return auth.error;

    const { id } = await context.params;
    const deleted = await deleteSearchHistoryForSession(auth.session.id, id);

    if (!deleted) {
      return errorResponse("History entry not found.", 404);
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("[NEXVO API] DELETE /api/history/[id]", error);
    return errorResponse("Unable to delete history entry.", 500);
  }
}
