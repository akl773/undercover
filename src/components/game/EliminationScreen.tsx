"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { BrandMark, Card, PhaseLabel, Screen } from "@/components/ui/Screen";
import { roleLabel } from "@/lib/game/roles";
import { playSfx } from "@/lib/sfx";
import { useGameStore } from "@/lib/store";

export function EliminationScreen() {
  const last = useGameStore((s) => s.lastEliminated);
  const continueAfterElimination = useGameStore(
    (s) => s.continueAfterElimination,
  );
  const wordPair = useGameStore((s) => s.wordPair);

  useEffect(() => {
    if (last) playSfx("reveal");
  }, [last?.playerId, last?.round]);

  if (!last) return null;

  const roleColor =
    last.role === "civilian"
      ? "text-[var(--gold)]"
      : last.role === "undercover"
        ? "text-[var(--ink-red)]"
        : "text-[var(--paper)]";

  return (
    <Screen className="justify-between gap-8">
      <BrandMark small />

      <div className="flex flex-1 flex-col justify-center gap-5">
        <div className="text-center">
          <PhaseLabel>Eliminated</PhaseLabel>
          <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--paper)]">
            {last.playerName}
          </h1>
        </div>

        <Card className="space-y-3 text-center">
          <p className="text-xs uppercase tracking-[0.25em] text-[var(--muted)]">
            Was
          </p>
          <p
            className={`font-[family-name:var(--font-display)] text-3xl ${roleColor}`}
          >
            {roleLabel(last.role)}
          </p>
          {last.role === "mr_white" && last.mrWhiteGuessCorrect === false && (
            <p className="text-sm text-[var(--muted)]">
              Guessed “{last.mrWhiteGuess}” — wrong.
              {wordPair ? ` The word was “${wordPair.civilian}”.` : ""}
            </p>
          )}
          {last.role === "civilian" && (
            <p className="text-sm text-[var(--muted)]">
              A civilian is gone. The hunt continues.
            </p>
          )}
          {last.role === "undercover" && (
            <p className="text-sm text-[var(--muted)]">
              An Undercover has been exposed.
            </p>
          )}
        </Card>
      </div>

      <Button variant="gold" fullWidth onClick={continueAfterElimination}>
        Continue
      </Button>
    </Screen>
  );
}
