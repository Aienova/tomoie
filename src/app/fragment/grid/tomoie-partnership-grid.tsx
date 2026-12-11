"use client";

import { useLanguage } from "@/app/language-system";
import {
  getBackgroundStyle,
  getLocalizedText,
  type FragmentProps,
  type LocalizedText,
  type PageStructureEntry,
  withBasePath
} from "@/app/router";

interface Partner {
  name: LocalizedText;
  logo?: string | null;
  url?: string | null;
}

interface TomoiePartnershipGridData extends PageStructureEntry {
  title: LocalizedText;
  description: LocalizedText;
  partners: Partner[];
}

/**
 * Renders the TomoiePartnershipGrid component: a title, an intro text, and a grid of partner
 * logos (placeholder until provided) — 3 or 4 per row depending on viewport width, never more.
 */
export default function TomoiePartnershipGrid({ data }: FragmentProps<TomoiePartnershipGridData>) {
  const { language } = useLanguage();

  return (
    <section className="tomoie-partnership-grid" style={getBackgroundStyle(data)}>
      <div className="tomoie-partnership-grid-inner">
        <h2>{getLocalizedText(data.title, language)}</h2>
        <p className="tomoie-partnership-grid-intro">{getLocalizedText(data.description, language)}</p>

        <div className="tomoie-partnership-grid-grid">
          {data.partners.map((partner, index) => {
            const name = getLocalizedText(partner.name, language);
            const content = (
              <>
                {partner.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={withBasePath(partner.logo)} alt={name} className="tomoie-partnership-grid-card-logo" />
                ) : (
                  <div className="tomoie-partnership-grid-card-placeholder" aria-hidden="true">
                    <i className="fa fa-handshake-o" aria-hidden="true" />
                  </div>
                )}
                <span>{name}</span>
              </>
            );

            return partner.url ? (
              <a
                href={partner.url}
                target="_blank"
                rel="noopener noreferrer"
                className="tomoie-partnership-grid-card"
                key={index}
              >
                {content}
              </a>
            ) : (
              <div className="tomoie-partnership-grid-card" key={index}>
                {content}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
