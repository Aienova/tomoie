"use client";

import { useMemo, useState } from "react";
import faqDataJson from "@/app/data/faq.json";
import { useLanguage } from "@/app/language-system";
import {
  getBackgroundStyle,
  getLocalizedText,
  type FragmentProps,
  type LocalizedText,
  type PageStructureEntry
} from "@/app/router";


interface FaqEntry {
  position: number;
  /** One of the keys listed in the fragment data's categories. */
  category: string;
  question: LocalizedText;
  answer: LocalizedText;
}

interface TomoieListFaqData extends PageStructureEntry {
  title: LocalizedText;
  description: LocalizedText;
  searchPlaceholder: LocalizedText;
  allLabel: LocalizedText;
  /** Filter chips, in display order — each entry's "category" must match one of these keys. */
  categories: Array<{ key: string; label: LocalizedText; color: string }>;
  noResultsLabel: LocalizedText;
}

const faqEntries = (faqDataJson as FaqEntry[]).slice().sort((a, b) => a.position - b.position);

/**
 * Renders the TomoieListFaq component: an intro, a search box that filters questions by keyword
 * (question text only, not answers), a row of category filters coming from the page data, and an
 * accordion of matching questions — each carrying a small dot in its category's color.
 */
export default function TomoieListFaq({ data }: FragmentProps<TomoieListFaqData>) {
  const { language } = useLanguage();
  const [query, setQuery] = useState("");
  const [activePack, setActivePack] = useState<string>("all");
  const [openPositions, setOpenPositions] = useState<Set<number>>(new Set());

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return faqEntries.filter((entry) => {
      if (activePack !== "all" && entry.category !== activePack) return false;
      if (!keyword) return true;
      return getLocalizedText(entry.question, language).toLowerCase().includes(keyword);
    });
  }, [query, activePack, language]);

  const categoryOf = (key: string) => data.categories.find((category) => category.key === key);

  const toggle = (position: number) => {
    setOpenPositions((current) => {
      const next = new Set(current);
      if (next.has(position)) {
        next.delete(position);
      } else {
        next.add(position);
      }
      return next;
    });
  };

  return (
    <section className="tomoie-list-faq" style={getBackgroundStyle(data)}>
      <div className="tomoie-list-faq-inner">
        <h2>{getLocalizedText(data.title, language)}</h2>
        <p className="tomoie-list-faq-intro">{getLocalizedText(data.description, language)}</p>

        <div className="tomoie-list-faq-search">
          <i className="fa fa-search" aria-hidden="true" />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={getLocalizedText(data.searchPlaceholder, language)}
            aria-label={getLocalizedText(data.searchPlaceholder, language)}
          />
        </div>

        <div className="tomoie-list-faq-filters">
          <button type="button" className={activePack === "all" ? "is-active" : ""} onClick={() => setActivePack("all")}>
            {getLocalizedText(data.allLabel, language)}
          </button>
          {data.categories.map((category) => (
            <button
              key={category.key}
              type="button"
              className={activePack === category.key ? "is-active" : ""}
              onClick={() => setActivePack(category.key)}
            >
              {getLocalizedText(category.label, language)}
            </button>
          ))}
        </div>

        <div className="tomoie-list-faq-items">
          {filtered.length === 0 ? (
            <p className="tomoie-list-faq-empty">{getLocalizedText(data.noResultsLabel, language)}</p>
          ) : (
            filtered.map((entry) => {
              const isOpen = openPositions.has(entry.position);
              return (
                <div key={entry.position} className={`tomoie-list-faq-item${isOpen ? " is-open" : ""}`}>
                  <button
                    type="button"
                    className="tomoie-list-faq-item-question"
                    onClick={() => toggle(entry.position)}
                    aria-expanded={isOpen}
                  >
                    <span>{getLocalizedText(entry.question, language)}</span>
                    <span
                      className="tomoie-list-faq-item-badge"
                      style={{ background: categoryOf(entry.category)?.color }}
                      title={getLocalizedText(categoryOf(entry.category)?.label, language)}
                      aria-label={getLocalizedText(categoryOf(entry.category)?.label, language)}
                    />
                    <i className={`fa fa-chevron-${isOpen ? "up" : "down"}`} aria-hidden="true" />
                  </button>
                  {isOpen ? <p className="tomoie-list-faq-item-answer">{getLocalizedText(entry.answer, language)}</p> : null}
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
