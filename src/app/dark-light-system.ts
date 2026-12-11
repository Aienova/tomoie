"use client";

import { createContext, createElement, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import websiteData from "@/app/data/website.json";

export type ThemeMode = "auto" | "light" | "dark";
export type ResolvedScheme = "light" | "dark";

export const STORAGE_KEY = "tomoie-theme-mode";

/** The site is "day" between these local hours (browser's own timezone), "night" outside them — keep in sync with the inline bootstrap script in layout.tsx. */
const DAY_START_HOUR = 7;
const DAY_END_HOUR = 20;

const DEFAULT_MODE: ThemeMode = isThemeMode(websiteData.darkLightModeDefault) ? websiteData.darkLightModeDefault : "auto";

function isThemeMode(value: unknown): value is ThemeMode {
  return value === "auto" || value === "light" || value === "dark";
}

/** Resolves "auto" to light or dark based on the browser's own local clock — never the server's. */
export function resolveAutoScheme(now: Date = new Date()): ResolvedScheme {
  const hour = now.getHours();
  return hour >= DAY_START_HOUR && hour < DAY_END_HOUR ? "light" : "dark";
}

function resolveScheme(mode: ThemeMode): ResolvedScheme {
  return mode === "auto" ? resolveAutoScheme() : mode;
}

function readStoredMode(): ThemeMode | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isThemeMode(stored) ? stored : null;
  } catch {
    return null;
  }
}

function writeStoredMode(mode: ThemeMode) {
  try {
    window.localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // localStorage unavailable (private browsing, etc.) — the choice still applies to this render.
  }
}

interface DarkLightContextValue {
  mode: ThemeMode;
  resolvedScheme: ResolvedScheme;
  setMode: (mode: ThemeMode) => void;
}

const DarkLightContext = createContext<DarkLightContextValue | null>(null);

interface DarkLightProviderProps {
  children: ReactNode;
}

/**
 * Provides the site's active color scheme. Mirrors Tomoie Nexus's theme provider (preference
 * stored in localStorage, "auto" resolved client-side, applied via a data attribute on <html>)
 * except "auto" here follows the visitor's local time of day rather than their OS color-scheme
 * preference. The inline bootstrap script in layout.tsx already set the correct attribute before
 * hydration, so the very first client render only needs to match it — not recompute it.
 */
export function DarkLightProvider({ children }: DarkLightProviderProps) {
  const [mode, setModeState] = useState<ThemeMode>(DEFAULT_MODE);
  const [resolvedScheme, setResolvedScheme] = useState<ResolvedScheme>(resolveScheme(DEFAULT_MODE));
  const isHydrated = useRef(false);

  useEffect(() => {
    const stored = readStoredMode();
    const initialMode = stored ?? DEFAULT_MODE;
    setModeState(initialMode);
    setResolvedScheme(resolveScheme(initialMode));
    isHydrated.current = true;
  }, []);

  useEffect(() => {
    document.documentElement.dataset.colorScheme = resolvedScheme;
    document.documentElement.style.colorScheme = resolvedScheme;
  }, [resolvedScheme]);

  useEffect(() => {
    if (mode !== "auto") return;

    // The local clock can cross the day/night boundary while the tab stays open.
    const interval = window.setInterval(() => {
      setResolvedScheme(resolveAutoScheme());
    }, 5 * 60 * 1000);

    return () => window.clearInterval(interval);
  }, [mode]);

  const setMode = (nextMode: ThemeMode) => {
    setModeState(nextMode);
    setResolvedScheme(resolveScheme(nextMode));
    writeStoredMode(nextMode);
  };

  const value = useMemo(() => ({ mode, resolvedScheme, setMode }), [mode, resolvedScheme]);

  return createElement(DarkLightContext.Provider, { value }, children);
}

/** Reads the active color scheme and lets any component change the mode for good. */
export function useDarkLightMode(): DarkLightContextValue {
  const context = useContext(DarkLightContext);
  if (!context) {
    throw new Error("useDarkLightMode must be used within a DarkLightProvider");
  }
  return context;
}

/** Inline script source injected via next/script (beforeInteractive) to set the color scheme before first paint — avoids a flash of the wrong theme. Must stay in sync with DAY_START_HOUR/DAY_END_HOUR above. */
export const darkLightBootstrapSource = `(function(){try{var key=${JSON.stringify(STORAGE_KEY)};var defaultMode=${JSON.stringify(DEFAULT_MODE)};var stored=localStorage.getItem(key);var mode=(stored==="light"||stored==="dark"||stored==="auto")?stored:defaultMode;var scheme;if(mode==="auto"){var h=new Date().getHours();scheme=(h>=${DAY_START_HOUR}&&h<${DAY_END_HOUR})?"light":"dark";}else{scheme=mode;}document.documentElement.dataset.colorScheme=scheme;document.documentElement.style.colorScheme=scheme;}catch(e){}})();`;
