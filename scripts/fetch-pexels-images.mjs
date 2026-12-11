// One-off script: downloads the free stock photos the Tomoie site uses from the Pexels API
// (https://www.pexels.com/api/) and saves them under src/app/media/images/pexels/<key>.jpg, so the
// site ships them like any other bundled asset — no runtime dependency on Pexels, no hotlinking.
// Photographer credits are written to src/app/media/images/pexels/credits.json.
//
// Run manually: `PEXELS_API_KEY=... node scripts/fetch-pexels-images.mjs` (or put the key in
// .env.local). Safe to re-run — already-downloaded files are skipped.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const outputDir = join(root, "src", "app", "media", "images", "pexels");
const creditsPath = join(outputDir, "credits.json");

function readApiKey() {
  if (process.env.PEXELS_API_KEY) return process.env.PEXELS_API_KEY;
  const envPath = join(root, ".env.local");
  if (!existsSync(envPath)) return null;
  const match = readFileSync(envPath, "utf8").match(/^PEXELS_API_KEY=(.+)$/m);
  return match ? match[1].trim() : null;
}

/** key → Pexels search query. The key is the file name the site's JSON data refers to. */
const IMAGES = {
  "house-solar-roof": "house with solar panels roof",
  "attic-insulation": "attic insulation",
  "wall-insulation": "facade plastering worker scaffolding",
  "window-installation": "window installation house",
  "heat-pump": "heat pump outdoor unit",
  "ventilation": "air vent ceiling",
  "solar-panels": "solar panels installation roof worker",
  "new-construction": "house construction site frame",
  "renovation-worker": "construction worker renovation house",
  "architect-plans": "architect house blueprint",
  "family-home": "family new home keys",
  "thermal-imaging": "home inspector clipboard house",
  "energy-bill": "electricity bill calculator",
  "building-materials": "building materials",
  "craftsman": "carpenter craftsman workshop",
  "contractor-handshake": "contractor handshake",
  "eco-house": "modern eco house wood",
  "old-stone-house": "old stone house countryside",
  "apartment-facade": "apartment building facade",
  "lumber-yard": "lumber yard warehouse",
  "project-planning": "construction project planning laptop",
  "radiator-thermostat": "radiator thermostat",
  "pellet-stove": "wood stove fire home",
  "window-condensation": "condensation window",
  "summer-heat": "hot summer sun house",
  "loan-documents": "mortgage documents house keys",
  "france-landscape": "french village aerial",
  "team-meeting": "team meeting office architecture",
  "insulation-materials": "insulation wool roll",
  "roof-renovation": "roofer roof renovation"
};

async function searchPhoto(apiKey, query) {
  const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=1&orientation=landscape`;
  const response = await fetch(url, { headers: { Authorization: apiKey } });
  if (!response.ok) throw new Error(`Pexels search failed (${response.status}) for "${query}"`);
  const json = await response.json();
  return json.photos?.[0] ?? null;
}

async function main() {
  const apiKey = readApiKey();
  if (!apiKey) {
    console.error("PEXELS_API_KEY missing (env var or .env.local).");
    process.exit(1);
  }

  mkdirSync(outputDir, { recursive: true });
  const credits = existsSync(creditsPath) ? JSON.parse(readFileSync(creditsPath, "utf8")) : {};

  for (const [key, query] of Object.entries(IMAGES)) {
    const filePath = join(outputDir, `${key}.jpg`);
    if (existsSync(filePath)) continue;

    try {
      const photo = await searchPhoto(apiKey, query);
      if (!photo) {
        console.warn(`No result for ${key} ("${query}")`);
        continue;
      }
      const imageResponse = await fetch(photo.src.large);
      if (!imageResponse.ok) throw new Error(`download failed (${imageResponse.status})`);
      writeFileSync(filePath, Buffer.from(await imageResponse.arrayBuffer()));
      credits[key] = { photographer: photo.photographer, url: photo.url };
      console.log(`✓ ${key}`);
    } catch (error) {
      console.warn(`✗ ${key}: ${error.message}`);
    }
  }

  writeFileSync(creditsPath, `${JSON.stringify(credits, null, 2)}\n`);
}

main();
