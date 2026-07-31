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

/**
 * Build a name→role map from the last deal (keys lowercased) for anti-repeat.
 */
export function rolesByPlayerName(players: Player[]): Record<string, Role> {
  const map: Record<string, Role> = {};
  for (const p of players) {
    const key = p.name.trim().toLowerCase();
    if (key) map[key] = p.role;
  }
  return map;
}

/**
 * Assign roles so special seats (Undercover / Mr. White) rotate when possible.
 * People who held a special role last game are deprioritized for the same seat;
 * last-game civilians are preferred. Pure random when there is no history.
 */
function assignRolesAvoidingRepeat(
  names: string[],
  config: RoleConfig,
  previousByName?: Record<string, Role> | null,
): Role[] {
  const n = names.length;
  const total =
    config.civilian + config.undercover + config.mrWhite;
  if (total !== n) {
    throw new Error("Role count must match player count");
  }

  // No history → classic shuffle (uniform random deal).
  if (!previousByName || Object.keys(previousByName).length === 0) {
    const bag: Role[] = [
      ...Array.from({ length: config.civilian }, () => "civilian" as const),
      ...Array.from({ length: config.undercover }, () => "undercover" as const),
      ...Array.from({ length: config.mrWhite }, () => "mr_white" as const),
    ];
    return shuffle(bag);
  }

  const roles: Role[] = Array.from({ length: n }, () => "civilian" as const);
  const remaining = new Set(Array.from({ length: n }, (_, i) => i));

  const weight = (index: number, target: Role): number => {
    const prev = previousByName[names[index]!.trim().toLowerCase()];
    // Random jitter keeps ties fair; large offsets enforce rotation.
    let w = Math.random();
    if (!prev || prev === "civilian") {
      w += 100; // preferred for any special seat
    } else if (prev !== target) {
      w += 30; // was a different special — ok before same-role again
    }
    // same special role last game: keep base random only (last resort)
    return w;
  };

  const pickFor = (target: Role): number => {
    let best: number | null = null;
    let bestW = -Infinity;
    for (const i of remaining) {
      const w = weight(i, target);
      if (w > bestW) {
        bestW = w;
        best = i;
      }
    }
    if (best == null) {
      throw new Error("No players left to assign roles");
    }
    remaining.delete(best);
    return best;
  };

  // Scarcer specials first so Mr. White rotates cleanly.
  for (let i = 0; i < config.mrWhite; i++) {
    roles[pickFor("mr_white")] = "mr_white";
  }
  for (let i = 0; i < config.undercover; i++) {
    roles[pickFor("undercover")] = "undercover";
  }
  // remaining indices already civilian
  return roles;
}

export function dealRoles(
  names: string[],
  config: RoleConfig,
  wordPair: WordPair,
  previousByName?: Record<string, Role> | null,
): Player[] {
  const assigned = assignRolesAvoidingRepeat(names, config, previousByName);

  return names.map((name, i) => {
    const role = assigned[i]!;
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
