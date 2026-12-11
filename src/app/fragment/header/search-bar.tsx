"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import pagesData from "@/app/data/pages.json";
import { useLanguage } from "@/app/language-system";
import { searchPages, truncateDescription, type SearchResult } from "@/app/search-engine";
import { getLocalizedText, type LocalizedText, type PageDefinition } from "@/app/router";

const pages = pagesData as PageDefinition[];

const PLACEHOLDER_LABEL: LocalizedText = {
  fr: "Rechercher une page...",
  en: "Search for a page...",
  es: "Buscar una página...",
  de: "Seite suchen...",
  it: "Cerca una pagina...",
  pt: "Pesquisar uma página...",
  nl: "Zoek een pagina..."
};

const NO_RESULTS_LABEL: LocalizedText = {
  fr: "Aucune page trouvée",
  en: "No page found",
  es: "No se encontró ninguna página",
  de: "Keine Seite gefunden",
  it: "Nessuna pagina trovata",
  pt: "Nenhuma página encontrada",
  nl: "Geen pagina gevonden"
};

/** Renders the site-wide, fixed, top-centered search bar that finds a page by keyword across pages.json's titles and descriptions. */
export default function TomoieSearchBar() {
  const { language } = useLanguage();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const results: SearchResult[] = useMemo(() => searchPages(pages, query), [query]);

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

  const reset = () => {
    setQuery("");
    setIsOpen(false);
  };

  const placeholder = getLocalizedText(PLACEHOLDER_LABEL, language);
  const showResults = isOpen && query.trim().length > 0;

  return (
    <div className="tomoie-search-bar" ref={rootRef}>
      <div className="tomoie-search-bar__field">
        <i className="fa fa-search tomoie-search-bar__icon" aria-hidden="true" />
        <input
          type="text"
          value={query}
          placeholder={placeholder}
          aria-label={placeholder}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          onFocus={() => {
            if (query.trim()) setIsOpen(true);
          }}
        />
        {query ? (
          <button type="button" className="tomoie-search-bar__clear" aria-label="Clear" onClick={reset}>
            <i className="fa fa-times" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {showResults ? (
        <div className="tomoie-search-bar__results" role="listbox">
          {results.length > 0 ? (
            results.map((result) => (
              <Link key={result.url} href={result.url} className="tomoie-search-bar__result" role="option" onClick={reset}>
                <i className={`${result.icon} tomoie-search-bar__result-icon`} aria-hidden="true" />
                <span className="tomoie-search-bar__result-text">
                  <span className="tomoie-search-bar__result-title">{getLocalizedText(result.title, language)}</span>
                  <span className="tomoie-search-bar__result-description">
                    {truncateDescription(getLocalizedText(result.description, language))}
                  </span>
                </span>
              </Link>
            ))
          ) : (
            <p className="tomoie-search-bar__empty">{getLocalizedText(NO_RESULTS_LABEL, language)}</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
