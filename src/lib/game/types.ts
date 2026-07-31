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
}
