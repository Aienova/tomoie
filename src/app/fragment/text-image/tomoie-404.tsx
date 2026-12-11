"use client";

import Link from "next/link";
import { useLanguage } from "@/app/language-system";
import { getLocalizedText, type LocalizedText } from "@/app/router";

const TITLE: LocalizedText = {
  fr: "Cette page est inexistante",
  en: "This page doesn't exist",
  es: "Esta página no existe",
  de: "Diese Seite existiert nicht",
  it: "Questa pagina non esiste",
  pt: "Esta página não existe",
  nl: "Deze pagina bestaat niet"
};

const DESCRIPTION: LocalizedText = {
  fr: "Pour revenir à la page d'accueil, cliquez ci-dessous.",
  en: "To return to the homepage, click below.",
  es: "Para volver a la página de inicio, haz clic abajo.",
  de: "Um zur Startseite zurückzukehren, klicken Sie unten.",
  it: "Per tornare alla home page, clicca qui sotto.",
  pt: "Para voltar à página inicial, clique abaixo.",
  nl: "Om terug te keren naar de homepage, klikt u hieronder."
};

const BUTTON_LABEL: LocalizedText = {
  fr: "Revenir à la page d'accueil",
  en: "Back to homepage",
  es: "Volver a la página de inicio",
  de: "Zurück zur Startseite",
  it: "Torna alla home page",
  pt: "Voltar à página inicial",
  nl: "Terug naar de homepage"
};

/**
 * Renders the Tomoie404 component: the site's "page not found" content — a short message and a
 * single button back home. Rendered directly by src/app/not-found.tsx, outside the pages.json-driven
 * routing (there's only ever one 404 page, so its text lives here rather than in a data file).
 */
export default function Tomoie404() {
  const { language } = useLanguage();

  return (
    <section className="tomoie-404">
      <div className="tomoie-404-inner">
        <span className="tomoie-404-code" aria-hidden="true">
          404
        </span>
        <h1>{getLocalizedText(TITLE, language)}</h1>
        <p>{getLocalizedText(DESCRIPTION, language)}</p>
        <Link href="/" className="tomoie-cta-button">
          {getLocalizedText(BUTTON_LABEL, language)}
        </Link>
      </div>
    </section>
  );
}
