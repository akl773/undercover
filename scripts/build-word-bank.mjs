// Merges seed word pairs with generated batch files into src/lib/game/word-bank.ts
// Usage: node scripts/build-word-bank.mjs [dir-with-words-*.json]
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_FILE = join(ROOT, "src/lib/game/word-bank.ts");
const LEVELS = ["easy", "medium", "hard"];

// Broad theme per batch file — shown to Mr. White as a hint.
const FILE_CATEGORY = {
  "words-food.json": "Food & Drink",
  "words-nature.json": "Animals & Nature",
  "words-places.json": "Places & Travel",
  "words-people.json": "People & Characters",
  "words-objects.json": "Everyday Objects",
  "words-activities.json": "Activities & Fun",
};

const F = "Food & Drink";
const N = "Animals & Nature";
const P = "Places & Travel";
const C = "People & Characters";
const O = "Everyday Objects";
const A = "Activities & Fun";

// Original base-game pairs, classified by how close the words are
// (easy = near-twins, hard = loosely related).
const SEED = [
  ["Coffee", "Tea", "medium", F],
  ["Cat", "Dog", "medium", N],
  ["Beach", "Pool", "medium", P],
  ["Pizza", "Burger", "medium", F],
  ["Apple", "Orange", "medium", F],
  ["Train", "Bus", "medium", P],
  ["Guitar", "Piano", "medium", O],
  ["Snow", "Rain", "medium", N],
  ["Doctor", "Nurse", "medium", C],
  ["Movie", "Series", "easy", A],
  ["Sun", "Moon", "medium", N],
  ["Bread", "Rice", "medium", F],
  ["River", "Lake", "easy", N],
  ["Shoes", "Socks", "medium", O],
  ["Phone", "Laptop", "medium", O],
  ["Chocolate", "Candy", "easy", F],
  ["Football", "Basketball", "medium", A],
  ["Castle", "Palace", "easy", P],
  ["Tiger", "Lion", "easy", N],
  ["Book", "Magazine", "easy", O],
  ["Airplane", "Helicopter", "medium", P],
  ["Pencil", "Pen", "easy", O],
  ["Winter", "Autumn", "medium", N],
  ["Kitchen", "Bathroom", "hard", P],
  ["Elephant", "Giraffe", "medium", N],
  ["Strawberry", "Blueberry", "easy", F],
  ["Taxi", "Uber", "easy", P],
  ["School", "University", "easy", P],
  ["Mountain", "Hill", "easy", N],
  ["Camera", "Telescope", "hard", O],
  ["Whale", "Shark", "medium", N],
  ["Butter", "Cheese", "medium", F],
  ["Clock", "Watch", "easy", O],
  ["Forest", "Jungle", "easy", N],
  ["Vampire", "Werewolf", "medium", C],
  ["Robot", "Android", "easy", O],
  ["Sandwich", "Wrap", "easy", F],
  ["Bicycle", "Motorcycle", "medium", P],
  ["Crown", "Tiara", "easy", O],
  ["Desert", "Beach", "hard", N],
  ["Lawyer", "Judge", "medium", C],
  ["Candle", "Lantern", "easy", O],
  ["Piano", "Violin", "medium", O],
  ["Sushi", "Noodle Bowl", "medium", F],
  ["Island", "Peninsula", "easy", N],
  ["Mirror", "Window", "hard", O],
  ["Cactus", "Rose", "hard", N],
  ["Honey", "Syrup", "easy", F],
  ["Knight", "Pirate", "hard", C],
  ["Cowboy", "Sheriff", "medium", C],
  ["Subway", "Metro", "easy", P],
  ["Volcano", "Earthquake", "medium", N],
  ["Passport", "ID Card", "easy", P],
  ["Popcorn", "Chips", "medium", F],
  ["Dragon", "Dinosaur", "medium", N],
  ["Umbrella", "Raincoat", "easy", O],
  ["Library", "Bookstore", "easy", P],
  ["Compass", "Map", "easy", O],
  ["Curd", "Ice Cream", "medium", F],
  ["Penguin", "Seal", "medium", N],
  ["Stadium", "Arena", "easy", P],
  ["Helmet", "Hat", "medium", O],
  ["Envelope", "Package", "medium", O],
  ["Lighthouse", "Tower", "medium", P],
  ["Puff Pastry", "Donut", "medium", F],
  ["Spy", "Detective", "easy", C],
  ["Spaceship", "Rocket", "easy", P],
  ["Thunder", "Lightning", "easy", N],
  ["Necklace", "Bracelet", "easy", O],
  ["Parrot", "Crow", "medium", N],
  ["Museum", "Gallery", "easy", P],
  ["Backpack", "Suitcase", "medium", O],
  ["Fireplace", "Campfire", "easy", O],
  ["Wizard", "Witch", "easy", C],
  ["Tomato", "Potato", "medium", F],
  ["Bridge", "Tunnel", "medium", P],
  ["Keyboard", "Mouse", "medium", O],
  ["Desert Water", "Spring", "hard", N],
  ["Medal", "Trophy", "easy", O],
  ["Curtain", "Blind", "easy", O],
];

const WORD_RE = /^[A-Za-z][A-Za-z' -]{0,23}$/;

function cleanWord(raw) {
  if (typeof raw !== "string") return null;
  const w = raw.replace(/\s+/g, " ").trim();
  if (!WORD_RE.test(w)) return null;
  if (w.split(" ").length > 2) return null;
  // Title-case first letter of each word, preserve the rest.
  return w
    .split(" ")
    .map((p) => p[0].toUpperCase() + p.slice(1))
    .join(" ");
}

function pairKey(a, b) {
  return [a.toLowerCase(), b.toLowerCase()].sort().join("|");
}

const categories = [];
const categoryIndex = new Map();
function catIndex(name) {
  if (!categoryIndex.has(name)) {
    categoryIndex.set(name, categories.length);
    categories.push(name);
  }
  return categoryIndex.get(name);
}

const rejected = { format: 0, level: 0, containment: 0, duplicate: 0, cap: 0 };
const seen = new Set();
const wordUse = new Map();
const bank = { easy: [], medium: [], hard: [] };

function addPair(rawA, rawB, level, category, isSeed) {
  const a = cleanWord(rawA);
  const b = cleanWord(rawB);
  if (!a || !b || a.toLowerCase() === b.toLowerCase()) {
    rejected.format++;
    return;
  }
  if (!LEVELS.includes(level)) {
    rejected.level++;
    return;
  }
  const al = a.toLowerCase();
  const bl = b.toLowerCase();
  if (al.includes(bl) || bl.includes(al)) {
    rejected.containment++;
    return;
  }
  const key = pairKey(a, b);
  if (seen.has(key)) {
    rejected.duplicate++;
    return;
  }
  // Keep variety: don't let one word star in too many pairs (seed exempt).
  const useA = wordUse.get(al) ?? 0;
  const useB = wordUse.get(bl) ?? 0;
  if (!isSeed && (useA >= 4 || useB >= 4)) {
    rejected.cap++;
    return;
  }
  seen.add(key);
  wordUse.set(al, useA + 1);
  wordUse.set(bl, useB + 1);
  bank[level].push([a, b, catIndex(category)]);
}

for (const [a, b, level, category] of SEED) addPair(a, b, level, category, true);
const seedCount = seen.size;

const dir = process.argv[2];
if (!dir || !existsSync(dir)) {
  console.error(`Batch dir not found: ${dir}`);
  process.exit(1);
}
const files = readdirSync(dir)
  .filter((f) => f.startsWith("words-") && f.endsWith(".json"))
  .sort();
if (files.length === 0) {
  console.error(`No words-*.json files in ${dir}`);
  process.exit(1);
}

for (const file of files) {
  const category = FILE_CATEGORY[file];
  if (!category) {
    console.error(`Skipping ${file}: no category mapping`);
    continue;
  }
  let entries;
  try {
    entries = JSON.parse(readFileSync(join(dir, file), "utf8"));
  } catch (e) {
    console.error(`Skipping ${file}: invalid JSON (${e.message})`);
    continue;
  }
  if (!Array.isArray(entries)) {
    console.error(`Skipping ${file}: not an array`);
    continue;
  }
  const before = seen.size;
  for (const e of entries) addPair(e?.a, e?.b, e?.level, category, false);
  console.log(`${file}: ${entries.length} entries, ${seen.size - before} kept`);
}

for (const level of LEVELS) {
  bank[level].sort(
    (x, y) => x[0].localeCompare(y[0]) || x[1].localeCompare(y[1]),
  );
}

const section = (level) =>
  bank[level]
    .map(
      ([a, b, c]) => `    [${JSON.stringify(a)}, ${JSON.stringify(b)}, ${c}],`,
    )
    .join("\n");

const out = `// AUTO-GENERATED by scripts/build-word-bank.mjs — don't hand-edit.
import type { WordLevel } from "./types";

type PairTuple = readonly [string, string, number];

export const WORD_CATEGORIES: readonly string[] = [
${categories.map((c) => `  ${JSON.stringify(c)},`).join("\n")}
];

export const WORD_BANK_BY_LEVEL: Record<WordLevel, readonly PairTuple[]> = {
  easy: [
${section("easy")}
  ],
  medium: [
${section("medium")}
  ],
  hard: [
${section("hard")}
  ],
};
`;

writeFileSync(OUT_FILE, out);

const total = LEVELS.reduce((n, l) => n + bank[l].length, 0);
console.log(
  `\nWrote ${OUT_FILE}\nTotal ${total} pairs (seed ${seedCount}): ` +
    LEVELS.map((l) => `${l} ${bank[l].length}`).join(", ") +
    `\nRejected: ${JSON.stringify(rejected)}`,
);
