"use client";

import { create } from "zustand";
import {
  alivePlayers,
  buildSpeakOrder,
  countAliveByRole,
  dealRoles,
  evaluateWinner,
  isCorrectCivilianGuess,
  makeEliminationRecord,
  rolesByPlayerName,
} from "./game/engine";
import { defaultRoleConfig, isValidRoleConfig } from "./game/roles";
import {
  clearSavedSetup,
  loadSavedSetup,
  saveSetup,
} from "./game/saved-players";
import type {
  GamePhase,
  GameState,
  Player,
  Role,
  RoleConfig,
  WinnerSide,
  WordDifficulty,
} from "./game/types";
import { pickRandomWordPair } from "./game/words";
import { playSfx } from "./sfx";

function playWinSfx(winner: Exclude<WinnerSide, null>, delayMs = 0): void {
  const kind =
    winner === "civilians"
      ? "victory"
      : winner === "mr_white"
        ? "guessRight"
        : "defeat";
  if (delayMs > 0) {
    setTimeout(() => playSfx(kind), delayMs);
  } else {
    playSfx(kind);
  }
}

/** Prefilled roster for a fresh setup (until a played roster is saved). */
export const DEFAULT_PLAYER_NAMES = [
  "Akhil",
  "Arpita",
  "Ajat",
  "Riya",
  "Kavish",
];

const EMPTY_SETUP_NAMES = ["", "", "", "", ""];

function padSetupNames(names: string[], min = 3): string[] {
  if (names.length >= min) return names;
  return [...names, ...Array(min - names.length).fill("")];
}

const initialState: GameState = {
  phase: "home",
  players: [],
  setupNames: [...DEFAULT_PLAYER_NAMES],
  roleConfig: defaultRoleConfig(5),
  wordPair: null,
  revealedIds: [],
  revealingId: null,
  round: 1,
  speakOrder: [],
  speakIndex: 0,
  lastEliminated: null,
  history: [],
  winner: null,
  winReason: "",
  allowMrWhite: true,
  wordDifficulty: "mixed",
  /** Previous deal roles by lowercase name — re-roll if Mr. White repeats */
  lastRolesByName: {},
};

interface GameActions {
  setPhase: (phase: GamePhase) => void;
  goHome: () => void;
  startSetup: () => void;
  setSetupNames: (names: string[]) => void;
  clearSetupPlayers: () => void;
  setAllowMrWhite: (allow: boolean) => void;
  setWordDifficulty: (difficulty: WordDifficulty) => void;
  setRoleConfig: (config: RoleConfig) => void;
  startGame: (names: string[]) => { ok: true } | { ok: false; error: string };
  openReveal: (playerId: string) => void;
  hideReveal: () => void;
  beginDiscuss: () => void;
  nextSpeaker: () => void;
  beginEliminate: () => void;
  eliminatePlayer: (
    playerId: string,
  ) => { ok: true } | { ok: false; error: string };
  submitMrWhiteGuess: (guess: string) => void;
  continueAfterElimination: () => void;
  playAgainSamePlayers: () => void;
}

function enterDiscuss(players: Player[], extra: Partial<GameState> = {}) {
  return {
    phase: "discuss" as const,
    speakOrder: buildSpeakOrder(players),
    speakIndex: 0,
    ...extra,
  };
}

export const useGameStore = create<GameState & GameActions>((set, get) => ({
  ...initialState,

  setPhase: (phase) => set({ phase }),

  goHome: () => set({ ...initialState }),

  startSetup: () => {
    const saved = loadSavedSetup();
    if (saved) {
      set({
        ...initialState,
        phase: "setup",
        setupNames: padSetupNames(
          saved.names,
          Math.max(3, saved.names.length),
        ),
        allowMrWhite: saved.allowMrWhite,
        wordDifficulty: saved.wordDifficulty ?? "mixed",
        roleConfig:
          saved.roleConfig ??
          defaultRoleConfig(saved.names.length, saved.allowMrWhite),
        lastRolesByName: saved.lastRoles ?? {},
      });
      return;
    }
    set({
      ...initialState,
      phase: "setup",
      setupNames: [...DEFAULT_PLAYER_NAMES],
      roleConfig: defaultRoleConfig(5, true),
      allowMrWhite: true,
      lastRolesByName: {},
    });
  },

  setSetupNames: (names) => set({ setupNames: names }),

  clearSetupPlayers: () => {
    clearSavedSetup();
    set({
      setupNames: [...EMPTY_SETUP_NAMES],
      allowMrWhite: true,
      wordDifficulty: "mixed",
      roleConfig: defaultRoleConfig(5, true),
      lastRolesByName: {},
    });
  },

  setAllowMrWhite: (allow) => {
    const { roleConfig } = get();
    const count = Math.max(
      3,
      roleConfig.civilian + roleConfig.undercover + roleConfig.mrWhite,
    );
    set({
      allowMrWhite: allow,
      roleConfig: defaultRoleConfig(count, allow),
    });
  },

  setWordDifficulty: (wordDifficulty) => set({ wordDifficulty }),

  setRoleConfig: (config) => set({ roleConfig: config }),

  startGame: (names) => {
    const cleaned = names.map((n) => n.trim()).filter(Boolean);
    if (cleaned.length < 3) {
      return { ok: false, error: "Need at least 3 players." };
    }
    if (cleaned.length > 12) {
      return { ok: false, error: "Maximum 12 players." };
    }
    if (new Set(cleaned.map((n) => n.toLowerCase())).size !== cleaned.length) {
      return { ok: false, error: "Player names must be unique." };
    }

    const { allowMrWhite } = get();
    let { roleConfig } = get();

    const total =
      roleConfig.civilian + roleConfig.undercover + roleConfig.mrWhite;
    if (
      total !== cleaned.length ||
      !isValidRoleConfig(roleConfig, cleaned.length)
    ) {
      roleConfig = defaultRoleConfig(cleaned.length, allowMrWhite);
    }

    if (!isValidRoleConfig(roleConfig, cleaned.length)) {
      return {
        ok: false,
        error: "Invalid role configuration for this group size.",
      };
    }

    const { wordDifficulty, players: priorPlayers, lastRolesByName } = get();
    // Prefer in-memory last deal; fall back to persisted map (e.g. after home).
    const previousRoles: Record<string, Role> =
      priorPlayers.length > 0
        ? rolesByPlayerName(priorPlayers)
        : lastRolesByName;

    const wordPair = pickRandomWordPair(wordDifficulty, get().wordPair);
    const players = dealRoles(cleaned, roleConfig, wordPair, previousRoles);
    const nextLastRoles = rolesByPlayerName(players);

    saveSetup({
      names: cleaned,
      allowMrWhite,
      roleConfig,
      wordDifficulty,
      lastRoles: nextLastRoles,
    });

    set({
      phase: "pass",
      players,
      roleConfig,
      wordPair,
      revealedIds: [],
      revealingId: null,
      round: 1,
      speakOrder: [],
      speakIndex: 0,
      lastEliminated: null,
      history: [],
      winner: null,
      winReason: "",
      lastRolesByName: nextLastRoles,
    });
    playSfx("fanfare");
    return { ok: true };
  },

  openReveal: (playerId) => {
    const { players, revealedIds } = get();
    if (revealedIds.includes(playerId)) return;
    if (!players.some((p) => p.id === playerId)) return;
    set({ phase: "reveal", revealingId: playerId });
  },

  hideReveal: () => {
    const { revealingId, revealedIds, players } = get();
    if (!revealingId) return;
    const revealed = revealedIds.includes(revealingId)
      ? revealedIds
      : [...revealedIds, revealingId];
    if (revealed.length >= players.length) {
      set({ ...enterDiscuss(players), revealedIds: revealed, revealingId: null });
    } else {
      set({ phase: "pass", revealedIds: revealed, revealingId: null });
    }
  },

  beginDiscuss: () => {
    const { players } = get();
    set(enterDiscuss(players));
  },

  nextSpeaker: () => {
    const { speakOrder, speakIndex } = get();
    if (speakOrder.length === 0) return;
    set({ speakIndex: (speakIndex + 1) % speakOrder.length });
  },

  beginEliminate: () => set({ phase: "eliminate" }),

  eliminatePlayer: (playerId) => {
    const state = get();
    const target = state.players.find(
      (p) => p.id === playerId && !p.eliminated,
    );
    if (!target) {
      return { ok: false, error: "Pick someone still in the game." };
    }

    const players = state.players.map((p) =>
      p.id === playerId ? { ...p, eliminated: true } : p,
    );
    const record = makeEliminationRecord(target, state.round);

    if (target.role === "mr_white") {
      set({
        players,
        lastEliminated: record,
        history: [...state.history, record],
        phase: "mr_white_guess",
      });
      playSfx("reveal");
      return { ok: true };
    }

    const result = evaluateWinner(players);
    set({
      players,
      lastEliminated: record,
      history: [...state.history, record],
      phase: result.winner ? "game_over" : "elimination",
      winner: result.winner,
      winReason: result.reason,
    });
    if (result.winner) {
      playWinSfx(result.winner);
    } else {
      playSfx(target.role === "civilian" ? "elimSad" : "elimGood");
    }
    return { ok: true };
  },

  submitMrWhiteGuess: (guess) => {
    const state = get();
    const civilianWord = state.wordPair?.civilian ?? "";
    const correct = isCorrectCivilianGuess(guess, civilianWord);
    const last = state.lastEliminated;
    if (!last) return;

    const updatedRecord = {
      ...last,
      mrWhiteGuess: guess,
      mrWhiteGuessCorrect: correct,
    };
    const history = state.history.map((h) =>
      h.playerId === last.playerId && h.round === last.round
        ? updatedRecord
        : h,
    );

    if (correct) {
      set({
        lastEliminated: updatedRecord,
        history,
        phase: "game_over",
        winner: "mr_white",
        winReason: `${last.playerName} (Mr. White) guessed the word: “${civilianWord}”.`,
      });
      playSfx("guessRight");
      return;
    }

    const result = evaluateWinner(state.players);
    set({
      lastEliminated: updatedRecord,
      history,
      phase: result.winner ? "game_over" : "elimination",
      winner: result.winner,
      winReason: result.reason,
    });
    playSfx("guessWrong");
    if (result.winner) {
      playWinSfx(result.winner, 700);
    }
  },

  continueAfterElimination: () => {
    const state = get();
    if (state.winner) {
      set({ phase: "game_over" });
      return;
    }
    const result = evaluateWinner(state.players);
    if (result.winner) {
      set({
        phase: "game_over",
        winner: result.winner,
        winReason: result.reason,
      });
      return;
    }
    set(
      enterDiscuss(state.players, {
        round: state.round + 1,
        lastEliminated: null,
      }),
    );
  },

  playAgainSamePlayers: () => {
    const names = get().players.map((p) => p.name);
    get().startGame(names);
  },
}));

export function selectCurrentRevealPlayer(state: GameState): Player | null {
  const id = state.revealingId;
  if (!id) return null;
  return state.players.find((p) => p.id === id) ?? null;
}

export function selectCurrentSpeaker(state: GameState): Player | null {
  const id = state.speakOrder[state.speakIndex];
  if (!id) return null;
  return state.players.find((p) => p.id === id && !p.eliminated) ?? null;
}

export function selectAlive(state: GameState): Player[] {
  return alivePlayers(state.players);
}

export function selectAliveCounts(state: GameState) {
  return countAliveByRole(state.players);
}
