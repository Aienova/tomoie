"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { createElement } from "react";
import websiteData from "@/app/data/website.json";

export interface LanguageOption {
  code: string;
  nativeName: string;
  flag: string;
}

/** Presentation metadata for every language Tomoie can be switched to — website.json's "languages" array is the source of truth for which of these are actually offered. */
const LANGUAGE_METADATA: Record<string, { nativeName: string; flag: string }> = {
  fr: { nativeName: "Français", flag: "/src/app/media/images/icons/flags/fr.png" },
  en: { nativeName: "English", flag: "/src/app/media/images/icons/flags/en.png" },
  es: { nativeName: "Español", flag: "/src/app/media/images/icons/flags/es.png" },
  de: { nativeName: "Deutsch", flag: "/src/app/media/images/icons/flags/de.png" },
  it: { nativeName: "Italiano", flag: "/src/app/media/images/icons/flags/it.png" },
  pt: { nativeName: "Português", flag: "/src/app/media/images/icons/flags/pt.png" },
  nl: { nativeName: "Nederlands", flag: "/src/app/media/images/icons/flags/nl.png" }
};

export const SUPPORTED_LANGUAGES: readonly LanguageOption[] = (websiteData.languages as string[])
  .filter((code) => code in LANGUAGE_METADATA)
  .map((code) => ({ code, ...LANGUAGE_METADATA[code] }));

const DEFAULT_LANGUAGE: string = websiteData.defaultLanguage;
const STORAGE_KEY = "tomoie-language";

function isSupportedLanguage(value: string | null): value is string {
  return !!value && SUPPORTED_LANGUAGES.some((option) => option.code === value);
}

/** Reads the language chosen earlier in this browser tab, if any — cleared when the tab session ends. */
function readSessionLanguage(): string | null {
  try {
    const stored = window.sessionStorage.getItem(STORAGE_KEY);
    return isSupportedLanguage(stored) ? stored : null;
  } catch {
    return null;
  }
}

function writeSessionLanguage(code: string) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, code);
  } catch {
    // sessionStorage unavailable (private browsing, etc.) — the choice still applies to this render.
  }
}

interface LanguageContextValue {
  language: string;
  setLanguage: (code: string) => void;
  options: readonly LanguageOption[];
  /** False until the sessionStorage check below has run — true means `language` is now the
   * visitor's real choice (or confirmed default), not just the server's first-paint guess. Anything
   * that bakes the active language into stored data (e.g. Tomoe's opening chat message) should wait
   * for this before doing so, instead of capturing the pre-hydration default by mistake. */
  isHydrated: boolean;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

interface LanguageProviderProps {
  children: ReactNode;
}

/**
 * Provides the site's active language to every component, restoring the visitor's last choice
 * from this tab's session on mount. The server always renders website.json's defaultLanguage
 * first (correct for no-JS and for the very first paint), then this syncs from sessionStorage
 * right after hydration — the same one-flash pattern any client-persisted preference uses.
 */
export function LanguageProvider({ children }: LanguageProviderProps) {
  const [language, setLanguageState] = useState<string>(DEFAULT_LANGUAGE);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const stored = readSessionLanguage();
    if (stored && stored !== DEFAULT_LANGUAGE) {
      setLanguageState(stored);
    }
    setIsHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLanguage = (code: string) => {
    setLanguageState(code);
    writeSessionLanguage(code);
  };

  const value = useMemo(
    () => ({ language, setLanguage, options: SUPPORTED_LANGUAGES, isHydrated }),
    [language, isHydrated]
  );

  return createElement(LanguageContext.Provider, { value }, children);
}

/** Reads the active language and lets any component change it for the rest of the session. */
export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
