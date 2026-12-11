"use client";

import { withBasePath } from "@/app/router";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/app/language-system";

/** Renders a flag-based control that lets the visitor switch the site's language at any time. */
export default function LanguageSelector() {
  const { language, setLanguage, options } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const current = options.find((option) => option.code === language) ?? options[0];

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

  // A single offered language (France launch) — nothing to switch to yet.
  if (!current || options.length < 2) return null;

  return (
    <div className="tomoie-language-selector" ref={rootRef}>
      <button
        type="button"
        className="tomoie-language-selector__trigger"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label="Change language"
        onClick={() => setIsOpen((value) => !value)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={withBasePath(current.flag)} alt="" className="tomoie-language-selector__flag" />
        <span className="tomoie-language-selector__name">{current.nativeName}</span>
        <i
          className={`fa fa-angle-down tomoie-language-selector__chevron${isOpen ? " tomoie-language-selector__chevron--open" : ""}`}
          aria-hidden="true"
        />
      </button>

      {isOpen ? (
        <div role="menu" aria-label="Change language" className="tomoie-language-selector__menu">
          {options.map((option) => (
            <button
              key={option.code}
              type="button"
              role="menuitemradio"
              aria-checked={option.code === language}
              className={`tomoie-language-selector__choice${option.code === language ? " tomoie-language-selector__choice--active" : ""}`}
              onClick={() => {
                setLanguage(option.code);
                setIsOpen(false);
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={withBasePath(option.flag)} alt="" className="tomoie-language-selector__flag" />
              <span>{option.nativeName}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
