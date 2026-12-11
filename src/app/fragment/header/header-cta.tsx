"use client";

import Link from "next/link";
import { useLanguage } from "@/app/language-system";
import { getLocalizedText, type LocalizedText } from "@/app/router";

const LABEL: LocalizedText = {
  fr: "Simuler mon projet",
  en: "Simulate my project"
};

/** Renders the fixed header call-to-action, always pointing to the simulators hub. */
export default function HeaderCta() {
  const { language } = useLanguage();

  return (
    <Link href="/simulateurs" className="tomoie-header-cta">
      <i className="fa fa-bolt" aria-hidden="true" />
      <span>{getLocalizedText(LABEL, language)}</span>
    </Link>
  );
}
