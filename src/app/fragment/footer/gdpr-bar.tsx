"use client";

import Link from "next/link";
import websiteData from "@/app/data/website.json";
import { useGdprCookieConsent, type CookieConsent } from "@/app/gdpr-cookie-system";
import { useLanguage } from "@/app/language-system";
import { getLocalizedText, type LocalizedText, withBasePath } from "@/app/router";

const TITLE: LocalizedText = {
  fr: "Votre vie privée nous importe",
  en: "Your privacy matters to us",
  es: "Tu privacidad nos importa",
  de: "Ihre Privatsphäre ist uns wichtig",
  it: "La tua privacy è importante per noi",
  pt: "A sua privacidade importa-nos",
  nl: "Uw privacy is belangrijk voor ons"
};

const DESCRIPTION: LocalizedText = {
  fr: "Nous utilisons des cookies pour assurer le bon fonctionnement du Site et, si vous l'acceptez, mesurer son audience. Vous pouvez tout accepter, n'autoriser que les cookies essentiels, ou tout refuser.",
  en: "We use cookies to make the Site work and, if you agree, to measure its audience. You can accept all of them, allow only essential cookies, or reject them all.",
  es: "Utilizamos cookies para garantizar el buen funcionamiento del Sitio y, si lo aceptas, medir su audiencia. Puedes aceptarlas todas, permitir solo las esenciales, o rechazarlas todas.",
  de: "Wir verwenden Cookies, um die Website zum Laufen zu bringen und, falls Sie zustimmen, ihre Reichweite zu messen. Sie können alle akzeptieren, nur die essenziellen zulassen oder alle ablehnen.",
  it: "Utilizziamo cookie per garantire il corretto funzionamento del Sito e, se lo accetti, misurarne l'audience. Puoi accettarli tutti, consentire solo quelli essenziali, oppure rifiutarli tutti.",
  pt: "Utilizamos cookies para garantir o bom funcionamento do Site e, se aceitar, medir a sua audiência. Pode aceitar todos, permitir apenas os essenciais, ou recusar todos.",
  nl: "We gebruiken cookies om de Site te laten werken en, als u akkoord gaat, het bezoekersaantal te meten. U kunt alle cookies accepteren, alleen essentiële cookies toestaan, of alle weigeren."
};

const PRIVACY_POLICY_LABEL: LocalizedText = {
  fr: "Politique de confidentialité",
  en: "Privacy Policy",
  es: "Política de privacidad",
  de: "Datenschutzrichtlinie",
  it: "Informativa sulla privacy",
  pt: "Política de Privacidade",
  nl: "Privacybeleid"
};

const ACCEPT_ALL_LABEL: LocalizedText = {
  fr: "Tout accepter",
  en: "Accept all",
  es: "Aceptar todo",
  de: "Alle akzeptieren",
  it: "Accetta tutto",
  pt: "Aceitar tudo",
  nl: "Alles accepteren"
};

const ESSENTIAL_ONLY_LABEL: LocalizedText = {
  fr: "Essentiels uniquement",
  en: "Essential only",
  es: "Solo esenciales",
  de: "Nur essenzielle",
  it: "Solo essenziali",
  pt: "Apenas essenciais",
  nl: "Alleen essentiële"
};

const REJECT_ALL_LABEL: LocalizedText = {
  fr: "Tout refuser",
  en: "Reject all",
  es: "Rechazar todo",
  de: "Alle ablehnen",
  it: "Rifiuta tutto",
  pt: "Recusar tudo",
  nl: "Alles weigeren"
};

/**
 * Renders the GdprBar component: a site-wide cookie consent banner (rendered once in layout.tsx,
 * like the menu or the footer), hidden once the visitor has made a choice this session (see
 * gdpr-cookie-system.ts). Its background follows the active light/dark theme automatically through
 * the same panel tokens every other card on the site uses, and the Tomoie logo gets the same
 * light/dark filter as the menu's.
 */
export default function GdprBar() {
  const { language } = useLanguage();
  const { consent, setConsent, isHydrated } = useGdprCookieConsent();

  if (!isHydrated || consent !== null) return null;

  const choose = (next: CookieConsent) => () => setConsent(next);

  return (
    <div className="tomoie-gdpr-bar" role="dialog" aria-modal="false" aria-label={getLocalizedText(TITLE, language)}>
      <div className="tomoie-gdpr-bar-inner">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={withBasePath(websiteData.logo)} alt="Tomoie" className="tomoie-gdpr-bar-logo" />

        <div className="tomoie-gdpr-bar-content">
          <h2>{getLocalizedText(TITLE, language)}</h2>
          <p>
            {getLocalizedText(DESCRIPTION, language)}{" "}
            <Link href="/politique-de-confidentialite">{getLocalizedText(PRIVACY_POLICY_LABEL, language)}</Link>
          </p>
        </div>

        <div className="tomoie-gdpr-bar-actions">
          <button type="button" className="tomoie-gdpr-bar-action is-ghost" onClick={choose("none")}>
            {getLocalizedText(REJECT_ALL_LABEL, language)}
          </button>
          <button type="button" className="tomoie-gdpr-bar-action is-outline" onClick={choose("essential")}>
            {getLocalizedText(ESSENTIAL_ONLY_LABEL, language)}
          </button>
          <button type="button" className="tomoie-cta-button tomoie-gdpr-bar-action" onClick={choose("all")}>
            {getLocalizedText(ACCEPT_ALL_LABEL, language)}
          </button>
        </div>
      </div>
    </div>
  );
}
