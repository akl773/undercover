"use client";

import { Button } from "@/components/ui/Button";
import { BrandMark, Card, PhaseLabel, Screen } from "@/components/ui/Screen";
import { useGameStore } from "@/lib/store";

export function HowToPlayScreen() {
  const setPhase = useGameStore((s) => s.setPhase);

  return (
    <Screen className="gap-6">
      <BrandMark small />
      <div>
        <PhaseLabel>Rules</PhaseLabel>
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--paper)]">
          How to play
        </h1>
      </div>

      <div className="flex flex-col gap-4 text-sm leading-relaxed text-[var(--muted)]">
        <Card>
          <h2 className="mb-2 font-semibold text-[var(--paper)]">Roles</h2>
          <ul className="space-y-2">
            <li>
              <span className="text-[var(--gold)]">Civilians</span> — all get the
              same word. Find and eliminate impostors.
            </li>
            <li>
              <span className="text-[var(--ink-red)]">Undercover</span> — gets a
              related but different word. Blend in; survive.
            </li>
            <li>
              <span className="text-[var(--paper)]">Mr. White</span> — gets no
              word. Listen, bluff, and if caught, guess the civilian word.
            </li>
          </ul>
        </Card>

        <Card>
          <h2 className="mb-2 font-semibold text-[var(--paper)]">Turn flow</h2>
          <ol className="list-decimal space-y-2 pl-4">
            <li>Pass the phone so each player privately sees their role & word.</li>
            <li>
              In order, each living player describes their word in one short clue
              — never say the word itself.
            </li>
            <li>Discuss who sounded off, then vote. Majority eliminates one player.</li>
            <li>Ties: no one is eliminated; vote again after more discussion.</li>
          </ol>
        </Card>

        <Card>
          <h2 className="mb-2 font-semibold text-[var(--paper)]">Winning</h2>
          <ul className="space-y-2">
            <li>
              <strong className="text-[var(--paper)]">Civilians</strong> win when
              every Undercover and Mr. White is eliminated.
            </li>
            <li>
              <strong className="text-[var(--paper)]">Impostors</strong> (Undercover
              + Mr. White) win when remaining civilians ≤ remaining impostors.
            </li>
            <li>
              <strong className="text-[var(--paper)]">Mr. White alone</strong> wins
              if eliminated and correctly guesses the civilian word.
            </li>
          </ul>
        </Card>

        <Card>
          <h2 className="mb-2 font-semibold text-[var(--paper)]">Pass-and-play tips</h2>
          <ul className="list-disc space-y-1 pl-4">
            <li>Hold the phone so only the current player can see the screen.</li>
            <li>Tap “Hide word” before handing the phone on.</li>
            <li>3–12 players. Mr. White is optional from 5+ (defaults on).</li>
          </ul>
        </Card>
      </div>

      <Button variant="gold" fullWidth onClick={() => setPhase("home")}>
        Back
      </Button>
    </Screen>
  );
}
