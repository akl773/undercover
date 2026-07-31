import type { WordDifficulty, WordLevel, WordPair } from "./types";
import { WORD_BANK_BY_LEVEL, WORD_CATEGORIES } from "./word-bank";

/** [word A, word B, index into WORD_CATEGORIES] */
export type PairTuple = readonly [string, string, number];

const ALL_LEVELS: WordLevel[] = ["easy", "medium", "hard"];

function norm(s: string): string {
  return s.trim().toLowerCase();
}

/** Unordered match, so a pair excludes itself no matter which side dealt. */
function matchesPair(tuple: PairTuple, pair: WordPair): boolean {
  const [a, b] = tuple;
  const c = norm(pair.civilian);
  const u = norm(pair.undercover);
  return (
    (norm(a) === c && norm(b) === u) || (norm(a) === u && norm(b) === c)
  );
}

export function wordBankSize(difficulty: WordDifficulty): number {
  if (difficulty === "mixed") {
    return ALL_LEVELS.reduce((n, l) => n + WORD_BANK_BY_LEVEL[l].length, 0);
  }
  return WORD_BANK_BY_LEVEL[difficulty].length;
}

/**
 * Pick a random pair from the requested tier ("mixed" = all tiers) and
 * randomly decide which word goes to the civilians — every pair plays in
 * both directions across games.
 */
export function pickRandomWordPair(
  difficulty: WordDifficulty = "mixed",
  exclude?: WordPair | null,
): WordPair {
  const levels = difficulty === "mixed" ? ALL_LEVELS : [difficulty];
  const pool = levels.flatMap((l) => WORD_BANK_BY_LEVEL[l]);
  const filtered =
    exclude == null ? pool : pool.filter((t) => !matchesPair(t, exclude));
  const list = filtered.length > 0 ? filtered : pool;
  const [a, b, categoryIndex] = list[Math.floor(Math.random() * list.length)]!;
  const category = WORD_CATEGORIES[categoryIndex] ?? "Anything";
  return Math.random() < 0.5
    ? { civilian: a, undercover: b, category }
    : { civilian: b, undercover: a, category };
}
