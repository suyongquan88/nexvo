import type { FavoriteSource } from "@prisma/client";

export type FavoriteListItem = {
  id: string;
  productName: string;
  searchKeyword: string;
  price: string | null;
  trustScore: number | null;
  rank: number | null;
  source: FavoriteSource;
  historyId: string | null;
  createdAt: string;
};

export type FavoriteListResponse = {
  items: FavoriteListItem[];
};

export type CreateFavoriteInput = {
  productName: string;
  searchKeyword: string;
  price?: string;
  trustScore?: number;
  rank?: number;
  historyId?: string;
};
