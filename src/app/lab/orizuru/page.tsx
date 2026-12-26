import { OrizuruHome } from "@/components/orizuru/home";

import "@/styles/orizuru.css";

export const metadata = { title: "Orizuru" };

/** The previous home page, kept whole so it can be compared or restored. */
export default function OrizuruLab() {
  return <OrizuruHome />;
}
