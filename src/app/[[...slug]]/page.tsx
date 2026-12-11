import type { Metadata } from "next";
import { notFound } from "next/navigation";
import websiteData from "@/app/data/website.json";
import pagesData from "@/app/data/pages.json";
import { getLocalizedText, renderPageSections, type PageDefinition } from "@/app/router";

const pages = pagesData as PageDefinition[];
const locale = websiteData.defaultLanguage;

/** Static export can't render on-demand paths — every real page must come from generateStaticParams below. */
export const dynamicParams = false;

interface RouteParams {
  slug?: string[];
}

interface RouteProps {
  params: Promise<RouteParams>;
}

/** Rebuilds a pages.json-style url ("/", "/about-us", "/our-saas/create-your-website"...) from the slug segments Next.js gives this catch-all route. */
function slugToUrl(slug: string[] | undefined): string {
  if (!slug || slug.length === 0) return "/";
  return `/${slug.join("/")}`;
}

/** Exact match only — unlike router.tsx's own findPage (which falls back to the homepage for any
 * other, best-effort, already-on-a-real-page use like the breadcrumb trail), the route itself must
 * 404 on a genuine mismatch rather than silently rendering the homepage instead. */
function findExactPage(url: string): PageDefinition | undefined {
  return pages.find((page) => page.url === url);
}

/** One entry per page in pages.json — this is what makes every route in the site fully data-driven: adding a page there is enough, no new route file is ever needed. */
export function generateStaticParams() {
  return pages.map((page) => ({
    slug: page.url === "/" ? [] : page.url.split("/").filter(Boolean)
  }));
}

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  const page = findExactPage(slugToUrl(slug));

  return page
    ? {
        title: getLocalizedText(page.title, locale),
        description: getLocalizedText(page.description, locale)
      }
    : {};
}

/** Renders any page of the site from its JSON-defined structure — the single generic route driving every URL through pages.json + router.tsx. */
export default async function SitePage({ params }: RouteProps) {
  const { slug } = await params;
  const page = findExactPage(slugToUrl(slug));

  if (!page) {
    notFound();
  }

  return <main>{renderPageSections(page.structure)}</main>;
}
