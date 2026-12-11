import type { Metadata } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "@fortawesome/fontawesome-free/css/v4-shims.min.css";
import websiteData from "@/app/data/website.json";
import TomoieMenu from "@/app/fragment/header/menu";
import TomoieSearchBar from "@/app/fragment/header/search-bar";
import LanguageSelector from "@/app/fragment/header/language-selector";
import HeaderCta from "@/app/fragment/header/header-cta";
import DarkLightMode from "@/app/fragment/header/dark-light-mode";
import TomoieBreadcrumbTrail from "@/app/fragment/header/breadcrumb-trail";
import DocumentMetadataSync from "@/app/fragment/header/document-metadata-sync";
import TomoieFooter from "@/app/fragment/footer/tomoie-footer";
import GdprBar from "@/app/fragment/footer/gdpr-bar";
import { darkLightBootstrapSource, DarkLightProvider } from "@/app/dark-light-system";
import { GdprCookieProvider } from "@/app/gdpr-cookie-system";
import { LanguageProvider } from "@/app/language-system";
import { getLocalizedText } from "@/app/router";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: websiteData.title,
    template: `%s · ${websiteData.title}`
  },
  description: getLocalizedText(websiteData.description, websiteData.defaultLanguage)
};

/** Renders the RootLayout component. */
export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    // suppressHydrationWarning: the inline bootstrap script below sets data-color-scheme/style on
    // <html> before React hydrates (to avoid a flash of the wrong theme) — a benign, expected
    // mismatch with the server-rendered markup that this prop tells React not to warn about.
    <html lang={websiteData.defaultLanguage} suppressHydrationWarning>
      <body>
        <Script id="tomoie-theme-bootstrap" strategy="beforeInteractive">
          {darkLightBootstrapSource}
        </Script>
        <div className="tomoie-sky-background" aria-hidden="true">
          <span className="tomoie-sky-glow is-primary" />
          <span className="tomoie-sky-glow is-secondary" />
          <span className="tomoie-sky-glow is-tertiary" />
          <span className="tomoie-sky-orbit is-one" />
          <span className="tomoie-sky-orbit is-two" />
        </div>
        <DarkLightProvider>
          <LanguageProvider>
            <GdprCookieProvider>
              <DocumentMetadataSync />
              <TomoieMenu logo={websiteData.logo} />
              <TomoieSearchBar />
              <div className="tomoie-header-controls">
                <DarkLightMode />
                <LanguageSelector />
                <HeaderCta />
              </div>
              <TomoieBreadcrumbTrail />
              {children}
              <TomoieFooter />
              <GdprBar />
            </GdprCookieProvider>
          </LanguageProvider>
        </DarkLightProvider>
      </body>
    </html>
  );
}
