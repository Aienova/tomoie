"use client";

import Link from "next/link";
import footerData from "@/app/data/footer.json";
import websiteData from "@/app/data/website.json";
import { useLanguage } from "@/app/language-system";
import { getLocalizedText, type LocalizedText, withBasePath } from "@/app/router";

interface FooterLink {
  label: LocalizedText;
  url: string;
}

interface FooterColumn {
  title: LocalizedText;
  links: FooterLink[];
}

const footer = footerData as { columns: FooterColumn[]; copyrightSuffix: LocalizedText };

/** Maps a website.json socialMedia key to its Font Awesome brand icon — unknown keys fall back to a generic globe. */
const SOCIAL_ICON_CLASSES: Record<string, string> = {
  linkedin: "fa-linkedin",
  twitter: "fa-twitter",
  facebook: "fa-facebook",
  instagram: "fa-instagram",
  youtube: "fa-youtube"
};

/**
 * Renders the TomoieFooter component: a site-wide footer (rendered once in layout.tsx, like the
 * menu) that always stays dark navy regardless of the active light/dark scheme. Its decorative
 * curved top border is drawn with an inline SVG. Social links come dynamically from
 * website.json's socialMedia object — no fixed count or fixed set of networks.
 */
export default function TomoieFooter() {
  const { language } = useLanguage();
  const socialEntries = Object.entries(websiteData.socialMedia ?? {});
  const year = new Date().getFullYear();

  return (
    <footer className="tomoie-footer">
      <svg
        className="tomoie-footer-divider"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path className="tomoie-footer-divider-ring is-outer" d="M0,-28 C360,72 1080,72 1440,-28" fill="none" />
        <path className="tomoie-footer-divider-ring is-inner" d="M0,-14 C360,86 1080,86 1440,-14" fill="none" />
        <path className="tomoie-footer-divider-fill" d="M0,0 C360,100 1080,100 1440,0 L1440,120 L0,120 Z" />
      </svg>

      <div className="tomoie-footer-body">
        <div className="tomoie-footer-content">
          <div className="tomoie-footer-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={withBasePath(websiteData.logo)} alt="Tomoie" className="tomoie-footer-logo" />

            {socialEntries.length > 0 ? (
              <div className="tomoie-footer-social">
                {socialEntries.map(([network, url]) => (
                  <a
                    key={network}
                    href={url as string}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={network}
                    className="tomoie-footer-social-link"
                  >
                    <i className={`fa ${SOCIAL_ICON_CLASSES[network] ?? "fa-globe"}`} aria-hidden="true" />
                  </a>
                ))}
              </div>
            ) : null}

            <div className="tomoie-footer-contact">
              <a href={`mailto:${websiteData.contact.email}`}>
                <i className="fa fa-envelope" aria-hidden="true" />
                {websiteData.contact.email}
              </a>
              <a href={`tel:${websiteData.contact.phone.replace(/\s+/g, "")}`}>
                <i className="fa fa-phone" aria-hidden="true" />
                {websiteData.contact.phone}
              </a>
            </div>
          </div>

          <div className="tomoie-footer-columns">
            {footer.columns.map((column, columnIndex) => (
              <div className="tomoie-footer-column" key={columnIndex}>
                <h4>{getLocalizedText(column.title, language)}</h4>
                <ul>
                  {column.links.map((link, linkIndex) => (
                    <li key={linkIndex}>
                      <Link href={link.url}>{getLocalizedText(link.label, language)}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="tomoie-footer-bottom">
          <p>
            © {year} {getLocalizedText(footer.copyrightSuffix, language)}
          </p>
        </div>
      </div>
    </footer>
  );
}
