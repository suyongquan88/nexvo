import type { Favorite } from "@prisma/client";
import type { FavoriteListItem } from "@/lib/favorites/types";

export function toFavoriteListItem(record: Favorite): FavoriteListItem {
  return {
    id: record.id,
    productName: record.productName,
    searchKeyword: record.searchKeyword,
    price: record.price,
    trustScore: record.trustScore,
    rank: record.rank,
    source: record.source,
    historyId: record.historyId,
    createdAt: record.createdAt.toISOString(),
  };
}
