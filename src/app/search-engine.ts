import menuData from "@/app/data/menu.json";
import type { LocalizedText, PageDefinition } from "@/app/router";

interface MenuItem {
  label: LocalizedText;
  url: string;
  icon?: string;
  submenu?: MenuItem[];
}

const menuItems = menuData as MenuItem[];

/** Shown for a matched page that has no icon anywhere in menu.json. */
const DEFAULT_RESULT_ICON = "fa fa-file-o";

/** Descriptions longer than this are cut short (see truncateDescription). */
const DESCRIPTION_MAX_LENGTH = 100;

export interface SearchResult {
  url: string;
  title: LocalizedText;
  description: LocalizedText;
  /** The icon menu.json uses for this same url — falls back to a generic page icon otherwise. */
  icon: string;
}

/** menu.json's icon for a given url, checking top-level items and their submenu entries. */
function findMenuIcon(url: string): string {
  for (const item of menuItems) {
    if (item.url === url) return item.icon ?? DEFAULT_RESULT_ICON;
    const submenuMatch = item.submenu?.find((subItem) => subItem.url === url);
    if (submenuMatch) return item.icon ?? DEFAULT_RESULT_ICON;
  }
  return DEFAULT_RESULT_ICON;
}

/** True when any language variant of a localized field contains the keyword — keeps search
 * forgiving regardless of which language the visitor is currently browsing in. */
function localizedTextMatches(value: LocalizedText | undefined, keyword: string): boolean {
  if (!value) return false;
  return Object.values(value).some((text) => text.toLowerCase().includes(keyword));
}

/** Cuts a plain string down to maxLength characters, appending an ellipsis when it was cut. */
export function truncateDescription(text: string, maxLength: number = DESCRIPTION_MAX_LENGTH): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}…`;
}

/** Finds every page (from pages.json) whose title or description contains the given keyword. */
export function searchPages(pages: PageDefinition[], query: string): SearchResult[] {
  const keyword = query.trim().toLowerCase();
  if (!keyword) return [];

  return pages
    .filter((page) => localizedTextMatches(page.title, keyword) || localizedTextMatches(page.description, keyword))
    .map((page) => ({
      url: page.url,
      title: page.title,
      description: page.description,
      icon: findMenuIcon(page.url)
    }));
}
