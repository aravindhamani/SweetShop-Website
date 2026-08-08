/**
 * Arun Sweets - Local Auth Placeholder
 * ------------------------------------
 * Migrated from api/auth.php.
 *
 * IMPORTANT / SECURITY NOTE:
 * The original api/auth.php did real server-side work: bcrypt password hashing
 * (password_hash / password_verify) and PHP server sessions backed by a MySQL
 * `users` table. None of that can be safely reproduced in pure client-side
 * JavaScript — there is no secure place to hash or store a password in the
 * browser, and localStorage is not a session store.
 *
 * This file is a PLACEHOLDER that keeps the exact same request/response
 * contract your pages already use ({success, message}, {logged_in, name}),
 * so login.html / register.html / payment.html / script.js keep working
 * without any UI or flow changes. Passwords here are stored in localStorage
 * in a lightly obscured (NOT cryptographically secure) form — this is fine
 * for a demo/offline copy of the site, but must be replaced with a real
 * backend (PHP/Node/etc. + a proper database) before handling real users
 * or real passwords.
 *
 * Drop-in usage: anywhere the old code did
 *     fetch('api/auth.php', { method: 'POST', body: JSON.stringify({action, ...}) })
 * now does
 *     BGN_AUTH.request({action, ...})
 * which returns the same shape as res.json() used to.
 */
(function (global) {
    'use strict';

    const USERS_KEY = 'bgnAuthUsers';
    const SESSION_KEY = 'bgnAuthSession';

    function loadUsers() {
        try {
            return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
        } catch (e) {
            return [];
        }
    }

    function saveUsers(users) {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    function getSession() {
        try {
            return JSON.parse(localStorage.getItem(SESSION_KEY));
        } catch (e) {
            return null;
        }
    }

    function setSession(session) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }

    function clearSession() {
        localStorage.removeItem(SESSION_KEY);
    }

    // NOT a secure hash. Placeholder only — see file header note above.
    function obscure(password) {
        try {
            return btoa(unescape(encodeURIComponent(password)));
        } catch (e) {
            return password;
        }
    }

    async function request(input) {
        const action = input.action || '';

        if (action === 'register') {
            const name = (input.name || '').trim();
            const email = (input.email || '').trim();
            const password = input.password || '';

            if (!name || !email || !password) {
                return { success: false, message: 'All fields required' };
            }

            const users = loadUsers();
            if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
                return { success: false, message: 'Email already registered' };
            }

            const newUser = {
                id: Date.now(),
                name: name,
                email: email,
                password: obscure(password)
            };
            users.push(newUser);
            saveUsers(users);
            setSession({ user_id: newUser.id, user_name: newUser.name });
            return { success: true };
        }

        if (action === 'login') {
            const email = (input.email || '').trim();
            const password = input.password || '';

            const users = loadUsers();
            const match = users.find(u => u.email.toLowerCase() === email.toLowerCase());
            if (match && match.password === obscure(password)) {
                setSession({ user_id: match.id, user_name: match.name });
                return { success: true };
            }
            return { success: false, message: 'Invalid email or password' };
        }

        if (action === 'check') {
            const session = getSession();
            if (session) {
                return { logged_in: true, name: session.user_name };
            }
            return { logged_in: false };
        }

        if (action === 'logout') {
            clearSession();
            return { success: true };
        }

        return { success: false, message: 'Invalid action' };
    }

    global.BGN_AUTH = { request: request };

})(window);
