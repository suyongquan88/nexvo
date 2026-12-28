"use client";

import { HistoryList } from "@/components/retention/HistoryList";
import { PageIntro } from "@/components/layout/PageIntro";
import { PageShell } from "@/components/layout/PageShell";
import { buildHistoryNav } from "@/lib/i18n/build-nav";
import { FOOTERS } from "@/lib/site-copy";
import { useSessionContext } from "@/providers/SessionProvider";

export default function HistoryPage() {
  const { dictionary } = useSessionContext();

  return (
    <PageShell nav={buildHistoryNav(dictionary)} footer={FOOTERS.default}>
      <PageIntro
        title={dictionary.history.pageTitle}
        description={dictionary.history.pageDescription}
      />
      <div className="mt-8">
        <HistoryList />
      </div>
    </PageShell>
  );
}
