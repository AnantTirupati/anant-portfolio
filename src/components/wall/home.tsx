import { About } from "@/components/stage/closing";
import { Reel } from "@/components/stage/reel";

import { Shell } from "./shell";

export function WallHome() {
  return (
    <Shell className="is-home">
      <Reel />
      <About />
    </Shell>
  );
}
