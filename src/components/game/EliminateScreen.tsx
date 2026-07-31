"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { BrandMark, PhaseLabel, Screen } from "@/components/ui/Screen";
import { playSfx } from "@/lib/sfx";
import { selectAlive, useGameStore } from "@/lib/store";

export function EliminateScreen() {
  const state = useGameStore();
  const alive = selectAlive(state);
  const eliminatePlayer = useGameStore((s) => s.eliminatePlayer);
  const beginDiscuss = useGameStore((s) => s.beginDiscuss);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const selected = alive.find((p) => p.id === selectedId);

  function onConfirm() {
    if (!selectedId) {
      setError("Tap a player first.");
      return;
    }
    playSfx("danger");
    const result = eliminatePlayer(selectedId);
    if (!result.ok) setError(result.error);
    else setError("");
  }

  return (
    <Screen className="gap-6">
      <div className="flex items-center justify-between">
        <BrandMark small />
        <span className="text-xs text-[var(--muted)]">Round {state.round}</span>
      </div>

      <div>
        <PhaseLabel>Eliminate</PhaseLabel>
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--paper)]">
          Who’s out?
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Group decided offline — just tap the player and confirm.
        </p>
      </div>

      <ul className="flex flex-col gap-2">
        {alive.map((p) => {
          const active = selectedId === p.id;
          return (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => {
                  playSfx("tap");
                  setSelectedId(p.id);
                  setError("");
                }}
                className={[
                  "w-full rounded-xl border px-4 py-3.5 text-left text-base transition",
                  active
                    ? "border-[var(--ink-red)] bg-[var(--ink-red)]/15 text-[var(--paper)]"
                    : "border-[var(--line)] text-[var(--paper)] hover:border-[var(--gold)]/60",
                ].join(" ")}
              >
                {p.name}
              </button>
            </li>
          );
        })}
      </ul>

      {error && (
        <p className="text-sm text-[var(--ink-red)]" role="alert">
          {error}
        </p>
      )}

      <div className="mt-auto flex flex-col gap-3 pt-2">
        <Button
          variant="primary"
          fullWidth
          disabled={!selected}
          sfx={null}
          onClick={onConfirm}
        >
          {selected ? `Eliminate ${selected.name}` : "Pick a player"}
        </Button>
        <Button variant="ghost" fullWidth onClick={beginDiscuss}>
          Back to discussion
        </Button>
      </div>
    </Screen>
  );
}
