"use client";

import { useState } from "react";
import { Check, Copy, Pause, Play } from "@phosphor-icons/react";

import { setMotion, useMotionPaused, useMotionToggledOff } from "@/lib/motion-pref";
import { site } from "@/lib/site";

export function MotionSwitch() {
  const paused = useMotionPaused();
  const toggledOff = useMotionToggledOff();
  const byOs = paused && !toggledOff;
  return (
    <button type="button" className="wl-quiet" disabled={byOs} aria-pressed={paused} onClick={() => setMotion(toggledOff)}>
      {paused ? <Play size={14} weight="fill" aria-hidden /> : <Pause size={14} weight="fill" aria-hidden />}
      {byOs ? "Motion reduced by your system" : paused ? "Turn motion on" : "Turn motion off"}
    </button>
  );
}

export function CopyEmail() {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setState("done");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2400);
  };
  return (
    <button type="button" className="wl-btn" onClick={copy}>
      {state === "done" ? <Check size={18} weight="bold" aria-hidden /> : <Copy size={18} weight="bold" aria-hidden />}
      <span aria-live="polite">{state === "done" ? "Copied" : state === "failed" ? "Couldn’t copy, select it above" : "Copy address"}</span>
    </button>
  );
}
