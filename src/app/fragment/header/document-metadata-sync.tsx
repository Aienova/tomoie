"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import pagesData from "@/app/data/pages.json";
import websiteData from "@/app/data/website.json";
import { useLanguage } from "@/app/language-system";
import { getLocalizedText, normalizeUrl, type PageDefinition } from "@/app/router";

const pages = pagesData as PageDefinition[];

/**
 * Keeps <title> and <meta name="description"> in sync with the visitor's live language choice.
 * This is a static export: generateMetadata (src/app/[[...slug]]/page.tsx) only ever runs once, at
 * build time, using website.json's defaultLanguage — there's no per-language URL and no
 * server-side request to re-run it against. Language switching itself is entirely client-side
 * (see language-system.ts), so the document head needs this separate effect to follow along.
 *
 * Renders nothing — mounted once in layout.tsx alongside the other site-wide, UI-less providers.
 */
export default function DocumentMetadataSync() {
  const pathname = usePathname();
  const { language } = useLanguage();

  useEffect(() => {
    // Exact match only — on a URL with no real page (the 404), leave the title/description the
    // not-found page itself already rendered with, rather than mislabeling it as some other page.
    const page = pages.find((candidate) => candidate.url === normalizeUrl(pathname ?? "/"));
    if (!page) return;

    const title = getLocalizedText(page.title, language);
    document.title = title ? `${title} · ${websiteData.title}` : websiteData.title;

    const description = getLocalizedText(page.description, language);
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", description);
  }, [pathname, language]);

  return null;
}
