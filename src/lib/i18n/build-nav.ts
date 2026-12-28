import type { Dictionary } from "@/lib/i18n/get-dictionary";
import type { NavLink } from "@/lib/navigation";

export function buildRecommendationNav(dictionary: Dictionary): NavLink[] {
  return [
    { href: "/trust", label: dictionary.nav.trustEngine },
    { href: "/feedback", label: dictionary.nav.feedback },
    { href: "/why", label: dictionary.nav.whyThisScore },
    { href: "/", label: dictionary.nav.newQuestion, primary: true },
  ];
}

export function buildTrustNav(dictionary: Dictionary): NavLink[] {
  return [
    { href: "/why", label: dictionary.nav.scoreBreakdown },
    { href: "/", label: dictionary.nav.home, primary: true },
  ];
}

export function buildFavoritesNav(dictionary: Dictionary): NavLink[] {
  return [{ href: "/recommendation", label: dictionary.nav.recommendation, primary: true }];
}

export function buildHistoryNav(dictionary: Dictionary): NavLink[] {
  return [{ href: "/", label: dictionary.nav.home, primary: true }];
}

export function buildFeedbackNav(dictionary: Dictionary): NavLink[] {
  return [{ href: "/recommendation", label: dictionary.nav.back, primary: true }];
}

export function buildWhyNav(
  dictionary: Dictionary,
  hasSession: boolean
): NavLink[] {
  return [
    {
      href: hasSession ? "/recommendation" : "/",
      label: hasSession ? dictionary.nav.recommendation : dictionary.nav.home,
      primary: true,
    },
  ];
}

export function buildVerifyNav(
  dictionary: Dictionary,
  hasRecommendation: boolean
): NavLink[] {
  return [
    {
      href: hasRecommendation ? "/recommendation" : "/",
      label: dictionary.nav.back,
      primary: true,
    },
  ];
}
