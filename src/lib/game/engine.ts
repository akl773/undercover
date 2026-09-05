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
 * Build a name→role map from a deal (keys lowercased).
 * Kept per game so the next deal can avoid echoing recent ones.
 */
export function rolesByPlayerName(players: Player[]): Record<string, Role> {
  const map: Record<string, Role> = {};
  for (const p of players) {
    const key = p.name.trim().toLowerCase();
    if (key) map[key] = p.role;
  }
  return map;
}

/** Uniform random role bag for this config. */
function randomRoleBag(config: RoleConfig): Role[] {
  return shuffle([
    ...Array.from({ length: config.civilian }, () => "civilian" as const),
    ...Array.from({ length: config.undercover }, () => "undercover" as const),
    ...Array.from({ length: config.mrWhite }, () => "mr_white" as const),
  ]);
}

function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let result = 1;
  for (let i = 1; i <= k; i++) result = (result * (n - k + i)) / i;
  return Math.round(result);
}

/** How many past deals a new deal is checked against. */
export const RECENT_DEALS_LIMIT = 4;

/** Lowercase names of everyone who is not a civilian in a deal. */
function impostorKey(byName: Record<string, Role>): string {
  return Object.entries(byName)
    .filter(([, role]) => role !== "civilian")
    .map(([name]) => name)
    .sort()
    .join("|");
}

/** True if any current Mr. White was also Mr. White in the given deal. */
function mrWhiteRepeats(
  names: string[],
  roles: Role[],
  previousByName: Record<string, Role>,
): boolean {
  for (let i = 0; i < names.length; i++) {
    if (roles[i] !== "mr_white") continue;
    const key = names[i]!.trim().toLowerCase();
    if (previousByName[key] === "mr_white") return true;
  }
  return false;
}

/**
 * True if the candidate deal should be rejected against the given history
 * (newest first):
 * - Mr. White is the same person as in the most recent deal.
 * - The impostor group (Undercovers + Mr. White) is the same set of people
 *   as in any recent deal. This is what stops "game 3 looked exactly like
 *   game 1" — a plain shuffle repeats a full deal far more often than a
 *   table of players expects.
 */
function dealRepeatsRecent(
  names: string[],
  roles: Role[],
  recent: Record<string, Role>[],
): boolean {
  if (recent.length === 0) return false;
  const latest = recent[0]!;
  if (Object.keys(latest).length > 0 && mrWhiteRepeats(names, roles, latest)) {
    return true;
  }

  const candidate: Record<string, Role> = {};
  names.forEach((name, i) => {
    candidate[name.trim().toLowerCase()] = roles[i]!;
  });
  const key = impostorKey(candidate);
  return recent.some(
    (deal) => Object.keys(deal).length > 0 && impostorKey(deal) === key,
  );
}

/**
 * Shuffle until the bag clears the history. Tries the whole history first,
 * then progressively fewer past games, then gives up and returns a plain
 * random bag.
 */
function pickFreshRoleBag(
  names: string[],
  config: RoleConfig,
  history: Record<string, Role>[],
): Role[] {
  const attemptsPerDepth = 40;
  // Never rule out more than half the possible impostor groups, or a small
  // table (3 players = 3 groups) would turn into a predictable rotation.
  const impostors = config.undercover + config.mrWhite;
  const possibleGroups = choose(names.length, impostors);
  const maxDepth = Math.min(history.length, Math.floor(possibleGroups / 2));
  let bag = randomRoleBag(config);
  for (let depth = maxDepth; depth > 0; depth--) {
    const window = history.slice(0, depth);
    for (let attempt = 0; attempt < attemptsPerDepth; attempt++) {
      if (!dealRepeatsRecent(names, bag, window)) return bag;
      bag = randomRoleBag(config);
    }
  }
  return bag;
}

/**
 * Random role deal each game, re-rolled so it does not echo recent games.
 * `recentDeals` is newest first. If the group is too small to avoid every
 * recent deal (e.g. 3 players have only 3 possible deals), the check relaxes
 * to fewer past games before falling back to a plain shuffle.
 */
export function dealRoles(
  names: string[],
  config: RoleConfig,
  wordPair: WordPair,
  recentDeals?: Record<string, Role>[] | Record<string, Role> | null,
): Player[] {
  const total =
    config.civilian + config.undercover + config.mrWhite;
  if (total !== names.length) {
    throw new Error("Role count must match player count");
  }

  const history: Record<string, Role>[] = Array.isArray(recentDeals)
    ? recentDeals
    : recentDeals
      ? [recentDeals]
      : [];

  const assigned = pickFreshRoleBag(names, config, history);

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
 * Speak order for living players: a uniform shuffle with one rule from the
 * official game — Mr. White never opens the round, since they have heard no
 * clues yet. No other role bias, so the order leaks nothing about
 * civilians or Undercovers.
 */
export function buildSpeakOrder(players: Player[]): string[] {
  const alive = alivePlayers(players);
  if (alive.length <= 1) return alive.map((p) => p.id);

  const order = shuffle(alive);
  if (order[0]!.role === "mr_white") {
    const swap = order.findIndex((p) => p.role !== "mr_white");
    if (swap > 0) [order[0], order[swap]] = [order[swap]!, order[0]!];
  }
  return order.map((p) => p.id);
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
