/**
 * Arun Sweets - Local Data Store (pure JS, no PHP / MySQL)
 * ---------------------------------------------------------
 * This file is the single source of truth for categories, subcategories,
 * and products. It replaces the old PHP + MySQL backend entirely:
 *   - MASTER_FIX.php / restore.php  -> SEED_* arrays below (same values)
 *   - api/get_products.php          -> BGN_DATA.getProducts()
 *   - admin pannel/index.php        -> BGN_DATA category/subcategory CRUD (used by admin/index.html)
 *   - admin pannel/master.php       -> BGN_DATA product CRUD (used by admin/products.html)
 *
 * Data lives in the browser's localStorage under the key "bgnStoreData".
 * The very first time the site (or admin panel) runs in a browser, this
 * file seeds localStorage with the exact data that used to live in the
 * PHP files. After that, everything (add/edit/delete from the admin
 * panel) persists locally, no server required.
 */
(function (window) {
    'use strict';

    const STORAGE_KEY = 'bgnStoreData';

    // ---- Seed data: exact values migrated from MASTER_FIX.php / restore.php ----
    const SEED_CATEGORIES = [
        { id: 1, name: 'Sweets', slug: 'sweets' },
        { id: 2, name: 'Savouries', slug: 'snacks' },
        { id: 3, name: 'Bakes', slug: 'bakes' },
        { id: 4, name: 'Podi & Thokku', slug: 'podi-thokku' },
        { id: 5, name: 'Gifts', slug: 'gifts' }
    ];

    const SEED_SUBCATEGORIES = [
        { id: 1, category_id: 1, name: 'Assorted Sweets', slug: 'assorted' },
        { id: 2, category_id: 1, name: 'Kovilpatti Sweets', slug: 'kovilpatti-sweets' },
        { id: 3, category_id: 1, name: 'Majestic Badam Pista & Cashew Sweets', slug: 'majestic' },
        { id: 4, category_id: 1, name: 'Elite Ghee Sweets', slug: 'elite-ghee' },
        { id: 5, category_id: 1, name: 'Halwa Variety', slug: 'halwa' },
        { id: 6, category_id: 1, name: 'Milk Sweets', slug: 'milk' },
        { id: 7, category_id: 1, name: 'Traditional Sweets', slug: 'traditional' },
        { id: 8, category_id: 3, name: 'Breads & Cakes', slug: 'breads-cakes' },
        { id: 9, category_id: 3, name: 'Cookies & Rusks', slug: 'cookies-rusks' },
        { id: 10, category_id: 2, name: 'Savory Snacks', slug: 'savory-snacks' },
        { id: 11, category_id: 4, name: 'Podi', slug: 'podi' },
        { id: 12, category_id: 4, name: 'Thokku', slug: 'thokku' }
    ];

    // Raw list from $all / $allProducts in the PHP, before the derived fields were added
    const SEED_PRODUCTS_RAW = [
        { cat: 'sweets', sub: 'assorted', name: 'Assorted Sweets', slug: 'assorted-sweets', img: 'AssortedSweets.jpg' },
        { cat: 'sweets', sub: 'majestic', name: 'Badam Burfi', slug: 'badam-burfi', img: 'Badam Burfi.jpg' },
        { cat: 'sweets', sub: 'majestic', name: 'Badam Halwa', slug: 'badam-halwa', img: 'Badam Halwa.jpg' },
        { cat: 'sweets', sub: 'majestic', name: 'Pista Roll', slug: 'pista-roll', img: 'Pista Roll.jpg' },
        { cat: 'sweets', sub: 'majestic', name: 'Kaju Katli', slug: 'kaju-katli', img: 'Kaju Katli.jpg' },
        { cat: 'sweets', sub: 'majestic', name: 'Kaju Roll', slug: 'kaju-roll', img: 'Kaju Roll.jpg' },
        { cat: 'sweets', sub: 'traditional', name: 'Gulab Jamun', slug: 'gulab-jamun', img: 'Gulab Jamun.jpg' },
        { cat: 'sweets', sub: 'traditional', name: 'Jalebi', slug: 'jalebi', img: 'Jalebi.jpg' },
        { cat: 'sweets', sub: 'traditional', name: 'Jangiri', slug: 'jangiri', img: 'Jangiri.jpg' },
        { cat: 'sweets', sub: 'traditional', name: 'Rasgulla', slug: 'rasgulla', img: 'Rasgulla.jpg' },
        { cat: 'sweets', sub: 'traditional', name: 'Laddu', slug: 'laddu', img: 'Laddu.jpg' },
        { cat: 'sweets', sub: 'milk', name: 'Milk Cake', slug: 'milk-cake', img: 'milkcake.jpg' },
        { cat: 'sweets', sub: 'milk', name: 'Milk Peda', slug: 'milk-peda', img: 'Milk Peda.jpg' },
        { cat: 'sweets', sub: 'elite-ghee', name: 'Mysore Pak', slug: 'mysore-pak', img: 'Mysore Pak.jpg' },
        { cat: 'snacks', sub: 'savory-snacks', name: 'Kara Boondi', slug: 'kara-boondi', img: 'Kara Boondi.jpg' },
        { cat: 'snacks', sub: 'savory-snacks', name: 'Mixture', slug: 'mixture', img: 'Mixture.jpg' },
        { cat: 'snacks', sub: 'savory-snacks', name: 'Omapodi', slug: 'omapodi', img: 'Omapodi.jpg' },
        { cat: 'snacks', sub: 'savory-snacks', name: 'Thenkuzhal Murukku', slug: 'thenkuzhal-murukku', img: 'Thenkuzhal Murukku.jpg' },
        { cat: 'snacks', sub: 'kovilpatti-sweets', name: 'Kovilpatti Kadalai Mittai', slug: 'kovilpatti-kadalai-mittai', img: 'Kovilpatti Kadalai Mittai.jpg' },
        { cat: 'snacks', sub: 'kovilpatti-sweets', name: 'Peanut Chikki', slug: 'peanut-chikki', img: 'Peanut Chikki.jpg' },
        { cat: 'bakes', sub: 'breads-cakes', name: 'Ghee Cake', slug: 'ghee-cake', img: 'Ghee Cake.jpg' },
        { cat: 'bakes', sub: 'cookies-rusks', name: 'Rusk', slug: 'rusk', img: 'Rusk.jpg' },
        { cat: 'podi-thokku', sub: 'podi', name: 'Rasam Podi', slug: 'rasam-podi', img: 'Rasam Podi.avif' },
        { cat: 'podi-thokku', sub: 'podi', name: 'Idly Podi', slug: 'idly-podi', img: 'Idly Podi.avif' },
        { cat: 'podi-thokku', sub: 'thokku', name: 'Onion Thokku', slug: 'onion-thokku', img: 'Onion Thokku.avif' },
        { cat: 'podi-thokku', sub: 'thokku', name: 'Pirandai Thokku', slug: 'pirandai-thokku', img: 'Pirandai Thokku.avif' },
        { cat: 'gifts', sub: null, name: 'Signature Combo', slug: 'signature-combo', img: 'Signature Combo.avif' },
        { cat: 'gifts', sub: null, name: 'Majestic Gift Box', slug: 'majestic-gift-box', img: 'Majestic Gift Box.avif' },
        { cat: 'gifts', sub: null, name: 'Premium Gift Box', slug: 'premium-gift-box', img: 'Premium Gift Box.avif' },
        { cat: 'gifts', sub: null, name: 'Party Gift Box 1', slug: 'party-gift-box-1', img: 'Party Gift Box 1.avif' }
    ];

    function slugify(name) {
        let s = String(name || '').trim().toLowerCase();
        s = s.replace(/&/g, 'and');
        s = s.replace(/[^a-z0-9]+/g, '-');
        s = s.replace(/^-+|-+$/g, '');
        return s || 'item';
    }

    function catIdBySlug(cats, slug) {
        const c = cats.find(c => c.slug === slug);
        return c ? c.id : null;
    }
    function subIdBySlug(subs, slug) {
        const s = subs.find(s => s.slug === slug);
        return s ? s.id : null;
    }

    function buildSeedProducts() {
        return SEED_PRODUCTS_RAW.map((item, index) => ({
            id: index + 1,
            category_id: catIdBySlug(SEED_CATEGORIES, item.cat),
            subcategory_id: item.sub ? subIdBySlug(SEED_SUBCATEGORIES, item.sub) : null,
            name: item.name,
            slug: item.slug,
            image: item.img,
            description: 'Authentic taste of ' + item.name + '.',
            price: 150.00,
            rating: 4.5,
            weights: '250GMS, 500GMS, 1KG',
            created_at: new Date().toISOString()
        }));
    }

    function seedState() {
        return {
            categories: SEED_CATEGORIES.map(c => ({ ...c })),
            subcategories: SEED_SUBCATEGORIES.map(s => ({ ...s })),
            products: buildSeedProducts(),
            nextIds: { category: 6, subcategory: 13, product: SEED_PRODUCTS_RAW.length + 1 }
        };
    }

    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && parsed.categories && parsed.subcategories && parsed.products) {
                    return parsed;
                }
            }
        } catch (e) {
            console.warn('BGN_DATA: could not read localStorage, reseeding.', e);
        }
        const fresh = seedState();
        saveState(fresh);
        return fresh;
    }

    function saveState(state) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) {
            console.error('BGN_DATA: failed to save to localStorage (storage full?).', e);
        }
    }

    let state = loadState();

    function withJoins() {
        const catBy = {};
        state.categories.forEach(c => { catBy[c.id] = c; });
        const subBy = {};
        state.subcategories.forEach(s => { subBy[s.id] = s; });

        return state.products.map(p => ({
            ...p,
            category_slug: catBy[p.category_id] ? catBy[p.category_id].slug : null,
            category_name: catBy[p.category_id] ? catBy[p.category_id].name : null,
            subcategory_slug: p.subcategory_id && subBy[p.subcategory_id] ? subBy[p.subcategory_id].slug : null,
            subcategory_name: p.subcategory_id && subBy[p.subcategory_id] ? subBy[p.subcategory_id].name : null
        }));
    }

    const BGN_DATA = {
        // ---- Reads ----
        getCategories() {
            return state.categories.map(c => ({ ...c }));
        },
        getSubcategories() {
            return state.subcategories.map(s => ({ ...s }));
        },
        getSubcategoriesByCategory(categoryId) {
            return state.subcategories.filter(s => s.category_id === Number(categoryId)).map(s => ({ ...s }));
        },
        getProducts() {
            return withJoins();
        },
        getProductById(id) {
            const p = withJoins().find(p => p.id === Number(id));
            return p ? { ...p } : null;
        },
        slugify,

        // ---- Category CRUD ----
        addCategory(name) {
            name = String(name || '').trim();
            if (!name) return { success: false, message: 'Category name is required.' };
            const slug = slugify(name);
            if (state.categories.some(c => c.slug === slug)) {
                return { success: false, message: 'Failed to add category. Maybe duplicate name or slug.' };
            }
            const id = state.nextIds.category++;
            state.categories.push({ id, name, slug });
            saveState(state);
            return { success: true, message: 'Category added successfully. You can add subcategories below.' };
        },
        deleteCategory(id) {
            id = Number(id);
            const inUseBySub = state.subcategories.some(s => s.category_id === id);
            const inUseByProduct = state.products.some(p => p.category_id === id);
            if (inUseBySub || inUseByProduct) {
                return { success: false, message: 'Cannot delete category (it may still have subcategories or products).' };
            }
            state.categories = state.categories.filter(c => c.id !== id);
            saveState(state);
            return { success: true, message: 'Category deleted.' };
        },

        // ---- Subcategory CRUD ----
        addSubcategory(categoryId, name) {
            categoryId = Number(categoryId);
            name = String(name || '').trim();
            if (!categoryId || !name) {
                return { success: false, message: 'Parent category and subcategory name are required.' };
            }
            const slug = slugify(name);
            if (state.subcategories.some(s => s.slug === slug)) {
                return { success: false, message: 'Failed to add subcategory. Slug may already exist — use a slightly different name.' };
            }
            const id = state.nextIds.subcategory++;
            state.subcategories.push({ id, category_id: categoryId, name, slug });
            saveState(state);
            return { success: true, message: 'Subcategory added. Add products under "Add Products" in the sidebar.' };
        },
        deleteSubcategory(id) {
            id = Number(id);
            const inUse = state.products.some(p => p.subcategory_id === id);
            if (inUse) {
                return { success: false, message: 'Cannot delete subcategory (it may still be linked to products).' };
            }
            state.subcategories = state.subcategories.filter(s => s.id !== id);
            saveState(state);
            return { success: true, message: 'Subcategory deleted.' };
        },

        // ---- Product CRUD ----
        addProduct(data) {
            const categoryId = Number(data.category_id || 0);
            const subcategoryId = data.subcategory_id ? Number(data.subcategory_id) : null;
            const name = String(data.name || '').trim();
            const description = String(data.description || '').trim();
            const rating = parseFloat(data.rating) || 4.5;
            const price = parseFloat(data.price) || 100;
            const weights = String(data.weights || '250GMS, 500GMS, 1KG').trim();
            const image = String(data.image || '').trim();

            if (!categoryId || !name || !description) {
                return { success: false, message: 'Category, product name, and description are required.' };
            }
            const slug = slugify(name);
            if (state.products.some(p => p.slug === slug)) {
                return { success: false, message: 'Failed to save product: this product name already exists (duplicate slug). Try a different product name.' };
            }
            const id = state.nextIds.product++;
            state.products.push({
                id, category_id: categoryId, subcategory_id: subcategoryId,
                name, slug, image, description, rating, price, weights,
                created_at: new Date().toISOString()
            });
            saveState(state);
            return { success: true, message: 'Product saved successfully.' };
        },
        updateProduct(id, data) {
            id = Number(id);
            const idx = state.products.findIndex(p => p.id === id);
            if (idx === -1) return { success: false, message: 'Product not found.' };

            const categoryId = Number(data.category_id || 0);
            const subcategoryId = data.subcategory_id ? Number(data.subcategory_id) : null;
            const name = String(data.name || '').trim();
            const description = String(data.description || '').trim();
            const rating = parseFloat(data.rating) || 4.5;
            const price = parseFloat(data.price) || 100;
            const weights = String(data.weights || '250GMS, 500GMS, 1KG').trim();
            const image = data.image !== undefined && data.image !== '' ? String(data.image).trim() : state.products[idx].image;

            if (!id || !categoryId || !name || !description) {
                return { success: false, message: 'Required fields are missing.' };
            }
            const slug = slugify(name);
            if (state.products.some(p => p.slug === slug && p.id !== id)) {
                return { success: false, message: 'Update failed: another product already uses this name (duplicate slug).' };
            }

            state.products[idx] = {
                ...state.products[idx],
                category_id: categoryId, subcategory_id: subcategoryId,
                name, slug, image, description, rating, price, weights
            };
            saveState(state);
            return { success: true, message: 'Product updated successfully.' };
        },
        deleteProduct(id) {
            id = Number(id);
            state.products = state.products.filter(p => p.id !== id);
            saveState(state);
            return { success: true, message: 'Product deleted.' };
        },

        // ---- Utility ----
        resetToSeedData() {
            state = seedState();
            saveState(state);
            return { success: true, message: 'All data reset to original migrated values.' };
        }
    };

    window.BGN_DATA = BGN_DATA;

})(window);
