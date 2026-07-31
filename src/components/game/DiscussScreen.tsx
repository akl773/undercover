"use client";

import { Button } from "@/components/ui/Button";
import { BrandMark, Card, PhaseLabel, Screen } from "@/components/ui/Screen";
import { selectAlive, useGameStore } from "@/lib/store";

export function DiscussScreen() {
  const state = useGameStore();
  const alive = selectAlive(state);
  const beginEliminate = useGameStore((s) => s.beginEliminate);
  const goHome = useGameStore((s) => s.goHome);

  return (
    <Screen className="gap-6">
      <div className="flex items-center justify-between">
        <BrandMark small />
        <span className="rounded-full border border-[var(--line)] px-3 py-1 text-xs text-[var(--muted)]">
          Round {state.round}
        </span>
      </div>

      <div>
        <PhaseLabel>Discussion</PhaseLabel>
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--paper)]">
          Talk it out
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Take turns describing your word — never say it out loud. When the
          table agrees who goes, open elimination.
        </p>
      </div>

      <Card className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
          Still in ({alive.length})
        </p>
        <ul className="grid grid-cols-2 gap-2">
          {alive.map((p) => (
            <li
              key={p.id}
              className="rounded-xl border border-[var(--line)] px-3 py-2.5 text-sm text-[var(--paper)]"
            >
              {p.name}
            </li>
          ))}
        </ul>
      </Card>

      {state.history.length > 0 && (
        <p className="text-xs text-[var(--muted)]">
          Out: {state.history.map((h) => h.playerName).join(" · ")}
        </p>
      )}

      <div className="mt-auto flex flex-col gap-3 pt-4">
        <Button variant="gold" fullWidth onClick={beginEliminate}>
          Eliminate someone
        </Button>
        <Button variant="ghost" fullWidth onClick={goHome}>
          Quit to home
        </Button>
      </div>
    </Screen>
  );
}
