"use client";

import Link from "next/link";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { useSessionContext } from "@/providers/SessionProvider";

export function SessionHeaderExtras() {
  const { ready, stats, dictionary } = useSessionContext();

  return (
    <div
      className="flex flex-wrap items-center justify-end gap-2 text-xs font-medium text-nexvo-muted sm:gap-3 sm:text-sm"
      aria-busy={!ready}
    >
      <Link
        href="/history"
        title={dictionary.header.history}
        className="hover:text-nexvo-purple-700"
      >
        {dictionary.header.history}{" "}
        <span className="tabular-nums text-nexvo-purple-700">
          {ready ? stats.historyCount : "—"}
        </span>
      </Link>
      <span className="hidden text-nexvo-border sm:inline" aria-hidden>
        |
      </span>
      <Link
        href="/favorites"
        title={dictionary.header.favorites}
        className="hover:text-nexvo-purple-700"
      >
        {dictionary.header.favorites}{" "}
        <span className="tabular-nums text-nexvo-purple-700">
          {ready ? stats.favoriteCount : "—"}
        </span>
      </Link>
      <span className="hidden text-nexvo-border sm:inline" aria-hidden>
        |
      </span>
      <LanguageSwitcher />
    </div>
  );
}
