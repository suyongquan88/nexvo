import { NextResponse } from "next/server";
import { createFavorite, listFavorites } from "@/lib/favorites/repository";
import { requireVisitorSession } from "@/lib/history/require-session";
import type { CreateFavoriteInput } from "@/lib/favorites/types";

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function parseCreateBody(body: unknown): CreateFavoriteInput | null {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return null;
  }

  const record = body as Record<string, unknown>;
  const productName = record.productName;
  const searchKeyword = record.searchKeyword;

  if (typeof productName !== "string" || productName.trim().length === 0) {
    return null;
  }

  if (typeof searchKeyword !== "string" || searchKeyword.trim().length === 0) {
    return null;
  }

  const input: CreateFavoriteInput = {
    productName: productName.trim(),
    searchKeyword: searchKeyword.trim(),
  };

  if (typeof record.price === "string") input.price = record.price;
  if (typeof record.trustScore === "number") input.trustScore = record.trustScore;
  if (typeof record.rank === "number") input.rank = record.rank;
  if (typeof record.historyId === "string") input.historyId = record.historyId;

  return input;
}

export async function GET() {
  try {
    const auth = await requireVisitorSession();
    if ("error" in auth) return auth.error;

    const items = await listFavorites(auth.session.id);
    return NextResponse.json({ items });
  } catch (error) {
    console.error("[NEXVO API] GET /api/favorites", error);
    return errorResponse("Unable to load favorites.", 500);
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireVisitorSession();
    if ("error" in auth) return auth.error;

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return errorResponse("Invalid JSON body.", 400);
    }

    const input = parseCreateBody(body);
    if (!input) {
      return errorResponse("productName and searchKeyword are required.", 400);
    }

    const item = await createFavorite(auth.session.id, input);
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error("[NEXVO API] POST /api/favorites", error);
    return errorResponse("Unable to save favorite.", 500);
  }
}
