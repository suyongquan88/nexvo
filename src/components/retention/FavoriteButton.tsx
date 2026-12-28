"use client";

import { useState } from "react";
import { cn } from "@/design-system/cn";
import type { CreateFavoriteInput } from "@/lib/favorites/types";
import { useDictionary } from "@/hooks/useDictionary";

type FavoriteButtonProps = CreateFavoriteInput & {
  isFavorite: boolean;
  onToggle: (input: CreateFavoriteInput) => Promise<void>;
  disabled?: boolean;
};

export function FavoriteButton({
  isFavorite,
  onToggle,
  disabled = false,
  ...input
}: FavoriteButtonProps) {
  const { dictionary } = useDictionary();
  const [pending, setPending] = useState(false);

  const labels = dictionary.favorites;

  const handleClick = async () => {
    if (pending || disabled) return;
    setPending(true);
    try {
      await onToggle(input);
    } catch (error) {
      console.error(error);
    } finally {
      setPending(false);
    }
  };

  return (
    <button
      type="button"
      disabled={disabled || pending}
      onClick={() => void handleClick()}
      aria-pressed={isFavorite}
      aria-label={isFavorite ? labels.removeAria : labels.addAria}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition sm:text-sm",
        isFavorite
          ? "border-nexvo-purple-300 bg-nexvo-purple-50 text-nexvo-purple-800"
          : "border-nexvo-border bg-white/80 text-nexvo-muted hover:border-nexvo-purple-200 hover:text-nexvo-purple-700",
        (disabled || pending) && "cursor-not-allowed opacity-60"
      )}
    >
      <span aria-hidden>{isFavorite ? "★" : "☆"}</span>
      {pending ? labels.saving : isFavorite ? labels.saved : labels.save}
    </button>
  );
}
