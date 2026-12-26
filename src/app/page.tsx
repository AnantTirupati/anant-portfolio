import { IntroOverlay } from "@/components/sections/intro-overlay";
import { DarkHome } from "@/components/dark/home";

/**
 * Home: a dark room lit only by footage of the live products. The one-time intro overlay still plays first.
 */
export default function Home() {
  return (
    <>
      <IntroOverlay />
      <DarkHome />
    </>
  );
}
