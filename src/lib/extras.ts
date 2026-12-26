/**
 * Everything on the site beyond the six main products. Each entry can be checked:
 * pull requests and repositories on GitHub, steps and code notes against the source
 * files they link to (read 2026-12-27).
 */
const gh = "https://github.com/AnantTirupati";

export type CodeLink = { label: string; note: string; href: string };
export type Depth = {
  /** Month the public repository was opened. */
  since: string;
  /** The product in order, as a visitor goes through it. */
  steps: { title: string; body: string }[];
  /** Files worth reading first. */
  code: CodeLink[];
  /** Public pages worth opening, beyond the home page. */
  pages: { label: string; href: string }[];
};

const file = (repo: string, path: string) => `${gh}/${repo}/blob/main/${path}`;

export const depth: Record<string, Depth> = {
  nutrisafe: {
    since: "February 2026",
    steps: [
      { title: "Say who you are", body: "Conditions, allergies and diet go into a health profile first." },
      { title: "Add the food", body: "Scan the barcode, photograph the label, or type the ingredients." },
      { title: "Read the verdict", body: "Each ingredient comes back safe, caution or harmful, with the reason." },
      { title: "Keep the good ones", body: "Low-risk products collect in a list for the next shop." },
    ],
    code: [
      { label: "allergySafety.ts", note: "A fixed rule behind the AI. If a declared allergen is in the text, the risk is high, whatever the model said.", href: file("nutrisafe", "src/lib/allergySafety.ts") },
      { label: "reformulationCheck.ts", note: "Notices when a product’s ingredients have changed since its last scan.", href: file("nutrisafe", "src/lib/reformulationCheck.ts") },
      { label: "analyze/route.ts", note: "The whole scan, from photo or barcode to saved result.", href: file("nutrisafe", "src/app/api/analyze/route.ts") },
    ],
    pages: [
      { label: "Create an account", href: "https://nutrisafe-rust.vercel.app/auth/signup" },
      { label: "Privacy", href: "https://nutrisafe-rust.vercel.app/legal/privacy" },
    ],
  },
  roborumble: {
    since: "February 2026",
    steps: [
      { title: "Pick an event", body: "Robo Wars, line following, robo soccer, RC flying, e-sports and more." },
      { title: "Form a team", body: "Invite teammates or ask to join. Robotics teams must share a college." },
      { title: "Pay", body: "Through Razorpay, or offline with an organiser checking it by hand." },
      { title: "Get locked in", body: "Once payment is confirmed, the team can’t change." },
    ],
    code: [
      { label: "webhooks/razorpay", note: "Checks the signature, ignores repeat deliveries, then locks the team.", href: file("Roborumble3.0", "app/api/webhooks/razorpay/route.ts") },
      { label: "admin/verify-payment", note: "Manual approval, recorded with who approved it and when.", href: file("Roborumble3.0", "app/api/admin/verify-payment/route.ts") },
    ],
    pages: [
      { label: "Events", href: "https://roborumble3-0.vercel.app/events" },
      { label: "Schedule", href: "https://roborumble3-0.vercel.app/schedule" },
      { label: "Team", href: "https://roborumble3-0.vercel.app/team" },
    ],
  },
  "ai-ppt-maker": {
    since: "April 2026",
    steps: [
      { title: "Give it a topic", body: "One line is enough. You choose how many slides." },
      { title: "Fix the outline", body: "Titles and points come first, and you can change any of them." },
      { title: "Pick a style", body: "The design guide is sent along with the outline." },
      { title: "Edit and download", body: "Change text, charts and layouts, then export a real PowerPoint file." },
    ],
    code: [
      { label: "exportPptx.ts", note: "Rebuilds each slide as native PowerPoint text and charts, so the file stays editable.", href: file("AIpptGenerator", "src/lib/exportPptx.ts") },
      { label: "outline/index.tsx", note: "The two prompts: outline first, then full slides from the edited outline.", href: file("AIpptGenerator", "src/workspace/project/outline/index.tsx") },
      { label: "pexels.ts", note: "Finds a photo per slide, with a cache and a ten-second limit on each download.", href: file("AIpptGenerator", "src/lib/pexels.ts") },
    ],
    pages: [],
  },
  "leadgen-pro": {
    since: "October 2026",
    steps: [
      { title: "Search a place", body: "Pick a kind of business and a city. Results come from Google Places." },
      { title: "Audit the website", body: "Search basics, mobile, security, speed, and whether anyone can get in touch." },
      { title: "Score the lead", body: "Half for how strong the business is, half for how much its website is missing." },
      { title: "Write and follow up", body: "Gemini drafts the email from the audit. The CRM tracks seven stages." },
    ],
    code: [
      { label: "scoring.ts", note: "The full 0 to 100 formula. No model involved.", href: file("LeadGen-Pro", "lib/leads/scoring.ts") },
      { label: "fetcher.ts", note: "Fetches strangers’ websites safely: private addresses blocked, seven-second limit, 1.5 MB cap.", href: file("LeadGen-Pro", "lib/website/fetcher.ts") },
      { label: "tests/", note: "Accounts, pipeline, outreach, scoring and network safety.", href: `${gh}/LeadGen-Pro/tree/main/tests` },
    ],
    pages: [{ label: "Create an account", href: "https://lead-gen-pro-sage.vercel.app/signup" }],
  },
  kaiketsutech: {
    since: "June 2026",
    steps: [
      { title: "A client asks", body: "Four steps cover the company, timeline, urgency and files." },
      { title: "An admin approves", body: "Approving a request creates the project." },
      { title: "Interns build", body: "Tasks move across a board, and finished work is uploaded to private storage." },
      { title: "Everyone keeps a record", body: "Clients get invoices. Interns get certificates anyone can verify." },
    ],
    code: [
      { label: "certificate-utils.ts", note: "Certificate numbers with a QR code that opens a public check page.", href: file("KaiketsuTech", "src/lib/certificate-utils.ts") },
      { label: "supabase/middleware.ts", note: "Sends each role back to its own dashboard.", href: file("KaiketsuTech", "src/lib/supabase/middleware.ts") },
      { label: "payments/webhook", note: "A confirmed payment opens the client’s project by itself.", href: file("KaiketsuTech", "src/app/api/payments/webhook/route.ts") },
    ],
    pages: [
      { label: "Services", href: "https://kaiketsu-tech.vercel.app/services" },
      { label: "Showcase", href: "https://kaiketsu-tech.vercel.app/showcase" },
      { label: "Careers", href: "https://kaiketsu-tech.vercel.app/careers" },
      { label: "Check a certificate", href: "https://kaiketsu-tech.vercel.app/verify" },
    ],
  },
  medbids: {
    since: "July 2026",
    steps: [
      { title: "Upload a prescription", body: "The patient sends it once, not to every shop." },
      { title: "Pharmacies bid", body: "Each new bid has to beat the lowest price so far." },
      { title: "Compare", body: "Price, delivery time and pharmacy rating sit side by side." },
      { title: "Accept", body: "The winning offer becomes a reservation." },
    ],
    code: [
      { label: "auction-engine.service.ts", note: "Placing, changing and withdrawing bids, and closing the auction.", href: file("MedBids", "src/features/auction-engine/auction-engine.service.ts") },
      { label: "firestore.rules", note: "Who may read and write what.", href: file("MedBids", "firestore.rules") },
      { label: "ARCHITECTURE.md", note: "How the pieces fit together.", href: file("MedBids", "ARCHITECTURE.md") },
    ],
    pages: [
      { label: "Get started", href: "https://medbids-blond.vercel.app/get-started" },
      { label: "About", href: "https://medbids-blond.vercel.app/about" },
    ],
  },
};

/** Education and work, as listed on his LinkedIn (read 2026-12-27). Newest first. */
export const path = [
  { what: "Founder, KaiketsuTech", when: "August 2026 to now", about: "A software studio that builds for clients and trains interns.", href: "https://kaiketsu-tech.vercel.app" },
  { what: "Full-stack intern, GenoSpark Innovative Solutions", when: "June to July 2026", about: "Next.js and Prisma work, moving the code to an MVC structure, and unit tests." },
  { what: "Contributor, GirlScript Summer of Code", when: "May to June 2026", about: "Fixes and features for open-source projects. The merged ones are listed below." },
  { what: "Technical head, Robo Rumble", when: "February to April 2026", about: "Ran the technical side of a robotics fest that 4,000+ people took part in." },
  { what: "Google Student Ambassador", when: "2025", about: "Sessions and events for students on campus. Completed in December." },
  { what: "B.Tech in Computer Science, CSJM University, Kanpur", when: "2024 to 2028", about: "At UIET, the university’s engineering institute. Now in third year." },
] as const;

/** Smaller live work. `kind` says plainly what each one is. */
export const smaller = [
  {
    slug: "actionlinks",
    name: "Action Links",
    kind: "Web app and Chrome extension",
    about: "Turns a video or an article into steps that play on top of the real website, with a spotlight on the next thing to click.",
    url: "https://actionlinks.vercel.app",
    repo: `${gh}/ActionLinks`,
  },
  {
    slug: "yatra-trails",
    name: "Yatra Trails",
    kind: "Sample site",
    about: "A tour company site for India that moves like a film as you scroll.",
    url: "https://test-travel-nine.vercel.app",
    repo: `${gh}/TestTravel`,
  },
  {
    slug: "maison-ostrel",
    name: "Maison Ostrel",
    kind: "Sample site",
    about: "A restaurant that doesn’t exist, with a menu, a gallery and a table request form.",
    url: "https://test-restaurant-black.vercel.app",
    repo: `${gh}/TestRestaurant`,
  },
] as const;

/** Merged pull requests to projects run by other people. */
export const merged = [
  { project: "TermUI", what: "Hooks that run shell commands and stream their output line by line", when: "June 2026", href: "https://github.com/Karanjot786/TermUI/pull/1440" },
  { project: "TermUI", what: "A shortcut bar, like the one along the bottom of nano", when: "June 2026", href: "https://github.com/Karanjot786/TermUI/pull/991" },
  { project: "TermUI", what: "A fix for inline mode, which failed silently in ES modules", when: "June 2026", href: "https://github.com/Karanjot786/TermUI/pull/765" },
  { project: "TermUI", what: "A divider widget with an optional title", when: "June 2026", href: "https://github.com/Karanjot786/TermUI/pull/673" },
  { project: "TermUI", what: "The guide to its state store", when: "June 2026", href: "https://github.com/Karanjot786/TermUI/pull/561" },
  { project: "StorySparkAI", what: "Pages that load only when opened, for a lighter first visit", when: "June 2026", href: "https://github.com/ronisarkarexe/story-spark-ai/pull/1756" },
] as const;

export const mergedAll = "https://github.com/search?q=author%3AAnantTirupati+type%3Apr+is%3Amerged&type=pullrequests";

const all = ["nutrisafe", "roborumble", "ai-ppt-maker", "leadgen-pro", "kaiketsutech", "medbids"];

/** Tools by job, with the products that use each one (from their source and READMEs). */
export const toolGroups: { job: string; tools: { name: string; in: string[] }[] }[] = [
  {
    job: "Interface",
    tools: [
      { name: "TypeScript", in: all },
      { name: "Next.js", in: ["nutrisafe", "roborumble", "leadgen-pro", "kaiketsutech", "medbids"] },
      { name: "React with Vite", in: ["ai-ppt-maker"] },
      { name: "Three.js", in: ["roborumble", "kaiketsutech"] },
      { name: "GSAP", in: ["kaiketsutech"] },
    ],
  },
  {
    job: "Data and accounts",
    tools: [
      { name: "MongoDB", in: ["nutrisafe", "roborumble"] },
      { name: "Supabase", in: ["leadgen-pro", "kaiketsutech"] },
      { name: "Firebase", in: ["ai-ppt-maker", "medbids"] },
      { name: "NextAuth.js", in: ["nutrisafe", "roborumble"] },
      { name: "Clerk", in: ["ai-ppt-maker"] },
    ],
  },
  {
    job: "AI",
    tools: [
      { name: "Gemini", in: ["ai-ppt-maker", "leadgen-pro"] },
      { name: "AWS Bedrock", in: ["nutrisafe"] },
    ],
  },
  {
    job: "Payments and email",
    tools: [
      { name: "Razorpay", in: ["nutrisafe", "roborumble", "ai-ppt-maker", "kaiketsutech"] },
      { name: "Resend", in: ["leadgen-pro"] },
    ],
  },
];

export const questions = [
  { q: "How do you start a project?", a: "With the one thing a user must be able to finish. I build that end to end and put it on a live link early. Accounts, payments and admin come after, then polish." },
  { q: "Are you available?", a: "Yes, for internships and well-scoped freelance builds that fit around university." },
  { q: "What should I send you?", a: "The problem, who has it, and roughly when you need it. A budget helps if you have one." },
  { q: "Do you work with other developers?", a: "Often. RoboRumble and KaiketsuTech were both built with other people, and I’ve had pull requests merged into projects I don’t own." },
  { q: "Can I read your code?", a: "Yes. All six products are public, and each project page points to the files worth opening first." },
] as const;
