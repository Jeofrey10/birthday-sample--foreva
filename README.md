# Foreva birthday sample

A surprise birthday page made by Foreva. Friends send one link on WhatsApp at midnight, and the birthday person opens it on their phone.

This sample is for **Arjun**, who turns 21. Every name, date, photo and line of text is invented. The page doubles as a template: a new customer needs only a new `content.js` and new images.

## What's on the page

1. **Countdown** – shown before the birthday, then replaced by the opening at midnight Indian time.
2. **Opening** – a huge "21". The "1" becomes a candle: tap it or press Enter to blow it out, and the screen turns from marigold to mulberry.
3. **Letter** – a short note from the friends.
4. **The evidence** – six illustrated photos in a taped collage. Tap one to open it full screen.
5. **Quiz** – "How well do you know Arjun?", three questions and a score.
6. **Gift** – a scratch card hiding the real present, with a "Reveal it" button for anyone who can't scratch.
7. **Wish wall** – guests leave a name, a wish (up to 200 characters) and a note colour.
8. **Ending** – "Make it a good one, Arjun." and a button to light the candle again.

There is also a music button. Music never starts by itself.

## Run it locally

You need Python, or any static file server. There is no build step.

```powershell
python -m http.server 8000 -d sites/birthday
```

Then open <http://localhost:8000/?preview=1>. `?preview=1` skips the countdown, so you can see the page before the birthday.

## Make a page for a new customer

1. Copy the `sites/birthday` folder.
2. Edit `content.js`:
   - `name`, `age`, and `birthday` (keep the `+05:30` so midnight is Indian time).
   - `theme`: `"maximal"` for glass panels and the collage, `"editorial"` for the quiet, flat look.
   - The text for each section: `letter`, `photos`, `quiz`, `gift`, `wishes` and `ending`. `{name}` and `{age}` are filled in for you.
   - `music.src`: the path to a licensed MP3 of their favourite song, for example `audio/favourite.mp3`. Leave it empty to use the built-in music-box "Happy Birthday".
3. Replace the six images in `images/` and update their paths, captions and alt text in `content.js`.
4. WhatsApp doesn't run JavaScript, so update the `<title>`, description and `og:` tags in `index.html` by hand. Replace `images/share.png` with a 1200×630 image, and once the site is live, make `og:image` a full web address.

Every piece of customer text is inserted with `textContent`, so wishes and names can't inject HTML.

## Wishes

Wishes are saved in the visitor's own browser (`localStorage`), so guests don't see each other's wishes yet. Saving and loading live in two functions in `script.js`, `loadWishes` and `saveWish`, so a database can be connected later without touching the rest of the page.

## Project layout

```
assets/                  Foreva logo files
sites/birthday/
  index.html
  style.css
  script.js
  content.js             every customer detail lives here
  images/                photos and the share image
  assets/                logo copy, so the folder deploys on its own
tools/                   source for the share image
CLAUDE.md                brand, design and quality rules for this repo
```

## Built to work on phones

- Designed at 390px first, checked at 360, 768 and 1440px.
- Works with a keyboard, with visible focus and touch targets of at least 44px.
- With the phone set to reduce motion, nothing moves and the page shows its finished state.
- Includes `<meta name="robots" content="noindex">`, so customer pages stay out of search results.

## Coming next

The proposal, wedding and Foreva homepage samples will follow in `sites/`.
