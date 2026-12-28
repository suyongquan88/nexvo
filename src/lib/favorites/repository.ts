import { prisma } from "@/lib/db/prisma";
import { toFavoriteListItem } from "@/lib/favorites/serialize";
import type { CreateFavoriteInput, FavoriteListItem } from "@/lib/favorites/types";

export async function listFavorites(sessionId: string): Promise<FavoriteListItem[]> {
  const rows = await prisma.favorite.findMany({
    where: { sessionId },
    orderBy: { createdAt: "desc" },
  });

  return rows.map(toFavoriteListItem);
}

export async function createFavorite(
  sessionId: string,
  input: CreateFavoriteInput
): Promise<FavoriteListItem> {
  const record = await prisma.favorite.upsert({
    where: {
      sessionId_searchKeyword: {
        sessionId,
        searchKeyword: input.searchKeyword,
      },
    },
    create: {
      sessionId,
      productName: input.productName,
      searchKeyword: input.searchKeyword,
      price: input.price,
      trustScore: input.trustScore,
      rank: input.rank,
      historyId: input.historyId,
    },
    update: {
      productName: input.productName,
      price: input.price,
      trustScore: input.trustScore,
      rank: input.rank,
      historyId: input.historyId,
    },
  });

  return toFavoriteListItem(record);
}

export async function deleteFavorite(
  sessionId: string,
  favoriteId: string
): Promise<boolean> {
  const result = await prisma.favorite.deleteMany({
    where: { id: favoriteId, sessionId },
  });

  return result.count > 0;
}

export async function deleteFavoriteByKeyword(
  sessionId: string,
  searchKeyword: string
): Promise<boolean> {
  const result = await prisma.favorite.deleteMany({
    where: { sessionId, searchKeyword },
  });

  return result.count > 0;
}
