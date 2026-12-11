"use client";

import { createContext, createElement, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

/**
 * "all" — every cookie, including optional ones (analytics, marketing — none exist on the site yet).
 * "essential" — only the strictly necessary cookies (e.g. this choice itself, theme/language
 * preferences), explicitly declined any optional one.
 * "none" — same practical effect as "essential" today (there are no optional cookies to refuse),
 * kept as its own choice because the banner offers it as a distinct, explicit "reject all" option.
 *
 * Strictly necessary cookies are never gated by this choice — per GDPR they don't require consent,
 * and the site could not function without them (remembering this very choice, the visitor's theme
 * and language). Only optional cookies (should the site ever add analytics/marketing ones) should
 * check hasOptionalConsent before being set.
 */
export type CookieConsent = "all" | "essential" | "none";

export const COOKIE_CONSENT_STORAGE_KEY = "tomoie-cookie-consent";

function isCookieConsent(value: unknown): value is CookieConsent {
  return value === "all" || value === "essential" || value === "none";
}

/** Reads the choice made earlier in this browser tab's session, if any — cleared when the tab session ends, same convention as language-system.ts's own sessionStorage use. */
function readStoredConsent(): CookieConsent | null {
  try {
    const stored = window.sessionStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    return isCookieConsent(stored) ? stored : null;
  } catch {
    return null;
  }
}

function writeStoredConsent(consent: CookieConsent) {
  try {
    window.sessionStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, consent);
  } catch {
    // sessionStorage unavailable (private browsing, etc.) — the choice still applies to this tab's render.
  }
}

interface GdprCookieContextValue {
  /** null until the visitor has made a choice this session — the banner stays visible while this is null. */
  consent: CookieConsent | null;
  setConsent: (consent: CookieConsent) => void;
  /** False until the sessionStorage check has run — avoids flashing the banner for a visitor who already decided earlier in this tab's session. */
  isHydrated: boolean;
  /** True only once the visitor has actively opted into "all" — gate any future optional (analytics/marketing) cookie on this before setting it. */
  hasOptionalConsent: boolean;
}

const GdprCookieContext = createContext<GdprCookieContextValue | null>(null);

interface GdprCookieProviderProps {
  children: ReactNode;
}

/**
 * Provides the visitor's cookie consent choice for this browser tab's session. Restores an
 * earlier-in-session choice from sessionStorage on mount (same one-flash-then-sync pattern as
 * LanguageProvider), so the banner (src/app/fragment/footer/gdpr-bar.tsx) only ever shows once per
 * session, disappearing for good the moment a choice is made — and reappearing on the visitor's
 * next, separate session.
 */
export function GdprCookieProvider({ children }: GdprCookieProviderProps) {
  const [consent, setConsentState] = useState<CookieConsent | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setConsentState(readStoredConsent());
    setIsHydrated(true);
  }, []);

  const setConsent = (next: CookieConsent) => {
    setConsentState(next);
    writeStoredConsent(next);
  };

  const value = useMemo(
    () => ({ consent, setConsent, isHydrated, hasOptionalConsent: consent === "all" }),
    [consent, isHydrated]
  );

  return createElement(GdprCookieContext.Provider, { value }, children);
}

/** Reads the visitor's cookie consent choice and lets any component change it for the rest of this tab's session. */
export function useGdprCookieConsent(): GdprCookieContextValue {
  const context = useContext(GdprCookieContext);
  if (!context) {
    throw new Error("useGdprCookieConsent must be used within a GdprCookieProvider");
  }
  return context;
}
