"use client";

import Link from "next/link";
import { useLanguage } from "@/app/language-system";
import {
  getBackgroundStyle,
  getLocalizedText,
  renderPageStructure,
  type FragmentProps,
  type LocalizedText,
  type PageStructureEntry
} from "@/app/router";

interface TomoieGridRegularData extends PageStructureEntry {
  title: LocalizedText;
  description: LocalizedText;
  children: PageStructureEntry[];
  cta: {
    label: LocalizedText;
    url: string;
  };
}

/**
 * Renders the TomoieGridRegular component: a generic grid section that can hold any mix of
 * child fragments (text, image, form...) — the cells themselves are rendered through the same
 * fragment registry as top-level page sections, via renderPageStructure(data.children).
 */
export default function TomoieGridRegular({ data }: FragmentProps<TomoieGridRegularData>) {
  const { language } = useLanguage();

  return (
    <section className="tomoie-grid-regular" style={getBackgroundStyle(data)}>
      <div className="tomoie-grid-regular-inner">
        <h2>{getLocalizedText(data.title, language)}</h2>
        <p className="tomoie-grid-regular-intro">{getLocalizedText(data.description, language)}</p>

        <div className="tomoie-grid-regular-grid">{renderPageStructure(data.children)}</div>

        <Link href={data.cta.url} className="tomoie-cta-button">
          {getLocalizedText(data.cta.label, language)}
        </Link>
      </div>
    </section>
  );
}
