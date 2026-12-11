"use client";

import Link from "next/link";
import { useLanguage } from "@/app/language-system";
import {
  getBackgroundStyle,
  getLocalizedText,
  getSectionIdFromKey,
  type FragmentProps,
  type LocalizedText,
  type PageStructureEntry,
  withBasePath
} from "@/app/router";

interface MosaicItem {
  /** Path to the tile's image — a placeholder card is shown until this is set. */
  image?: string | null;
  label: LocalizedText;
  /** Set for a tile that scrolls to a section further down this same page. */
  targetSectionKey?: string;
  /** Set for a tile that navigates to another page instead — takes priority over targetSectionKey. */
  url?: string;
  /** "large" makes the tile span two rows — used for a single standout tile in the mosaic. */
  size?: "large" | "regular";
}

interface TomoieMosaicData extends PageStructureEntry {
  items: MosaicItem[];
}

/**
 * Renders the TomoieMosaic component: a mosaic grid of image tiles (placeholders until real
 * images are added) with a label overlaid on each. A tile with a `url` navigates to that page;
 * one with a `targetSectionKey` instead smoothly scrolls to the matching section further down
 * this same page, identified by its stable sectionKey.
 */
export default function TomoieMosaic({ data }: FragmentProps<TomoieMosaicData>) {
  const { language } = useLanguage();

  const scrollToSection = (key: string) => {
    const el = document.getElementById(getSectionIdFromKey(key));
    if (!el) return;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: "smooth" });
  };

  return (
    <div className="tomoie-mosaic" style={getBackgroundStyle(data)}>
      {data.items.map((item, index) => {
        const className = `tomoie-mosaic-tile${item.size === "large" ? " is-large" : ""}${item.image ? " has-image" : ""}`;
        const style = item.image ? { backgroundImage: `url(${withBasePath(item.image)})` } : undefined;

        const content = (
          <>
            {!item.image ? (
              <span className="tomoie-mosaic-tile-placeholder" aria-hidden="true">
                <i className="fa fa-picture-o" aria-hidden="true" />
              </span>
            ) : null}
            <span className="tomoie-mosaic-tile-label">{getLocalizedText(item.label, language)}</span>
          </>
        );

        if (item.url) {
          return (
            <Link key={index} href={item.url} className={className} style={style}>
              {content}
            </Link>
          );
        }

        return (
          <button
            type="button"
            key={index}
            className={className}
            style={style}
            onClick={() => item.targetSectionKey && scrollToSection(item.targetSectionKey)}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
}
