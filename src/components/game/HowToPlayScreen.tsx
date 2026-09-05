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
              same word (they only see the word, not a role title).
            </li>
            <li>
              <span className="text-[var(--ink-red)]">Undercover</span> — gets a
              related but different word. They do <strong className="text-[var(--paper)]">not</strong>{" "}
              learn they are Undercover — only the word, same UI as civilians.
            </li>
            <li>
              <span className="text-[var(--paper)]">Mr. White</span> — the only
              player told their role. No word: listen, bluff, guess if caught.
            </li>
          </ul>
        </Card>

        <Card>
          <h2 className="mb-2 font-semibold text-[var(--paper)]">Turn flow</h2>
          <ol className="list-decimal space-y-2 pl-4">
            <li>
              Pass the phone around: tap your own name to see your secret, hide
              it, and hand the phone to whoever is next to you.
            </li>
            <li>
              Speaking round: each living player gives a short clue (never the
              word). Order is random; Mr. White never opens the round.
            </li>
            <li>
              When the group agrees, open elimination and tap who goes out.
            </li>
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
              + Mr. White) win when only one civilian remains.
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
