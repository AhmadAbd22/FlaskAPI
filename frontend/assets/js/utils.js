// Small helpers with no knowledge of the API.

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
}

/**
 * Template tag that escapes every value, so titles, names and reviews can
 * never inject markup. Nested html`` results and arrays of them pass through.
 */
class SafeHtml {
    constructor(text) { this.text = text; }
    toString() { return this.text; }
}
function html(strings, ...values) {
    const render = (v) => {
        if (v instanceof SafeHtml) return v.text;
        if (Array.isArray(v)) return v.map(render).join('');
        if (v === null || v === undefined || v === false) return '';
        return escapeHtml(v);
    };
    return new SafeHtml(strings.reduce((out, s, i) => out + render(values[i - 1]) + s));
}

function formatCurrency(amount) {
    const n = Number(amount) || 0;
    const digits = Number.isInteger(n) ? 0 : 2;
    // No-break space, so the amount never parts from its currency.
    return `Rs\u00a0${n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
}

/** The API sends UTC without saying so. */
function parseDate(iso) {
    return new Date(/[Z+]|-\d\d:\d\d$/.test(iso) ? iso : `${iso}Z`);
}

function formatDate(iso) {
    return parseDate(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

const formatNumber = (n) => Number(n).toLocaleString('en-US');

function plural(n, one, many = `${one}s`) {
    return `${formatNumber(n)} ${n === 1 ? one : many}`;
}

function orderRef(id) {
    return id.slice(0, 8).toUpperCase();
}

function redirectTo(page) {
    window.location.href = page;
}

function getQueryParam(name) {
    return new URLSearchParams(window.location.search).get(name);
}

/**
 * Message at the foot of the screen.
 * options: { bad: true } for failures, { label, href } or { label, onClick } for an action.
 */
function showToast(message, options = {}) {
    let region = $('.toasts');
    if (!region) {
        region = document.createElement('div');
        region.className = 'toasts';
        region.setAttribute('role', 'status');
        document.body.append(region);
    }
    const toast = document.createElement('div');
    toast.className = `toast${options.bad ? ' bad' : ''}`;
    toast.append(message);
    if (options.label) {
        const action = document.createElement(options.href ? 'a' : 'button');
        action.textContent = options.label;
        if (options.href) action.href = options.href;
        else {
            action.className = 'link';
            action.onclick = () => { toast.remove(); options.onClick(); };
        }
        toast.append(action);
    }
    region.replaceChildren(toast);
    setTimeout(() => toast.remove(), 7000);
}

/** Run an async action with its button disabled and relabelled. */
async function withBusy(button, busyLabel, action) {
    const label = button.innerHTML;
    button.disabled = true;
    if (busyLabel) button.textContent = busyLabel;
    try {
        return await action();
    } finally {
        button.disabled = false;
        button.innerHTML = label;
    }
}

/**
 * Validate a form of .field blocks. rules: { inputName: (value) => 'message' or '' }.
 * Shows each message beside its field and focuses the first problem.
 */
function validateFields(form, rules) {
    let first = null;
    for (const [name, rule] of Object.entries(rules)) {
        const input = form.elements[name];
        const message = rule(input.value.trim());
        setFieldError(input, message);
        if (message && !first) first = input;
    }
    first?.focus();
    return !first;
}

function setFieldError(input, message) {
    const slot = $('.err', input.closest('.field'));
    slot.id ||= `${input.id}-error`;
    slot.textContent = message;
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    const others = (input.getAttribute('aria-describedby') || '').split(' ').filter((id) => id && id !== slot.id);
    input.setAttribute('aria-describedby', [...others, slot.id].join(' '));
}
