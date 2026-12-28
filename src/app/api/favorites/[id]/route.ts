import { NextResponse } from "next/server";
import { deleteFavorite } from "@/lib/favorites/repository";
import { requireVisitorSession } from "@/lib/history/require-session";

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(_req: Request, context: RouteContext) {
  try {
    const auth = await requireVisitorSession();
    if ("error" in auth) return auth.error;

    const { id } = await context.params;
    const deleted = await deleteFavorite(auth.session.id, id);

    if (!deleted) {
      return errorResponse("Favorite not found.", 404);
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("[NEXVO API] DELETE /api/favorites/[id]", error);
    return errorResponse("Unable to delete favorite.", 500);
  }
}
