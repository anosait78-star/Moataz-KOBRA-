/**
 * Builds every brand image from the two source files in the project root:
 *   - _assets-moataz/صورة المدرب.jpeg → trainer portrait (hero banner, login panel, share image)
 *   - _assets-moataz/icon.png         → rounded-square logo badge (app icons, favicon, header logo)
 *
 * Re-run after replacing either source:
 *
 *   npx tsx scripts/build-brand-assets.mts
 */
import sharp from "sharp";
import { mkdir, stat } from "node:fs/promises";
import { resolve, sep } from "node:path";

const root = process.cwd();
const photoSrc = resolve(root, "_assets-moataz/صورة المدرب.jpeg");
const logoSrc = resolve(root, "_assets-moataz/icon.png");
const brandDir = resolve(root, "public/brand");
await mkdir(brandDir, { recursive: true });

const BLACK = "#0A0A0A";
const RED = "#FFD400";

async function report(file: string) {
  const s = await stat(file);
  const rel = file.slice(root.length).split(sep).join("/");
  console.log(`  ${rel.padEnd(40)} ${(s.size / 1024).toFixed(0)} KB`);
}

// ---- Trainer portrait -------------------------------------------------------
const meta = await sharp(photoSrc).rotate().rotate().metadata();
console.log(`portrait source: ${meta.width}x${meta.height}`);

// Full portrait (hero banner / login panel). next/image resizes per viewport.
const portrait = resolve(brandDir, "moataz-kobra.webp");
await sharp(photoSrc).rotate().resize(1200, 1200, { fit: "cover" }).webp({ quality: 82 }).toFile(portrait);
await report(portrait);

// Head-and-shoulders crop for avatars / small circles.
const avatar = resolve(brandDir, "moataz-kobra-avatar.webp");
const w = meta.width!;
const side = Math.round(w * 0.52);
await sharp(photoSrc)
  .extract({ left: Math.round((w - side) / 2), top: Math.round(w * 0.02), width: side, height: side })
  .resize(320, 320)
  .webp({ quality: 84 })
  .toFile(avatar);
await report(avatar);

// ---- Logo badge -------------------------------------------------------------
/** Square logo on its own black background (PWA icons, push notifications). */
async function squareLogo(file: string, size: number, scale = 1) {
  const inner = Math.round(size * scale);
  const logo = await sharp(logoSrc).resize(inner, inner).toBuffer();
  const out = resolve(root, file);
  await sharp({ create: { width: size, height: size, channels: 3, background: "#000000" } })
    .composite([{ input: logo, gravity: "centre" }])
    .png({ compressionLevel: 9, palette: size <= 192 })
    .toFile(out);
  await report(out);
}

/** Logo cut to its circle with transparent corners, so it sits on any background. */
async function roundLogo(file: string, size: number, format: "png" | "webp" = "png") {
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect x="0" y="0" width="${size}" height="${size}" rx="${size * 0.2}" fill="#fff"/></svg>`,
  );
  const out = resolve(root, file);
  const img = sharp(logoSrc).resize(size, size).composite([{ input: mask, blend: "dest-in" }]);
  await (format === "webp" ? img.webp({ quality: 88 }) : img.png({ compressionLevel: 9 })).toFile(out);
  await report(out);
}

await roundLogo("public/brand/logo.webp", 256, "webp"); // header / sidebar / auth
await roundLogo("public/favicon.png", 128);
await roundLogo("src/app/icon.png", 256);
await squareLogo("public/logo.png", 512); // push notification icon
await squareLogo("public/icon-192.png", 192);
await squareLogo("public/icon-512.png", 512);
await squareLogo("public/icon-maskable-512.png", 512, 0.8); // glyph inside the maskable safe zone
await squareLogo("src/app/apple-icon.png", 180);

// ---- Open Graph share image (1200x630) --------------------------------------
const og = resolve(brandDir, "og.jpg");
const photo = await sharp(photoSrc).rotate().resize(630, 630, { fit: "cover" }).toBuffer();
const overlay = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <linearGradient id="g" x1="0" x2="1">
      <stop offset="0.5" stop-color="${BLACK}" stop-opacity="0"/>
      <stop offset="1" stop-color="${BLACK}" stop-opacity="1"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="630" height="630" fill="url(#g)"/>
  <text x="650" y="300" font-family="'Segoe UI', Arial, sans-serif" font-weight="800" font-size="72" fill="#FFFFFF" letter-spacing="-2">MOATAZ <tspan fill="${RED}">KOBRA</tspan></text>
  <text x="653" y="352" font-family="'Segoe UI', Arial, sans-serif" font-weight="500" font-size="28" fill="#A1A1A6">Personal Training · Online Coaching</text>
</svg>`);
await sharp({ create: { width: 1200, height: 630, channels: 3, background: BLACK } })
  .composite([{ input: photo, left: 0, top: 0 }, { input: overlay, left: 0, top: 0 }])
  .jpeg({ quality: 86 })
  .toFile(og);
await report(og);

// ---- Gallery: coach photos, client transformations --------------------------
const A = resolve(root, "_assets-moataz");
const coachDir = resolve(brandDir, "coach");
const tDir = resolve(brandDir, "transformations");
const { rm } = await import("node:fs/promises");
await rm(coachDir, { recursive: true, force: true });
await rm(tDir, { recursive: true, force: true });
await rm(resolve(brandDir, "swimmers"), { recursive: true, force: true });
await mkdir(coachDir, { recursive: true });
await mkdir(tDir, { recursive: true });
const coachSrc = ["IMG_7124.JPG.jpeg", "IMG_0414.JPEG", "IMG_0409.JPEG", "IMG_0955.PNG", "IMG_0418.JPEG", "IMG_0416.JPEG"];
for (const [i, f] of coachSrc.entries()) {
  const out = resolve(coachDir, `coach-${i + 1}.webp`);
  await sharp(resolve(A, f)).rotate().resize(600, 900, { fit: "cover", position: "attention" }).webp({ quality: 82 }).toFile(out);
  await report(out);
}
// Each source is a two-panel before/after collage: split into halves.
let t = 1;
for (const f of ["تحولات العملاء.jpeg", "تحولات العملاء 2.jpeg"]) {
  const m = await sharp(resolve(A, f)).rotate().metadata();
  const half = Math.floor(m.width! / 2);
  for (const left of [0, half]) {
    const out = resolve(tDir, `t-${t++}.webp`);
    const panel = await sharp(resolve(A, f)).rotate().extract({ left, top: 0, width: half, height: m.height! }).toBuffer();
    await sharp(panel).resize(600, 800, { fit: "contain", background: BLACK }).webp({ quality: 82 }).toFile(out);
    await report(out);
  }
}

// Single-client before/after collages (front + back): shown whole, never cropped.
for (const f of ["transformation-3.jpg", "transformation-4.jpg"]) {
  const out = resolve(tDir, `t-${t++}.webp`);
  await sharp(resolve(A, f)).rotate().resize(600, 800, { fit: "contain", background: BLACK }).webp({ quality: 85 }).toFile(out);
  await report(out);
}
