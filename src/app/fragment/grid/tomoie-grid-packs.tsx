"use client";

import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "@/app/language-system";
import {
  getBackgroundStyle,
  getLocalizedText,
  type FragmentProps,
  type LocalizedText,
  type PageStructureEntry
} from "@/app/router";

interface PackPricing {
  committed: LocalizedText;
  /** Set only when this pack actually has a separate no-commitment rate to show instead, once the visitor flips the toggle. */
  flexible?: LocalizedText;
}

const WITH_COMMITMENT_LABEL: LocalizedText = {
  fr: "Avec engagement",
  en: "With commitment",
  es: "Con permanencia",
  de: "Mit Vertragsbindung",
  it: "Con vincolo",
  pt: "Com fidelização",
  nl: "Met verbintenis"
};

const WITHOUT_COMMITMENT_LABEL: LocalizedText = {
  fr: "Sans engagement",
  en: "No commitment",
  es: "Sin permanencia",
  de: "Ohne Vertragsbindung",
  it: "Senza vincolo",
  pt: "Sem fidelização",
  nl: "Zonder verbintenis"
};

interface PackItem {
  /** Drives the card's accent color — see the .is-<tier> rules in globals.css. */
  tier: "discovery" | "basic" | "standard" | "premium";
  name: LocalizedText;
  tagline: LocalizedText;
  promo: LocalizedText;
  /** Set for a flat free price (the discovery pack); mutually exclusive with `price`. */
  freePrice?: LocalizedText;
  /** Set for a paid pack: the committed (discounted) rate plus the no-commitment rate. */
  price?: PackPricing;
  features: LocalizedText[];
}

interface TomoieGridPacksData extends PageStructureEntry {
  title: LocalizedText;
  description: LocalizedText;
  packs: PackItem[];
  cta: {
    label: LocalizedText;
    url: string;
  };
}

/**
 * Renders the TomoieGridPacks component: a title, an intro text, a row of subscription pack
 * cards (any number, from data.packs) and a single shared CTA. Each card's color comes from its
 * "tier" (discovery/basic/standard/premium) via CSS, so the discovery tier automatically follows
 * the active light/dark scheme instead of a fixed brand color.
 */
export default function TomoieGridPacks({ data }: FragmentProps<TomoieGridPacksData>) {
  const { language } = useLanguage();
  const [isCommitted, setIsCommitted] = useState(true);

  return (
    <section className="tomoie-grid-packs" style={getBackgroundStyle(data)}>
      <div className="tomoie-grid-packs-inner">
        <h2>{getLocalizedText(data.title, language)}</h2>
        <p className="tomoie-grid-packs-intro">{getLocalizedText(data.description, language)}</p>

        <div className="tomoie-pricing-toggle">
          <span className={`tomoie-pricing-toggle-label${isCommitted ? " is-active" : ""}`}>
            {getLocalizedText(WITH_COMMITMENT_LABEL, language)}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={!isCommitted}
            className="tomoie-pricing-toggle-switch"
            onClick={() => setIsCommitted((committed) => !committed)}
          >
            <span className="tomoie-pricing-toggle-thumb" />
          </button>
          <span className={`tomoie-pricing-toggle-label${!isCommitted ? " is-active" : ""}`}>
            {getLocalizedText(WITHOUT_COMMITMENT_LABEL, language)}
          </span>
        </div>

        <div className="tomoie-grid-packs-grid">
          {data.packs.map((pack, index) => (
            <div className={`tomoie-grid-packs-card is-${pack.tier}`} key={index}>
              <span className="tomoie-grid-packs-card-badge">{getLocalizedText(pack.promo, language)}</span>
              <h3>{getLocalizedText(pack.name, language)}</h3>
              <p className="tomoie-grid-packs-card-tagline">{getLocalizedText(pack.tagline, language)}</p>

              <div className="tomoie-grid-packs-card-price">
                {pack.freePrice ? (
                  <span className="tomoie-grid-packs-card-price-main">{getLocalizedText(pack.freePrice, language)}</span>
                ) : pack.price ? (
                  <span className="tomoie-grid-packs-card-price-main">
                    {getLocalizedText(
                      isCommitted || !pack.price.flexible ? pack.price.committed : pack.price.flexible,
                      language
                    )}
                  </span>
                ) : null}
              </div>

              <ul className="tomoie-grid-packs-card-features">
                {pack.features.map((feature, featureIndex) => (
                  <li key={featureIndex}>
                    <i className="fa fa-check" aria-hidden="true" />
                    <span>{getLocalizedText(feature, language)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <Link href={data.cta.url} className="tomoie-cta-button">
          {getLocalizedText(data.cta.label, language)}
        </Link>
      </div>
    </section>
  );
}
