// Fixtures for the staff pages, swapped at the fetch boundary. Loaded only by serve.py.
// Pick a set with ?data=demo|worst|empty|one|many|error. Shapes match the API's to_dict methods.
(() => {
    const STATES = { demo: 'Demo data', worst: 'Worst case', empty: 'Empty', one: 'One', many: '3,000 orders', error: 'API error' };
    const asked = new URLSearchParams(location.search).get('data');
    const state = STATES[asked] ? asked : 'demo';

    const when = (days) => new Date(Date.now() - days * 864e5).toISOString().slice(0, 19);
    const id = (kind, n) => `${(n * 2654435761 >>> 0).toString(16).padStart(8, '0')}-${kind}-4000-8000-${String(n).padStart(12, '0')}`;
    const make = {
        author: (author_name, n) => ({ id: id('a000', n + 1), author_name }),
        genre: (category_type, n) => ({ id: id('c000', n + 1), category_type }),
        user: ([name, days, role = 0], n) => ({ id: id('d000', n + 1), name, role, created_at: when(days) })
    };
    /** [title, author index, genre index, price, stock, extra fields] */
    const makeBooks = (rows, authors, genres) => rows.map(([title, a, g, price, stock_quantity, extra], n) => ({
        id: id('b000', n + 1), title, price, stock_quantity, isbn: null, description: null, image_url: null,
        author_id: authors[a]?.id ?? null, category_id: genres[g]?.id ?? null,
        ...(authors[a] && { author: { id: authors[a].id, name: authors[a].author_name } }),
        ...(genres[g] && { category: { id: genres[g].id, name: genres[g].category_type } }),
        ...extra
    }));
    /** [customer, city, days ago, status, [[book index, copies], ...], extra fields] */
    const makeOrders = (rows, books) => rows.map(([user_name, city, days, order_status, lines, extra], n) => {
        const items = lines.map(([b, quantity]) => ({
            book_id: books[b].id, book_title: books[b].title, quantity,
            unit_price: books[b].price, subtotal: books[b].price * quantity
        }));
        return {
            id: id('e000', n + 1), city, order_status, created_at: when(days), items,
            ...(user_name !== null && { user_name }),
            item_count: items.reduce((t, i) => t + i.quantity, 0),
            total_amount: Number(items.reduce((t, i) => t + i.subtotal, 0).toFixed(2)),
            shipping_address: 'House 12, Street 4, Gulberg III', phone_number: '03001234567', tracking_number: null, notes: null,
            ...extra
        };
    });

    function demo() {
        const authors = ['Agatha Christie', 'Andy Weir', 'Jane Austen', 'Paulo Coelho'].map(make.author);
        const genres = ['Mystery', 'Science Fiction', 'Classics', 'Fiction'].map(make.genre);
        const books = makeBooks([
            ['And Then There Were None', 0, 0, 1200, 24], ['The Martian', 1, 1, 1500, 18], ['Emma', 2, 2, 900, 4],
            ['The Alchemist', 3, 3, 1100, 0], ['Project Hail Mary', 1, 1, 1800, 12], ['Persuasion', 2, 2, 950, 2]
        ], authors, genres);
        const people = ['Ayesha Khan', 'Bilal Ahmed', 'Sara Malik', 'Usman Tariq'];
        const cities = ['Lahore', 'Karachi', 'Lahore', 'Islamabad', 'Multan'];
        const statuses = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Delivered', 'Delivered', 'Cancelled'];
        return {
            authors, genres, books, users: people.map((p, i) => [p, i * 13]).map(make.user),
            orders: makeOrders(Array.from({ length: 34 }, (_, i) =>
                [people[i % 4], cities[i % 5], i * 1.7, statuses[i < 6 ? i % 4 : 3 + i % 4], [[i % 6, 1 + i % 3]]]), books)
        };
    }

    function worst() {
        // authors.author_name is String(255); register and checkout set no limit on names (column: 100).
        const authors = ['Gabriel José de la Concordia García Márquez', 'J', 'مستنصر حسین تارڑ', "Seán O'Brien-Ó Súilleabháin",
            'Đặng Thị Ngọc Hân', 'International Union for Conservation of Nature and Natural Resources, Species Survival Commission', 'NoBooksYet & Sons <Publishers>', 'AC/DC'].map(make.author);
        const genres = ['Comics, Graphic Novels & Illustrated Non-Fiction', 'Sachbücher/Gesellschaftswissenschaften', 'ادب'].map(make.genre);
        const books = makeBooks([
            // Defoe's real title, cut at the column's 255 characters.
            ['The Life and Strange Surprizing Adventures of Robinson Crusoe, of York, Mariner: Who lived Eight and Twenty Years, all alone in an un-inhabited Island on the Coast of America, near the Mouth of the Great River of Oroonoque; Having been cast on Shore by Shipwreck, wherein all the Men perished but himself'.slice(0, 255), 0, 0, 2499.5, 0],
            ['Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogoch', 3, 1, 1850, 1],
            ['S', 1, null, 0.01, 5],
            ['پیار کا پہلا شہر (دوسرا ایڈیشن)', 2, 2, 1200, -3], // the API accepts negative stock
            ['Rechtsschutzversicherungsgesellschaften: Ein Handbuch', 5, 1, 12345678.9, 2],
            ['<b>Learning HTML</b> &amp; CSS', null, null, 3200, 3, { isbn: '978-1-491-96020-2 / 978-1-491-96016-5 (ebk.)' }],
            ['Emma', 4, 0, 900, 125000, { isbn: '9780141439587' }], ['Emma', 4, 0, 900, 1284, { isbn: '9780199535521' }], // two editions, one title
            ['Mắt Biếc 🦊', 4, null, 1050, 5]
        ], authors, genres);
        const paid = (n) => ({ tracking_number: n });
        return {
            authors, genres, books,
            users: [['Aleksandra Wiśniewska-Kowalczyk', 0], ['', 0], ...Array.from({ length: 1282 }, (_, i) => [`Customer ${i}`, i % 29]), ['Early Bird', 40]].map(make.user),
            orders: makeOrders([
                ['Syed Muhammad Abdul-Rahman Shahzada Bukhari-Gillani al-Hussaini', 'Khairpur Nathan Shah (Taluka K.N. Shah, District Dadu)', 0, 'Pending', [[0, 1], [1, 2], [2, 1], [3, 4], [5, 1]], {
                    shipping_address: 'c/o Bartholomew Fitzgerald, Northwind Industries Holdings, Plot 118-B/2, Sector 23, behind the old textile mill, opposite Government Higher Secondary School for Boys No. 2, near the blue water tank, Korangi Industrial Area Extension, Phase II, Block C',
                    phone_number: '+92 300 1234567',
                    notes: `${'Please ring the second bell, the first one is broken. '.repeat(18)}\nIf nobody answers: https://example.com/maps/place/9f8e7d6c-5b4a-4c3d-8e2f-1a0b9c8d7e6f?share=delivery&pin=24.8412,67.1210\nThank you!` }],
                ['', 'لاہور', 0.05, 'Shipped', [[4, 1250]], paid('https://track.example.com/shipments/PK/2026/9f8e7d6c-5b4a-4c3d-8e2f-1a0b9c8d7e6f?ref=daastan')], // a library's bulk order
                ['J', '   ', 1, 'Confirmed', [[2, 1]], paid('TCS-9F8E7D6C5B4A4C3D8E2F1A0B9C8D7E6F-KHI-LHE-0000000001284-COD')], // the API accepts a blank city
                [null, 'Llanfairpwllgwyngyllgogerychwyrndrobwll', 2, 'Delivered', [[1, 40]]], // account gone
                ['محمد عبد الرحمن', 'dera ghazi khan', 3, 'Delivered', [[3, 60]]],
                ['Đặng Thị Ngọc Hân', 'Dera Ghazi Khan ', 4, 'Cancelled', [[8, 3]]],
                ['<script>alert(1)</script>', 'Lahore', 5, 'Delivered', [[6, 90], [7, 90]]],
                ['  Sam   Lee ', 'Lahore', 12, 'Pending', [[5, 7]]],
                ['Jo', 'Lahore', 45, 'Delivered', [[8, 1]]],
                ['Jo', 'Lahore', 1130, 'Pending', [[8, 1]]] // forgotten for three years
            ], books)
        };
    }

    function one() {
        const authors = ['Jane Austen'].map(make.author), genres = ['Classics'].map(make.genre);
        const books = makeBooks([['Emma', 0, 0, 900, 1]], authors, genres);
        return { authors, genres, books, users: [make.user(['Jo', 0], 0)], orders: makeOrders([['Jo', 'Lahore', 0, 'Pending', [[0, 1]]]], books) };
    }

    function many() {
        const authors = Array.from({ length: 700 }, (_, i) => make.author(`Author ${i + 1}`, i));
        const genres = demo().genres;
        const books = makeBooks(Array.from({ length: 1200 }, (_, i) => [`Book ${i + 1}`, i % 650, i % 4, 500 + i, i % 90]), authors, genres);
        const statuses = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Delivered', 'Delivered', 'Delivered', 'Cancelled'];
        const cities = ['Lahore', 'Karachi', 'Islamabad', 'Multan', 'Faisalabad', 'Quetta', 'Peshawar'];
        return {
            authors, genres, books, users: Array.from({ length: 2000 }, (_, i) => make.user([`Customer ${i}`, i % 200], i)),
            orders: makeOrders(Array.from({ length: 3000 }, (_, i) => [`Customer ${i % 2000}`, cities[i * i % 7], i * 0.06, statuses[i * 7 % 8], [[i * 31 % 1200, 1 + i % 4]]]), books)
        };
    }

    const none = () => ({ authors: [], genres: [], books: [], users: [], orders: [] });
    const data = { demo, worst, one, many, empty: none, error: none }[state]();

    function bestSellers(url) {
        const since = Date.parse(url.searchParams.get('since'));
        const sold = {};
        data.orders.filter((o) => o.order_status !== 'Cancelled' && Date.parse(`${o.created_at}Z`) >= since).forEach((o) => o.items.forEach((i) => {
            sold[i.book_id] ??= { book_id: i.book_id, title: i.book_title, copies_sold: 0, sales: 0, stock_quantity: data.books.find((b) => b.id === i.book_id).stock_quantity };
            sold[i.book_id].copies_sold += i.quantity;
            sold[i.book_id].sales += i.subtotal;
        }));
        return Object.values(sold).sort((a, b) => b.copies_sold - a.copies_sold || b.sales - a.sales).slice(0, 5);
    }
    function answer(url, method) {
        const path = url.pathname.split('/api/v1')[1];
        if (state === 'error') return [500, { error: 'psycopg2.OperationalError: SSL connection has been closed unexpectedly' }];
        if (method !== 'GET') return [400, { error: 'These are fixtures, so nothing is saved.' }];
        const lists = { '/admin/orders': { data: data.orders }, '/books': { books: data.books }, '/authors': { data: data.authors }, '/categories': { data: data.genres }, '/users': { users: data.users } };
        if (lists[path]) return [200, lists[path]];
        if (path === '/admin/best-sellers') return [200, { data: bestSellers(url) }];
        const order = data.orders.find((o) => path === `/orders/${o.id}`);
        return order ? [200, { data: order }] : [404, { error: 'Not found' }];
    }

    const realFetch = window.fetch;
    window.fetch = async (input, options = {}) => {
        const url = new URL(input, location.href);
        if (!url.pathname.startsWith('/api/')) return realFetch(input, options);
        const [status, body] = answer(url, options.method || 'GET');
        return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
    };
    localStorage.setItem('access_token', 'fixture');
    localStorage.setItem('user_data', JSON.stringify({ name: 'Fixture admin', role: 1 }));

    // The switch. Links, so a reload or a shared address keeps the state.
    addEventListener('DOMContentLoaded', () => {
        const bar = document.createElement('nav');
        bar.id = 'break-ui';
        bar.setAttribute('aria-label', 'Test data');
        bar.style.cssText = 'position:fixed;z-index:99;bottom:12px;left:50%;transform:translateX(-50%);display:flex;max-width:calc(100vw - 16px);overflow-x:auto;padding:3px;border-radius:99px;background:#d4d4d4;font:500 13px/1 system-ui,sans-serif';
        for (const [key, label] of Object.entries(STATES)) {
            const a = document.createElement('a');
            a.textContent = label;
            a.href = `?data=${key}`;
            a.onclick = (e) => { e.preventDefault(); location.href = `?data=${key}${location.hash}`; };
            a.style.cssText = `padding:8px 12px;border-radius:99px;white-space:nowrap;text-decoration:none;color:#222;${key === state ? 'background:#fff' : ''}`;
            if (key === state) a.setAttribute('aria-current', 'true');
            bar.append(a);
        }
        document.body.append(bar);
    });
})();
