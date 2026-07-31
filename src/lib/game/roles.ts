import type { RoleConfig } from "./types";

/**
 * Classic-style default role mix by player count.
 * Mr. White appears from 5 players; second Undercover from 7.
 */
export function defaultRoleConfig(
  playerCount: number,
  allowMrWhite = true,
): RoleConfig {
  const n = Math.max(3, Math.min(12, playerCount));

  const table: Record<number, RoleConfig> = {
    3: { civilian: 2, undercover: 1, mrWhite: 0 },
    4: { civilian: 3, undercover: 1, mrWhite: 0 },
    5: { civilian: 3, undercover: 1, mrWhite: 1 },
    6: { civilian: 4, undercover: 1, mrWhite: 1 },
    7: { civilian: 4, undercover: 2, mrWhite: 1 },
    8: { civilian: 5, undercover: 2, mrWhite: 1 },
    9: { civilian: 6, undercover: 2, mrWhite: 1 },
    10: { civilian: 6, undercover: 3, mrWhite: 1 },
    11: { civilian: 7, undercover: 3, mrWhite: 1 },
    12: { civilian: 8, undercover: 3, mrWhite: 1 },
  };

  const base = { ...table[n]! };

  if (!allowMrWhite && base.mrWhite > 0) {
    base.civilian += base.mrWhite;
    base.mrWhite = 0;
  }

  return base;
}

export function totalRoles(config: RoleConfig): number {
  return config.civilian + config.undercover + config.mrWhite;
}

export function isValidRoleConfig(
  config: RoleConfig,
  playerCount: number,
): boolean {
  if (config.civilian < 1) return false;
  if (config.undercover < 1) return false;
  if (config.mrWhite < 0) return false;
  if (totalRoles(config) !== playerCount) return false;
  // Need enough civilians that the game can start meaningfully
  if (config.civilian < config.undercover + config.mrWhite) return false;
  return true;
}

export function roleLabel(role: "civilian" | "undercover" | "mr_white"): string {
  switch (role) {
    case "civilian":
      return "Civilian";
    case "undercover":
      return "Undercover";
    case "mr_white":
      return "Mr. White";
  }
}

/** Hints shown on secret reveal. Undercover is never told their role. */
export function roleHint(role: "civilian" | "undercover" | "mr_white"): string {
  switch (role) {
    case "civilian":
    case "undercover":
      return "Describe this without saying it. Find anyone who doesn’t share your word.";
    case "mr_white":
      return "You have no word. Listen carefully and fake it.";
  }
}
