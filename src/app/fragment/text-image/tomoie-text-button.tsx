"use client";

import Link from "next/link";
import { useLanguage } from "@/app/language-system";
import {
  getBackgroundStyle,
  getLocalizedText,
  type FragmentProps,
  type LocalizedText,
  type PageStructureEntry
} from "@/app/router";

interface TomoieTextButtonData extends PageStructureEntry {
  title: LocalizedText;
  description: LocalizedText;
  button: {
    label: LocalizedText;
    url: string;
  };
}

/** Renders the TomoieTextButton component: a short, centered title + text + a single CTA button — the simplest content fragment, for a closing call-to-action block. */
export default function TomoieTextButton({ data }: FragmentProps<TomoieTextButtonData>) {
  const { language } = useLanguage();

  return (
    <section className="tomoie-text-button" style={getBackgroundStyle(data)}>
      <div className="tomoie-text-button-inner">
        <h2>{getLocalizedText(data.title, language)}</h2>
        <p>{getLocalizedText(data.description, language)}</p>
        <Link href={data.button.url} className="tomoie-cta-button">
          {getLocalizedText(data.button.label, language)}
        </Link>
      </div>
    </section>
  );
}
