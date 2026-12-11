"use client";

import { useEffect, useState } from "react";
import websiteData from "@/app/data/website.json";
import { useLanguage } from "@/app/language-system";
import { getLocalizedText, type FragmentProps, type LocalizedText, type PageStructureEntry, withBasePath } from "@/app/router";

interface ArticleSource {
  /** "local" fetches from /src/app/data/articles/... (synced from src/app/data/articles by
   * scripts/sync-static-assets.mjs); "external" fetches an outside URL as-is. */
  type: "local" | "external";
  /** Per-language path/URL to fetch the article's HTML from. Only the languages that actually
   * have content need a real entry — point the rest at the same file until real translations
   * exist (getLocalizedText already falls back gracefully if a key is missing). */
  path: LocalizedText;
}

interface TomoieArticleRegularData extends PageStructureEntry {
  source: ArticleSource;
  loadingLabel: LocalizedText;
  errorLabel: LocalizedText;
}

interface WebsiteAddress {
  street: string;
  city: string;
  postalCode: string;
  country: string;
}

function formatAddress(address: WebsiteAddress): string {
  return `${address.street}, ${address.postalCode} ${address.city}, ${address.country}`;
}

/**
 * Values that a legal article's HTML can reference as "{{token}}" placeholders (e.g. "{{company.address}}")
 * instead of hardcoding company/hosting details — so legal-notice, privacy-policy etc. only ever need
 * those details edited once, in website.json.
 */
const WEBSITE_TOKENS: Record<string, string> = {
  "company.name": websiteData.company.name,
  "company.city": websiteData.company.address.city,
  "company.address": formatAddress(websiteData.company.address),
  "company.registrationNumber": websiteData.company.registrationNumber,
  "company.TVANumber": websiteData.company.TVANumber,
  "company.PublicationDirector": websiteData.company.PublicationDirector,
  "company.telephone": websiteData.company.telephone,
  "hoster.name": websiteData.hoster.name,
  "hoster.address": formatAddress(websiteData.hoster.address),
  "contact.email": websiteData.contact.email,
  "contact.phone": websiteData.contact.phone,
  domain: websiteData.domain
};

function applyWebsiteTokens(html: string): string {
  return html
    .replace(/\{\{\s*([\w.]+)\s*\}\}/g, (match, token: string) => WEBSITE_TOKENS[token] ?? match)
    // Root-relative links/images written in the article HTML must follow the site's base path too.
    .replace(/(href|src)="(\/[^"/][^"]*)"/g, (_match, attribute: string, url: string) => `${attribute}="${withBasePath(url)}"`);
}

/**
 * Renders the TomoieArticleRegular component: fetches a plain HTML fragment (no <html>/<body>,
 * no metadata — just headings/paragraphs/lists) from a local file under src/app/data/articles/ or
 * from an external URL, and injects it as-is. Meant for long-form, rarely-changing legal content
 * (mentions légales, CGV, CGU...) that's easier to author as a standalone HTML file than as
 * LocalizedText JSON.
 *
 * Unlike other fragments, its background isn't data-driven (no backGroundColor/backGroundImage,
 * no getBackgroundStyle) — it always gets a light/dark "paper" card background from the theme
 * tokens in globals.css, since a fixed readable backdrop suits long-form legal text better than a
 * per-page configurable one.
 */
export default function TomoieArticleRegular({ data }: FragmentProps<TomoieArticleRegularData>) {
  const { language } = useLanguage();
  const [html, setHtml] = useState<string | null>(null);
  const [hasError, setHasError] = useState(false);

  const url = getLocalizedText(data.source.path, language);

  useEffect(() => {
    let cancelled = false;
    setHtml(null);
    setHasError(false);

    fetch(withBasePath(url))
      .then((response) => {
        if (!response.ok) throw new Error("fetch_failed");
        return response.text();
      })
      .then((text) => {
        if (!cancelled) setHtml(applyWebsiteTokens(text));
      })
      .catch(() => {
        if (!cancelled) setHasError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [url]);

  return (
    <div className="tomoie-article-regular">
      {hasError ? (
        <p className="tomoie-article-regular-status">{getLocalizedText(data.errorLabel, language)}</p>
      ) : html === null ? (
        <p className="tomoie-article-regular-status">{getLocalizedText(data.loadingLabel, language)}</p>
      ) : (
        // eslint-disable-next-line react/no-danger -- the whole point of this fragment is to inject an externally-authored HTML article.
        <div className="tomoie-article-regular-content" dangerouslySetInnerHTML={{ __html: html }} />
      )}
    </div>
  );
}
