// Serves the static export (out/) locally, the way the production Apache host does:
// "/page" and "/page/" both resolve to out/page/index.html, unknown URLs get out/404.html.
// `next start` cannot be used: next.config.ts sets output: "export", so there is no Next server.
// Usage: `npm run start` (after `npm run build`). Port: PORT env var, default 3000.

import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";

const root = join(process.cwd(), "out");
const port = Number(process.env.PORT) || 3000;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".mp4": "video/mp4"
};

if (!existsSync(root)) {
  console.error('No "out" folder: run `npm run build` first.');
  process.exit(1);
}

function resolveFile(urlPath) {
  const safePath = normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, "");
  const candidate = join(root, safePath);
  if (!candidate.startsWith(root)) return null;
  if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  const index = join(candidate, "index.html");
  if (existsSync(index)) return index;
  return null;
}

createServer((request, response) => {
  const urlPath = (request.url ?? "/").split("?")[0];
  const file = resolveFile(urlPath);

  // Mirror trailingSlash: true — "/annuaire" redirects to "/annuaire/".
  if (file && file.endsWith("index.html") && !urlPath.endsWith("/")) {
    response.writeHead(308, { Location: `${urlPath}/` });
    response.end();
    return;
  }

  const target = file ?? join(root, "404.html");
  response.writeHead(file ? 200 : 404, { "Content-Type": TYPES[extname(target)] ?? "application/octet-stream" });
  response.end(readFileSync(target));
}).listen(port, () => {
  console.log(`Tomoie (static export) → http://localhost:${port}`);
});
