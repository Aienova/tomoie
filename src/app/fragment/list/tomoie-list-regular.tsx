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

interface ListItem {
  title: LocalizedText;
  description: LocalizedText;
  image?: string;
  /** Page this item's "Learn more" link points to — rendered automatically at the end of the description. */
  url?: string;
}

const LEARN_MORE_LABEL: LocalizedText = {
  fr: "En savoir plus",
  en: "Learn more",
  es: "Saber más",
  de: "Mehr erfahren",
  it: "Scopri di più",
  pt: "Saiba mais",
  nl: "Meer weten"
};

interface TomoieListRegularData extends PageStructureEntry {
  title: LocalizedText;
  description: LocalizedText;
  items: ListItem[];
  cta: {
    label: LocalizedText;
    url: string;
  };
}

/**
 * Renders the TomoieListRegular component: a title, an intro text, then a data-driven list of
 * rows (photo + h3 + description) and a CTA — the number of rows comes entirely from data.items.
 */
export default function TomoieListRegular({ data }: FragmentProps<TomoieListRegularData>) {
  const { language } = useLanguage();

  return (
    <section className="tomoie-list-regular" style={getBackgroundStyle(data)}>
      <div className="tomoie-list-regular-inner">
        <h2>{getLocalizedText(data.title, language)}</h2>
        <p className="tomoie-list-regular-intro">{getLocalizedText(data.description, language)}</p>

        <ul className="tomoie-list-regular-list">
          {data.items.map((item, index) => (
            <li className="tomoie-list-regular-item" key={index}>
              <div className="tomoie-list-regular-item-media">
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={withBasePath(item.image)} alt="" className="tomoie-list-regular-item-image" />
                ) : (
                  <div className="tomoie-list-regular-item-placeholder" aria-hidden="true">
                    <i className="fa fa-picture-o" aria-hidden="true" />
                  </div>
                )}
              </div>
              <div className="tomoie-list-regular-item-content">
                <h3>{getLocalizedText(item.title, language)}</h3>
                <p>
                  {getLocalizedText(item.description, language)}
                  {item.url ? (
                    <>
                      {" "}
                      <Link href={item.url} className="tomoie-list-regular-item-more">
                        {getLocalizedText(LEARN_MORE_LABEL, language)}
                      </Link>
                    </>
                  ) : null}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <Link href={data.cta.url} className="tomoie-cta-button">
          {getLocalizedText(data.cta.label, language)}
        </Link>
      </div>
    </section>
  );
}
