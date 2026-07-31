"use client";

import { Button } from "@/components/ui/Button";
import { BrandMark, Card, PhaseLabel, Screen } from "@/components/ui/Screen";
import type { Player } from "@/lib/game/types";
import {
  selectAlive,
  selectCurrentSpeaker,
  useGameStore,
} from "@/lib/store";

export function DiscussScreen() {
  const state = useGameStore();
  const alive = selectAlive(state);
  const speaker = selectCurrentSpeaker(state);
  const nextSpeaker = useGameStore((s) => s.nextSpeaker);
  const beginEliminate = useGameStore((s) => s.beginEliminate);
  const goHome = useGameStore((s) => s.goHome);

  const orderPlayers: Player[] = [];
  for (const id of state.speakOrder) {
    const p = state.players.find((x) => x.id === id);
    if (p && !p.eliminated) orderPlayers.push(p);
  }

  return (
    <Screen className="gap-6">
      <div className="flex items-center justify-between">
        <BrandMark small />
        <span className="rounded-full border border-[var(--line)] px-3 py-1 text-xs text-[var(--muted)]">
          Round {state.round}
        </span>
      </div>

      <div>
        <PhaseLabel>Speaking round</PhaseLabel>
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--paper)]">
          Describe your word
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          One short clue each — never say the word. Civilians tend to speak
          earlier; Undercover and Mr. White lean toward the end.
        </p>
      </div>

      <Card className="text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
          Speaking now
          {state.speakOrder.length > 0
            ? ` · ${state.speakIndex + 1}/${state.speakOrder.length}`
            : ""}
        </p>
        <p className="mt-2 font-[family-name:var(--font-display)] text-4xl text-[var(--gold)]">
          {speaker?.name ?? "—"}
        </p>
        <Button
          variant="secondary"
          className="mt-5 !py-2.5 text-sm"
          onClick={nextSpeaker}
        >
          Next speaker
        </Button>
      </Card>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
          Speak order ({alive.length})
        </p>
        <ol className="flex flex-col gap-2">
          {(orderPlayers.length > 0 ? orderPlayers : alive).map((p, i) => {
            const active = speaker?.id === p.id;
            return (
              <li
                key={p.id}
                className={[
                  "rounded-xl border px-3 py-2.5 text-sm",
                  active
                    ? "border-[var(--gold)] bg-[var(--gold)]/10 text-[var(--gold)]"
                    : "border-[var(--line)] text-[var(--paper)]",
                ].join(" ")}
              >
                <span className="mr-2 text-[var(--muted)]">{i + 1}.</span>
                {p.name}
              </li>
            );
          })}
        </ol>
      </div>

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
