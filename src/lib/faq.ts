/**
 * FAQ content. Placeholder answers written from Anant's public profile.
 * Edit freely; the accordion renders whatever is in this array.
 */
export type FaqItem = { id: string; question: string; answer: string };

export const faqs: FaqItem[] = [
  {
    id: "technologies",
    question: "What technologies do you work with?",
    answer:
      "Mostly TypeScript across the stack: React and Next.js on the front, Node.js and Express on the back, MongoDB, Supabase or Firebase for data, and AWS Bedrock or Gemini when a product needs an LLM. Three.js comes out when a page needs depth.",
  },
  {
    id: "approach",
    question: "How do you approach a new project?",
    answer:
      "I start with the one flow a user must finish, build it end to end, and put it on a live URL early. Auth, payments and admin tooling come next, then polish. You see working software every few days, not a slide deck.",
  },
  {
    id: "freelance",
    question: "Are you available for freelance opportunities?",
    answer:
      "Yes, for well-scoped builds and internships that fit around university. Email a short brief with the problem, timeline and budget and I'll reply with whether I'm a good fit.",
  },
  {
    id: "collaborate",
    question: "Do you collaborate with other developers?",
    answer:
      "Often. RoboRumble was built with a core team, and KaiketsuTech runs intern cohorts. I'm comfortable with shared repos, pull-request reviews and splitting work by feature or by layer.",
  },
  {
    id: "source",
    question: "Can I see your source code?",
    answer:
      "Most of it is public on GitHub, including NutriSafe, AI PPT Maker and LeadGen Pro. Each case study on this site links to its repository.",
  },
  {
    id: "contact",
    question: "How can I get in touch?",
    answer:
      "Email ananttirupati@gmail.com or message me on LinkedIn. Email is fastest for anything project-related.",
  },
];
