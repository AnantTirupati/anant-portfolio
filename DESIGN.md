---
name: Anant Tirupati
description: Lights off. A dark room lit only by footage of the products he shipped.
colors:
  room: "#0F0F0F"
  void: "#0A0A0A"
  paper: "#F3EDE3"
  dim: "#D2CBC0"
  lamp: "#F4EFE6"
  night: "#14120F"
  night-soft: "#57514A"
typography:
  display:
    fontFamily: "Mona Sans, sans-serif"
    fontWeight: 600
    fontStretch: "125%"
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "17px"
    lineHeight: 1.5
---

# Design System: Anant Tirupati

Covers `/`, `/work` and `/work/[slug]`. The `/lab` routes are prototypes. Earlier systems: `docs/design/orizuru/`, `docs/design/scenes/` (still running at `/lab/orizuru` and `/lab/scenes`).

## The idea

The work is the light source. Six large screens stand in a black room, each playing footage of a live product, and nothing else gives light. The seventh screen is blank: the visitor's product goes there. The camera moves into it and the page turns to light for contact.

## Colour

- The interface has no accent colour. Black room, warm paper type. All colour comes from product footage.
- Contact is the inverse: night ink on the lamp colour. The blank screen's shader colour must match `--lamp`, or the hand-over shows a seam.

## Text over light

- Text never sits on footage. In the room, captions stand on a scrim over the floor; the name has a soft shadow plane behind it. On project pages, words and footage are side by side.
- Secondary text is `dim`, never darker.
- Header and ticks use `mix-blend-mode: difference`, so they stay readable over any footage.

## Type

- Mona Sans only. Its width axis does the work: 125% for names and headings, normal for reading.

## Motion

- Home: scroll position maps to one camera number (`Room.at`). Stops ease in and hold. Screens brighten as you arrive.
- Opening a project flies the camera into its screen; the project page starts with the same footage full screen, then settles it into a frame (`landing.tsx`).
- Captions rise by letter with GSAP SplitText. They are fixed and fade in place; they never slide over a screen.
- The header leaves on scroll down and returns on scroll up. On wide screens, ticks at the right edge jump between products.
- Motion off, reduced motion, no usable GPU, or a lost graphics context: the canvas goes and the same page reads as a plain list with stills.

## Reading sections

- After the six screens the room goes dark and the page becomes ordinary scrolling: smaller builds, merged pull requests, tools. The camera holds and the canvas rests while they fill the window (`.dk-more` in `stage.tsx`).
- Smaller builds are screens too: each switches on as it arrives and lights the wall behind it. Three different positions, never a card grid.
- Tools dims every product that does not use the chosen one. Dimming is the only "selected" signal besides the underline.
- Lists of links are ruled rows (`.dk-rows`). Questions live in the light, under the email, on every page.
- The header inverts over the room, and gets a solid ground over reading text.

## Footage

- `public/reel/<slug>.mp4` and `.jpg`, 1152×720, recorded from the public sites. Re-record when a product changes, and rebuild `glow/<slug>.webp`, the pre-blurred light behind each frame.
- Video reaches WebGL through a 2D canvas on purpose: direct upload ran at about 12fps in Chrome on Linux.
