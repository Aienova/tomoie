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

interface TomoiePageStartData extends PageStructureEntry {
  title: LocalizedText;
  children?: PageStructureEntry[];
}

const HOME_LABEL: LocalizedText = {
  fr: "Accueil",
  en: "Home",
  es: "Inicio",
  de: "Startseite",
  it: "Home",
  pt: "Início",
  nl: "Home"
};

/**
 * Renders the TomoiePageStart component: a compact page header (title + a simple
 * "Home / <title>" breadcrumb) that can host a nested child fragment below it — e.g. a mosaic.
 * Meant as the introductory block of a secondary page, the way tomoie-banner-video opens the home page.
 */
export default function TomoiePageStart({ data }: FragmentProps<TomoiePageStartData>) {
  const { language } = useLanguage();
  const title = getLocalizedText(data.title, language);

  return (
    <section className="tomoie-page-start" style={getBackgroundStyle(data)}>
      <div className="tomoie-page-start-inner">
        <h1>{title}</h1>
        <p className="tomoie-page-start-breadcrumb">
          <Link href="/">{getLocalizedText(HOME_LABEL, language)}</Link>
          <span aria-hidden="true"> / </span>
          <span>{title}</span>
        </p>

        {data.children && data.children.length > 0 ? (
          <div className="tomoie-page-start-children">{renderPageStructure(data.children)}</div>
        ) : null}
      </div>
    </section>
  );
}
