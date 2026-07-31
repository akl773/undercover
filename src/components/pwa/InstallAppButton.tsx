"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { isIosDevice, isSafari, isStandaloneDisplay } from "@/lib/pwa";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

/**
 * Chrome/Edge/Android: captures beforeinstallprompt and shows Install.
 * iOS Safari: shows short "Add to Home Screen" instructions (no install API).
 * Hidden when already installed / standalone.
 */
export function InstallAppButton() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(
    null,
  );
  const [installed, setInstalled] = useState(false);
  const [showIosHint, setShowIosHint] = useState(false);
  const [iosOpen, setIosOpen] = useState(false);

  useEffect(() => {
    if (isStandaloneDisplay()) {
      setInstalled(true);
      return;
    }

    setShowIosHint(isIosDevice() && isSafari());

    const onBip = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
    };

    window.addEventListener("beforeinstallprompt", onBip);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBip);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const onInstallClick = useCallback(async () => {
    if (!deferred) return;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === "accepted") {
      setInstalled(true);
    }
    setDeferred(null);
  }, [deferred]);

  if (installed) return null;

  if (deferred) {
    return (
      <Button variant="secondary" fullWidth onClick={onInstallClick}>
        Install app
      </Button>
    );
  }

  if (showIosHint) {
    return (
      <div className="flex flex-col gap-2">
        <Button
          variant="secondary"
          fullWidth
          onClick={() => setIosOpen((v) => !v)}
        >
          {iosOpen ? "Hide install tips" : "Install on iPhone"}
        </Button>
        {iosOpen ? (
          <ol className="rounded-xl border border-[var(--line)] bg-[var(--ink-elevated)]/60 px-4 py-3 text-sm leading-relaxed text-[var(--muted)] list-decimal space-y-1.5 pl-8">
            <li>
              Tap the <span className="text-[var(--paper)]">Share</span> button
              in Safari
            </li>
            <li>
              Choose{" "}
              <span className="text-[var(--paper)]">Add to Home Screen</span>
            </li>
            <li>
              Tap <span className="text-[var(--paper)]">Add</span> — opens like
              a real app
            </li>
          </ol>
        ) : null}
      </div>
    );
  }

  return null;
}
