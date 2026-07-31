export type Role = "civilian" | "undercover" | "mr_white";

export type GamePhase =
  | "home"
  | "setup"
  | "pass"
  | "reveal"
  | "discuss"
  | "eliminate"
  | "elimination"
  | "mr_white_guess"
  | "game_over"
  | "how_to_play";

export type WinnerSide = "civilians" | "impostors" | "mr_white" | null;

/**
 * How hard the round is for the Undercover, based on how close the two words
 * are. "easy" = near-twin words (easy to blend in), "hard" = loosely related
 * words (exposed fast).
 */
export type WordLevel = "easy" | "medium" | "hard";

export type WordDifficulty = WordLevel | "mixed";

export interface Player {
  id: string;
  name: string;
  role: Role;
  /** Secret word; null for Mr. White */
  word: string | null;
  eliminated: boolean;
}

export interface WordPair {
  civilian: string;
  undercover: string;
  /** Broad theme shown to Mr. White as a hint (e.g. "Food & Drink") */
  category: string;
}

export interface RoleConfig {
  civilian: number;
  undercover: number;
  mrWhite: number;
}

export interface EliminationRecord {
  playerId: string;
  playerName: string;
  role: Role;
  round: number;
  mrWhiteGuess?: string;
  mrWhiteGuessCorrect?: boolean;
}

export interface GameState {
  phase: GamePhase;
  players: Player[];
  /** Draft roster on setup screen (persisted separately on deal) */
  setupNames: string[];
  roleConfig: RoleConfig;
  wordPair: WordPair | null;
  /** Index into alive deal order during pass/reveal */
  revealIndex: number;
  /** Player ids in shuffled deal order for secret reveal */
  dealOrder: string[];
  round: number;
  /** Speak order (player ids); Undercover / Mr. White biased toward the end */
  speakOrder: string[];
  /** Index into speakOrder for current speaker */
  speakIndex: number;
  lastEliminated: EliminationRecord | null;
  history: EliminationRecord[];
  winner: WinnerSide;
  winReason: string;
  /** When true, skip Mr. White role entirely in setup defaults */
  allowMrWhite: boolean;
  /** Which word-bank tier to draw from; "mixed" draws across all tiers */
  wordDifficulty: WordDifficulty;
  /**
   * Last deal's roles keyed by lowercase player name.
   * Used only to re-roll when Mr. White would be the same person next game.
   */
  lastRolesByName: Record<string, Role>;
}
