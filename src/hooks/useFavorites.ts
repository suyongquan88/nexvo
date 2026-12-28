"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type {
  CreateFavoriteInput,
  FavoriteListItem,
  FavoriteListResponse,
} from "@/lib/favorites/types";
import { useSessionContext } from "@/providers/SessionProvider";

export function useFavorites() {
  const { refreshSession } = useSessionContext();
  const [items, setItems] = useState<FavoriteListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFavorites = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/favorites", {
        credentials: "include",
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(body.error ?? "Unable to load favorites.");
      }

      const data = (await response.json()) as FavoriteListResponse;
      setItems(data.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load favorites.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchFavorites();
  }, [fetchFavorites]);

  const byKeyword = useMemo(
    () => new Map(items.map((item) => [item.searchKeyword, item])),
    [items]
  );

  const isFavorite = useCallback(
    (searchKeyword: string) => byKeyword.has(searchKeyword),
    [byKeyword]
  );

  const addFavorite = useCallback(
    async (input: CreateFavoriteInput) => {
      const response = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(input),
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(body.error ?? "Unable to save favorite.");
      }

      const item = (await response.json()) as FavoriteListItem;
      setItems((current) => {
        const without = current.filter(
          (row) => row.searchKeyword !== item.searchKeyword
        );
        return [item, ...without];
      });
      await refreshSession();
      return item;
    },
    [refreshSession]
  );

  const removeFavorite = useCallback(
    async (searchKeyword: string) => {
      const existing = byKeyword.get(searchKeyword);
      if (!existing) return;

      const response = await fetch(`/api/favorites/${existing.id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (response.status === 404) {
        setItems((current) =>
          current.filter((row) => row.searchKeyword !== searchKeyword)
        );
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to remove favorite.");
      }

      setItems((current) =>
        current.filter((row) => row.searchKeyword !== searchKeyword)
      );
      await refreshSession();
    },
    [byKeyword, refreshSession]
  );

  const toggleFavorite = useCallback(
    async (input: CreateFavoriteInput) => {
      if (isFavorite(input.searchKeyword)) {
        await removeFavorite(input.searchKeyword);
      } else {
        await addFavorite(input);
      }
    },
    [addFavorite, isFavorite, removeFavorite]
  );

  return {
    items,
    loading,
    error,
    refetch: fetchFavorites,
    isFavorite,
    addFavorite,
    removeFavorite,
    toggleFavorite,
  };
}
