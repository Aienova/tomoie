"use client";

import Link from "next/link";
import { useLanguage } from "@/app/language-system";
import {
  getBackgroundStyle,
  getLocalizedText,
  type FragmentProps,
  type LocalizedText,
  type PageStructureEntry,
  withBasePath
} from "@/app/router";

interface LogoGalleryItem {
  name: string;
  logo?: string;
  url: string;
}

interface TomoieLogoGalleryData extends PageStructureEntry {
  title: LocalizedText;
  description: LocalizedText;
  items: LogoGalleryItem[];
  cta: {
    label: LocalizedText;
    url: string;
  };
}

/**
 * Renders the TomoieLogoGallery component: a title, a description, a grid of app logos (the
 * number of items comes entirely from data.items — no fixed count) and a CTA. Items without a
 * "logo" path yet show a text placeholder card instead, until real logos are added.
 */
export default function TomoieLogoGallery({ data }: FragmentProps<TomoieLogoGalleryData>) {
  const { language } = useLanguage();

  return (
    <section className="tomoie-logo-gallery" style={getBackgroundStyle(data)}>
      <div className="tomoie-logo-gallery-inner">
        <h2>{getLocalizedText(data.title, language)}</h2>
        <p>{getLocalizedText(data.description, language)}</p>

        <div className="tomoie-logo-gallery-grid">
          {data.items.map((item, index) => (
            <Link href={item.url} key={`${item.name}-${index}`} className="tomoie-logo-gallery-item">
              {item.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={withBasePath(item.logo)} alt={item.name} className="tomoie-logo-gallery-item-image" />
              ) : (
                <span className="tomoie-logo-gallery-item-placeholder">{item.name}</span>
              )}
            </Link>
          ))}
        </div>

        <Link href={data.cta.url} className="tomoie-cta-button">
          {getLocalizedText(data.cta.label, language)}
        </Link>
      </div>
    </section>
  );
}
