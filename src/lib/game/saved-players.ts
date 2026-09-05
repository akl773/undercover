import type { Role, RoleConfig, WordDifficulty } from "./types";

const STORAGE_KEY = "undercover.saved-setup.v1";

const WORD_DIFFICULTIES: WordDifficulty[] = ["easy", "medium", "hard", "mixed"];
const ROLES: Role[] = ["civilian", "undercover", "mr_white"];

export interface SavedSetup {
  names: string[];
  allowMrWhite: boolean;
  roleConfig?: RoleConfig;
  wordDifficulty?: WordDifficulty;
  /** Recent deals' roles by lowercase name, newest first (avoid repeats) */
  recentDeals?: Record<string, Role>[];
  /** Legacy single-deal field; migrated into `recentDeals` on load */
  lastRoles?: Record<string, Role>;
}

function isWordDifficulty(value: unknown): value is WordDifficulty {
  return WORD_DIFFICULTIES.includes(value as WordDifficulty);
}

function isRoleConfig(value: unknown): value is RoleConfig {
  if (!value || typeof value !== "object") return false;
  const c = value as Record<string, unknown>;
  return (
    typeof c.civilian === "number" &&
    typeof c.undercover === "number" &&
    typeof c.mrWhite === "number"
  );
}

function isRole(value: unknown): value is Role {
  return typeof value === "string" && ROLES.includes(value as Role);
}

function isLastRoles(value: unknown): value is Record<string, Role> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  return Object.entries(value as Record<string, unknown>).every(
    ([k, v]) => typeof k === "string" && isRole(v),
  );
}

function isSavedSetup(value: unknown): value is SavedSetup {
  if (!value || typeof value !== "object") return false;
  const s = value as Record<string, unknown>;
  if (!Array.isArray(s.names) || !s.names.every((n) => typeof n === "string")) {
    return false;
  }
  if (typeof s.allowMrWhite !== "boolean") return false;
  if (s.roleConfig !== undefined && !isRoleConfig(s.roleConfig)) return false;
  if (s.wordDifficulty !== undefined && !isWordDifficulty(s.wordDifficulty)) {
    return false;
  }
  if (s.lastRoles !== undefined && !isLastRoles(s.lastRoles)) return false;
  if (
    s.recentDeals !== undefined &&
    (!Array.isArray(s.recentDeals) || !s.recentDeals.every(isLastRoles))
  ) {
    return false;
  }
  return true;
}

export function loadSavedSetup(): SavedSetup | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isSavedSetup(parsed)) return null;
    const names = parsed.names.map((n) => n.trim()).filter(Boolean);
    if (names.length < 3) return null;
    return {
      names: names.slice(0, 12),
      allowMrWhite: parsed.allowMrWhite,
      roleConfig: parsed.roleConfig,
      wordDifficulty: parsed.wordDifficulty,
      recentDeals:
        parsed.recentDeals ?? (parsed.lastRoles ? [parsed.lastRoles] : []),
    };
  } catch {
    return null;
  }
}

export function saveSetup(data: SavedSetup): void {
  if (typeof window === "undefined") return;
  try {
    const names = data.names.map((n) => n.trim()).filter(Boolean).slice(0, 12);
    if (names.length < 3) return;
    const payload: SavedSetup = {
      names,
      allowMrWhite: data.allowMrWhite,
      roleConfig: data.roleConfig,
      wordDifficulty: data.wordDifficulty,
      recentDeals: data.recentDeals ?? [],
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Quota or private mode — ignore
  }
}

export function clearSavedSetup(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
