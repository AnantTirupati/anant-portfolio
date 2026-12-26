# Anant Tirupati

I'm a full-stack and AI developer, studying computer science at CSJM University, Kanpur (graduating 2028). This is the code for my portfolio: a dark 3D room where the only light comes from footage of products I've put online.

![The opening of the site: the name Anant Tirupati on a dark reflective floor, with product screens glowing behind it](.github/home.jpg)

## The products

| Product | What it is | Links |
| --- | --- | --- |
| NutriSafe | AI food-safety and diet assistant | [Live](https://nutrisafe-rust.vercel.app) · [Code](https://github.com/AnantTirupati/nutrisafe) |
| RoboRumble 3.0 | Event platform for a robotics fest with 4,000+ participants | [Live](https://roborumble3-0.vercel.app) · [Code](https://github.com/AnantTirupati/Roborumble3.0) |
| AI PPT Maker | Turns a topic into an editable slide deck | [Live](https://ai-ppt-generator-seven.vercel.app) · [Code](https://github.com/AnantTirupati/AIpptGenerator) |
| LeadGen Pro | Finds local businesses, audits their websites and tracks outreach | [Live](https://lead-gen-pro-sage.vercel.app) · [Code](https://github.com/AnantTirupati/LeadGen-Pro) |
| KaiketsuTech | Agency portal for clients, interns and admins | [Live](https://kaiketsu-tech.vercel.app) · [Code](https://github.com/AnantTirupati/KaiketsuTech) |
| MedBids | Pharmacies bid to fill a prescription | [Live](https://medbids-blond.vercel.app) · [Code](https://github.com/AnantTirupati/MedBids) |

NutriSafe, RoboRumble and KaiketsuTech were built with other people. Each project page on the site says what my part was.

![Scrolling brings the camera to one product at a time, here NutriSafe](.github/product.jpg)

## How the site works

- **One number drives the room.** Scroll position becomes a camera position, and each product is a stop along the way. Opening a project flies the camera into its screen.
- **The screens are the lights.** Custom shaders sample each video to colour the glow on the wall and trace its reflection on the floor.
- **It works without the 3D.** With reduced motion, the site's own motion switch, or no usable GPU, the same content appears as a plain page.
- **It slows down gracefully.** The room lowers its resolution when frames run late, and stops drawing while you read the sections after it.

Built with Next.js 16, React 19, TypeScript, three.js, GSAP and Remotion.

## Run it

You need Node.js 20.9 or later. There are no environment variables to set.

```bash
git clone https://github.com/AnantTirupati/anant-portfolio.git
cd anant-portfolio
npm install
npm run dev
```

Then open http://localhost:3000.

## Where things are

| Path | What's there |
| --- | --- |
| `src/components/dark/` | The room, its shaders and every section of the site |
| `src/lib/projects.ts` | The six products |
| `src/lib/extras.ts` | Work history, smaller builds, pull requests, tools and questions |
| `src/lib/site.ts` | Name, email and social links |
| `public/reel/` | Footage of each product |
| `src/app/lab/` | Earlier designs and experiments |
| `DESIGN.md` | The design rules |

## Contact

[ananttirupati@gmail.com](mailto:ananttirupati@gmail.com) · [LinkedIn](https://www.linkedin.com/in/ananttirupati/) · [GitHub](https://github.com/AnantTirupati)
