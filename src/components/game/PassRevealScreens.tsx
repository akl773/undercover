"use client";

import { Button } from "@/components/ui/Button";
import { BrandMark, Card, PhaseLabel, Screen } from "@/components/ui/Screen";
import { roleLabel } from "@/lib/game/roles";
import {
  selectCurrentRevealPlayer,
  useGameStore,
} from "@/lib/store";

export function PassScreen() {
  const state = useGameStore();
  const player = selectCurrentRevealPlayer(state);
  const confirmPass = useGameStore((s) => s.confirmPass);
  const idx = state.revealIndex;
  const total = state.dealOrder.length;

  if (!player) return null;

  return (
    <Screen className="justify-between gap-8">
      <BrandMark small />
      <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
        <PhaseLabel>
          Secret {idx + 1} of {total}
        </PhaseLabel>
        <div className="space-y-3">
          <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">
            Pass the phone to
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-5xl text-[var(--paper)]">
            {player.name}
          </h1>
        </div>
        <p className="max-w-xs text-sm text-[var(--muted)]">
          Only {player.name} should look. Everyone else: look away.
        </p>
        <div className="h-24 w-24 rounded-full border-2 border-dashed border-[var(--line)] opacity-60" />
      </div>
      <Button variant="gold" fullWidth sfx="reveal" onClick={confirmPass}>
        I’m {player.name} — show my secret
      </Button>
    </Screen>
  );
}

export function RevealScreen() {
  const state = useGameStore();
  const player = selectCurrentRevealPlayer(state);
  const hideReveal = useGameStore((s) => s.hideReveal);
  const idx = state.revealIndex;
  const total = state.dealOrder.length;

  if (!player) return null;

  const isLast = idx >= total - 1;
  const isMrWhite = player.role === "mr_white";

  return (
    <Screen className="justify-between gap-8">
      <div className="flex items-center justify-between">
        <BrandMark small />
        <span className="text-xs text-[var(--muted)]">
          {idx + 1}/{total}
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
