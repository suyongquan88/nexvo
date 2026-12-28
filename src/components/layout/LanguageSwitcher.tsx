"use client";

import { cn } from "@/design-system/cn";
import { useSessionContext } from "@/providers/SessionProvider";
import type { Locale } from "@prisma/client";

const OPTIONS: { value: Locale; label: string }[] = [
  { value: "en", label: "EN" },
  { value: "zh", label: "中文" },
];

export function LanguageSwitcher() {
  const { locale, setLocale, ready, dictionary } = useSessionContext();

  return (
    <div
      className="inline-flex items-center gap-1 rounded-md border border-nexvo-border bg-white/80 px-1 py-0.5"
      role="group"
      aria-label={dictionary.header.language}
    >
      {OPTIONS.map((option, index) => (
        <span key={option.value} className="inline-flex items-center gap-1">
          {index > 0 ? (
            <span className="text-nexvo-border select-none" aria-hidden>
              |
            </span>
          ) : null}
          <button
            type="button"
            disabled={!ready}
            aria-pressed={locale === option.value}
            onClick={() => {
              if (option.value !== locale) {
                void setLocale(option.value);
              }
            }}
            className={cn(
              "rounded px-1.5 py-0.5 text-xs font-semibold transition sm:text-sm",
              locale === option.value
                ? "bg-nexvo-purple-100 text-nexvo-purple-800"
                : "text-nexvo-muted hover:text-nexvo-purple-700",
              !ready && "cursor-not-allowed opacity-60"
            )}
          >
            {option.label}
          </button>
        </span>
      ))}
    </div>
  );
}
