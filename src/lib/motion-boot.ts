/**
 * Shared by the root layout (a server component) and motion-pref.ts. Kept out
 * of the "use client" module so the layout receives the real string.
 */
export const MOTION_STORAGE_KEY = "motion";

/** Inline, pre-paint: restore the visitor's motion choice before anything animates. */
export const MOTION_BOOT_SCRIPT = `try{if(localStorage.getItem("${MOTION_STORAGE_KEY}")==="off")document.documentElement.dataset.motion="off"}catch(e){}`;
