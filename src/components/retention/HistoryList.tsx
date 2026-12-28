"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertBanner } from "@/components/layout/AlertBanner";
import { Card } from "@/design-system/Card";
import { Button } from "@/design-system/Button";
import { textStyles } from "@/design-system/typography";
import { useSearchHistory } from "@/hooks/useSearchHistory";
import { useDictionary } from "@/hooks/useDictionary";
import { saveRecommendationSession } from "@/lib/recommendation-session";
import type { HistoryDetailResponse } from "@/lib/history/types";

function formatWhen(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

export function HistoryList() {
  const router = useRouter();
  const { dictionary, locale } = useDictionary();
  const { items, loading, error, refetch, removeItem, clearAll } = useSearchHistory();
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);

  const t = dictionary.history;

  const openHistory = async (id: string) => {
    setOpeningId(id);
    try {
      const response = await fetch(`/api/history/${id}`, {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Unable to open history entry.");
      }

      const data = (await response.json()) as HistoryDetailResponse;
      saveRecommendationSession(data.snapshot);
      router.push("/recommendation");
    } catch (err) {
      console.error(err);
      await refetch();
    } finally {
      setOpeningId(null);
    }
  };

  const deleteHistory = async (id: string) => {
    setDeletingId(id);
    try {
      const response = await fetch(`/api/history/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (response.status === 404) {
        removeItem(id);
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to delete history entry.");
      }

      removeItem(id);
    } catch (err) {
      console.error(err);
      await refetch();
    } finally {
      setDeletingId(null);
    }
  };

  const handleClearAll = async () => {
    setClearing(true);
    try {
      const response = await fetch("/api/history", {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Unable to clear history.");
      }

      clearAll();
    } catch (err) {
      console.error(err);
      await refetch();
    } finally {
      setClearing(false);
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
        <Button href="/" className="mt-6">
          {t.askQuestion}
        </Button>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button
          type="button"
          variant="outline"
          disabled={clearing}
          onClick={() => void handleClearAll()}
        >
          {t.clearAll}
        </Button>
      </div>

      <ul className="flex flex-col gap-3">
        {items.map((item) => (
          <li key={item.id}>
            <Card variant="default" padding="md" className="flex flex-col gap-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className={`${textStyles.body} font-medium text-foreground`}>
                  {item.question}
                </p>
                <time
                  className={textStyles.caption}
                  dateTime={item.createdAt}
                >
                  {formatWhen(item.createdAt, locale)}
                </time>
              </div>

              {item.answerPreview ? (
                <p className={`line-clamp-2 ${textStyles.muted}`}>
                  {item.answerPreview}
                </p>
              ) : null}

              <div className="flex flex-wrap gap-2">
                {item.demo ? (
                  <span className="rounded-full bg-nexvo-purple-50 px-2 py-0.5 text-xs font-medium text-nexvo-purple-700">
                    {t.demoBadge}
                  </span>
                ) : null}
                <Button
                  type="button"
                  size="sm"
                  disabled={openingId === item.id}
                  onClick={() => void openHistory(item.id)}
                >
                  {t.open}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={deletingId === item.id}
                  onClick={() => void deleteHistory(item.id)}
                >
                  {t.delete}
                </Button>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
