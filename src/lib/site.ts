/**
 * Profile data. Sourced from Anant's previous portfolio and GitHub profile README.
 * Edit here; every section reads from this file.
 */
export const site = {
  name: "Anant Tirupati",
  short: "Anant",
  role: "Full-stack engineer",
  description:
    "Anant Tirupati is a full-stack engineer and computer science student at CSJM University, Kanpur, building web products with LLMs inside, using Next.js, Node.js, MongoDB, Supabase and AWS Bedrock.",
  email: "ananttirupati@gmail.com",
  url: "https://portfolio-one-blond-30.vercel.app",
  socials: [
    { label: "GitHub", href: "https://github.com/AnantTirupati" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/ananttirupati/" },
    { label: "Instagram", href: "https://instagram.com/anant_tirupati" },
  ],
  publicRepos: 38,
  /** Put a photo in public/ and name it here (e.g. "/anant.jpg"); About shows it in place of the podium. */
  portrait: "" as string,
  /**
   * Shown as the hero's sticky notes. `note` is the handwritten aside on each
   * one (2nd runner-up = third place).
   */
  recognition: [
    { title: "Google Student Ambassador", detail: "2025 cohort", note: "Google, on campus" },
    { title: "HackShodh 2026", detail: "2nd runner-up of 200+ teams", note: "podium! 3rd of 200+" },
    { title: "RoboRumble core team", detail: "4,000+ participants", note: "4,000+ showed up" },
  ],
} as const;

export const navItems = [
  { id: "top", label: "Home" },
  { id: "builds", label: "Work" },
  { id: "contact", label: "Contact" },
] as const;
