"use client";

import { useEffect } from "react";
import { installSfxUnlock } from "@/lib/sfx";
import { useGameStore } from "@/lib/store";
import { DiscussScreen } from "./DiscussScreen";
import { EliminateScreen } from "./EliminateScreen";
import { EliminationScreen } from "./EliminationScreen";
import { GameOverScreen } from "./GameOverScreen";
import { HomeScreen } from "./HomeScreen";
import { HowToPlayScreen } from "./HowToPlayScreen";
import { MrWhiteGuessScreen } from "./MrWhiteGuessScreen";
import { PassScreen, RevealScreen } from "./PassRevealScreens";
import { SetupScreen } from "./SetupScreen";

export function GameApp() {
  const phase = useGameStore((s) => s.phase);

  useEffect(() => installSfxUnlock(), []);

  switch (phase) {
    case "home":
      return <HomeScreen />;
    case "setup":
      return <SetupScreen />;
    case "how_to_play":
      return <HowToPlayScreen />;
    case "pass":
      return <PassScreen />;
    case "reveal":
      return <RevealScreen />;
    case "discuss":
      return <DiscussScreen />;
    case "eliminate":
      return <EliminateScreen />;
    case "elimination":
      return <EliminationScreen />;
    case "mr_white_guess":
      return <MrWhiteGuessScreen />;
    case "game_over":
      return <GameOverScreen />;
    default:
      return <HomeScreen />;
  }
}
