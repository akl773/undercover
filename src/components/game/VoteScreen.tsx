"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { BrandMark, PhaseLabel, Screen } from "@/components/ui/Screen";
import { selectAlive, useGameStore } from "@/lib/store";

export function VoteScreen() {
  const state = useGameStore();
  const alive = selectAlive(state);
  const castVote = useGameStore((s) => s.castVote);
  const resolveVote = useGameStore((s) => s.resolveVote);
  const beginDiscuss = useGameStore((s) => s.beginDiscuss);

  const [voterId, setVoterId] = useState<string | null>(alive[0]?.id ?? null);
  const [error, setError] = useState("");

  const voter = alive.find((p) => p.id === voterId) ?? alive[0];
  const votedCount = alive.filter((p) => state.votes[p.id]).length;

  function onPickTarget(targetId: string) {
    if (!voter) return;
    castVote(voter.id, targetId);
    setError("");
    const after = { ...state.votes, [voter.id]: targetId };
    const nextVoter = alive.find((x) => !after[x.id]);
    if (nextVoter) setVoterId(nextVoter.id);
  }

  function onResolve() {
    const result = resolveVote();
    if (!result.ok) setError(result.error);
    else setError("");
  }

  return (
    <Screen className="gap-6">
      <div className="flex items-center justify-between">
        <BrandMark small />
        <span className="text-xs text-[var(--muted)]">
          {votedCount}/{alive.length} votes
        </span>
      </div>

      <div>
        <PhaseLabel>Vote</PhaseLabel>
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--paper)]">
          Who is suspicious?
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Each living player votes on this device. Majority eliminates. Ties =
          no elimination.
        </p>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
          Voting as
        </p>
        <div className="flex flex-wrap gap-2">
          {alive.map((p) => {
            const hasVoted = Boolean(state.votes[p.id]);
            const active = voter?.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setVoterId(p.id);
                  setError("");
                }}
                className={[
                  "rounded-full border px-3 py-1.5 text-sm transition",
                  active
                    ? "border-[var(--gold)] bg-[var(--gold)]/15 text-[var(--gold)]"
                    : "border-[var(--line)] text-[var(--paper)]",
                  hasVoted ? "opacity-100" : "opacity-70",
                ].join(" ")}
              >
                {p.name}
                {hasVoted ? " ✓" : ""}
              </button>
            );
          })}
        </div>
      </div>

      {voter && (
        <div>
          <p className="mb-2 text-sm text-[var(--muted)]">
            <span className="text-[var(--paper)]">{voter.name}</span> — tap who to
            eliminate:
          </p>
          <ul className="flex flex-col gap-2">
            {alive
              .filter((p) => p.id !== voter.id)
              .map((p) => {
                const selected = state.votes[voter.id] === p.id;
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => onPickTarget(p.id)}
                      className={[
                        "w-full rounded-xl border px-4 py-3.5 text-left text-base transition",
                        selected
                          ? "border-[var(--ink-red)] bg-[var(--ink-red)]/15 text-[var(--paper)]"
                          : "border-[var(--line)] text-[var(--paper)] hover:border-[var(--gold)]/60",
                      ].join(" ")}
                    >
                      {p.name}
                    </button>
                  </li>
                );
              })}
          </ul>
        </div>
      )}

      {error && (
        <p className="text-sm text-[var(--ink-red)]" role="alert">
          {error}
        </p>
      )}

      <div className="mt-auto flex flex-col gap-3 pt-2">
        <Button
          variant="gold"
          fullWidth
          onClick={onResolve}
          disabled={votedCount < alive.length}
        >
          Reveal elimination
        </Button>
        <Button variant="ghost" fullWidth onClick={beginDiscuss}>
          Back to discussion
        </Button>
      </div>
    </Screen>
  );
}
