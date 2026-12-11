"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/app/language-system";
import {
  getBackgroundStyle,
  getLocalizedText,
  type FragmentProps,
  type LocalizedText,
  type PageStructureEntry,
  withBasePath
} from "@/app/router";

interface TomoieTextImageRegularData extends PageStructureEntry {
  title: LocalizedText;
  description: LocalizedText;
  /** Which column the image sits in — "left" (the default) or "right", text taking the other one. */
  direction?: "left" | "right";
  /** Path to the section's image — a placeholder is shown until this is set. */
  image?: string | null;
  cta: {
    label: LocalizedText;
    url: string;
  };
}

/**
 * Renders the TomoieTextImageRegular component: a generic, reusable "image + text" block
 * (title, image placeholder, description, CTA) meant to be used across several pages. The image
 * and the text slide in from the right the first time the section enters the viewport.
 */
export default function TomoieTextImageRegular({ data }: FragmentProps<TomoieTextImageRegularData>) {
  const { language } = useLanguage();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIsRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="tomoie-text-image-regular" ref={sectionRef} style={getBackgroundStyle(data)}>
      <div className="tomoie-text-image-regular-inner">
        <h2>{getLocalizedText(data.title, language)}</h2>

        <div className={`tomoie-text-image-regular-grid${data.direction === "right" ? " is-reversed" : ""}`}>
          <div className={`tomoie-text-image-regular-media-reveal${isRevealed ? " is-visible" : ""}`}>
            <div className="tomoie-text-image-regular-media">
              {data.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={withBasePath(data.image)} alt="" className="tomoie-text-image-regular-image" />
              ) : (
                <div className="tomoie-text-image-regular-placeholder" aria-hidden="true">
                  <i className="fa fa-picture-o" aria-hidden="true" />
                </div>
              )}
            </div>
          </div>

          <div className={`tomoie-text-image-regular-text${isRevealed ? " is-visible" : ""}`}>
            <p>{getLocalizedText(data.description, language)}</p>
            <Link href={data.cta.url} className="tomoie-cta-button">
              {getLocalizedText(data.cta.label, language)}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
