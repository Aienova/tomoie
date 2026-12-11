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

type AccentColor = "blue" | "cyan" | "teal" | "sun" | "orange" | "red";

interface CardItem {
  title: LocalizedText;
  description: LocalizedText;
  /** Font Awesome class shown above the title. */
  icon?: string;
  /** Left accent bar color — the six colors of the Tomoie logo; cycles through them when unset. */
  color?: AccentColor;
  /** A big figure shown instead of the icon (key numbers, "1", "25 %"...). */
  figure?: string;
  url?: string;
}

interface TomoieCardGridData extends PageStructureEntry {
  title?: LocalizedText;
  description?: LocalizedText;
  items: CardItem[];
  /** Max cards per row on wide screens — defaults to 3. */
  columns?: 2 | 3 | 4;
  /** Emphasized closing sentence under the cards (the deck's "key takeaway" line). */
  note?: LocalizedText;
  cta?: {
    label: LocalizedText;
    url: string;
  };
}

const COLORS: AccentColor[] = ["blue", "cyan", "teal", "sun", "orange", "red"];

/**
 * Renders the TomoieCardGrid component: the deck's signature card — a rounded panel with a colored
 * accent bar on its left edge, an optional icon or key figure, a title and a short text. Used for
 * audiences, pain points, trust principles, KPIs... any short list of parallel ideas.
 */
export default function TomoieCardGrid({ data }: FragmentProps<TomoieCardGridData>) {
  const { language } = useLanguage();

  return (
    <section className="tomoie-card-grid" style={getBackgroundStyle(data)}>
      <div className="tomoie-card-grid-inner">
        {data.title ? <h2>{getLocalizedText(data.title, language)}</h2> : null}
        {data.description ? <p className="tomoie-simulator-intro">{getLocalizedText(data.description, language)}</p> : null}

        <ul className={`tomoie-card-grid-list is-cols-${data.columns ?? 3}`}>
          {data.items.map((item, index) => {
            const color = item.color ?? COLORS[index % COLORS.length];
            const content = (
              <>
                {item.figure ? (
                  <span className="tomoie-card-figure">{item.figure}</span>
                ) : item.icon ? (
                  <span className="tomoie-card-icon" aria-hidden="true">
                    <i className={item.icon} />
                  </span>
                ) : null}
                <h3>{getLocalizedText(item.title, language)}</h3>
                <p>{getLocalizedText(item.description, language)}</p>
                {item.url ? <i className="fa fa-arrow-right tomoie-card-arrow" aria-hidden="true" /> : null}
              </>
            );
            return (
              <li key={index} className={`tomoie-card is-${color}`}>
                {item.url ? <Link href={item.url}>{content}</Link> : <div>{content}</div>}
              </li>
            );
          })}
        </ul>

        {data.note ? <p className="tomoie-card-grid-note">{getLocalizedText(data.note, language)}</p> : null}

        {data.cta ? (
          <Link href={data.cta.url} className="tomoie-cta-button">
            {getLocalizedText(data.cta.label, language)}
          </Link>
        ) : null}
      </div>
    </section>
  );
}
