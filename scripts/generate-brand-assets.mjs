// Generates favicon, PWA icons, and OG image from the shared spy mark.
// Usage: node scripts/generate-brand-assets.mjs
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import pngToIco from "png-to-ico";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const INK = "#0b0e0c";
const INK_ELEVATED = "#141a16";
const RED = "#c43c3c";
const GOLD = "#e8c547";
const PAPER = "#f3efe4";
const MUTED = "#8b9288";

/** Fedora + dark glasses spy mark, centered in a 512 viewBox. */
function markSvg({ bg = INK, pad = 0 } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${512 + 2 * pad} ${512 + 2 * pad}">
  <rect x="${-pad}" y="${-pad}" width="${512 + 2 * pad}" height="${512 + 2 * pad}" fill="${bg}"/>
  <!-- fedora crown -->
  <path d="M176 226 C176 150 200 118 256 118 C312 118 336 150 336 226 Z" fill="${GOLD}"/>
  <!-- hat band -->
  <rect x="172" y="196" width="168" height="30" fill="${RED}"/>
  <!-- brim -->
  <rect x="92" y="226" width="328" height="42" rx="21" fill="${GOLD}"/>
  <!-- glasses -->
  <circle cx="184" cy="342" r="52" fill="${INK_ELEVATED}" stroke="${GOLD}" stroke-width="14"/>
  <circle cx="328" cy="342" r="52" fill="${INK_ELEVATED}" stroke="${GOLD}" stroke-width="14"/>
  <rect x="236" y="330" width="40" height="14" rx="7" fill="${GOLD}"/>
</svg>`;
}

function ogSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${INK}"/>
      <stop offset="1" stop-color="#10140f"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <!-- faint dossier rings, right side -->
  <circle cx="1005" cy="290" r="230" fill="none" stroke="${GOLD}" stroke-opacity="0.16" stroke-width="3"/>
  <circle cx="1005" cy="290" r="170" fill="none" stroke="${GOLD}" stroke-opacity="0.10" stroke-width="2"/>
  <!-- spy mark, right side -->
  <g transform="translate(866,105) scale(0.66)">
    <path d="M176 226 C176 150 200 118 256 118 C312 118 336 150 336 226 Z" fill="${GOLD}"/>
    <rect x="172" y="196" width="168" height="30" fill="${RED}"/>
    <rect x="92" y="226" width="328" height="42" rx="21" fill="${GOLD}"/>
    <circle cx="184" cy="342" r="52" fill="${INK_ELEVATED}" stroke="${GOLD}" stroke-width="14"/>
    <circle cx="328" cy="342" r="52" fill="${INK_ELEVATED}" stroke="${GOLD}" stroke-width="14"/>
    <rect x="236" y="330" width="40" height="14" rx="7" fill="${GOLD}"/>
  </g>
  <!-- wordmark -->
  <text x="90" y="295" font-family="Georgia, 'Times New Roman', serif" font-size="88" font-weight="700" letter-spacing="2" fill="${GOLD}">UNDERCOVER</text>
  <rect x="94" y="330" width="150" height="8" rx="4" fill="${RED}"/>
  <text x="90" y="404" font-family="Georgia, 'Times New Roman', serif" font-size="38" fill="${PAPER}">The pass-and-play party game of bluffing.</text>
  <text x="90" y="474" font-family="Georgia, 'Times New Roman', serif" font-size="28" fill="${MUTED}">3–12 players · 3,000+ word pairs · Civilians vs Undercover vs Mr. White</text>
</svg>`;
}

async function renderPng(svg, size, outPath) {
  const buf = await sharp(Buffer.from(svg)).resize(size, size).png().toBuffer();
  if (outPath) writeFileSync(join(ROOT, outPath), buf);
  return buf;
}

// PWA + apple icons (full-bleed ink background; mark sits in maskable safe zone)
await renderPng(markSvg(), 512, "public/icons/icon-512.png");
await renderPng(markSvg(), 192, "public/icons/icon-192.png");
await renderPng(markSvg(), 180, "public/icons/apple-touch-icon.png");

// Favicon: multi-size .ico
const ico = await pngToIco([
  await renderPng(markSvg(), 16),
  await renderPng(markSvg(), 32),
  await renderPng(markSvg(), 48),
]);
writeFileSync(join(ROOT, "src/app/favicon.ico"), ico);

// OG image
const og = await sharp(Buffer.from(ogSvg())).png().toBuffer();
writeFileSync(join(ROOT, "public/og.png"), og);

console.log("Wrote icon-512, icon-192, apple-touch-icon, favicon.ico, og.png");
