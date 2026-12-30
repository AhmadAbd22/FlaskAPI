# Daastan: design philosophy

[BRAND.md](BRAND.md) says who we are. This says how that becomes an interface.

## Five principles

Listed in priority order. When two conflict, the higher one wins.

### 1. Story before cover
The premise is the largest thing on the home page and the book page. Title, author and price follow it. *Test: cover the artwork with your hand. Do you still want the book?*

### 2. Say the awkward thing early
Cash on delivery, having to log in, stock running out: say it before the reader reaches it. *Test: does any step surprise someone who read the page before it?*

### 3. Colour carries meaning
A cloth means a genre. Rani on white means "you can press this". Nothing is coloured to fill space. *Test: can you say what the colour means?*

### 4. Only true things
No zero-star ratings on unreviewed books, no empty genres in a filter, no statistics we can't compute. If the API doesn't know, the page doesn't claim. *Test: which field did this come from?*

### 5. Never lose the reader's place
Logging in returns you to where you were, with the book you wanted in the cart. Filters live in the URL. Failed forms keep what was typed. *Test: press Back. Is it all still there?*

## Two signature pieces

Everything else stays quiet so these stand out.

- **The opening** (home): one sentence fills a field of cloth, with the book standing on its edge. "Tell me another" changes the story and the cloth together.
- **The pile** (home): genres as books lying in a stack, the way they sit in Urdu Bazaar. A longer spine means more titles, so it doubles as a rough chart of the catalogue.

## The staff side

Manage shop is a workplace, so it drops the storytelling and the customer's navigation: no cart, no "Your orders". Staff land on the dashboard when they log in. It reads top to bottom as three questions:

1. **What needs me now?** Orders to confirm, to ship and on the way, and books running out. Each tile opens the matching list.
2. **How are we doing?** Sales, orders, average order and new customers for 7, 30 or 90 days, each against the same number of days before.
3. **What about cash and stock?** Best sellers beside what to restock, then cash still to collect and orders by city.

Sales count from the day an order is placed and leave out cancelled orders. Best sellers follow the same rule and the same period, ranked by copies.

## Foundations

Tokens live at the top of `frontend/assets/css/style.css`. Use them; don't add raw hex values elsewhere.

| | |
|---|---|
| **Space** | 4px base: 4, 8, 12, 16, 24, 32, 48, 64, 96 |
| **Text** | 14, 16, 18, 22, 28, 36, then fluid for the premise |
| **Corners** | Books and cloth are square. Things you press or type in are 6px |
| **Depth** | No shadows. Colour and edges separate things |
| **Alignment** | Left, always. Prices and totals right-align in columns |
| **Reading width** | 65 characters |

### Buttons
One primary (filled) per view. On white it is rani; on a cloth it takes the cloth's own text colour. Secondary is outlined. Everything else is a text link.

### Covers
Every book has a drawn cover in its genre's cloth, carrying the title and author. The photo loads on top. If it is missing, the drawn one stays, so there is never a broken image or a grey box. The opening always uses the drawn one: Open Library's photos vary, and one of ours wore a library discard sticker.

### Motion
Motion only answers a tap. The story change takes under half a second and `prefers-reduced-motion` turns it off. Nothing animates on scroll.

### States
Each data view has four: loading, empty, failed and loaded. Empty says what to do next. Failed says what broke and offers "Try again".

## Accessibility floor

WCAG 2.2 AA. Text contrast at least 4.5:1, controls at least 44px tall in the shop, visible focus on every cloth, labels on every field, errors beside their field and announced, status never shown by colour alone.

## What changed from the first version, and why

| Before | Now | Why |
|---|---|---|
| "Welcome to Your Literary Haven" | A real story from the catalogue | Shows the product instead of describing it |
| "Thousands of books", 24/7 support, a US phone number | Removed | None of it was true |
| 0.0 stars on every book | Ratings only where reviews exist | The API never sent ratings to those pages |
| 50 genres in the filter, most empty | Only genres with books | Dead ends |
| "Tax (10%)" line showing 0 | Removed | No tax is charged |
| Eight-field registration | Four fields | Address is asked for at checkout, when it's needed |
| "Please login", then the cart was lost | Log in and the book is added | Principle 5 |
| "Top Selling Books" admin chart | Removed | It charted the most expensive books |
