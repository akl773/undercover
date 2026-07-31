/**
 * Lightweight UI SFX via Web Audio (no asset files).
 * First user gesture unlocks the AudioContext (browser autoplay policy).
 */

export type SfxKind =
  | "tap"
  | "confirm"
  | "danger"
  | "soft"
  | "reveal"
  | "fanfare"
  | "elimSad"
  | "elimGood"
  | "guessRight"
  | "guessWrong"
  | "victory"
  | "defeat";

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  ac: AudioContext,
  {
    freq,
    duration,
    type = "sine",
    gain = 0.08,
    fade = 0.04,
    delay = 0,
    freqEnd,
  }: {
    freq: number;
    duration: number;
    type?: OscillatorType;
    gain?: number;
    fade?: number;
    delay?: number;
    freqEnd?: number;
  },
) {
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (freqEnd != null) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(freqEnd, 20),
      t0 + duration,
    );
  }
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration + fade);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + duration + fade + 0.02);
}

export function playSfx(kind: SfxKind = "tap"): void {
  const ac = getCtx();
  if (!ac) return;

  switch (kind) {
    case "soft":
      tone(ac, { freq: 520, duration: 0.04, type: "triangle", gain: 0.04 });
      break;
    case "tap":
      tone(ac, { freq: 680, duration: 0.05, type: "triangle", gain: 0.07 });
      tone(ac, {
        freq: 920,
        duration: 0.03,
        type: "sine",
        gain: 0.03,
        delay: 0.02,
      });
      break;
    case "confirm":
      tone(ac, { freq: 440, duration: 0.06, type: "sine", gain: 0.07 });
      tone(ac, {
        freq: 660,
        duration: 0.08,
        type: "sine",
        gain: 0.06,
        delay: 0.05,
      });
      break;
    case "reveal":
      tone(ac, {
        freq: 300,
        duration: 0.1,
        type: "triangle",
        gain: 0.06,
        freqEnd: 520,
      });
      tone(ac, {
        freq: 700,
        duration: 0.12,
        type: "sine",
        gain: 0.05,
        delay: 0.08,
      });
      break;
    case "danger":
      tone(ac, {
        freq: 220,
        duration: 0.12,
        type: "sawtooth",
        gain: 0.04,
        freqEnd: 110,
      });
      tone(ac, {
        freq: 160,
        duration: 0.14,
        type: "triangle",
        gain: 0.05,
        delay: 0.04,
      });
      break;
    case "fanfare":
      // Game start — quick rising "yayyy" arpeggio into a bright chord
      tone(ac, { freq: 523, duration: 0.09, type: "triangle", gain: 0.07 });
      tone(ac, {
        freq: 659,
        duration: 0.09,
        type: "triangle",
        gain: 0.07,
        delay: 0.09,
      });
      tone(ac, {
        freq: 784,
        duration: 0.09,
        type: "triangle",
        gain: 0.07,
        delay: 0.18,
      });
      tone(ac, {
        freq: 1047,
        duration: 0.3,
        type: "triangle",
        gain: 0.08,
        delay: 0.27,
        fade: 0.12,
      });
      tone(ac, {
        freq: 659,
        duration: 0.3,
        type: "sine",
        gain: 0.05,
        delay: 0.27,
        fade: 0.12,
      });
      tone(ac, {
        freq: 784,
        duration: 0.3,
        type: "sine",
        gain: 0.05,
        delay: 0.27,
        fade: 0.12,
      });
      break;
    case "elimSad":
      // A civilian falls — descending "womp womp" trombone slide
      tone(ac, {
        freq: 330,
        duration: 0.18,
        type: "sawtooth",
        gain: 0.045,
        freqEnd: 294,
      });
      tone(ac, {
        freq: 294,
        duration: 0.32,
        type: "sawtooth",
        gain: 0.05,
        delay: 0.22,
        freqEnd: 220,
        fade: 0.15,
      });
      break;
    case "elimGood":
      // An impostor caught — snappy "ta-da" sting
      tone(ac, { freq: 660, duration: 0.07, type: "triangle", gain: 0.07 });
      tone(ac, {
        freq: 880,
        duration: 0.07,
        type: "triangle",
        gain: 0.07,
        delay: 0.08,
      });
      tone(ac, {
        freq: 1100,
        duration: 0.2,
        type: "sine",
        gain: 0.06,
        delay: 0.16,
        fade: 0.1,
      });
      break;
    case "guessRight":
      // Mr. White steals the game — dramatic sweep up into sparkle
      tone(ac, {
        freq: 400,
        duration: 0.25,
        type: "triangle",
        gain: 0.06,
        freqEnd: 900,
      });
      tone(ac, {
        freq: 880,
        duration: 0.25,
        type: "sine",
        gain: 0.06,
        delay: 0.26,
        fade: 0.12,
      });
      tone(ac, {
        freq: 1109,
        duration: 0.25,
        type: "sine",
        gain: 0.05,
        delay: 0.3,
        fade: 0.12,
      });
      tone(ac, {
        freq: 1319,
        duration: 0.3,
        type: "sine",
        gain: 0.05,
        delay: 0.34,
        fade: 0.15,
      });
      break;
    case "guessWrong":
      // Wrong guess — flat double buzzer
      tone(ac, {
        freq: 185,
        duration: 0.16,
        type: "sawtooth",
        gain: 0.05,
      });
      tone(ac, {
        freq: 147,
        duration: 0.3,
        type: "sawtooth",
        gain: 0.055,
        delay: 0.2,
        fade: 0.12,
      });
      break;
    case "victory":
      // Civilians win — big ascending fanfare with sustained chord
      tone(ac, { freq: 392, duration: 0.1, type: "triangle", gain: 0.07 });
      tone(ac, {
        freq: 523,
        duration: 0.1,
        type: "triangle",
        gain: 0.07,
        delay: 0.1,
      });
      tone(ac, {
        freq: 659,
        duration: 0.1,
        type: "triangle",
        gain: 0.07,
        delay: 0.2,
      });
      tone(ac, {
        freq: 784,
        duration: 0.45,
        type: "triangle",
        gain: 0.08,
        delay: 0.3,
        fade: 0.2,
      });
      tone(ac, {
        freq: 523,
        duration: 0.45,
        type: "sine",
        gain: 0.05,
        delay: 0.3,
        fade: 0.2,
      });
      tone(ac, {
        freq: 659,
        duration: 0.45,
        type: "sine",
        gain: 0.05,
        delay: 0.3,
        fade: 0.2,
      });
      tone(ac, {
        freq: 1047,
        duration: 0.4,
        type: "sine",
        gain: 0.04,
        delay: 0.42,
        fade: 0.2,
      });
      break;
    case "defeat":
      // Impostors win — slow dark minor descent
      tone(ac, {
        freq: 440,
        duration: 0.2,
        type: "sawtooth",
        gain: 0.04,
        freqEnd: 415,
      });
      tone(ac, {
        freq: 349,
        duration: 0.2,
        type: "sawtooth",
        gain: 0.045,
        delay: 0.22,
      });
      tone(ac, {
        freq: 262,
        duration: 0.45,
        type: "sawtooth",
        gain: 0.05,
        delay: 0.44,
        fade: 0.2,
      });
      tone(ac, {
        freq: 131,
        duration: 0.5,
        type: "triangle",
        gain: 0.05,
        delay: 0.44,
        fade: 0.25,
      });
      break;
  }
}

/** Unlock audio on first pointer/key event (call once from app root). */
export function installSfxUnlock(): () => void {
  if (typeof window === "undefined") return () => {};
  const unlock = () => {
    getCtx();
  };
  window.addEventListener("pointerdown", unlock, { once: true });
  window.addEventListener("keydown", unlock, { once: true });
  return () => {
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
  };
}
