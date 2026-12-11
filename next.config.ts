import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  output: "export",
  // Sub-path the site is served under. Empty for its own domain (Apache, the default build);
  // "/tomoie" for GitHub Pages (https://aienova.github.io/tomoie/), set by the deploy workflow.
  // Raw asset URLs follow the same value through withBasePath() in router.tsx.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  // Exports every page as <page>/index.html instead of a flat <page>.html file — this is what lets
  // Apache (or any static host) serve both "/<page>" and "/<page>/" natively, the standard way it
  // already serves any directory with an index file, with zero custom .htaccess rewrite rules.
  // next/link already accounts for this automatically, so no href in the app needs to change.
  trailingSlash: true,
  images: {
    unoptimized: true
  }
};

export default nextConfig;
