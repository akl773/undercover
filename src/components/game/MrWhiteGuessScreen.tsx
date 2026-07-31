"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { BrandMark, Card, PhaseLabel, Screen } from "@/components/ui/Screen";
import { useGameStore } from "@/lib/store";

export function MrWhiteGuessScreen() {
  const last = useGameStore((s) => s.lastEliminated);
  const submitMrWhiteGuess = useGameStore((s) => s.submitMrWhiteGuess);
  const [guess, setGuess] = useState("");

  if (!last) return null;

  return (
    <Screen className="justify-between gap-8">
      <BrandMark small />

      <div className="flex flex-1 flex-col justify-center gap-5">
        <div>
          <PhaseLabel>Mr. White</PhaseLabel>
          <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--paper)]">
            {last.playerName} is out
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Before leaving, Mr. White may guess the civilians’ word. One chance.
            Correct = instant solo win.
          </p>
        </div>

        <Card className="space-y-4">
          <label className="block text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
            Guess the civilian word
          </label>
          <input
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            placeholder="Type a word…"
            className="w-full rounded-xl border border-[var(--line)] bg-[var(--ink)] px-4 py-3.5 text-lg text-[var(--paper)] outline-none placeholder:text-[var(--muted)]/50 focus:border-[var(--gold)]"
            autoComplete="off"
            autoCapitalize="words"
            onKeyDown={(e) => {
              if (e.key === "Enter" && guess.trim()) {
                submitMrWhiteGuess(guess);
              }
            }}
          />
        </Card>
      </div>

      <div className="flex flex-col gap-3">
        <Button
          variant="gold"
          fullWidth
          disabled={!guess.trim()}
          onClick={() => submitMrWhiteGuess(guess)}
        >
          Submit guess
        </Button>
        <Button
          variant="ghost"
          fullWidth
          onClick={() => submitMrWhiteGuess("")}
        >
          Skip guess
        </Button>
      </div>
    </Screen>
  );
}
