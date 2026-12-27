#!/usr/bin/env node
/**
 * VÉLORA product generator.
 * Adds one perfume to lib/products.ts in the existing format, writes a fixed
 * bottle-image prompt, and (optionally) prepares a standard 800x1000 WebP.
 * No new dependencies: uses sharp if already installed, otherwise ffmpeg.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_FEATURES = ["Long-lasting", "Premium glass bottle", "Fine mist spray", "Gift-ready box"];
const FAMILY_DEFAULTS = {
  Amber: { color: "#d98a3d", season: ["Autumn", "Winter"], occasion: ["Evening", "Special occasions"], longevity: "Approx. 8 hours", longevityHours: 8, sillage: "Strong", projection: 85, strength: 4 },
  Oud: { color: "#4a2c1c", season: ["Autumn", "Winter"], occasion: ["Evening", "Special occasions"], longevity: "Approx. 10 hours", longevityHours: 10, sillage: "Very strong", projection: 92, strength: 5 },
  Fresh: { color: "#b9c25e", season: ["Spring", "Summer"], occasion: ["Daytime", "Office"], longevity: "Approx. 6–8 hours", longevityHours: 7, sillage: "Moderate to strong", projection: 72, strength: 3 },
  Floral: { color: "#e5a9b4", season: ["Spring", "Summer"], occasion: ["Daytime", "Evening"], longevity: "Approx. 8 hours", longevityHours: 8, sillage: "Moderate to strong", projection: 80, strength: 4 },
  Musk: { color: "#c9b18c", season: ["All year"], occasion: ["Daytime", "Evening"], longevity: "Approx. 8 hours", longevityHours: 8, sillage: "Moderate", projection: 68, strength: 3 },
};

function usage() {
  console.log(`VÉLORA new product generator

Usage:
  node scripts/new-product.mjs --name "Rose Noir" --type "Warm Floral" --family Floral \\
    --top "Bergamot, Pink Pepper" --heart "Rose, Peony" --base "Musk, Sandalwood" [--dry-run]

Options:
  --input <file.json>     Read product fields from a JSON file (CLI flags override it)
  --name <text>           Product name (required)
  --type <text>           Fragrance type, e.g. "Warm Amber" (required; alias --fragrance-type)
  --family <text>         Amber | Oud | Fresh | Floral | Musk (required)
  --top/--heart/--base    Notes, comma separated (all required)
  --price <number>        50ml price; 30ml/100ml are derived from it
  --prices <a,b,c>        Exact 30ml,50ml,100ml prices
  --desc <text>           Description (auto-written from notes if omitted)
  --color <#hex> --badge <text> --gender <text> --concentration <text>
  --season <a,b> --occasion <a,b> --pairs <slug,slug>
  --image <path>          Source image; saved as public/images-v3/<slug>.webp (800x1000)
  --dry-run               Preview only, write nothing
  --help                  This help
`);
}

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dry-run") out.dryRun = true;
    else if (a === "--help" || a === "-h") out.help = true;
    else if (a.startsWith("--")) {
      const key = a.slice(2).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      const val = argv[++i];
      if (val === undefined || val.startsWith("--")) throw new Error(`Missing value for ${a}`);
      out[key] = val;
    } else throw new Error(`Unknown argument: ${a}`);
  }
  return out;
}

const slugify = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const list = (v) => (Array.isArray(v) ? v : String(v ?? "").split(",")).map((x) => String(x).trim()).filter(Boolean);
const firstNote = (v) => list(v)[0] ?? "";
const q = (v) => JSON.stringify(String(v));
const qList = (v) => `[${list(v).map(q).join(", ")}]`;

function fail(msg) { console.error(`Error: ${msg}`); process.exit(1); }

function buildProduct(input, existing) {
  const name = String(input.name ?? "").trim();
  const fragranceType = String(input.type ?? input.fragranceType ?? "").trim();
  const family = String(input.family ?? "").trim();
  const top = String(input.top ?? "").trim(), heart = String(input.heart ?? "").trim(), base = String(input.base ?? "").trim();
  for (const [k, v] of [["name", name], ["type", fragranceType], ["family", family], ["top", top], ["heart", heart], ["base", base]])
    if (!v) fail(`--${k} is required`);
  if (!FAMILY_DEFAULTS[family]) fail(`family must be one of: ${Object.keys(FAMILY_DEFAULTS).join(", ")}`);
  const slug = slugify(input.slug || name);
  if (!slug) fail("could not make a slug from name");
  if (existing.slugs.includes(slug)) fail(`duplicate slug "${slug}" already in catalogue`);
  const next = Math.max(0, ...existing.codes.map((c) => parseInt(c.replace("VLR-", ""), 10) || 0)) + 1;
  const code = String(input.code || `VLR-${String(next).padStart(2, "0")}`).trim();
  if (!/^VLR-\d{2,}$/.test(code)) fail(`code must look like VLR-09, got "${code}"`);
  if (existing.codes.includes(code)) fail(`duplicate code "${code}" already in catalogue`);

  let prices;
  if (input.prices) {
    const p = list(input.prices).map(Number);
    if (p.length !== 3 || p.some((n) => !Number.isFinite(n) || n <= 0)) fail("--prices must be three positive numbers: 30ml,50ml,100ml");
    prices = { 30: p[0], 50: p[1], 100: p[2] };
  } else if (input.price) {
    const p50 = Number(input.price);
    if (!Number.isFinite(p50) || p50 <= 0) fail("--price must be a positive number (50ml price)");
    const round50 = (n) => Math.round(n / 50) * 50 - 50 > 0 ? Math.round(n / 50) * 50 - 50 : Math.round(n);
    prices = { 30: round50(p50 * 0.66), 50: p50, 100: round50(p50 * 1.45) };
  } else prices = { 30: 4950, 50: 7450, 100: 10950 };

  const d = FAMILY_DEFAULTS[family];
  const pairs = list(input.pairs);
  for (const p of pairs) if (!existing.slugs.includes(p)) fail(`pairs slug "${p}" does not exist in catalogue`);
  return {
    slug, code, fragranceType, features: list(input.features).length ? list(input.features) : DEFAULT_FEATURES,
    name, family, img: `/images-v3/${slug}.webp`,
    color: String(input.color || d.color),
    notes: `${firstNote(top)} · ${firstNote(heart)} · ${firstNote(base)}`,
    top, heart, base,
    desc: String(input.desc || input.description || `${name} opens with ${top.toLowerCase()}, blooms into ${heart.toLowerCase()}, and settles on ${base.toLowerCase()}. A ${fragranceType.toLowerCase()} signature composed for the house of VÉLORA.`),
    prices, badge: String(input.badge ?? "New"), pairs,
    gender: String(input.gender || "Unisex"),
    concentration: String(input.concentration || "Eau de Parfum"),
    season: list(input.season).length ? list(input.season) : d.season,
    occasion: list(input.occasion).length ? list(input.occasion) : d.occasion,
    longevity: String(input.longevity || d.longevity),
    longevityHours: Number(input.longevityHours || d.longevityHours),
    sillage: String(input.sillage || d.sillage),
    projection: Number(input.projection || d.projection),
    strength: Number(input.strength || d.strength),
    rating: Number(input.rating || 0), reviews: Number(input.reviews || 0),
  };
}

function productLine(p) {
  return `  { slug: ${q(p.slug)}, code: ${q(p.code)}, fragranceType: ${q(p.fragranceType)}, features: ${qList(p.features)}, name: ${q(p.name)}, family: ${q(p.family)}, img: ${q(p.img)}, color: ${q(p.color)}, notes: ${q(p.notes)}, top: ${q(p.top)}, heart: ${q(p.heart)}, base: ${q(p.base)}, desc: ${q(p.desc)}, prices: { 30: ${p.prices[30]}, 50: ${p.prices[50]}, 100: ${p.prices[100]} }, badge: ${q(p.badge)}, pairs: ${qList(p.pairs)}, gender: ${q(p.gender)}, concentration: ${q(p.concentration)}, season: ${qList(p.season)}, occasion: ${qList(p.occasion)}, longevity: ${q(p.longevity)}, longevityHours: ${p.longevityHours}, sillage: ${q(p.sillage)}, projection: ${p.projection}, strength: ${p.strength}, rating: ${p.rating}, reviews: ${p.reviews} },`;
}

function imagePrompt(p) {
  return `Photorealistic luxury perfume product photograph, 4:5 portrait, shot on a full-frame camera with an 85mm lens, ultra sharp, premium advertising quality. One identical VÉLORA glass perfume bottle, same bottle design, size and position in every product photo, thick clear glass with realistic reflections and refraction, visible fine-mist spray nozzle under a brushed-gold cap with fine vertical brushing, clean cream label with crisp printed text. Label text exactly: "VÉLORA" on the first line and "${p.name}" below it — correct spelling VÉLORA with É, never VÉLÔRA, no other text, no gibberish letters. Plain white seamless studio background, soft diffused studio lighting with a gentle gradient, realistic soft shadow under the bottle, subtle gold reflections, bottle centred with generous white margin, colour-accurate, no over-saturation. Fragrance mood: ${p.fragranceType}; notes ${p.top} / ${p.heart} / ${p.base} (mood only — no fruit, flowers, props or ingredients in the image). No people, no hands, no box, no watermark, no extra bottles, no cartoon or CGI look.`;
}

async function prepareImage(src, dest) {
  if (!existsSync(src)) fail(`image not found: ${src}`);
  mkdirSync(dirname(dest), { recursive: true });
  try {
    const sharp = (await import("sharp")).default;
    const meta = await sharp(src).metadata();
    if (!meta.width || !meta.height) fail("could not read image dimensions");
    console.log(`Source image: ${meta.width}x${meta.height} (${(meta.width / meta.height).toFixed(2)} aspect; target 4:5 = 0.80, centre-crop applied)`);
    await sharp(src).resize(800, 1000, { fit: "cover", position: "centre" }).webp({ quality: 72 }).toFile(dest);
  } catch (e) {
    if (String(e.message).startsWith("could not") || String(e.message).startsWith("image not")) throw e;
    console.log("sharp unavailable, using ffmpeg…");
    const probe = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", src], { encoding: "utf8" }).trim();
    console.log(`Source image: ${probe.replace(",", "x")} (target 800x1000, centre-crop applied)`);
    execFileSync("ffmpeg", ["-y", "-v", "error", "-i", src, "-vf", "crop='min(iw,ih*4/5)':'min(ih,iw*5/4)',scale=800:1000", "-c:v", "libwebp", "-quality", "72", dest]);
  }
  console.log(`Image saved: ${dest} (800x1000 WebP)`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) return usage();
  let input = {};
  if (args.input) input = JSON.parse(readFileSync(resolve(args.input), "utf8"));
  input = { ...input, ...args };
  const productsFile = resolve(input.productsFile || join(ROOT, "lib/products.ts"));
  const src = readFileSync(productsFile, "utf8");
  const existing = {
    slugs: [...src.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]),
    codes: [...src.matchAll(/code:\s*"(VLR-\d+)"/g)].map((m) => m[1]),
  };
  const product = buildProduct(input, existing);
  const line = productLine(product);
  const prompt = imagePrompt(product);
  const promptPath = join(ROOT, "scripts/prompts", `${product.slug}-image-prompt.txt`);
  const imageDest = resolve(input.imageOutDir || join(ROOT, "public/images-v3"), `${product.slug}.webp`);

  console.log(`\nNew product: ${product.name} (${product.code}, slug: ${product.slug})`);
  console.log(`Prices: 30ml Rs ${product.prices[30]} · 50ml Rs ${product.prices[50]} · 100ml Rs ${product.prices[100]}`);
  console.log(`Animation fields: color ${product.color} (bottle liquid/spray mist/card tint), family ${product.family} (scent-journey curve), top/heart/base notes (journey stages), longevityHours ${product.longevityHours}, img ${product.img} (floating card). Cap/nozzle/spray + floating work automatically.`);
  console.log(`\nCatalogue line:\n${line}\n\nImage prompt:\n${prompt}\n`);

  if (input.dryRun) { console.log("DRY RUN — nothing written."); return; }

  const marker = "\n];\n\nexport const bySlug";
  if (!src.includes(marker)) fail("could not find end of PRODUCTS array in products.ts — no change made");
  const backup = `${productsFile}.bak`;
  copyFileSync(productsFile, backup);
  writeFileSync(productsFile, src.replace(marker, `\n${line}\n];\n\nexport const bySlug`));
  // Syntax check the edited file with the project's TypeScript if available.
  try {
    execFileSync("npx", ["tsc", "--noEmit", "--skipLibCheck", "--target", "es2022", "--module", "esnext", "--moduleResolution", "bundler", productsFile], { cwd: ROOT, stdio: "pipe" });
    console.log(`products.ts updated and syntax-checked. Backup: ${backup}`);
  } catch (e) {
    copyFileSync(backup, productsFile);
    fail(`syntax check failed, original restored from backup.\n${e.stdout?.toString() || e.message}`);
  }
  mkdirSync(dirname(promptPath), { recursive: true });
  writeFileSync(promptPath, prompt + "\n");
  console.log(`Prompt saved: ${promptPath}`);
  if (input.image) await prepareImage(resolve(input.image), imageDest);
  else console.log(`No --image given. Generate the bottle image with the prompt above, then re-run image step or save it as public/images-v3/${product.slug}.webp (800x1000).`);
  console.log("\nDone. Next: npm run typecheck && npm run build");
}

main().catch((e) => fail(e.message));
