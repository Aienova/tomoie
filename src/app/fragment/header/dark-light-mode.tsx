"use client";

import { useEffect, useRef, useState } from "react";
import { useDarkLightMode, type ThemeMode } from "@/app/dark-light-system";
import { useLanguage } from "@/app/language-system";
import { getLocalizedText, type LocalizedText } from "@/app/router";

const MODE_ICONS: Record<ThemeMode, string> = {
  auto: "fa fa-adjust",
  light: "fa fa-sun",
  dark: "fa fa-moon"
};

const MODE_LABELS: Record<ThemeMode, LocalizedText> = {
  auto: { fr: "Automatique", en: "Auto", es: "Automático", de: "Automatisch", it: "Automatico", pt: "Automático", nl: "Automatisch" },
  light: { fr: "Clair", en: "Light", es: "Claro", de: "Hell", it: "Chiaro", pt: "Claro", nl: "Licht" },
  dark: { fr: "Sombre", en: "Dark", es: "Oscuro", de: "Dunkel", it: "Scuro", pt: "Escuro", nl: "Donker" }
};

const MODES: ThemeMode[] = ["auto", "light", "dark"];

/** Renders a control that lets the visitor switch between auto, light and dark for good. */
export default function DarkLightMode() {
  const { mode, resolvedScheme, setMode } = useDarkLightMode();
  const { language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen]);

  return (
    <div className="tomoie-dark-light-selector" ref={rootRef}>
      <button
        type="button"
        className="tomoie-dark-light-selector__trigger"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label="Change theme"
        onClick={() => setIsOpen((value) => !value)}
      >
        <i className={resolvedScheme === "light" ? "fa fa-sun" : "fa fa-moon"} aria-hidden="true" />
      </button>

      {isOpen ? (
        <div role="menu" aria-label="Change theme" className="tomoie-dark-light-selector__menu">
          {MODES.map((option) => (
            <button
              key={option}
              type="button"
              role="menuitemradio"
              aria-checked={option === mode}
              className={`tomoie-dark-light-selector__choice${option === mode ? " tomoie-dark-light-selector__choice--active" : ""}`}
              onClick={() => {
                setMode(option);
                setIsOpen(false);
              }}
            >
              <i className={MODE_ICONS[option]} aria-hidden="true" />
              <span>{getLocalizedText(MODE_LABELS[option], language)}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
