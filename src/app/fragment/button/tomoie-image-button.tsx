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

interface TomoieImageButtonData extends PageStructureEntry {
  image?: string;
  button: {
    label: LocalizedText;
    url: string;
  };
}

/** Renders the TomoieImageButton component: an image (placeholder for now) with a CTA button overlaid on top of it. */
export default function TomoieImageButton({ data }: FragmentProps<TomoieImageButtonData>) {
  const { language } = useLanguage();

  return (
    <div className="tomoie-image-button" style={getBackgroundStyle(data)}>
      {data.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={withBasePath(data.image)} alt="" className="tomoie-image-button-image" />
      ) : (
        <div className="tomoie-image-button-placeholder" aria-hidden="true">
          <i className="fa fa-picture-o" aria-hidden="true" />
        </div>
      )}

      <Link href={data.button.url} className="tomoie-cta-button tomoie-image-button-cta">
        {getLocalizedText(data.button.label, language)}
      </Link>
    </div>
  );
}
