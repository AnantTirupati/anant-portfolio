/**
 * Centralized project data.
 * Shared by the interactive cube (Stack), the floating project showcase (Work),
 * the /work index and every /work/[slug] case study.
 *
 * Copy is drawn from each repository README and Anant's previous portfolio.
 * Metrics marked in `highlights` are Anant's own reported numbers.
 */

export type Project = {
  slug: string;
  name: string;
  /** One line, shown on floating labels and cards. */
  tagline: string;
  /** Two or three sentences for the case study intro. */
  summary: string;
  /** Short role statement for the case study. */
  role: string;
  /** The single number worth leading with. */
  headline: { value: string; label: string };
  stack: string[];
  highlights: string[];
  /** What was hard and how it was solved. Rendered as short paragraphs. */
  build: { title: string; body: string }[];
  url: string;
  repo: string;
  image: string;
  /** Domain shown in the browser chrome of the preview window. */
  domain: string;
  /** Shown as a floating window in the Work section. */
  featured: boolean;
  /** Position of this project's node inside the 6x6x6 cube lattice (0-5 per axis). */
  cubeNode: [number, number, number];
};

export const projects: Project[] = [
  {
    slug: "nutrisafe",
    name: "NutriSafe",
    tagline: "AI food-safety and diet assistant",
    summary:
      "Scan a barcode, photograph a label or type the ingredients. NutriSafe checks every ingredient against your health conditions and allergies, then explains the risk in plain language.",
    role: "Main contributor: product, full-stack engineering and payments. Built with Aakshant Kumar, who worked on the AI.",
    headline: { value: "70%", label: "less time spent planning meals" },
    stack: ["Next.js", "TypeScript", "MongoDB", "NextAuth.js", "AWS Bedrock", "Zod", "Razorpay"],
    highlights: [
      "Three input paths: barcode lookup, label OCR and manual entry",
      "Per-ingredient verdicts: safe, caution or harmful, with reasons",
      "Razorpay checkout with zero reported transaction failures",
      "Role-based access guarded by JWT middleware",
    ],
    build: [
      {
        title: "A first version in 24 hours",
        body: "NutriSafe began at HackShodh 2026, my first in-person hackathon, where I led the team. We went from idea to a live link inside the 24 hours, and I kept building after it.",
      },
      {
        title: "Grounding the model in a profile",
        body: "Each analysis request carries the user's conditions, allergies and diet preference. Responses are validated with Zod schemas before they reach the UI, so a malformed model reply never renders as advice.",
      },
      {
        title: "Three ways in, one pipeline",
        body: "Barcodes resolve through the Open Food Facts API, label photos are read by a vision model on AWS Bedrock, and manual input skips straight to analysis. All three converge on the same ingredient list and risk engine.",
      },
      {
        title: "History that is useful",
        body: "Every scan is stored with its risk level, and low-risk products collect into a personal \"Safe for me\" list for repeat shopping.",
      },
    ],
    url: "https://nutrisafe-rust.vercel.app",
    repo: "https://github.com/AnantTirupati/nutrisafe",
    image: "/work/nutrisafe.jpg",
    domain: "nutrisafe-rust.vercel.app",
    featured: true,
    cubeNode: [5, 4, 2],
  },
  {
    slug: "roborumble",
    name: "RoboRumble 3.0",
    tagline: "Event platform for a national robotics fest",
    summary:
      "The registration and operations platform for RoboRumble at CSJMU: multi-event sign-ups, team formation, live dashboards and an admin CMS, used by 4,000+ people.",
    role: "Core team. Full-stack engineering, auth, admin tooling and 3D front end.",
    headline: { value: "4,000+", label: "people took part" },
    stack: ["Next.js 16", "TypeScript", "MongoDB", "NextAuth.js v5", "React Three Fiber", "Tailwind v4"],
    highlights: [
      "Multi-event registration with team formation",
      "Custom admin CMS with manual payment verification",
      "Server-side auth guards on every protected route",
      "3D hero and event scenes in React Three Fiber",
    ],
    build: [
      {
        title: "The crowd that nearly broke it",
        body: "4,000 people turned up, and then so did the hosting bill. Every visit started a server function and every page asked the database, so the site was multiplying its own traffic. It taught our team to count what one page view really costs.",
      },
      {
        title: "Payments a human can verify",
        body: "Organisers needed to confirm offline payments. The admin CMS gives them a review queue to approve or reject each registration, with the decision recorded against the team.",
      },
    ],
    url: "https://roborumble3-0.vercel.app",
    repo: "https://github.com/AnantTirupati/Roborumble3.0",
    image: "/work/roborumble.jpg",
    domain: "roborumble3-0.vercel.app",
    featured: true,
    cubeNode: [1, 5, 3],
  },
  {
    slug: "ai-ppt-maker",
    name: "AI PPT Maker",
    tagline: "Prompt-to-deck presentation generator",
    summary:
      "Describe a topic and get a complete, editable slide deck: outline, body copy, speaker notes, charts and images, exported to .pptx from the browser.",
    role: "Solo build. Product, front end, AI pipeline and billing.",
    headline: { value: "90%", label: "faster from idea to finished deck" },
    stack: ["React 19", "TypeScript", "Vite", "Tailwind v4", "Firebase", "Clerk", "Recharts", "Razorpay", "ImageKit"],
    highlights: [
      "Outline builder to review structure before slides generate",
      "Live slide editor with Recharts bar, line, pie and donut charts",
      "Custom .pptx export pipeline",
      "Credit-based freemium tier on Razorpay",
    ],
    build: [
      {
        title: "Outline first, slides second",
        body: "Generating a whole deck in one shot gives poor structure. The model drafts an outline, the user edits it, and only then are slides, notes and visuals produced.",
      },
      {
        title: "Images that match the slide",
        body: "Relevant photos are pulled from the Pexels API from each slide's content and delivered through ImageKit for resizing and caching.",
      },
    ],
    url: "https://ai-ppt-generator-seven.vercel.app",
    repo: "https://github.com/AnantTirupati/AIpptGenerator",
    image: "/work/ai-ppt.jpg",
    domain: "ai-ppt-generator-seven.vercel.app",
    featured: true,
    cubeNode: [2, 2, 5],
  },
  {
    slug: "leadgen-pro",
    name: "LeadGen Pro",
    tagline: "AI lead discovery and sales CRM",
    summary:
      "Finds local businesses through Google Places, audits their websites for SEO, mobile, security and conversion gaps, scores each lead from 0 to 100 and drafts personalised outreach.",
    role: "Solo build. Data pipeline, scoring model, AI outreach and CRM.",
    headline: { value: "44/44", label: "tests passing in the suite" },
    stack: ["Next.js 16", "TypeScript", "Supabase", "PostgreSQL RLS", "Google Places API", "Gemini", "Resend"],
    highlights: [
      "Website audits with SSRF protection against internal network probing",
      "Deterministic 0-100 lead scoring with readable reasons",
      "Kanban CRM across seven pipeline stages",
      "Outreach via Resend with delivery webhooks and rate limits",
    ],
    build: [
      {
        title: "Scores you can explain",
        body: "Lead scores are deterministic, not model guesses. Business strength is weighed against digital gaps, and every score ships with the reasons behind it.",
      },
      {
        title: "Multi-tenant by default",
        body: "Every API route derives the user server-side and Postgres row-level security isolates each account's data, so the client is never trusted with an ID.",
      },
    ],
    url: "https://lead-gen-pro-sage.vercel.app",
    repo: "https://github.com/AnantTirupati/LeadGen-Pro",
    image: "/work/leadgen.jpg",
    domain: "lead-gen-pro-sage.vercel.app",
    featured: true,
    cubeNode: [0, 1, 4],
  },
  {
    slug: "kaiketsutech",
    name: "KaiketsuTech",
    tagline: "Agency portal for clients, interns and admins",
    summary:
      "A student-run software agency's platform. Clients request and track projects, interns ship deliverables, and admins manage leads, budgets and cohorts, each in a separate workspace.",
    role: "Full-stack engineering, auth architecture and dashboards.",
    headline: { value: "3", label: "role-based workspaces on one codebase" },
    stack: ["Next.js 16", "TypeScript", "Supabase", "Google OAuth", "GSAP", "Three.js", "Razorpay"],
    highlights: [
      "Role selection at sign-up, enforced by middleware route guards",
      "Four-step project request wizard",
      "Per-project file space on Supabase Storage",
      "Client and admin project chat",
    ],
    build: [
      {
        title: "One login, three products",
        body: "Clients, interns and admins see different apps. Roles live in Supabase Auth metadata and middleware keeps each dashboard tree closed to the others.",
      },
    ],
    url: "https://kaiketsu-tech.vercel.app",
    repo: "https://github.com/AnantTirupati/KaiketsuTech",
    image: "/work/kaiketsu.jpg",
    domain: "kaiketsu-tech.vercel.app",
    featured: false,
    cubeNode: [3, 0, 1],
  },
  {
    slug: "medbids",
    name: "MedBids",
    tagline: "Prescription marketplace with pharmacy bids",
    summary:
      "Upload a prescription and verified local pharmacies compete with price bids. The patient compares offers and picks the best one.",
    role: "Full-stack engineering and marketplace flows.",
    headline: { value: "2-sided", label: "marketplace for patients and pharmacies" },
    stack: ["Next.js", "TypeScript", "Firebase", "React Hook Form", "Zod", "TanStack Table"],
    highlights: [
      "Prescription upload with validated forms",
      "Bid comparison for patients",
      "Pharmacy-side bid management tables",
    ],
    build: [
      {
        title: "Forms that hold up",
        body: "Every step of the upload and bidding flow is typed end to end with React Hook Form and Zod, so pharmacies and patients see the same validated data.",
      },
    ],
    url: "https://medbids-blond.vercel.app",
    repo: "https://github.com/AnantTirupati/MedBids",
    image: "/work/medbids.jpg",
    domain: "medbids-blond.vercel.app",
    featured: false,
    cubeNode: [4, 3, 0],
  },
];

export const featuredProjects = projects.filter((p) => p.featured);

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export function getAdjacentProject(slug: string) {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
}
