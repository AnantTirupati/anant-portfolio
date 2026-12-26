"use client";

import { useSyncExternalStore } from "react";

import { MOTION_STORAGE_KEY as STORAGE_KEY } from "./motion-boot";

/**
 * One switch for every looping animation on the site (WCAG 2.2.2 Pause, Stop,
 * Hide). Motion is paused when the visitor has asked their OS for reduced
 * motion, or has turned it off with the site's own toggle. The toggle's choice
 * lives on <html data-motion="off"> (set before paint by the inline script in
 * the root layout) and in localStorage.
 */

export const MOTION_EVENT = "motion:change";

let mq: MediaQueryList | null = null;
const reducedQuery = () => {
  if (!mq && typeof window !== "undefined" && window.matchMedia) {
    mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  }
  return mq;
};

/** True when looping or decorative motion should not run. Cheap enough per frame. */
export function motionPaused(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.dataset.motion === "off" || Boolean(reducedQuery()?.matches);
}

/** True when only the site toggle is off (the OS setting is handled separately). */
export function motionToggledOff(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.dataset.motion === "off";
}

export function setMotion(on: boolean) {
  const root = document.documentElement;
  if (on) delete root.dataset.motion;
  else root.dataset.motion = "off";
  try {
    if (on) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, "off");
  } catch {
    /* storage can be unavailable; the attribute still applies for this visit */
  }
  window.dispatchEvent(new Event(MOTION_EVENT));
}

export function onMotionChange(cb: () => void) {
  window.addEventListener(MOTION_EVENT, cb);
  const q = reducedQuery();
  q?.addEventListener("change", cb);
  return () => {
    window.removeEventListener(MOTION_EVENT, cb);
    q?.removeEventListener("change", cb);
  };
}

/** React view of motionPaused(); false during server render. */
export function useMotionPaused() {
  return useSyncExternalStore(onMotionChange, motionPaused, () => false);
}

/** React view of the site toggle alone. */
export function useMotionToggledOff() {
  return useSyncExternalStore(onMotionChange, motionToggledOff, () => false);
}
