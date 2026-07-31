"use client";

import { create } from "zustand";
import {
  alivePlayers,
  countAliveByRole,
  dealRoles,
  evaluateWinner,
  isCorrectCivilianGuess,
  makeEliminationRecord,
  tallyVotes,
} from "./game/engine";
import { defaultRoleConfig, isValidRoleConfig } from "./game/roles";
import type {
  GamePhase,
  GameState,
  Player,
  RoleConfig,
} from "./game/types";
import { pickRandomWordPair } from "./game/words";

const initialState: GameState = {
  phase: "home",
  players: [],
  roleConfig: defaultRoleConfig(5),
  wordPair: null,
  revealIndex: 0,
  dealOrder: [],
  round: 1,
  discussTurn: 0,
  votes: {},
  lastEliminated: null,
  history: [],
  winner: null,
  winReason: "",
  allowMrWhite: true,
};

interface GameActions {
  setPhase: (phase: GamePhase) => void;
  goHome: () => void;
  startSetup: () => void;
  setAllowMrWhite: (allow: boolean) => void;
  setRoleConfig: (config: RoleConfig) => void;
  startGame: (names: string[]) => { ok: true } | { ok: false; error: string };
  confirmPass: () => void;
  hideReveal: () => void;
  beginDiscuss: () => void;
  nextDiscussTurn: () => void;
  beginVote: () => void;
  castVote: (voterId: string, targetId: string) => void;
  resolveVote: () => { ok: true } | { ok: false; error: string };
  skipEliminationContinue: () => void;
  submitMrWhiteGuess: (guess: string) => void;
  continueAfterElimination: () => void;
  playAgainSamePlayers: () => void;
}

function shuffleIds(players: Player[]): string[] {
  const ids = players.map((p) => p.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j]!, ids[i]!];
  }
  return ids;
}

export const useGameStore = create<GameState & GameActions>((set, get) => ({
  ...initialState,

  setPhase: (phase) => set({ phase }),

  goHome: () => set({ ...initialState }),

  startSetup: () =>
    set({
      ...initialState,
      phase: "setup",
      roleConfig: defaultRoleConfig(5, true),
      allowMrWhite: true,
    }),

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

    // Auto-adjust config if player count changed
    const total =
      roleConfig.civilian + roleConfig.undercover + roleConfig.mrWhite;
    if (total !== cleaned.length || !isValidRoleConfig(roleConfig, cleaned.length)) {
      roleConfig = defaultRoleConfig(cleaned.length, allowMrWhite);
    }

    if (!isValidRoleConfig(roleConfig, cleaned.length)) {
      return { ok: false, error: "Invalid role configuration for this group size." };
    }

    const wordPair = pickRandomWordPair(get().wordPair);
    const players = dealRoles(cleaned, roleConfig, wordPair);
    const dealOrder = shuffleIds(players);

    set({
      phase: "pass",
      players,
      roleConfig,
      wordPair,
      revealIndex: 0,
      dealOrder,
      round: 1,
      discussTurn: 0,
      votes: {},
      lastEliminated: null,
      history: [],
      winner: null,
      winReason: "",
    });
    return { ok: true };
  },

  confirmPass: () => set({ phase: "reveal" }),

  hideReveal: () => {
    const { revealIndex, dealOrder } = get();
    const next = revealIndex + 1;
    if (next >= dealOrder.length) {
      set({ phase: "discuss", revealIndex: next, discussTurn: 0 });
    } else {
      set({ phase: "pass", revealIndex: next });
    }
  },

  beginDiscuss: () => set({ phase: "discuss", discussTurn: 0 }),

  nextDiscussTurn: () => {
    const alive = alivePlayers(get().players);
    if (alive.length === 0) return;
    set({ discussTurn: (get().discussTurn + 1) % alive.length });
  },

  beginVote: () => set({ phase: "vote", votes: {} }),

  castVote: (voterId, targetId) => {
    const { players, votes } = get();
    const alive = new Set(alivePlayers(players).map((p) => p.id));
    if (!alive.has(voterId) || !alive.has(targetId) || voterId === targetId) {
      return;
    }
    set({ votes: { ...votes, [voterId]: targetId } });
  },

  resolveVote: () => {
    const state = get();
    const alive = alivePlayers(state.players);
    const aliveIds = new Set(alive.map((p) => p.id));

    // Everyone alive must vote
    for (const p of alive) {
      if (!state.votes[p.id]) {
        return { ok: false, error: "Every living player must cast a vote." };
      }
    }

    const { targetId, isTie } = tallyVotes(state.votes, aliveIds);
    if (isTie || !targetId) {
      return {
        ok: false,
        error: "It's a tie — discuss and vote again (no elimination).",
      };
    }

    const target = state.players.find((p) => p.id === targetId);
    if (!target) return { ok: false, error: "Invalid vote target." };

    // Mark eliminated
    const players = state.players.map((p) =>
      p.id === targetId ? { ...p, eliminated: true } : p,
    );
    const record = makeEliminationRecord(target, state.round);

    // Mr. White gets a final guess
    if (target.role === "mr_white") {
      set({
        players,
        lastEliminated: record,
        history: [...state.history, record],
        phase: "mr_white_guess",
        votes: {},
      });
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
      votes: {},
    });
    return { ok: true };
  },

  skipEliminationContinue: () => {
    // After tie message path — stay on vote cleared
    set({ phase: "vote", votes: {} });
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
      h.playerId === last.playerId && h.round === last.round ? updatedRecord : h,
    );

    if (correct) {
      set({
        lastEliminated: updatedRecord,
        history,
        phase: "game_over",
        winner: "mr_white",
        winReason: `${last.playerName} (Mr. White) guessed the word: “${civilianWord}”.`,
      });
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
  },

  continueAfterElimination: () => {
    const state = get();
    if (state.winner) {
      set({ phase: "game_over" });
      return;
    }
    // Next round: re-check (safety) and advance
    const result = evaluateWinner(state.players);
    if (result.winner) {
      set({
        phase: "game_over",
        winner: result.winner,
        winReason: result.reason,
      });
      return;
    }
    set({
      phase: "discuss",
      round: state.round + 1,
      discussTurn: 0,
      votes: {},
      lastEliminated: null,
    });
  },

  playAgainSamePlayers: () => {
    const names = get().players.map((p) => p.name);
    get().startGame(names);
  },
}));

export function selectCurrentRevealPlayer(state: GameState): Player | null {
  const id = state.dealOrder[state.revealIndex];
  if (!id) return null;
  return state.players.find((p) => p.id === id) ?? null;
}

export function selectAlive(state: GameState): Player[] {
  return alivePlayers(state.players);
}

export function selectAliveCounts(state: GameState) {
  return countAliveByRole(state.players);
}
