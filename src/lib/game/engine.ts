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
 * Random speak order for living players.
 * Mr. White is never first when at least one non–Mr. White is still alive
 * (so they can hear a real clue before speaking).
 */
export function buildSpeakOrder(players: Player[]): string[] {
  const alive = alivePlayers(players);
  if (alive.length === 0) return [];
  if (alive.length === 1) return [alive[0]!.id];

  const nonWhite = alive.filter((p) => p.role !== "mr_white");
  const whites = alive.filter((p) => p.role === "mr_white");

  if (nonWhite.length === 0) {
    return shuffle(alive.map((p) => p.id));
  }

  const firstPool = shuffle(nonWhite);
  const first = firstPool[0]!;
  const rest = shuffle([
    ...firstPool.slice(1),
    ...whites,
  ]);
  return [first.id, ...rest.map((p) => p.id)];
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
 * Impostors win when remaining civilians ≤ remaining impostors.
 * Civilians win when no impostors remain.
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

  if (civilian <= impostors) {
    return {
      winner: "impostors",
      reason:
        civilian === 0
          ? "No civilians remain."
          : "Impostors equal or outnumber the civilians.",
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
