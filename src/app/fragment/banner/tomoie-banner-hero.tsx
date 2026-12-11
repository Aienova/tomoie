"use client";

import Image from "next/image";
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

interface HeroLink {
  label: LocalizedText;
  url: string;
  icon?: string;
}

interface TomoieBannerHeroData extends PageStructureEntry {
  logo: string;
  /** The page's h1. */
  headline: LocalizedText;
  /** Background photos crossfaded one after another — defaults to [] (sky gradient only). */
  images?: string[];
  /** Milliseconds each background photo stays before the next one fades in — defaults to 7000. */
  imageDuration?: number;
  /** Milliseconds each tagline stays on screen — defaults to 5000. */
  slideDuration?: number;
  /** Photo opacity at full visibility (0–1) — defaults to 0.22. */
  imageOpacity?: number;
  slides: LocalizedText[];
  /** First one is the primary (gradient) button, the others secondary. */
  ctas?: HeroLink[];
  /** Short reassurance chips under the buttons. */
  chips?: Array<{ icon: string; label: LocalizedText }>;
  scrollHintLabel: LocalizedText;
}

const DEFAULT_SLIDE_DURATION_MS = 5000;
const DEFAULT_IMAGE_DURATION_MS = 7000;
const DEFAULT_IMAGE_OPACITY = 0.22;
const IMAGE_FADE_DISTANCE_PX = 500;

/**
 * Renders the TomoieBannerHero component: the home page hero — logo, h1, a rotating tagline,
 * two calls-to-action (simulate / find a pro), reassurance chips, and background photos
 * crossfading under the sky gradient, fading out as the visitor scrolls away.
 */
export default function TomoieBannerHero({ data }: FragmentProps<TomoieBannerHeroData>) {
  const { language } = useLanguage();
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeImage, setActiveImage] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const mediaRef = useRef<HTMLDivElement | null>(null);

  const images = data.images ?? [];
  const imageOpacity = data.imageOpacity ?? DEFAULT_IMAGE_OPACITY;

  useEffect(() => {
    const interval = window.setInterval(
      () => setActiveSlide((index) => (index + 1) % data.slides.length),
      data.slideDuration ?? DEFAULT_SLIDE_DURATION_MS
    );
    return () => window.clearInterval(interval);
  }, [data.slides.length, data.slideDuration]);

  useEffect(() => {
    if (images.length < 2) return;
    const interval = window.setInterval(
      () => setActiveImage((index) => (index + 1) % images.length),
      data.imageDuration ?? DEFAULT_IMAGE_DURATION_MS
    );
    return () => window.clearInterval(interval);
  }, [images.length, data.imageDuration]);

  useEffect(() => {
    if (images.length === 0) return;
    let ticking = false;
    const applyFade = () => {
      ticking = false;
      const section = sectionRef.current;
      const media = mediaRef.current;
      if (!section || !media) return;
      const { bottom } = section.getBoundingClientRect();
      media.style.opacity = String(imageOpacity * Math.min(Math.max(bottom / IMAGE_FADE_DISTANCE_PX, 0), 1));
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(applyFade);
    };
    applyFade();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [images.length, imageOpacity]);

  return (
    <section className="tomoie-banner-hero" ref={sectionRef} style={getBackgroundStyle(data)}>
      {images.length > 0 ? (
        <div className="tomoie-banner-hero-media" ref={mediaRef} aria-hidden="true">
          {images.map((src, index) => (
            <span
              key={src}
              className={`tomoie-banner-hero-image${index === activeImage ? " is-front" : ""}`}
              style={{ backgroundImage: `url(${withBasePath(src)})` }}
            />
          ))}
        </div>
      ) : null}

      <div className="tomoie-banner-hero-content">
        <Image src={withBasePath(data.logo)} alt="Tomoie" width={1275} height={943} priority />
        <h1>{getLocalizedText(data.headline, language)}</h1>

        <div className="tomoie-banner-hero-carousel" aria-live="polite">
          <p key={activeSlide}>{getLocalizedText(data.slides[activeSlide], language)}</p>
        </div>

        {data.ctas && data.ctas.length > 0 ? (
          <div className="tomoie-banner-hero-ctas">
            {data.ctas.map((cta, index) => (
              <Link key={cta.url} href={cta.url} className={index === 0 ? "tomoie-cta-button" : "tomoie-secondary-button"}>
                {cta.icon ? <i className={cta.icon} aria-hidden="true" /> : null}
                {getLocalizedText(cta.label, language)}
              </Link>
            ))}
          </div>
        ) : null}

        {data.chips && data.chips.length > 0 ? (
          <ul className="tomoie-banner-hero-chips">
            {data.chips.map((chip, index) => (
              <li key={index}>
                <i className={chip.icon} aria-hidden="true" /> {getLocalizedText(chip.label, language)}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <button
        type="button"
        className="tomoie-banner-hero-scroll-hint"
        onClick={() => window.scrollBy({ top: window.innerHeight, behavior: "smooth" })}
      >
        <span>{getLocalizedText(data.scrollHintLabel, language)}</span>
        <i className="fa fa-chevron-down tomoie-banner-hero-scroll-hint__icon" aria-hidden="true" />
      </button>
    </section>
  );
}
