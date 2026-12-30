// Session: tokens, the signed-in user, and getting people back to where they were.

function saveTokens(accessToken, refreshToken) {
    localStorage.setItem(CONFIG.TOKEN_KEY, accessToken);
    if (refreshToken) localStorage.setItem(CONFIG.REFRESH_TOKEN_KEY, refreshToken);
}
const getAccessToken = () => localStorage.getItem(CONFIG.TOKEN_KEY);
const getRefreshToken = () => localStorage.getItem(CONFIG.REFRESH_TOKEN_KEY);

function saveUserData(user) {
    localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(user));
}
function getUserData() {
    try {
        return JSON.parse(localStorage.getItem(CONFIG.USER_KEY));
    } catch {
        return null;
    }
}

const isLoggedIn = () => Boolean(getAccessToken());
const isAdmin = () => getUserData()?.role >= ROLES.ADMIN;

function clearSession() {
    [CONFIG.TOKEN_KEY, CONFIG.REFRESH_TOKEN_KEY, CONFIG.USER_KEY].forEach((k) => localStorage.removeItem(k));
}

function logout() {
    clearSession();
    redirectTo('index.html');
}

/** This page's address, for ?next= */
function currentPage() {
    return (location.pathname.split('/').pop() || 'index.html') + location.search;
}

function goToLogin(next = currentPage()) {
    redirectTo(`login.html?next=${encodeURIComponent(next)}`);
}

/** Only ever returns one of our own pages, so ?next= can't send people elsewhere. Staff start at the dashboard. */
function nextPage() {
    const next = getQueryParam('next') || '';
    return /^[a-z-]+\.html(\?[^#\s]*)?$/.test(next) ? next : isAdmin() ? 'admin.html' : 'index.html';
}

function requireAuth() {
    if (isLoggedIn()) return true;
    goToLogin();
    return false;
}

// A book someone tried to add before logging in.
const PENDING_KEY = 'pending_add';
function rememberPendingAdd(bookId, quantity) {
    sessionStorage.setItem(PENDING_KEY, JSON.stringify({ bookId, quantity }));
}
const hasPendingAdd = () => Boolean(sessionStorage.getItem(PENDING_KEY));

/** Sign in, add the book they were after, and return them to their page. */
async function finishLogin(username, password) {
    await loginUser(username, password);
    const pending = JSON.parse(sessionStorage.getItem(PENDING_KEY) || 'null');
    sessionStorage.removeItem(PENDING_KEY);
    if (pending) {
        try {
            await addToCart(pending.bookId, pending.quantity);
            redirectTo('cart.html');
            return;
        } catch {
            // Sold out in the meantime. The book's page will say so.
        }
    }
    redirectTo(nextPage());
}
