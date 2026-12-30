# Daastan frontend

Plain HTML, CSS and JavaScript. No build step and no third-party requests except book cover images.

Read [docs/BRAND.md](../docs/BRAND.md) for the brand and [docs/DESIGN.md](../docs/DESIGN.md) for the design rules before changing how anything looks or reads.

## Run it

Start the API from the repository root with `python run.py`, then open <http://localhost:5000>. Flask serves these pages itself.

Live Server (port 5500) and `python -m http.server 8000` also work. They call the API at `http://localhost:5000`.

## What's where

| File | Job |
|---|---|
| `assets/css/style.css` | Design tokens and every component |
| `assets/js/config.js` | Shop name, API address, genre colours, home page stories |
| `assets/js/utils.js` | Formatting, messages, form validation, safe templates |
| `assets/js/auth.js` | Session, and returning people to their page after login |
| `assets/js/api.js` | One function per API call |
| `assets/js/ui.js` | Header, footer, covers, book cards, add to cart |
| `assets/js/pakistan-data.js` | Provinces and cities for checkout |
| `*.html` | One page each, with its own script at the bottom |

## Two rules

- **Build markup with the `html` template tag.** It escapes every value. Never put API data into `innerHTML` without it, because reviews and names are written by the public.
- **Write descriptions as stories.** A book's first sentence is set in the largest type on its page. Say what happens, in under 140 characters.

To choose which books open the home page, edit `OPENING_STORIES` in `config.js`.
