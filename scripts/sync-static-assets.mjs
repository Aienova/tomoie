import { cpSync, existsSync, rmSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();

/** Source folders under src/app that fragments reference by public URL (e.g. "/src/app/media/...",
 * "/src/app/data/articles/...") — mirrored as-is into public/ so those paths resolve as static files. */
const SYNCED_FOLDERS = [
  ["src", "app", "media"],
  ["src", "app", "data", "articles"]
];

for (const segments of SYNCED_FOLDERS) {
  const source = join(root, ...segments);
  const destination = join(root, "public", ...segments);

  if (!existsSync(source)) continue;

  rmSync(destination, { recursive: true, force: true });
  cpSync(source, destination, { recursive: true });
}
