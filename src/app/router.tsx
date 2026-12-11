import type { ComponentType, CSSProperties } from "react";
import TomoieBannerHero from "@/app/fragment/banner/tomoie-banner-hero";
import TomoieTextImageRegular from "@/app/fragment/text-image/tomoie-text-image-regular";
import TomoieLogoGallery from "@/app/fragment/grid/tomoie-logo-gallery";
import TomoieGridPacks from "@/app/fragment/grid/tomoie-grid-packs";
import TomoieGridRegular from "@/app/fragment/grid/tomoie-grid-regular";
import TomoieListRegular from "@/app/fragment/list/tomoie-list-regular";
import TomoieListFaq from "@/app/fragment/list/tomoie-list-faq";
import TomoieImageButton from "@/app/fragment/button/tomoie-image-button";
import TomoieContactFormRegular from "@/app/fragment/form/tomoie-contact-form-regular";
import TomoieContactFormComplete from "@/app/fragment/form/tomoie-contact-form-complete";
import TomoiePartnershipForm from "@/app/fragment/form/tomoie-partnership-form";
import TomoiePageStart from "@/app/fragment/text-image/tomoie-page-start";
import TomoieArticleRegular from "@/app/fragment/text-image/tomoie-article-regular";
import TomoieTextButton from "@/app/fragment/text-image/tomoie-text-button";
import TomoieCtaBar from "@/app/fragment/text-image/tomoie-cta-bar";
import TomoieMosaic from "@/app/fragment/grid/tomoie-mosaic";
import TomoiePartnershipGrid from "@/app/fragment/grid/tomoie-partnership-grid";
import TomoieCalendarBooking from "@/app/fragment/calendar/tomoie-calendar-booking";
import TomoieCardGrid from "@/app/fragment/grid/tomoie-card-grid";
import TomoieSteps from "@/app/fragment/grid/tomoie-steps";
import TomoieVulnerabilitySimulator from "@/app/fragment/simulator/tomoie-vulnerability-simulator";
import TomoieCostSimulator from "@/app/fragment/simulator/tomoie-cost-simulator";
import TomoieProDirectory from "@/app/fragment/directory/tomoie-pro-directory";
import TomoieBlogList from "@/app/fragment/blog/tomoie-blog-list";

export type LocalizedText = Record<string, string>;

export interface PageStructureEntry {
  type: string;
  fragment: string;
  /** When set, applied to the fragment's root section instead of any CSS-defined background — see getBackgroundStyle. */
  backGroundColor?: string | null;
  backGroundImage?: string | null;
  /** Stable id for this section (e.g. "our-story") — lets other fragments (like a mosaic) link/scroll to it by name instead of by array position. Falls back to the array index when unset. */
  sectionKey?: string;
  [key: string]: unknown;
}

export interface PageDefinition {
  slug: string;
  title: LocalizedText;
  url: string;
  description: LocalizedText;
  isHomePage?: boolean;
  structure: PageStructureEntry[];
}

export interface FragmentProps<TData extends PageStructureEntry = PageStructureEntry> {
  data: TData;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FragmentComponent = ComponentType<FragmentProps<any>>;

/** Fragment components, grouped by type folder then fragment name, mirroring src/app/fragment/<type>/<fragment>.tsx. */
const fragmentRegistry: Record<string, Record<string, FragmentComponent>> = {
  banner: {
    "tomoie-banner-hero": TomoieBannerHero
  },
  "text-image": {
    "tomoie-text-image-regular": TomoieTextImageRegular,
    "tomoie-page-start": TomoiePageStart,
    "tomoie-article-regular": TomoieArticleRegular,
    "tomoie-text-button": TomoieTextButton,
    "tomoie-cta-bar": TomoieCtaBar
  },
  grid: {
    "tomoie-logo-gallery": TomoieLogoGallery,
    "tomoie-grid-packs": TomoieGridPacks,
    "tomoie-grid-regular": TomoieGridRegular,
    "tomoie-mosaic": TomoieMosaic,
    "tomoie-partnership-grid": TomoiePartnershipGrid,
    "tomoie-card-grid": TomoieCardGrid,
    "tomoie-steps": TomoieSteps
  },
  list: {
    "tomoie-list-regular": TomoieListRegular,
    "tomoie-list-faq": TomoieListFaq
  },
  button: {
    "tomoie-image-button": TomoieImageButton
  },
  form: {
    "tomoie-contact-form-regular": TomoieContactFormRegular,
    "tomoie-contact-form-complete": TomoieContactFormComplete,
    "tomoie-partnership-form": TomoiePartnershipForm
  },
  simulator: {
    "tomoie-vulnerability-simulator": TomoieVulnerabilitySimulator,
    "tomoie-cost-simulator": TomoieCostSimulator
  },
  directory: {
    "tomoie-pro-directory": TomoieProDirectory
  },
  blog: {
    "tomoie-blog-list": TomoieBlogList
  },
  calendar: {
    "tomoie-calendar-booking": TomoieCalendarBooking
  }
};

/**
 * The URL prefix the site is served under — "" on its own domain (Apache), "/tomoie" on GitHub
 * Pages. Set at build time through NEXT_PUBLIC_BASE_PATH, which next.config.ts also passes to Next's
 * own basePath. next/link applies it automatically; every raw asset URL (img src, CSS url(),
 * fetch) must go through withBasePath instead.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Prefixes a root-relative URL ("/src/app/media/...") with BASE_PATH; leaves external URLs, anchors and mailto: untouched. */
export function withBasePath(url: string): string {
  if (!BASE_PATH || !url.startsWith("/") || url.startsWith("//") || url.startsWith(`${BASE_PATH}/`)) return url;
  return `${BASE_PATH}${url}`;
}

export function getLocalizedText(value: LocalizedText | undefined, locale: string, fallback = "en"): string {
  if (!value) return "";
  return value[locale] ?? value[fallback] ?? Object.values(value)[0] ?? "";
}

/**
 * Builds a fragment's root inline style from its own backGroundColor/backGroundImage data —
 * fragments never hardcode a background in CSS, that choice always comes from the page data.
 */
export function getBackgroundStyle(data: { backGroundColor?: string | null; backGroundImage?: string | null }): CSSProperties {
  const style: CSSProperties = {};

  if (data.backGroundColor) {
    style.backgroundColor = data.backGroundColor;
  }

  if (data.backGroundImage) {
    style.backgroundImage = `url(${withBasePath(data.backGroundImage)})`;
    style.backgroundSize = "cover";
    style.backgroundPosition = "center";
  }

  return style;
}

/** Strips a trailing slash (but never the root "/" itself) so a URL can be compared against
 * pages.json's own slash-less "url" values regardless of how it was spelled — next.config.ts sets
 * trailingSlash: true, so usePathname() always returns one (e.g. "/about-us/"), while every url in
 * pages.json and every href in the app is still written without one. */
export function normalizeUrl(url: string): string {
  return url.length > 1 && url.endsWith("/") ? url.slice(0, -1) : url;
}

export function findPage(pages: PageDefinition[], url: string): PageDefinition | undefined {
  const normalized = normalizeUrl(url);
  return pages.find((page) => page.url === normalized) ?? pages.find((page) => page.isHomePage);
}

function renderFragmentEntry(entry: PageStructureEntry, key: string) {
  const FragmentComponent = fragmentRegistry[entry.type]?.[entry.fragment];

  if (!FragmentComponent) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(`[router] Unknown fragment "${entry.type}/${entry.fragment}"`);
    }
    return null;
  }

  return <FragmentComponent key={key} data={entry} />;
}

export function renderPageStructure(structure: PageStructureEntry[]) {
  return structure.map((entry, index) => renderFragmentEntry(entry, `${entry.type}-${entry.fragment}-${index}`));
}

/** The DOM id given to a section identified by its own stable sectionKey (e.g. "our-story") — use this to build a link/scroll target from a known key, such as a mosaic tile pointing further down the page. */
export function getSectionIdFromKey(key: string): string {
  return `page-section-${key}`;
}

/** The DOM id a top-level page section is given — its own sectionKey when set, else its array index — shared by renderPageSections and the breadcrumb trail so it can find/scroll to each one. */
export function getSectionId(entry: PageStructureEntry, index: number): string {
  return getSectionIdFromKey(entry.sectionKey ?? String(index));
}

/**
 * Renders a page's top-level structure exactly like renderPageStructure, but wraps each section
 * in a div carrying a stable getSectionId(entry, index) — used only for the page's own top-level
 * sections (not nested children), so the breadcrumb trail (and mosaics linking further down the
 * page) can measure and scroll to each one.
 */
export function renderPageSections(structure: PageStructureEntry[]) {
  return structure.map((entry, index) => (
    <div id={getSectionId(entry, index)} key={`section-${index}`}>
      {renderFragmentEntry(entry, `${entry.type}-${entry.fragment}-${index}`)}
    </div>
  ));
}
