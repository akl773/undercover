"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { BrandMark, Card, PhaseLabel, Screen } from "@/components/ui/Screen";
import { defaultRoleConfig, isValidRoleConfig } from "@/lib/game/roles";
import type { WordDifficulty } from "@/lib/game/types";
import { DEFAULT_PLAYER_NAMES, useGameStore } from "@/lib/store";

const DIFFICULTIES: {
  value: WordDifficulty;
  label: string;
  hint: string;
}[] = [
  {
    value: "mixed",
    label: "Mixed",
    hint: "Any pair from the whole deck — a surprise every round.",
  },
  {
    value: "easy",
    label: "Close",
    hint: "Near-twin words. Hard for civilians to spot the Undercover.",
  },
  {
    value: "medium",
    label: "Related",
    hint: "Clearly related words. A fair fight for everyone.",
  },
  {
    value: "hard",
    label: "Distant",
    hint: "Loosely related words. Easy for civilians, the Undercover is exposed fast.",
  },
];

export function SetupScreen() {
  const goHome = useGameStore((s) => s.goHome);
  const startGame = useGameStore((s) => s.startGame);
  const names = useGameStore((s) => s.setupNames);
  const setSetupNames = useGameStore((s) => s.setSetupNames);
  const clearSetupPlayers = useGameStore((s) => s.clearSetupPlayers);
  const roleConfig = useGameStore((s) => s.roleConfig);
  const setRoleConfig = useGameStore((s) => s.setRoleConfig);
  const allowMrWhite = useGameStore((s) => s.allowMrWhite);
  const setAllowMrWhite = useGameStore((s) => s.setAllowMrWhite);
  const wordDifficulty = useGameStore((s) => s.wordDifficulty);
  const setWordDifficulty = useGameStore((s) => s.setWordDifficulty);

  const [error, setError] = useState("");

  const filledCount = names.filter((n) => n.trim()).length;

  const suggested = useMemo(
    () => defaultRoleConfig(Math.max(3, filledCount || 5), allowMrWhite),
    [filledCount, allowMrWhite],
  );

  // Keep role config in sync when player count changes
  const effectiveConfig = useMemo(() => {
    const n = Math.max(3, filledCount || names.length);
    const total =
      roleConfig.civilian + roleConfig.undercover + roleConfig.mrWhite;
    if (total !== n) return defaultRoleConfig(n, allowMrWhite);
    return roleConfig;
  }, [filledCount, names.length, roleConfig, allowMrWhite]);

  function updateName(i: number, value: string) {
    setSetupNames(names.map((n, idx) => (idx === i ? value : n)));
    setError("");
  }

  function addPlayer() {
    if (names.length >= 12) return;
    setSetupNames([...names, ""]);
  }

  function removePlayer(i: number) {
    if (names.length <= 3) return;
    setSetupNames(names.filter((_, idx) => idx !== i));
  }

  function fillDemo() {
    setSetupNames([...DEFAULT_PLAYER_NAMES]);
    setRoleConfig(defaultRoleConfig(DEFAULT_PLAYER_NAMES.length, allowMrWhite));
    setError("");
  }

  function clearPlayers() {
    clearSetupPlayers();
    setError("");
  }

  function onToggleMrWhite() {
    const next = !allowMrWhite;
    setAllowMrWhite(next);
    const n = Math.max(3, filledCount || names.length);
    setRoleConfig(defaultRoleConfig(n, next));
  }

  function adjustRole(
    key: "civilian" | "undercover" | "mrWhite",
    delta: number,
  ) {
    const n = Math.max(3, filledCount || names.length);
    const next = { ...effectiveConfig };
    if (delta > 0) {
      // Take from civilians when growing another role (or grow civilians from impostors)
      if (key === "civilian") {
        if (next.undercover + next.mrWhite <= 1) return;
        if (next.undercover > 1) next.undercover -= 1;
        else if (next.mrWhite > 0) next.mrWhite -= 1;
        else return;
        next.civilian += 1;
      } else {
        if (next.civilian <= next.undercover + next.mrWhite) return;
        if (next.civilian < 2) return;
        next.civilian -= 1;
        next[key] += 1;
      }
    } else {
      if (key === "civilian") {
        // Prefer adding undercover when shrinking civilians
        if (next.civilian <= next.undercover + next.mrWhite + 1) return;
        if (next.civilian < 2) return;
        next.civilian -= 1;
        next.undercover += 1;
      } else {
        if (next[key] < 1) return;
        if (key === "undercover" && next.undercover <= 1) return;
        next[key] -= 1;
        next.civilian += 1;
      }
    }
    if (!allowMrWhite && next.mrWhite > 0) return;
    if (next.civilian + next.undercover + next.mrWhite !== n) return;
    if (!isValidRoleConfig(next, n)) return;
    setRoleConfig(next);
  }

  function onStart() {
    setRoleConfig(effectiveConfig);
    const result = startGame(names);
    if (!result.ok) setError(result.error);
  }

  const n = Math.max(3, filledCount || names.length);
  const configOk = isValidRoleConfig(effectiveConfig, n) || filledCount < 3;

  return (
    <Screen className="gap-6">
      <div className="flex items-center justify-between gap-3">
        <BrandMark small />
        <Button variant="ghost" onClick={goHome}>
          Cancel
        </Button>
      </div>

      <div>
        <PhaseLabel>Setup</PhaseLabel>
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--paper)]">
          Who’s playing?
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          3–12 players. One shared phone. Roster is saved when you deal.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        {names.map((name, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-6 text-center text-xs text-[var(--muted)]">
              {i + 1}
            </span>
            <input
              value={name}
              onChange={(e) => updateName(i, e.target.value)}
              placeholder={`Player ${i + 1}`}
              maxLength={20}
              className="flex-1 rounded-xl border border-[var(--line)] bg-[var(--ink)] px-4 py-3 text-[var(--paper)] outline-none placeholder:text-[var(--muted)]/60 focus:border-[var(--gold)]"
              autoComplete="off"
            />
            {names.length > 3 && (
              <button
                type="button"
                onClick={() => removePlayer(i)}
                className="px-2 text-[var(--muted)] hover:text-[var(--ink-red)]"
                aria-label="Remove player"
              >
                ✕
              </button>
            )}
          </div>
        ))}
        <div className="mt-1 flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={addPlayer}
            disabled={names.length >= 12}
            className="flex-1 !py-2.5 text-sm"
          >
            + Add player
          </Button>
          <Button
            variant="ghost"
            onClick={fillDemo}
            className="!py-2.5 text-sm"
          >
            Demo names
          </Button>
          <Button
            variant="ghost"
            onClick={clearPlayers}
            disabled={filledCount === 0}
            className="!py-2.5 text-sm text-[var(--muted)] hover:text-[var(--ink-red)]"
          >
            Clear players
          </Button>
        </div>
      </div>

      <Card className="space-y-3">
        <div>
          <p className="font-semibold text-[var(--paper)]">
            Word closeness
          </p>
          <p className="text-xs text-[var(--muted)]">
            How similar the two secret words are
          </p>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {DIFFICULTIES.map((d) => (
            <button
              key={d.value}
              type="button"
              onClick={() => setWordDifficulty(d.value)}
              className={[
                "rounded-xl border px-2 py-2 text-sm font-medium transition",
                wordDifficulty === d.value
                  ? "border-[var(--gold)] bg-[var(--gold)]/10 text-[var(--gold)]"
                  : "border-[var(--line)] text-[var(--muted)] hover:border-[var(--gold)]/50",
              ].join(" ")}
            >
              {d.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-[var(--muted)]">
          {DIFFICULTIES.find((d) => d.value === wordDifficulty)?.hint}
        </p>
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-semibold text-[var(--paper)]">Roles</p>
            <p className="text-xs text-[var(--muted)]">
              Auto-balanced for {n} players
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleMrWhite}
            className={[
              "rounded-full border px-3 py-1.5 text-xs font-medium transition",
              allowMrWhite
                ? "border-[var(--gold)] text-[var(--gold)]"
                : "border-[var(--line)] text-[var(--muted)]",
            ].join(" ")}
          >
            Mr. White {allowMrWhite ? "on" : "off"}
          </button>
        </div>

        <RoleRow
          label="Civilians"
          value={effectiveConfig.civilian}
          onDec={() => adjustRole("civilian", -1)}
          onInc={() => adjustRole("civilian", 1)}
        />
        <RoleRow
          label="Undercover"
          value={effectiveConfig.undercover}
          onDec={() => adjustRole("undercover", -1)}
          onInc={() => adjustRole("undercover", 1)}
        />
        {allowMrWhite && (
          <RoleRow
            label="Mr. White"
            value={effectiveConfig.mrWhite}
            onDec={() => adjustRole("mrWhite", -1)}
            onInc={() => adjustRole("mrWhite", 1)}
          />
        )}

        {!configOk && filledCount >= 3 && (
          <p className="text-xs text-[var(--ink-red)]">
            Adjust roles so totals match player count and civilians stay majority.
          </p>
        )}
        {filledCount < 3 && (
          <p className="text-xs text-[var(--muted)]">
            Suggested for 5: {suggested.civilian}C · {suggested.undercover}U
            {allowMrWhite ? ` · ${suggested.mrWhite}W` : ""}
          </p>
        )}
      </Card>

      {error && (
        <p className="text-sm text-[var(--ink-red)]" role="alert">
          {error}
        </p>
      )}

      <Button variant="gold" fullWidth onClick={onStart}>
        Deal secrets
      </Button>
    </Screen>
  );
}

function RoleRow({
  label,
  value,
  onDec,
  onInc,
}: {
  label: string;
  value: number;
  onDec: () => void;
  onInc: () => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-[var(--muted)]">{label}</span>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onDec}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--line)] text-[var(--paper)] hover:border-[var(--gold)]"
        >
          −
        </button>
        <span className="w-6 text-center font-semibold text-[var(--paper)]">
          {value}
        </span>
        <button
          type="button"
          onClick={onInc}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--line)] text-[var(--paper)] hover:border-[var(--gold)]"
        >
          +
        </button>
      </div>
    </div>
  );
}
