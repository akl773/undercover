"use client";

import { Button } from "@/components/ui/Button";
import { BrandMark, Card, PhaseLabel, Screen } from "@/components/ui/Screen";
import { roleHint, roleLabel } from "@/lib/game/roles";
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
  const roleColor =
    player.role === "civilian"
      ? "text-[var(--gold)]"
      : player.role === "undercover"
        ? "text-[var(--ink-red)]"
        : "text-[var(--paper)]";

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
          <p className={`text-sm font-semibold uppercase tracking-[0.25em] ${roleColor}`}>
            {roleLabel(player.role)}
          </p>
          {player.role === "mr_white" ? (
            <div className="space-y-2 py-4">
              <p className="font-[family-name:var(--font-display)] text-4xl text-[var(--paper)]">
                ???
              </p>
              <p className="text-sm text-[var(--muted)]">You have no word.</p>
            </div>
          ) : (
            <div className="space-y-2 py-4">
              <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
                Your word
              </p>
              <p className="font-[family-name:var(--font-display)] text-4xl tracking-wide text-[var(--gold)]">
                {player.word}
              </p>
            </div>
          )}
          <p className="text-sm leading-relaxed text-[var(--muted)]">
            {roleHint(player.role)}
          </p>
        </Card>

        <p className="text-center text-xs text-[var(--muted)]">
          Memorize this, then hide it before passing the phone.
        </p>
      </div>

      <Button variant="primary" fullWidth onClick={hideReveal}>
        {isLast ? "Hide & start discussion" : "Hide word & pass phone"}
      </Button>
    </Screen>
  );
}
