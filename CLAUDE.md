# Foreva

Foreva makes websites for birthdays, proposals and weddings in India. Each customer gets one link, usually opened from WhatsApp on a phone.

This repo holds sample sites that double as reusable templates. Build one site at a time. Do not start the next until I say so.

## Order
1. `sites/birthday`
2. `sites/proposal`
3. `sites/wedding`
4. `sites/home` (the Foreva homepage, linking to the three samples)

## Structure
```
assets/                  logo files (SVG and PNG)
sites/<name>/index.html
sites/<name>/style.css
sites/<name>/script.js
sites/<name>/content.js  every customer detail lives here
sites/<name>/images/
```

- Plain HTML, CSS and JavaScript. No framework, no build step.
- Every name, date, message, photo path and colour choice comes from `content.js`. A new customer must need only a new `content.js` and new images.
- Insert customer text with `textContent`, never `innerHTML`.
- Each site folder must work when deployed on its own, so copy in the logo files it uses.

## Brand

| Name | Hex | Use |
|---|---|---|
| Mulberry | #4A0E2E | Text, dark backgrounds, main buttons on light |
| Rani Pink | #C81E5B | Links, buttons, the proposal site |
| Marigold | #F5A524 | The birthday site. Text on it is always Mulberry |
| Petal | #F9DDE1 | Soft sections. Text on it is always Mulberry |
| Jasmine | #FFFBFC | Page background, text on Mulberry and Rani Pink |

- Headings: Marcellus 400. Everything else: Instrument Sans 400, 500, 600. Both from Google Fonts.
- Logo symbol: `foreva-final-logo.svg` on light, `foreva-final-logo-white.svg` on dark or pink. Never redraw, recolour or stretch it.
- Name logo: `foreva-name-logo.svg`.
- On customer sites, Foreva appears only as a small symbol with "Made by Foreva" in the footer. The page belongs to the customer.

## Design rules
- Premium, restrained and editorial. Big type, flat colour and generous space.
- No glassmorphism, gradient washes, neon glow, emoji, floating hearts, or grids of identical rounded cards.
- One memorable moment per site. Keep everything around it quiet.
- Each site needs its own layout. Do not recolour the previous one.
- Copy is short, warm and specific. No filler such as "a journey of love".

### Maximal theme (exception)
A site may offer a second look, chosen in `content.js` with `theme: "maximal"`. `"editorial"` must always remain available and follow the rules above.
- Allowed in the maximal theme only: frosted glass panels (`backdrop-filter`), drifting flat-colour shapes behind them, tilted photo collages, coloured notes, running text strips and petal bursts.
- Still not allowed: gradient washes, neon glow, emoji, floating hearts, or colours outside the brand palette.
- Glass panels must keep text contrast at 4.5:1 or better whatever sits behind them. Use a panel tint strong enough that this holds without the blur.
- Every added movement stops under `prefers-reduced-motion`.
- Keep the one memorable moment (the birthday candle, for example) as the clear centre of the page.

## Must work
- Design at 390px wide first, then check 360px, 768px and 1440px. No sideways scrolling.
- Touch targets at least 44px. Text contrast at least 4.5:1. Visible keyboard focus.
- Respect `prefers-reduced-motion`: show the finished state with no movement.
- Fast on mobile data: compressed images, lazy loading below the first screen.
- Music never starts by itself. It has a clear on and off button, and uses only tracks we are licensed to use.
- Set the page title, description and a 1200x630 share image, so the WhatsApp preview looks good.
- Customer sites include `<meta name="robots" content="noindex">`. Never publish phone numbers or home addresses without the customer's approval.

## Sample data
Use invented names and drawn or plain-colour photo placeholders. Never use real people's photos, and never present invented reviews or customer numbers as real.

## Before saying a site is done
1. Open it in a browser at 390px and 1440px and look at screenshots.
2. Click every button, including with the keyboard.
3. Change `content.js` to a long name and a different date, and confirm the layout holds.
4. Tell me what you checked and what is still missing.
