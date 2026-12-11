"use client";

import Link from "next/link";
import { useLanguage } from "@/app/language-system";
import { getLocalizedText, type FragmentProps, type LocalizedText, type PageStructureEntry, withBasePath } from "@/app/router";

const DEFAULT_MESSAGE: LocalizedText = {
  fr: "Votre logement a-t-il vraiment besoin d'une rénovation ? Faites le test en 3 minutes."
};

const DEFAULT_BUTTON: { label: LocalizedText; url: string } = {
  label: { fr: "Lancer la simulation" },
  url: "/simulateurs/vulnerabilite-energetique"
};

interface TomoieCtaBarData extends PageStructureEntry {
  message?: LocalizedText;
  button?: { label: LocalizedText; url: string };
}

/**
 * Renders the TomoieCtaBar component: a gradient promo bar (the Tomoie sun mark, a short message,
 * a white button) closing secondary pages, right above the footer. Message and button come from
 * the page data and default to the vulnerability simulator invitation.
 */
export default function TomoieCtaBar({ data }: FragmentProps<TomoieCtaBarData>) {
  const { language } = useLanguage();
  const button = data.button ?? DEFAULT_BUTTON;

  return (
    <section className="tomoie-cta-bar">
      <div className="tomoie-cta-bar-inner">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={withBasePath("/src/app/media/images/logo-mark.png")} alt="" className="tomoie-cta-bar-logo" />
        <p>{getLocalizedText(data.message ?? DEFAULT_MESSAGE, language)}</p>
        <Link href={button.url} className="tomoie-cta-bar-button">
          {getLocalizedText(button.label, language)}
        </Link>
      </div>
    </section>
  );
}
