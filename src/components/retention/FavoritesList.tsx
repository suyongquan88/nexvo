"use client";

import { AlertBanner } from "@/components/layout/AlertBanner";
import { CommerceMarketplaceLinks } from "@/components/recommendation/CommerceMarketplaceLinks";
import { Card } from "@/design-system/Card";
import { Button } from "@/design-system/Button";
import { textStyles } from "@/design-system/typography";
import { useFavorites } from "@/hooks/useFavorites";
import { useDictionary } from "@/hooks/useDictionary";

export function FavoritesList() {
  const { dictionary } = useDictionary();
  const { items, loading, error, refetch, removeFavorite } = useFavorites();
  const t = dictionary.favorites;

  const handleRemove = async (searchKeyword: string) => {
    try {
      await removeFavorite(searchKeyword);
    } catch (err) {
      console.error(err);
      await refetch();
    }
  };

  if (loading) {
    return <p className={textStyles.muted}>{t.loading}</p>;
  }

  if (error) {
    return <AlertBanner>{error}</AlertBanner>;
  }

  if (items.length === 0) {
    return (
      <Card variant="default" padding="lg" className="text-center">
        <h2 className={textStyles.h2}>{t.emptyTitle}</h2>
        <p className={`mt-2 ${textStyles.muted}`}>{t.emptyDescription}</p>
        <Button href="/recommendation" className="mt-6">
          {t.viewRecommendations}
        </Button>
      </Card>
    );
  }

  return (
    <ul className="flex flex-col gap-4">
      {items.map((item) => (
        <li key={item.id}>
          <Card variant="default" padding="md" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className={textStyles.h3}>{item.productName}</h2>
                {item.price ? (
                  <p className={`mt-1 ${textStyles.muted}`}>{item.price}</p>
                ) : null}
              </div>
              {item.trustScore != null ? (
                <span className="rounded-full bg-nexvo-purple-50 px-2.5 py-1 text-xs font-semibold text-nexvo-purple-700">
                  Trust {item.trustScore}
                </span>
              ) : null}
            </div>

            <CommerceMarketplaceLinks searchKeyword={item.searchKeyword} />

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleRemove(item.searchKeyword)}
            >
              {t.remove}
            </Button>
          </Card>
        </li>
      ))}
    </ul>
  );
}
