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

interface StepItem {
  title: LocalizedText;
  description: LocalizedText;
  /** Small label above the title ("PHASE 1"...) — replaces the number bubble's role as a kicker. */
  kicker?: LocalizedText;
}

interface TomoieStepsData extends PageStructureEntry {
  title: LocalizedText;
  description?: LocalizedText;
  items: StepItem[];
  /** "timeline" links the steps with a line on one row (≤ 5 steps); "grid" lays them out 3 per row. */
  layout?: "timeline" | "grid";
  note?: LocalizedText;
  cta?: {
    label: LocalizedText;
    url: string;
  };
}

/**
 * Renders the TomoieSteps component: numbered steps in the logo's color order — the "Collecter →
 * Accompagner" value chain, the three user journeys and the roadmap of the project deck.
 */
export default function TomoieSteps({ data }: FragmentProps<TomoieStepsData>) {
  const { language } = useLanguage();

  return (
    <section className="tomoie-steps" style={getBackgroundStyle(data)}>
      <div className="tomoie-steps-inner">
        <h2>{getLocalizedText(data.title, language)}</h2>
        {data.description ? <p className="tomoie-simulator-intro">{getLocalizedText(data.description, language)}</p> : null}

        <ol className={`tomoie-steps-list is-${data.layout ?? "grid"}`}>
          {data.items.map((item, index) => (
            <li key={index} className={`tomoie-step is-step-${(index % 6) + 1}`}>
              <span className="tomoie-step-number">{index + 1}</span>
              {item.kicker ? <span className="tomoie-step-kicker">{getLocalizedText(item.kicker, language)}</span> : null}
              <h3>{getLocalizedText(item.title, language)}</h3>
              <p>{getLocalizedText(item.description, language)}</p>
            </li>
          ))}
        </ol>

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
