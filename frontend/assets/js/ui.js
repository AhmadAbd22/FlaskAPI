// Shared interface: header, footer, covers, cards, buying. Needs the other scripts first.

const CLOTHS = ['gainda', 'mor', 'gulabi', 'neel', 'pista', 'rani'];

function clothFor(genre) {
    if (GENRE_CLOTH[genre]) return GENRE_CLOTH[genre];
    const sum = [...(genre || '')].reduce((n, c) => n + c.charCodeAt(0), 0);
    return CLOTHS[sum % CLOTHS.length];
}

const genreOf = (book) => book.category?.name || 'Other';
const authorOf = (book) => book.author?.name || '';
const bookUrl = (book) => `book-detail.html?id=${encodeURIComponent(book.id)}`;

/** Split a description into the sentence we set large and whatever follows it. */
function storyOf(book) {
    const text = (book.description || '').trim();
    const first = text.match(/^.{20,140}?[.!?](?=\s|$)/s)?.[0] || (text.length <= 140 ? text : '');
    return { premise: first, rest: text.slice(first.length).trim() };
}

const premiseClass = (text) => `premise${text.length > 62 ? ' long' : ''}`;

/** Drawn cover underneath, photo on top once it proves to be a real picture. */
function cover(book, { eager = false, drawn = false } = {}) {
    let src = drawn ? null : book.image_url;
    // Open Library answers a missing cover with a blank pixel unless asked not to.
    if (src?.includes('covers.openlibrary.org') && !src.includes('?')) src += '?default=false';
    return html`<span class="cover" data-cloth="${clothFor(genreOf(book))}" aria-hidden="true">
        <span class="cover-art${book.title.length > 28 ? ' long' : ''}"><b>${book.title}</b><i>${authorOf(book)}</i></span>
        ${src && html`<img src="${src}" alt="" ${eager ? '' : new SafeHtml('loading="lazy"')} data-cover>`}
    </span>`;
}
document.addEventListener('load', (e) => {
    if (e.target.matches?.('[data-cover]') && e.target.naturalWidth > 10) {
        e.target.parentElement.classList.add('has-photo');
    }
}, true);

function addButton(book, className = 'link') {
    return book.stock_quantity > 0
        ? html`<button class="${className}" type="button" data-add="${book.id}">Add<span class="sr"> ${book.title} to cart</span></button>`
        : html`<span class="muted small">Sold out</span>`;
}

function bookCard(book) {
    return html`<li class="card">
        ${cover(book)}
        <h3><a href="${bookUrl(book)}">${book.title}</a></h3>
        <p class="author">${authorOf(book)}</p>
        <div class="card-buy"><span class="price">${formatCurrency(book.price)}</span>${addButton(book)}</div>
    </li>`;
}

const STAR = 'M12 2.5l2.9 6.2 6.8.8-5 4.6 1.3 6.7L12 17.4l-6 3.4 1.3-6.7-5-4.6 6.8-.8z';
function stars(rating) {
    return html`<span class="stars" role="img" aria-label="${rating} out of 5">${[1, 2, 3, 4, 5].map((n) =>
        html`<svg viewBox="0 0 24 24" class="${n <= Math.round(rating) ? 'on' : ''}"><path d="${STAR}"/></svg>`)}</span>`;
}

/** Add to cart from anywhere. If logged out, log in first and the book follows. */
async function buy(bookId, quantity, button) {
    if (!isLoggedIn()) {
        rememberPendingAdd(bookId, quantity);
        goToLogin();
        return;
    }
    await withBusy(button, null, async () => {
        try {
            await addToCart(bookId, quantity);
            showToast('Added to cart', { label: 'View cart', href: 'cart.html' });
            updateCartCount();
        } catch (error) {
            showToast(stockMessage(error), { bad: true });
        }
    });
}
document.addEventListener('click', (e) => {
    const button = e.target.closest('[data-add]');
    if (button) buy(button.dataset.add, Number(button.dataset.qty) || 1, button);
});

/** The API says "Insufficient stock. Available: 3, current in cart: 2". */
function stockMessage(error) {
    const left = error.message.match(/Available: (\d+)/)?.[1];
    if (!left) return error.message;
    const inCart = error.message.match(/in cart: (\d+)/)?.[1];
    return inCart ? `We have ${left}, and ${inCart} ${inCart === '1' ? 'is' : 'are'} already in your cart.` : `We only have ${left} left.`;
}

async function updateCartCount(items) {
    const badge = $('#cart-count');
    if (!badge || !isLoggedIn()) return;
    try {
        const cart = items || await getCart();
        const n = cart.reduce((sum, item) => sum + item.quantity, 0);
        badge.textContent = n || '';
    } catch {
        // A missing count is not worth interrupting anyone for.
    }
}

/** Failed state with a way forward. */
function showFailure(container, error, retry) {
    container.innerHTML = html`<div class="empty" role="alert"><p><strong>${error.message}</strong></p>
        <button class="btn btn-outline" type="button">Try again</button></div>`;
    $('button', container).onclick = retry;
}

function logo() {
    return html`<a class="logo" href="index.html" aria-label="${BRAND.name}, home">${BRAND.name}<svg viewBox="0 0 24 44" aria-hidden="true"><path d="M21 1C9 6 1 17 1 29c0 9 5 14 12 14 6 0 10-4 10-10s-4-9-9-9c-2 0-4 1-5 2 0-9 5-17 13-22z"/></svg></a>`;
}

function renderHeader() {
    const host = $('.site-header');
    if (!host) return;
    const page = currentPage().split('?')[0];
    const link = (href, label) => html`<a href="${href}" ${page === href ? new SafeHtml('aria-current="page"') : ''}>${label}</a>`;
    const user = isLoggedIn() ? getUserData() : null;
    // Staff at work: no cart, no "Your orders". Those belong to customers.
    if (page === 'admin.html' && isAdmin()) {
        host.innerHTML = html`<div class="wrap">${logo()}
            <nav class="site-nav" aria-label="Main"><a href="index.html">View shop</a><button class="link" type="button" id="logout">Log out</button></nav></div>`;
        $('#logout').addEventListener('click', logout);
        return;
    }
    host.innerHTML = html`<div class="wrap">${logo()}
        <nav class="site-nav" aria-label="Main">
            ${link('books.html', 'Books')}
            ${link('cart.html', html`Cart <span class="count" id="cart-count"></span>`)}
            ${user ? html`<details class="menu"><summary><span>${user.name || user.username}</span></summary>
                <div class="menu-panel">
                    ${isAdmin() ? html`<a href="admin.html">Manage shop</a>` : html`<a href="orders.html">Your orders</a>`}
                    <button type="button" id="logout">Log out</button>
                </div></details>` : link('login.html', 'Log in')}
        </nav></div>`;
    $('#logout')?.addEventListener('click', logout);
    updateCartCount();
}
document.addEventListener('click', (e) => {
    const menu = $('.menu[open]');
    if (menu && !menu.contains(e.target)) menu.open = false;
});
document.addEventListener('keydown', (e) => {
    const menu = $('.menu[open]');
    if (menu && e.key === 'Escape') {
        menu.open = false;
        $('summary', menu).focus();
    }
});

function renderFooter() {
    const host = $('.site-footer');
    if (!host) return;
    host.classList.add('cloth');
    host.dataset.cloth = 'raat';
    host.innerHTML = html`<div class="wrap">
        <div><p class="urdu" lang="ur" dir="rtl" style="text-align:left">${BRAND.taglineUrdu}</p><p>${BRAND.tagline}</p></div>
        <nav aria-label="Footer"><a href="books.html">Books</a><a href="cart.html">Cart</a>${isAdmin() ? html`<a href="admin.html">Manage shop</a>` : html`<a href="orders.html">Your orders</a>`}</nav>
    </div>`;
}

renderHeader();
renderFooter();
