import type { Metadata } from "next";

import { WallHome } from "@/components/wall/home";

export const metadata: Metadata = { title: "Colour scenes", robots: { index: false } };

export default function Page() {
  return <WallHome />;
}
