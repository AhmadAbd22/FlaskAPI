// Brand. Rename the shop here, then in each page's <title>. See docs/BRAND.md.
const BRAND = {
    name: 'Daastan',
    tagline: 'Then what happened?',
    taglineUrdu: 'پھر کیا ہوا؟'
};

// Flask serves these pages, so the API is on the same origin.
// The exceptions are Live Server (5500) and `python -m http.server` (8000).
const ON_STATIC_SERVER = location.protocol === 'file:' || ['5500', '8000'].includes(location.port);

const CONFIG = {
    API_BASE_URL: ON_STATIC_SERVER ? 'http://localhost:5000/api/v1' : '/api/v1',
    TOKEN_KEY: 'access_token',
    REFRESH_TOKEN_KEY: 'refresh_token',
    USER_KEY: 'user_data'
};

const ENDPOINTS = {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    ME: '/auth/me',
    PROFILE: '/auth/profile',
    REFRESH: '/auth/refresh',

    BOOKS: '/books',
    BOOK_DETAIL: (id) => `/books/${id}`,
    AUTHORS: '/authors',
    AUTHOR_BY_NAME: (name) => `/authors/name/${encodeURIComponent(name)}`,
    CATEGORIES: '/categories',

    CART: '/cart',
    CART_ADD: '/cart/items',
    CART_ITEM: (id) => `/cart/items/${id}`,

    ORDERS: '/orders',
    ORDER_CHECKOUT: '/orders/checkout',
    ORDER_DETAIL: (id) => `/orders/${id}`,
    ORDER_CANCEL: (id) => `/orders/${id}/cancel`,

    REVIEWS: '/reviews/',
    BOOK_REVIEWS: (bookId) => `/reviews/book/${bookId}`,

    USERS: '/users',
    ADMIN_ORDERS: '/admin/orders',
    ADMIN_BEST_SELLERS: (since) => `/admin/best-sellers?since=${encodeURIComponent(since)}`,
    ADMIN_ORDER_STATUS: (id) => `/admin/orders/${id}/status`,
    ADMIN_ORDER_TRACKING: (id) => `/admin/orders/${id}/tracking`
};

const ROLES = { CUSTOMER: 0, ADMIN: 1 };

// Which cloth each genre is cut from. Genres not listed get a stable pick.
const GENRE_CLOTH = {
    'Mystery': 'gainda', 'Thriller': 'gainda', 'Philosophy': 'gainda',
    'Fiction': 'rani',
    'Science Fiction': 'mor', 'Dystopian': 'mor', 'Non-Fiction': 'mor',
    'Fantasy': 'neel', 'Biography': 'neel', 'Memoir': 'neel',
    'Classics': 'pista', 'Historical Fiction': 'pista',
    'Romance': 'gulabi', 'Young Adult': 'gulabi',
    'Horror': 'raat'
};

// Books the home page may open with, by ISBN, in order. Pick ones whose
// description is a single sentence that makes you want the next one.
const OPENING_STORIES = [
    '9780062073488', // And Then There Were None
    '9780553418026', // The Martian
    '9780765350381', // Mistborn
    '9780062315007', // The Alchemist
    '9781984806734', // Beach Read
    '9780743412285', // Pet Sematary
    '9780141439563'  // Great Expectations
];
