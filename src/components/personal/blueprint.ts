import type { CSSProperties } from "react";

/**
 * The blueprint ground shared by every "sheet": a fine 24px grid, a major 120px
 * grid, and cobalt light from the top right. Cobalt Signal tokens only
 * (cobalt-hi #93A6FF, cobalt #4D6BFF, cobalt-lo #2335B0).
 */
export const BLUEPRINT_GROUND: CSSProperties = {
  backgroundImage: [
    "radial-gradient(ellipse 70% 60% at 78% 0%, rgb(77 107 255 / 0.26), transparent 70%)",
    "radial-gradient(ellipse 50% 40% at 0% 100%, rgb(35 53 176 / 0.22), transparent 70%)",
    "linear-gradient(rgb(147 166 255 / 0.09) 1px, transparent 1px)",
    "linear-gradient(90deg, rgb(147 166 255 / 0.09) 1px, transparent 1px)",
    "linear-gradient(rgb(147 166 255 / 0.04) 1px, transparent 1px)",
    "linear-gradient(90deg, rgb(147 166 255 / 0.04) 1px, transparent 1px)",
  ].join(","),
  backgroundSize: "100% 100%, 100% 100%, 120px 120px, 120px 120px, 24px 24px, 24px 24px",
  backgroundPosition: "0 0, 0 0, -1px -1px, -1px -1px, -1px -1px, -1px -1px",
};
