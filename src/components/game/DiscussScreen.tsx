"use client";

import { Button } from "@/components/ui/Button";
import { BrandMark, Card, PhaseLabel, Screen } from "@/components/ui/Screen";
import { selectAlive, useGameStore } from "@/lib/store";

export function DiscussScreen() {
  const state = useGameStore();
  const alive = selectAlive(state);
  const nextDiscussTurn = useGameStore((s) => s.nextDiscussTurn);
  const beginVote = useGameStore((s) => s.beginVote);
  const goHome = useGameStore((s) => s.goHome);

  const speaker = alive[state.discussTurn % Math.max(alive.length, 1)];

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
          Describe your word
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          One clue each — never say the actual word. Sound natural. Listen for
          cracks.
        </p>
      </div>

      <Card className="text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
          Speaking now
        </p>
        <p className="mt-2 font-[family-name:var(--font-display)] text-4xl text-[var(--gold)]">
          {speaker?.name ?? "—"}
        </p>
        <Button
          variant="secondary"
          className="mt-5 !py-2.5 text-sm"
          onClick={nextDiscussTurn}
        >
          Next speaker
        </Button>
      </Card>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
          Still in ({alive.length})
        </p>
        <ul className="grid grid-cols-2 gap-2">
          {alive.map((p, i) => (
            <li
              key={p.id}
              className={[
                "rounded-xl border px-3 py-2.5 text-sm",
                speaker?.id === p.id
                  ? "border-[var(--gold)] bg-[var(--gold)]/10 text-[var(--gold)]"
                  : "border-[var(--line)] text-[var(--paper)]",
              ].join(" ")}
            >
              <span className="mr-2 text-[var(--muted)]">{i + 1}.</span>
              {p.name}
            </li>
          ))}
        </ul>
      </div>

      {state.history.length > 0 && (
        <div className="text-xs text-[var(--muted)]">
          Eliminated:{" "}
          {state.history.map((h) => h.playerName).join(" · ")}
        </div>
      )}

      <div className="mt-auto flex flex-col gap-3 pt-4">
        <Button variant="gold" fullWidth onClick={beginVote}>
          Ready to vote
        </Button>
        <Button variant="ghost" fullWidth onClick={goHome}>
          Quit to home
        </Button>
      </div>
    </Screen>
  );
}
