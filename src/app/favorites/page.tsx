"use client";

import { FavoritesList } from "@/components/retention/FavoritesList";
import { PageIntro } from "@/components/layout/PageIntro";
import { PageShell } from "@/components/layout/PageShell";
import { buildFavoritesNav } from "@/lib/i18n/build-nav";
import { FOOTERS } from "@/lib/site-copy";
import { useSessionContext } from "@/providers/SessionProvider";

export default function FavoritesPage() {
  const { dictionary } = useSessionContext();

  return (
    <PageShell nav={buildFavoritesNav(dictionary)} footer={FOOTERS.default}>
      <PageIntro
        title={dictionary.favorites.pageTitle}
        description={dictionary.favorites.pageDescription}
      />
      <div className="mt-8">
        <FavoritesList />
      </div>
    </PageShell>
  );
}
