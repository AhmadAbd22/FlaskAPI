# Daastan: brand

## The idea

A daastan is a long tale told aloud. The people who told them, the dastangos, worked over many nights and stopped each night at the good part, so the audience came back asking one thing:

> **پھر کیا ہوا؟** *Phir kya hua?* Then what happened?

That question is the brand. Most online bookshops open with covers, discounts and genre menus. Daastan opens with the story: one sentence about what happens, set as large as the screen allows. You find out which book it is second.

**Purpose:** get someone to ask "then what happened?" about a book they had never heard of.

**Positioning:** for readers in Pakistan who want a good book and can't tell which, Daastan is the online bookshop that tells you the story first and takes cash at the door.

**Tagline:** Then what happened? / پھر کیا ہوا؟

## Who it is for

| Reader | What they need | What we do about it |
|---|---|---|
| Wants a book, has no title in mind | A reason to pick one | Lead with the premise; one tap for another |
| Knows the title | Price and stock, quickly | Search by title, author or ISBN; price on every book |
| Wary of paying online | No card, no risk before delivery | Say "pay in cash when it arrives" before checkout, not during it |

## Name and logo

The logo is the word **Daastan** followed by an Urdu comma ( ، ). An Urdu comma turns the opposite way to a Latin one. It is the mark because a daastan pauses; it never quite ends.

- **Lockup:** Daastan in Anek Latin ExtraBold, semi-condensed, then the comma. Coded once, in `ui.js` (`logo()`).
- **Symbol:** the comma alone, white on rani, for the favicon and app icon (`frontend/favicon.svg`).
- **Clear space:** the height of the comma on every side. **Minimum:** 20px text height; below that use the symbol.
- **Colour:** ink on light cloths, white on dark cloths. The comma is rani on white, and matches the word on any cloth.
- **Never:** swap in a Latin comma, set the name in capitals, or add an effect.
- **Urdu:** the only Urdu set in the product is the tagline, in Noto Nastaliq. The shipped font file contains only those letters, so new Urdu copy needs a new subset.

## Colour: seven cloths

The colours are named the way a fabric shop names them. Each genre belongs to one cloth, so colour tells you where a book sits.

| Cloth | Hex | Text on it | Contrast | Genres |
|---|---|---|---|---|
| Gainda (marigold) | `#F7B614` | Raat | 9.5 | Mystery, Thriller, Philosophy |
| Rani (magenta) | `#C2125F` | White | 5.9 | Fiction. Also the action colour |
| Mor (peacock) | `#00675F` | White | 6.8 | Science Fiction, Dystopian, Non-Fiction |
| Neel (indigo) | `#2B2E9B` | White | 10.7 | Fantasy, Biography, Memoir |
| Pista (pistachio) | `#C3DC8B` | Raat | 11.3 | Classics, Historical Fiction |
| Gulabi (pink) | `#F7BCCB` | Raat | 10.6 | Romance, Young Adult |
| Raat (night) | `#1B1444` | White | 17.1 | Horror. Also all body text |

Everything else is white. One cloth fills one large area per screen.

## Type

**Anek Latin**, by Ek Type in Mumbai, does everything. It was drawn alongside its Indian-script siblings and has a width axis. We squeeze it for stories (width 80, ExtraBold), so a whole sentence fits at poster size, and leave it at normal width for reading.

## Voice

We talk like a friend who has read the book. That friend tells you what happens, stops before the ending, and doesn't oversell it.

| We do | We don't |
|---|---|
| "Ten strangers are invited to an island where they are murdered one by one." | "A gripping masterpiece you won't be able to put down!" |
| "Pay in cash when your books arrive." | "Secure payment. Your transactions are safe." |
| "Only 3 left" (when there are 3) | "Selling fast!" |
| "That username is taken." | "Oops! Something went wrong." |

- Plain verbs, sentence case, no exclamation marks.
- Buttons say what happens, and keep the same words afterwards: *Add to cart*, then *Added to cart*.
- Prices read `Rs 1,299`. No decimals unless there are paisas.
- Never invent ratings, scarcity, reader counts or delivery times. No reviews means we say so.

## Messages

1. **Story first.** "Every book here starts with what happens in it."
2. **Cash on delivery.** "Pay in cash when your books arrive."
3. **You can change your mind.** "Cancel any time before we ship."

## Before launch: the name

[Daastan](https://www.undp.org/pakistan/blog/journey-small-start-becoming-pakistans-premier-book-publishing-platform-how-social-enterprises-can-help-pakistan-meet-sustainable) (daastan.com) is an existing Pakistani book publisher, founded in 2014. Same country, same trade, same name. That is fine for coursework or a portfolio. Trading publicly under it risks a trademark dispute and lost search traffic, so take legal advice or rename first.

Names that keep this identity intact, none of them checked for availability: **Phir Kya**, **Agla Baab** (next chapter), **Qissa Khwan** (storyteller; note that Daastan's own self-publishing arm is called Qissa).

To rename: change `BRAND.name` in `frontend/assets/js/config.js`, then the page `<title>`s and this document. The comma, colours, type and voice all stay.
