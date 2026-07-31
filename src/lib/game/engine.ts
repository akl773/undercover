import type {
  EliminationRecord,
  Player,
  Role,
  RoleConfig,
  WinnerSide,
  WordPair,
} from "./types";

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}

export function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function dealRoles(
  names: string[],
  config: RoleConfig,
  wordPair: WordPair,
): Player[] {
  const roles: Role[] = [
    ...Array.from({ length: config.civilian }, () => "civilian" as const),
    ...Array.from({ length: config.undercover }, () => "undercover" as const),
    ...Array.from({ length: config.mrWhite }, () => "mr_white" as const),
  ];

  if (roles.length !== names.length) {
    throw new Error("Role count must match player count");
  }

  const shuffledRoles = shuffle(roles);

  return names.map((name, i) => {
    const role = shuffledRoles[i]!;
    let word: string | null = null;
    if (role === "civilian") word = wordPair.civilian;
    if (role === "undercover") word = wordPair.undercover;
    return {
      id: createId(),
      name: name.trim() || `Player ${i + 1}`,
      role,
      word,
      eliminated: false,
    };
  });
}

export function alivePlayers(players: Player[]): Player[] {
  return players.filter((p) => !p.eliminated);
}

/**
 * Speak order for living players.
 * Undercover and Mr. White are biased toward the end so they hear more
 * civilian clues before speaking. First speaker is always a civilian when
 * any remain. Placement is still shuffled within that bias (not fixed seats).
 */
export function buildSpeakOrder(players: Player[]): string[] {
  const alive = alivePlayers(players);
  if (alive.length === 0) return [];
  if (alive.length === 1) return [alive[0]!.id];

  const civilians = shuffle(alive.filter((p) => p.role === "civilian"));
  const specials = shuffle(
    alive.filter((p) => p.role === "undercover" || p.role === "mr_white"),
  );

  if (civilians.length === 0) {
    return specials.map((p) => p.id);
  }
  if (specials.length === 0) {
    return civilians.map((p) => p.id);
  }

  // Open with a civilian whenever possible.
  const first = civilians[0]!;
  const restCivilians = civilians.slice(1);

  // Weighted merge: civilians lean early, specials lean late, with overlap
  // so order stays somewhat unpredictable.
  const rest = [...restCivilians, ...specials]
    .map((p) => {
      const isSpecial = p.role !== "civilian";
      const key = isSpecial
        ? 0.55 + Math.random() // [0.55, 1.55) — mostly back half
        : Math.random() * 0.9; // [0, 0.9) — mostly front/mid
      return { id: p.id, key };
    })
    .sort((a, b) => a.key - b.key)
    .map((x) => x.id);

  return [first.id, ...rest];
}

export function countAliveByRole(players: Player[]): {
  civilian: number;
  undercover: number;
  mrWhite: number;
  impostors: number;
} {
  const alive = alivePlayers(players);
  const civilian = alive.filter((p) => p.role === "civilian").length;
  const undercover = alive.filter((p) => p.role === "undercover").length;
  const mrWhite = alive.filter((p) => p.role === "mr_white").length;
  return {
    civilian,
    undercover,
    mrWhite,
    impostors: undercover + mrWhite,
  };
}

/**
 * Check win after an elimination (and optional failed Mr. White guess).
 * Matches official Undercover (Yanstar) app rules:
 * - Civilians win when no Undercover or Mr. White remain.
 * - Impostors win when they survive until only 1 civilian is left
 *   (or none remain as an edge case).
 */
export function evaluateWinner(players: Player[]): {
  winner: WinnerSide;
  reason: string;
} {
  const { civilian, impostors } = countAliveByRole(players);

  if (impostors === 0) {
    return {
      winner: "civilians",
      reason: "All Undercovers and Mr. White have been eliminated.",
    };
  }

  // Official app: infiltrators win when only 1 civilian remains.
  if (civilian <= 1) {
    return {
      winner: "impostors",
      reason:
        civilian === 0
          ? "No civilians remain."
          : "Only one civilian remains.",
    };
  }

  return { winner: null, reason: "" };
}

export function normalizeGuess(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ");
}

export function isCorrectCivilianGuess(
  guess: string,
  civilianWord: string,
): boolean {
  return normalizeGuess(guess) === normalizeGuess(civilianWord);
}

export function makeEliminationRecord(
  player: Player,
  round: number,
  extra?: Partial<EliminationRecord>,
): EliminationRecord {
  return {
    playerId: player.id,
    playerName: player.name,
    role: player.role,
    round,
    ...extra,
  };
}
