# VÉLORA Product Generator

Add a new perfume in minutes. The script makes the slug and next VLR code,
writes the bottle-image prompt, adds the product to `lib/products.ts`, and
prepares the image at the standard size (800×1000 WebP, 4:5).

## Example (preview first — writes nothing)

```bash
cd ~/workspace/velora-next
node scripts/new-product.mjs --dry-run \
  --name "Rose Noir" --type "Warm Floral" --family Floral \
  --top "Bergamot, Pink Pepper" --heart "Rose, Peony" --base "Musk, Sandalwood" \
  --price 7950
```

## Example (real run, with image)

```bash
node scripts/new-product.mjs \
  --name "Rose Noir" --type "Warm Floral" --family Floral \
  --top "Bergamot, Pink Pepper" --heart "Rose, Peony" --base "Musk, Sandalwood" \
  --price 7950 --desc "Dark rose over warm musk." \
  --image ~/Downloads/rose-noir.png
npm run typecheck && npm run build
```

## How it works

1. **Preview** with `--dry-run`. Check the name, code, prices and image prompt.
2. **Generate the bottle image** using the saved prompt in
   `scripts/prompts/<slug>-image-prompt.txt`. Same bottle, brushed-gold cap,
   cream label, plain white background, label spelling **VÉLORA** (never VÉLÔRA).
3. **Run without `--dry-run`** and pass `--image <path>`. The image is
   centre-cropped and compressed to `public/images-v3/<slug>.webp` (800×1000).
4. The script refuses duplicate slugs/codes, backs up `lib/products.ts` to
   `lib/products.ts.bak`, and syntax-checks the file after editing
   (it restores the backup automatically if the check fails).

## Options

| Option | Meaning |
|---|---|
| `--name` | Product name (required) |
| `--type` | Fragrance type, e.g. `Warm Amber` (required) |
| `--family` | `Amber`, `Oud`, `Fresh`, `Floral` or `Musk` (required) |
| `--top --heart --base` | Notes, comma separated (required) |
| `--price` | 50ml price; 30ml/100ml derived. Or `--prices 4950,7450,10950` |
| `--desc` | Description (auto-written if omitted) |
| `--badge --gender --concentration --color` | Optional display fields |
| `--season --occasion --pairs` | Comma lists; pairs must be existing slugs |
| `--input product.json` | Read fields from JSON instead of flags |
| `--dry-run` | Preview only, write nothing |

Defaults (features, season, longevity, colour…) come from the family and can
be edited later in `lib/products.ts`. New products start with rating 0 /
reviews 0 — no invented reviews.

## Animations every new product gets automatically

No extra work — the generator fills every field the animations read:

- **Floating product** — shop/home card image and the interactive bottle
  gently bob up-down with a slight tilt and soft shadow
  (`.product-float` in `app/globals.css`). Pauses on hover/focus, smaller
  movement on mobile, off with `prefers-reduced-motion`, no layout shift.
- **Interactive bottle: cap, nozzle, spray** — click the cap and it lifts off
  and rests beside the bottle; click the nozzle for the spray mist (tinted
  with the product `color`); click the resting cap to put it back. Works for
  generated products because the generator sets `name` + `color`.
- **Scent journey / notes evolution** — top → heart → base stages, bars and
  feel text are built from the generated `top`, `heart`, `base` notes; the
  curve comes from `family`, timing from `longevityHours`.
- **Card hover** — lift, border and shadow on hover; floating pauses so the
  card is steady to click. Card tint uses the product `color`.

## Premium quality checklist (every generated product)

Image generation:
- [ ] Photorealistic bottle — thick clear glass, real reflections/refraction,
      brushed-gold cap, fine-mist nozzle; no cartoon/CGI look
- [ ] Label reads exactly **VÉLORA** (É, never VÉLÔRA) + product name, crisp
      print, no gibberish letters, no other text
- [ ] Same bottle design, size and position as every other product photo
- [ ] Plain white seamless studio background, soft diffused light, realistic
      soft shadow, colour-accurate, not over-saturated
- [ ] 4:5 portrait, sharp at card and product-page size; script exports
      800×1000 WebP automatically

Animation:
- [ ] Floating is smooth and slow (premium easing, ~5.5s cycle), gentle tilt
      and shadow — never bouncy or childish, pauses on hover/focus
- [ ] Cap lifts off and rests beside the bottle, nozzle spray is a fine
      realistic mist tinted with the product colour, cap returns on click
- [ ] Scent journey stages read naturally from top/heart/base notes
- [ ] `prefers-reduced-motion` respected; mobile movement is smaller;
      no layout shift or overlap at any width
