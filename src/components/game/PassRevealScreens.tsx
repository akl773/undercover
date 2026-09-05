"use client";

import { Button } from "@/components/ui/Button";
import { BrandMark, Card, PhaseLabel, Screen } from "@/components/ui/Screen";
import { roleLabel } from "@/lib/game/roles";
import { playSfx } from "@/lib/sfx";
import {
  selectCurrentRevealPlayer,
  useGameStore,
} from "@/lib/store";

export function PassScreen() {
  const players = useGameStore((s) => s.players);
  const revealedIds = useGameStore((s) => s.revealedIds);
  const openReveal = useGameStore((s) => s.openReveal);

  const revealed = new Set(revealedIds);
  const waiting = players.filter((p) => !revealed.has(p.id));
  const done = revealedIds
    .map((id) => players.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <Screen className="gap-6">
      <div className="flex items-center justify-between">
        <BrandMark small />
        <span className="rounded-full border border-[var(--line)] px-3 py-1 text-xs text-[var(--muted)]">
          {done.length}/{players.length} seen
        </span>
      </div>

      <div>
        <PhaseLabel>Deal</PhaseLabel>
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--paper)]">
          Tap your name
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Pass the phone around the table. Tap your own card, read your
          secret, hide it, and hand the phone to the next person.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {waiting.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              playSfx("reveal");
              openReveal(p.id);
            }}
            className="rounded-2xl border border-[var(--gold)]/60 bg-[var(--gold)]/10 px-3 py-5 text-center font-[family-name:var(--font-display)] text-xl text-[var(--paper)] transition active:scale-95"
          >
            {p.name}
          </button>
        ))}
      </div>

      {done.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
            Already seen
          </p>
          <div className="grid grid-cols-2 gap-2">
            {done.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-[var(--line)] px-3 py-2.5 text-center text-sm text-[var(--muted)] line-through"
              >
                {p.name}
              </div>
            ))}
          </div>
        </div>
      )}
    </Screen>
  );
}

export function RevealScreen() {
  const state = useGameStore();
  const player = selectCurrentRevealPlayer(state);
  const hideReveal = useGameStore((s) => s.hideReveal);
  const seen = state.revealedIds.length + 1;
  const total = state.players.length;

  if (!player) return null;

  const isLast = seen >= total;
  const isMrWhite = player.role === "mr_white";

  return (
    <Screen className="justify-between gap-8">
      <div className="flex items-center justify-between">
        <BrandMark small />
        <span className="text-xs text-[var(--muted)]">
          {seen}/{total}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-center gap-5">
        <div>
          <PhaseLabel>Your secret</PhaseLabel>
          <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--paper)]">
            {player.name}
          </h1>
        </div>

        <Card className="space-y-4 text-center">
          {isMrWhite ? (
            <>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[var(--paper)]">
                {roleLabel("mr_white")}
              </p>
              <div className="space-y-3 py-4">
                <p className="font-[family-name:var(--font-display)] text-4xl text-[var(--paper)]">
                  ???
                </p>
                <p className="text-sm text-[var(--muted)]">You have no word.</p>
                {state.wordPair?.category && (
                  <p className="mx-auto inline-block rounded-full border border-[var(--gold)]/50 px-4 py-1.5 text-sm text-[var(--gold)]">
                    Hint: {state.wordPair.category}
                  </p>
                )}
              </div>
              <p className="text-sm leading-relaxed text-[var(--muted)]">
                The word is something in this theme. Listen carefully, bluff
                your clues, and try to guess the civilian word if you’re caught.
              </p>
            </>
          ) : (
            <>
              {/* Civilian + Undercover: word only — do not reveal role */}
              <div className="space-y-2 py-4">
                <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
                  Your word
                </p>
                <p className="font-[family-name:var(--font-display)] text-4xl tracking-wide text-[var(--gold)]">
                  {player.word}
                </p>
              </div>
              <p className="text-sm leading-relaxed text-[var(--muted)]">
                Describe this without saying it. Find anyone who doesn’t share
                your word — or who seems to have none.
              </p>
            </>
          )}
        </Card>

        <p className="text-center text-xs text-[var(--muted)]">
          Memorize this, then hide it before passing the phone.
        </p>
      </div>

      <Button variant="primary" fullWidth onClick={hideReveal}>
        {isLast
          ? "Hide & start discussion"
          : isMrWhite
            ? "Hide & pass phone"
            : "Hide word & pass phone"}
      </Button>
    </Screen>
  );
}
