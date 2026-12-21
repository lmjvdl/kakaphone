// Builds every raster brand asset from the SVG sources in brand-src/.
// Outputs: public/brand + public/icons (used by the site) and docs/brand-kit (hand-off kit for print, social and stores).
import sharp from "sharp";
import { copyFile, mkdir, readdir, writeFile } from "node:fs/promises";

const SRC = "brand-src";
const SITE = "public/brand";
const ICONS = "public/icons";
const KIT = "../docs/brand-kit";
const INK = "#0D0D12";
const PAPER = "#FAF7F2";
const ORANGE = "#FF3D2B";

await Promise.all([SITE, ICONS, `${KIT}/svg`, `${KIT}/png/mark`, `${KIT}/png/icon`, `${KIT}/png/lockup`, `${KIT}/png/wordmark`, `${KIT}/social`].map((d) => mkdir(d, { recursive: true })));

const raster = (file, size, { width, height } = {}) =>
  sharp(`${SRC}/${file}`, { density: 384 })
    .resize(width ? { width } : height ? { height } : { width: size, height: size, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png();

// 1. Vector sources travel with the kit.
for (const f of (await readdir(SRC)).filter((n) => n.endsWith(".svg"))) await copyFile(`${SRC}/${f}`, `${KIT}/svg/${f}`);

// 2. Transparent PNGs in every common size.
for (const file of ["mark.svg", "mark-on-dark.svg", "mark-mono-black.svg", "mark-mono-white.svg"]) {
  for (const h of [128, 256, 512, 1024, 2048]) await raster(file, 0, { height: h }).toFile(`${KIT}/png/mark/${file.replace(".svg", "")}-${h}h.png`);
}
for (const file of ["icon.svg", "icon-orange.svg", "icon-light.svg"]) {
  for (const s of [16, 32, 48, 64, 96, 128, 180, 192, 256, 384, 512, 1024, 2048]) await raster(file, s).toFile(`${KIT}/png/icon/${file.replace(".svg", "")}-${s}.png`);
}
for (const file of ["lockup.svg", "lockup-on-dark.svg", "wordmark.svg", "wordmark-on-dark.svg"]) {
  const dir = file.startsWith("lockup") ? "lockup" : "wordmark";
  for (const w of [400, 800, 1600, 3200]) await raster(file, 0, { width: w }).toFile(`${KIT}/png/${dir}/${file.replace(".svg", "")}-${w}w.png`);
}

// 3. Assets the site itself uses.
await raster("icon.svg", 1024).toFile(`${SITE}/logo-mark.png`);
await raster("icon-light.svg", 1024).toFile(`${SITE}/logo-mark-on-dark.png`);
await raster("icon.svg", 256).toFile(`${SITE}/logo-256.png`);
await raster("icon.svg", 1024).toFile(`${SITE}/logo-1024.png`);
for (const f of ["mark.svg", "mark-on-dark.svg", "lockup.svg", "lockup-on-dark.svg"]) await copyFile(`${SRC}/${f}`, `${SITE}/${f}`);
for (const [name, size] of [["icon-192", 192], ["icon-512", 512], ["apple-touch-icon", 180], ["favicon-32", 32], ["favicon-16", 16]]) {
  await raster("icon.svg", size).toFile(`${ICONS}/${name}.png`);
}

// favicon.ico: PNG-compressed 16/32/48 entries.
const icoSizes = [16, 32, 48];
const icoPngs = await Promise.all(icoSizes.map((s) => raster("icon.svg", s).toBuffer()));
const header = Buffer.alloc(6 + 16 * icoSizes.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(icoSizes.length, 4);
let offset = header.length;
icoSizes.forEach((s, i) => {
  const at = 6 + i * 16;
  header.writeUInt8(s, at);
  header.writeUInt8(s, at + 1);
  header.writeUInt16LE(1, at + 4);
  header.writeUInt16LE(32, at + 6);
  header.writeUInt32LE(icoPngs[i].length, at + 8);
  header.writeUInt32LE(offset, at + 12);
  offset += icoPngs[i].length;
});
await writeFile("public/favicon.ico", Buffer.concat([header, ...icoPngs]));

// 4. Social cards and store/social avatars.
const canvas = (w, h, background) => sharp({ create: { width: w, height: h, channels: 4, background } });
async function card(w, h, bg, lockupFile, scale, out) {
  const art = await sharp(`${SRC}/${lockupFile}`, { density: 384 }).resize({ height: Math.round(h * scale) }).png().toBuffer();
  await canvas(w, h, bg).composite([{ input: art, gravity: "center" }]).png().toFile(out);
}
await card(1200, 630, INK, "lockup-on-dark.svg", 0.42, `${SITE}/og-image.png`);
await card(1200, 600, INK, "lockup-on-dark.svg", 0.42, `${SITE}/twitter-image.png`);
await card(1500, 500, INK, "lockup-on-dark.svg", 0.5, `${KIT}/social/cover-1500x500-dark.png`);
await card(1500, 500, PAPER, "lockup.svg", 0.5, `${KIT}/social/cover-1500x500-light.png`);
await card(1920, 1080, INK, "lockup-on-dark.svg", 0.3, `${KIT}/social/wallpaper-1920x1080.png`);
for (const [name, size] of [["instagram-avatar-1080", 1080], ["telegram-avatar-512", 512], ["whatsapp-avatar-640", 640], ["google-business-720", 720]]) {
  await raster("icon.svg", size).toFile(`${KIT}/social/${name}.png`);
}

// 5. PWA: maskable icon (logo inside the 80% safe zone on a solid canvas) and app-shortcut icons.
const safe = await raster("icon.svg", 332).toBuffer();
await canvas(512, 512, INK).composite([{ input: safe, gravity: "center" }]).png().toFile(`${ICONS}/maskable-512.png`);

const glyphs = {
  cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M3 4h2l2.4 11h11l2-8H6.2"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  amazing: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  orders: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
};
for (const [name, glyph] of Object.entries(glyphs)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="${PAPER}"/><g transform="translate(4.8 4.8) scale(0.6)" fill="none" stroke="${ORANGE}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${glyph}</g></svg>`;
  await sharp(Buffer.from(svg)).png().toFile(`${ICONS}/shortcut-${name}.png`);
}
console.log("brand assets generated");
