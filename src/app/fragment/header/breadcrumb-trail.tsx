"use client";

import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import pagesData from "@/app/data/pages.json";
import { useLanguage } from "@/app/language-system";
import { findPage, getLocalizedText, getSectionId, type LocalizedText, type PageDefinition } from "@/app/router";

const pages = pagesData as PageDefinition[];

/** How much of the first section (the hero) must have scrolled past before the trail fades in. */
const REVEAL_THRESHOLD_RATIO = 0.4;

const BACK_TO_TOP_LABEL: LocalizedText = {
  fr: "Remonter la page",
  en: "Back to top",
  es: "Volver arriba",
  de: "Nach oben",
  it: "Torna su",
  pt: "Voltar ao topo",
  nl: "Terug naar boven"
};

interface TrailPoint {
  /** null identifies the "back to top" point, which scrolls to y=0 instead of a section id. */
  id: string | null;
  title: string;
}

/**
 * Renders the TomoieBreadcrumbTrail component: a site-wide fixed vertical trail (like the menu
 * or the language selector) listing the current page's sections by title. Hidden while still on
 * the hero, fades in once scrolled past it, follows scroll to highlight the active section in
 * violet, and each point scrolls smoothly to its section. The first point always scrolls to top.
 */
export default function TomoieBreadcrumbTrail() {
  const { language } = useLanguage();
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const page = findPage(pages, pathname ?? "/") ?? pages[0];

  const points: TrailPoint[] = useMemo(() => {
    const sectionPoints = page.structure.slice(1).map((entry, index) => {
      const rawTitle = entry.breadcumbTitle as LocalizedText | undefined;
      return {
        id: getSectionId(entry, index + 1),
        title: rawTitle ? getLocalizedText(rawTitle, language) : ""
      };
    });

    return [
      { id: null, title: getLocalizedText(BACK_TO_TOP_LABEL, language) },
      ...sectionPoints.filter((point) => point.title)
    ];
  }, [page, language]);

  useEffect(() => {
    let ticking = false;

    const update = () => {
      ticking = false;

      const heroEl = document.getElementById(getSectionId(page.structure[0], 0));
      const heroBottom = heroEl ? heroEl.getBoundingClientRect().bottom : 0;
      setIsVisible(heroBottom <= window.innerHeight * REVEAL_THRESHOLD_RATIO);

      const viewportCenter = window.innerHeight / 2;
      let nextActive = 0;
      for (let i = 1; i < points.length; i++) {
        const point = points[i];
        if (!point.id) continue;
        const el = document.getElementById(point.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= viewportCenter) {
          nextActive = i;
        }
      }
      setActiveIndex(nextActive);
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [points, pathname]);

  const scrollToPoint = (id: string | null) => {
    if (!id) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.getElementById(id);
    if (!el) return;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: "smooth" });
  };

  if (points.length < 2) return null;

  return (
    <nav className="tomoie-breadcrumb-trail" data-visible={isVisible} aria-label="Page sections">
      <ul>
        {points.map((point, index) => (
          <li key={point.id ?? "top"} className={index === activeIndex ? "is-active" : ""}>
            <button type="button" onClick={() => scrollToPoint(point.id)}>
              <span className="tomoie-breadcrumb-trail__dot" aria-hidden="true" />
              <span className="tomoie-breadcrumb-trail__label">{point.title}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
