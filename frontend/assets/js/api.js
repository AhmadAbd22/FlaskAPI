// API calls. Every function resolves with the response body or throws ApiError.

class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.status = status;
    }
}

async function send(endpoint, method, data, token) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    try {
        return await fetch(CONFIG.API_BASE_URL + endpoint, {
            method,
            headers,
            body: data && method !== 'GET' ? JSON.stringify(data) : undefined
        });
    } catch {
        throw new ApiError('We can’t reach the shop. Check your connection and try again.', 0);
    }
}

async function apiRequest(endpoint, method = 'GET', data = null, requiresAuth = false) {
    let response = await send(endpoint, method, data, requiresAuth && getAccessToken());

    if (response.status === 401 && requiresAuth) {
        if (!await refreshAccessToken()) {
            clearSession();
            goToLogin();
            throw new ApiError('Your session ended. Log in again to carry on.', 401);
        }
        response = await send(endpoint, method, data, getAccessToken());
    }

    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
        const message = response.status >= 500
            ? 'The shop had a problem on our side. Try again in a moment.'
            : body.error || body.message || 'That didn’t work. Try again.';
        throw new ApiError(message, response.status);
    }
    return body;
}

async function refreshAccessToken() {
    if (!getRefreshToken()) return false;
    const response = await send(ENDPOINTS.REFRESH, 'POST', null, getRefreshToken());
    if (!response.ok) return false;
    saveTokens((await response.json()).access_token);
    return true;
}

const apiGet = (endpoint, auth = false) => apiRequest(endpoint, 'GET', null, auth);
const apiPost = (endpoint, data, auth = false) => apiRequest(endpoint, 'POST', data, auth);
const apiPut = (endpoint, data, auth = false) => apiRequest(endpoint, 'PUT', data, auth);
const apiDelete = (endpoint, auth = false) => apiRequest(endpoint, 'DELETE', null, auth);

// Account
async function loginUser(username, password) {
    const data = await apiPost(ENDPOINTS.LOGIN, { username, password });
    saveTokens(data.access_token, data.refresh_token);
    saveUserData(data.user);
    return data;
}
const registerUser = (user) => apiPost(ENDPOINTS.REGISTER, user);
const getCurrentUser = () => apiGet(ENDPOINTS.ME, true);
const updateProfile = (fields) => apiPut(ENDPOINTS.PROFILE, fields, true);

// Books
const getBooks = async () => (await apiGet(ENDPOINTS.BOOKS)).books;
const getBookById = async (id) => (await apiGet(ENDPOINTS.BOOK_DETAIL(id))).book;
const getAuthors = async () => (await apiGet(ENDPOINTS.AUTHORS)).data;
const getCategories = async () => (await apiGet(ENDPOINTS.CATEGORIES)).data;
const getBookReviews = async (id) => (await apiGet(ENDPOINTS.BOOK_REVIEWS(id))).data;
const createReview = (review) => apiPost(ENDPOINTS.REVIEWS, review, true);

// Cart
const getCart = async () => (await apiGet(ENDPOINTS.CART, true)).cart;
const addToCart = (bookId, quantity = 1) => apiPost(ENDPOINTS.CART_ADD, { book_id: bookId, quantity }, true);
const updateCartItem = (id, quantity) => apiPut(ENDPOINTS.CART_ITEM(id), { quantity }, true);
const removeFromCart = (id) => apiDelete(ENDPOINTS.CART_ITEM(id), true);

// Orders
const placeOrder = async (order) => (await apiPost(ENDPOINTS.ORDER_CHECKOUT, order, true)).data;
const getUserOrders = async () => (await apiGet(ENDPOINTS.ORDERS, true)).data;
const getOrderDetails = async (id) => (await apiGet(ENDPOINTS.ORDER_DETAIL(id), true)).data;
const cancelOrder = (id) => apiPost(ENDPOINTS.ORDER_CANCEL(id), {}, true);
