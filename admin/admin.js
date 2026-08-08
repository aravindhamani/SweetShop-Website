/**
 * Arun Sweets - Admin Panel logic (pure JS, no PHP)
 * Replaces admin pannel/index.php, master.php, config.php, _layout.php.
 * Reads/writes through window.BGN_DATA (js/data-store.js).
 */
(function () {
    'use strict';

    function h(s) {
        const div = document.createElement('div');
        div.textContent = s === null || s === undefined ? '' : String(s);
        return div.innerHTML;
    }

    function showFlash(type, msg) {
        sessionStorage.setItem('bgnAdminFlash', JSON.stringify({ type, msg }));
    }

    function renderFlash() {
        const raw = sessionStorage.getItem('bgnAdminFlash');
        if (!raw) return;
        sessionStorage.removeItem('bgnAdminFlash');
        try {
            const flash = JSON.parse(raw);
            const container = document.getElementById('flash-container');
            if (!container || !flash) return;
            container.innerHTML = `<div class="flash ${h(flash.type)}"><span>${h(flash.msg)}</span></div>`;
        } catch (e) { /* ignore */ }
    }

    function setActiveNav(active) {
        document.querySelectorAll('.nav-link[data-page]').forEach(a => {
            if (a.getAttribute('data-page') === active) a.classList.add('active');
            else a.classList.remove('active');
        });
    }

    window.BGN_ADMIN = { h, showFlash, renderFlash, setActiveNav };
})();
