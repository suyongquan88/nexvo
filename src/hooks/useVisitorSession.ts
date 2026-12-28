import { useSessionContext } from "@/providers/SessionProvider";

export function useVisitorSession() {
  const { session, stats, ready, refreshSession, locale, dictionary, setLocale } =
    useSessionContext();

  return {
    session,
    stats,
    loading: !ready,
    refresh: refreshSession,
    locale,
    dictionary,
    setLocale,
  };
}

export { useSessionContext } from "@/providers/SessionProvider";
