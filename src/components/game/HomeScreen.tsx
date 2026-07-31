"use client";

import { InstallAppButton } from "@/components/pwa/InstallAppButton";
import { Button } from "@/components/ui/Button";
import { BrandMark, Screen } from "@/components/ui/Screen";
import { useGameStore } from "@/lib/store";

export function HomeScreen() {
  const startSetup = useGameStore((s) => s.startSetup);
  const setPhase = useGameStore((s) => s.setPhase);

  return (
    <Screen className="justify-between gap-10">
      <div className="pt-6">
        <BrandMark />
      </div>

      <div className="flex flex-1 flex-col justify-center gap-6">
        <div className="space-y-4">
          <h1 className="font-[family-name:var(--font-display)] text-5xl leading-[0.95] tracking-tight text-[var(--paper)] sm:text-6xl">
            Find the
            <br />
            <span className="text-[var(--ink-red)]">impostors</span>
            <br />
            in the room.
          </h1>
          <p className="max-w-sm text-base leading-relaxed text-[var(--muted)]">
            Pass-and-play word game. Most players only see a word. Undercover
            doesn’t know they are Undercover. Only Mr. White is told who they are.
          </p>
        </div>

        <div className="dossier-lines rounded-2xl border border-[var(--line)] bg-[var(--ink-elevated)]/50 p-4 text-sm text-[var(--muted)]">
          <p className="mb-2 font-medium text-[var(--paper)]">How a round works</p>
          <ol className="list-decimal space-y-1.5 pl-5">
            <li>Everyone peeks at their secret (pass the phone)</li>
            <li>Speak in turn (Mr. White never first)</li>
            <li>Eliminate someone — hope you got the right one</li>
          </ol>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <Button variant="gold" fullWidth onClick={startSetup}>
          New game
        </Button>
        <Button variant="secondary" fullWidth onClick={() => setPhase("how_to_play")}>
          Full rules
        </Button>
        <InstallAppButton />
      </div>
    </Screen>
  );
}
