import type { Metadata } from "next";

import { Shell } from "@/components/dark/shell";
import { Smaller } from "@/components/dark/smaller";
import { WorkList } from "@/components/dark/work-list";

export const metadata: Metadata = {
  title: "Work",
  description: "Every project Anant Tirupati has designed, built and shipped.",
};

export default function WorkIndex() {
  return (
    <Shell>
      <div className="dk-index">
        <h1>Six products, all live</h1>
        <p>Pick one to read how it was built, or to open the site and its code.</p>
        <WorkList />
      </div>
      <Smaller />
    </Shell>
  );
}
