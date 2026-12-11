import Tomoie404 from "@/app/fragment/text-image/tomoie-404";

/**
 * Next.js's special not-found page — rendered for any URL that doesn't match a page in pages.json
 * (the catch-all route in src/app/[[...slug]]/page.tsx sets dynamicParams = false), and exported as
 * the static 404.html file for the production build (see public/.htaccess's ErrorDocument directive,
 * which points the actual web server at it too).
 */
export default function NotFound() {
  return (
    <main>
      <Tomoie404 />
    </main>
  );
}
