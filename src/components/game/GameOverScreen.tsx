"use client";

import { Button } from "@/components/ui/Button";
import { BrandMark, Card, PhaseLabel, Screen } from "@/components/ui/Screen";
import { roleLabel } from "@/lib/game/roles";
import { useGameStore } from "@/lib/store";

export function GameOverScreen() {
  const winner = useGameStore((s) => s.winner);
  const winReason = useGameStore((s) => s.winReason);
  const players = useGameStore((s) => s.players);
  const wordPair = useGameStore((s) => s.wordPair);
  const history = useGameStore((s) => s.history);
  const playAgainSamePlayers = useGameStore((s) => s.playAgainSamePlayers);
  const goHome = useGameStore((s) => s.goHome);

  const title =
    winner === "civilians"
      ? "Civilians win"
      : winner === "mr_white"
        ? "Mr. White wins"
        : "Impostors win";

  const accent =
    winner === "civilians"
      ? "text-[var(--gold)]"
      : winner === "mr_white"
        ? "text-[var(--paper)]"
        : "text-[var(--ink-red)]";

  return (
    <Screen className="gap-6">
      <BrandMark small />

      <div className="text-center">
        <PhaseLabel>Game over</PhaseLabel>
        <h1
          className={`font-[family-name:var(--font-display)] text-4xl ${accent}`}
        >
          {title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
          {winReason}
        </p>
      </div>

      {wordPair && (
        <Card className="grid grid-cols-2 gap-4 text-center">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">
              Civilian
            </p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-xl text-[var(--gold)]">
              {wordPair.civilian}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)]">
              Undercover
            </p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-xl text-[var(--ink-red)]">
              {wordPair.undercover}
            </p>
          </div>
        </Card>
      )}

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
          Roles
        </p>
        <ul className="flex flex-col gap-2">
          {players.map((p) => (
            <li
              key={p.id}
              className="flex items-center justify-between rounded-xl border border-[var(--line)] px-3 py-2.5 text-sm"
            >
              <span className="text-[var(--paper)]">
                {p.name}
                {p.eliminated ? (
                  <span className="ml-2 text-xs text-[var(--muted)]">out</span>
                ) : null}
              </span>
              <span
                className={
                  p.role === "civilian"
                    ? "text-[var(--gold)]"
                    : p.role === "undercover"
                      ? "text-[var(--ink-red)]"
                      : "text-[var(--paper)]"
                }
              >
                {roleLabel(p.role)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {history.length > 0 && (
        <p className="text-xs text-[var(--muted)]">
          Order out: {history.map((h) => h.playerName).join(" → ")}
        </p>
      )}

      <div className="mt-auto flex flex-col gap-3">
        <Button variant="gold" fullWidth onClick={playAgainSamePlayers}>
          Play again (same players)
        </Button>
        <Button variant="secondary" fullWidth onClick={goHome}>
          Home
        </Button>
      </div>
    </Screen>
  );
}
