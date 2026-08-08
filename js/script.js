document.addEventListener('DOMContentLoaded', () => {

    // 1. Sticky Header SCroll Effect
    const header = document.getElementById('main-header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        });
    }

    // 2. Mobile Menu Toggle
    const mobileToggle = document.getElementById('mobile-toggle');
    const mobileSidebar = document.getElementById('mobile-sidebar');
    const closeSidebar = document.getElementById('close-sidebar');
    const sidebarOverlay = document.getElementById('sidebar-overlay');

    function toggleMenu() {
        if (!mobileSidebar || !sidebarOverlay) return;
        mobileSidebar.classList.toggle('open');
        sidebarOverlay.classList.toggle('open');
        document.body.style.overflow = mobileSidebar.classList.contains('open') ? 'hidden' : 'auto';
    }

    if (mobileToggle) mobileToggle.addEventListener('click', toggleMenu);
    if (closeSidebar) closeSidebar.addEventListener('click', toggleMenu);
    if (sidebarOverlay) sidebarOverlay.addEventListener('click', toggleMenu);

    // 3. Set Dynamic Year in Footer
    const yearEl = document.getElementById('year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    (function initHeroCarousel() {
        const slides = document.querySelectorAll('[data-hero-slide]');
        const dots = document.querySelectorAll('[data-hero-dot]');
        const prev = document.querySelector('.home-hero-prev');
        const next = document.querySelector('.home-hero-next');
        if (!slides.length) return;
        let i = 0;
        let timer = null;
        function show(idx) {
            i = (idx + slides.length) % slides.length;
            slides.forEach((s, j) => s.classList.toggle('is-active', j === i));
            dots.forEach((d, j) => d.classList.toggle('is-active', j === i));
        }
        function schedule() {
            if (timer) clearInterval(timer);
            timer = setInterval(() => show(i + 1), 6500);
        }
        if (prev) prev.addEventListener('click', () => { show(i - 1); schedule(); });
        if (next) next.addEventListener('click', () => { show(i + 1); schedule(); });
        dots.forEach((d) => {
            d.addEventListener('click', () => {
                show(parseInt(d.getAttribute('data-hero-dot'), 10));
                schedule();
            });
        });
        const inner = document.querySelector('.home-hero-inner');
        if (inner) {
            inner.addEventListener('mouseenter', () => { if (timer) clearInterval(timer); });
            inner.addEventListener('mouseleave', schedule);
        }
        schedule();
    })();

    (function initHeaderSearch() {
        const hForm = document.getElementById('header-search-form');
        if (!hForm) return;
        hForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const catEl = document.getElementById('search-collection');
            const qEl = document.getElementById('search-query');
            const cat = catEl && catEl.value.trim();
            const q = qEl && qEl.value.trim();
            const p = new URLSearchParams();
            if (cat) p.set('cat', cat);
            if (q) p.set('q', q);
            const qs = p.toString();
            window.location.href = qs ? `sweets.html?${qs}` : 'sweets.html';
        });
    })();

    // --- MY ORDERS / TRACK ORDER (Home Page) ---
    // Orders are saved by payment.html in localStorage under arunSweetsOrders.
    // Track Order now opens this section on the home page instead of navigating
    // to the contact page.
    (function initMyOrders() {
        const sectionEl = document.getElementById('my-orders-section');
        const listEl = document.getElementById('my-orders-list');
        if (!sectionEl || !listEl) return;

        let orders = [];
        try {
            orders = JSON.parse(localStorage.getItem('arunSweetsOrders')) || [];
        } catch (e) {
            orders = [];
        }

        // Most recent order first.
        orders = orders.slice().reverse();

        if (!orders.length) {
            sectionEl.style.display = 'block';
            listEl.innerHTML = `
                <div class="orders-empty-state">
                    <i class="fas fa-box-open"></i>
                    <h3>No orders yet</h3>
                    <p>Your placed orders will appear here.</p>
                </div>`;
        } else {
            listEl.innerHTML = orders.map((order, idx) => {
                const itemsHtml = (order.items || []).map(it => {
                    const imgSrc = it.img && it.img.indexOf('image/') === 0 ? it.img : ('image/' + (it.img || 'placeholder.svg'));
                    return `
                    <div class="order-product-row">
                        <img src="${imgSrc}" alt="${it.name}" onerror="this.onerror=null;this.src='image/placeholder.svg';">
                        <div class="order-product-info">
                            <p class="order-product-name">${it.name}</p>
                            <span class="order-product-meta">${it.weight ? it.weight + ' &middot; ' : ''}Qty: ${it.qty}</span>
                        </div>
                        <span class="order-product-price">&#8377;${(it.price * it.qty).toFixed(2)}</span>
                    </div>`;
                }).join('');

                return `
                <div class="order-card">
                    <button type="button" class="order-header" data-order-toggle="${idx}" aria-expanded="false">
                        <span class="order-header-left">
                            <i class="fas fa-receipt"></i>
                            <span class="order-name">Order ${order.id}</span>
                            <span class="order-date">${order.dateDisplay || ''}</span>
                        </span>
                        <span class="order-header-right">
                            <span class="order-total">&#8377;${Number(order.total || 0).toFixed(2)}</span>
                            <i class="fas fa-chevron-down order-chevron"></i>
                        </span>
                    </button>
                    <div class="order-body" id="order-body-${idx}">
                        <div class="order-delivery-info">
                            <i class="fas fa-truck"></i> Estimated delivery: <strong>${order.deliveryEstimate || 'within 2-3 days'}</strong>
                        </div>
                        <div class="order-products">${itemsHtml}</div>
                    </div>
                </div>`;
            }).join('');
            sectionEl.style.display = 'block';
        }

        function toggleOrder(idx, open) {
            const body = document.getElementById('order-body-' + idx);
            const btn = listEl.querySelector('[data-order-toggle="' + idx + '"]');
            const chevron = btn && btn.querySelector('.order-chevron');
            if (!body || !btn) return;
            const shouldOpen = typeof open === 'boolean' ? open : !body.classList.contains('open');
            body.classList.toggle('open', shouldOpen);
            if (chevron) chevron.classList.toggle('rotated', shouldOpen);
            btn.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
        }

        listEl.querySelectorAll('[data-order-toggle]').forEach(btn => {
            btn.addEventListener('click', () => toggleOrder(btn.getAttribute('data-order-toggle')));
        });

        window.openMyOrders = function (openLatest = true) {
            sectionEl.style.display = 'block';
            sectionEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            if (openLatest && orders.length) {
                setTimeout(() => toggleOrder(0, true), 250);
            }
        };

        // If Track Order was opened as index.html#my-orders-section, expand the latest order.
        if (window.location.hash === '#my-orders-section') {
            setTimeout(() => window.openMyOrders(true), 100);
        }
    })();

    // Track Order: stay on the order details instead of opening contact.html.
    document.querySelectorAll('.track-order-link').forEach(link => {
        link.addEventListener('click', function (e) {
            const isHome = /(^|\/)index\.html$/.test(window.location.pathname) || window.location.pathname.endsWith('/');
            if (isHome && typeof window.openMyOrders === 'function') {
                e.preventDefault();
                window.openMyOrders(true);
                history.replaceState(null, '', '#my-orders-section');
            }
        });
    });

    // --- STATE MANAGEMENT (LocalStorage) ---
    let cart = JSON.parse(localStorage.getItem('bgNaiduCart')) || [];
    let wishlist = JSON.parse(localStorage.getItem('bgNaiduWishlist')) || [];
    
    function updateCartBadges() {
        const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
        document.querySelectorAll('.cart-icon .badge').forEach(badge => {
            badge.textContent = totalItems;
            // tiny pop animation
            badge.style.transform = 'scale(1.5)';
            setTimeout(() => badge.style.transform = 'scale(1)', 200);
        });
        const modalCartCount = document.getElementById('modal-cart-count');
        if (modalCartCount) modalCartCount.textContent = totalItems;
    }

    function updateWishlistBadges() {
        document.querySelectorAll('.wishlist-icon .badge').forEach(badge => {
            badge.textContent = wishlist.length;
        });
    }

    // Initialize badges on load
    updateCartBadges();
    updateWishlistBadges();

    // 4. Wishlist Interactions
    const wishlistBtns = document.querySelectorAll('.wishlist-btn');

    wishlistBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const icon = this.querySelector('i');
            const productCard = this.closest('.product-card');
            const title = productCard ? productCard.querySelector('.product-title').textContent : 'Item';
            
            if(icon.classList.contains('far')) {
                // Add to wishlist
                icon.classList.remove('far');
                icon.classList.add('fas');
                this.style.color = '#ec4899';
                if (!wishlist.includes(title)) {
                    wishlist.push(title);
                }
            } else {
                // Remove
                icon.classList.remove('fas');
                icon.classList.add('far');
                this.style.color = '';
                wishlist = wishlist.filter(item => item !== title);
            }
            localStorage.setItem('bgNaiduWishlist', JSON.stringify(wishlist));
            updateWishlistBadges();
        });
    });

    // 5. Cart modal and Add to cart logic
    const addToCartBtns = document.querySelectorAll('.add-to-cart-btn-full, .add-to-cart-btn');
    const cartModal = document.getElementById('cart-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const continueShoppingBtn = document.getElementById('continue-shopping');
    
    // Modal elements
    const modalImg = document.getElementById('modal-product-img');
    const modalName = document.getElementById('modal-product-name');
    const modalPrice = document.getElementById('modal-product-price');
    const modalQtyVal = document.getElementById('modal-product-qty-val');

    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Get data fallback for simple buttons
            let name = this.getAttribute('data-name');
            let price = this.getAttribute('data-price');
            let img = this.getAttribute('data-img');
            
            // If data attributes missing (like simple add-to-cart-btn), try to find them
            if (!name) {
                const card = this.closest('.product-card');
                if (card) {
                    name = card.querySelector('.product-title').textContent;
                    price = card.querySelector('.current-price').textContent.replace('₹', '');
                    img = card.querySelector('img').src;
                }
            }
            
            // Get quantity and weight
            let qty = 1;
            let weight = '250GMS'; // default
            
            const productInfo = this.closest('.product-info');
            if (productInfo) {
                const qtyEl = productInfo.querySelector('.qty-val');
                if (qtyEl) qty = parseInt(qtyEl.textContent);
                
                const activeWeightEl = productInfo.querySelector('.weight-opt.active');
                if (activeWeightEl) weight = activeWeightEl.textContent;
            }
            
            // Generate unique ID based on name and weight
            const itemId = `${name}-${weight}`.replace(/\s+/g, '-').toLowerCase();
            const priceNum = parseFloat(price);
            
            // Add to Cart Array
            const existingItem = cart.find(item => item.id === itemId);
            if (existingItem) {
                existingItem.qty += qty;
            } else {
                cart.push({ id: itemId, name, price: priceNum, img, weight, qty });
            }
            localStorage.setItem('bgNaiduCart', JSON.stringify(cart));
            
            // Update UI State
            updateCartBadges();
            
            // Update Modal Content if modal exists
            if (cartModal) {
                modalImg.src = img;
                modalName.textContent = name;
                modalPrice.textContent = '₹' + (priceNum * qty).toFixed(2);
                if (modalQtyVal) modalQtyVal.textContent = qty;
                
                // Show modal
                cartModal.classList.add('active');
            }
        });
    });

    const closeModal = () => {
        cartModal.classList.remove('active');
    };

    if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
    if (continueShoppingBtn) continueShoppingBtn.addEventListener('click', closeModal);
    if (cartModal) {
        cartModal.addEventListener('click', (e) => {
            if(e.target === cartModal) closeModal();
        });
    }

    // 6. Weight Options Logic
    const weightOptions = document.querySelectorAll('.weight-opt');
    weightOptions.forEach(opt => {
        opt.addEventListener('click', function() {
            // Remove active class from siblings
            const siblings = this.parentElement.querySelectorAll('.weight-opt');
            siblings.forEach(s => s.classList.remove('active'));
            // Add active class to clicked
            this.classList.add('active');
        });
    });

    // 7. Quantity Selector Logic 
    // Listen dynamically for injected elements
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('minus-btn')) {
            const valSpan = e.target.nextElementSibling;
            let val = parseInt(valSpan.textContent);
            if (val > 1) {
                valSpan.textContent = val - 1;
            }
        }
        
        if (e.target.classList.contains('plus-btn')) {
            const valSpan = e.target.previousElementSibling;
            let val = parseInt(valSpan.textContent);
            valSpan.textContent = val + 1;
        }

        if (e.target.classList.contains('weight-opt')) {
            const siblings = e.target.parentElement.querySelectorAll('.weight-opt');
            siblings.forEach(s => s.classList.remove('active'));
            e.target.classList.add('active');
            updateCardPriceFromWeight(e.target);
        }
    });

    // 8. Dynamic Product Rendering Engine
    const IMAGE_DIR_PRIMARY = 'image';
    const IMAGE_DIR_ALT = 'images'; // support original folder name as fallback
    const FALLBACK_IMAGE = `${IMAGE_DIR_PRIMARY}/placeholder.svg`;

    /** DB stores filenames only (e.g. photo.jpg); browsers would resolve them next to the HTML file unless we prefix image/ */
    function encodePathSegments(relPath) {
        return String(relPath)
            .split('/')
            .filter(Boolean)
            .map(encodeURIComponent)
            .join('/');
    }

    function normalizeProductImageSrc(raw) {
        const s = String(raw || '').trim();
        if (!s) return '';
        if (/^https?:\/\//i.test(s)) return s;
        if (s.startsWith('//')) return s;
        if (s.startsWith('data:')) return s;

        // Strip leading ./ or /
        let path = s.replace(/^\.+\//, '').replace(/^\//, '');
        
        // Robust handling: Strip old 'images/' if present, then ensure 'image/'
        if (path.toLowerCase().startsWith('images/')) {
            path = path.substring(7);
        }
        if (!path.toLowerCase().startsWith('image/')) {
            path = 'image/' + path;
        }
        return encodePathSegments(path);
    }

    // Map product slugs to the exact filename found in /images
    // (because your filenames include spaces / different casing).
    const IMAGE_FILENAME_BY_SLUG = {
        'assorted-sweets': 'AssortedSweets.jpg',
        'badam-burfi': 'Badam Burfi.jpg',
        'badam-halwa': 'Badam Halwa.jpg',
        'coconut-burfi': 'Coconut Burfi.jpg',
        'ghee-cake': 'Ghee Cake.jpg',
        'gulab-jamun': 'Gulab Jamun.jpg',
        'gulkand-cashew-biscuit': 'Gulkand Cashew Biscuit.jpg',
        'jalebi': 'Jalebi.jpg',
        'jangiri': 'Jangiri.jpg',
        'kaju-katli': 'Kaju Katli.jpg',
        'kaju-roll': 'Kaju Roll.jpg',
        'kara-boondi': 'Kara Boondi.jpg',
        'kovilpatti-kadalai-mittai': 'Kovilpatti Kadalai Mittai.jpg',
        'laddu': 'Laddu.jpg',
        'milk-cake': 'milkcake.jpg',
        'milk-peda': 'Milk Peda.jpg',
        'mixture': 'Mixture.jpg',
        'mysore-pak': 'Mysore Pak.jpg',
        'omapodi': 'Omapodi.jpg',
        'peanut-chikki': 'Peanut Chikki.jpg',
        'pista-roll': 'Pista Roll.jpg',
        'rasam-podi': 'Rasam Podi.avif',
        'rasgulla': 'Rasgulla.jpg',
        'rusk': 'Rusk.jpg',
        'thenkuzhal-murukku': 'Thenkuzhal Murukku.jpg',
        'idly-podi': 'Idly Podi.avif',
        'onion-thokku': 'Onion Thokku.avif',
        'pirandai-thokku': 'Pirandai Thokku.avif',

        // Gifts
        'signature-combo': 'Signature Combo.avif',
        'majestic-gift-box': 'Majestic Gift Box.avif',
        'premium-gift-box': 'Premium Gift Box.avif',
        'party-gift-box-1': 'Party Gift Box 1.avif'
    };

    function slugifyProductName(name) {
        return String(name)
            .trim()
            .toLowerCase()
            .replace(/&/g, 'and')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }

    function productImageSrc(product) {
        const fromDb = normalizeProductImageSrc(product.img || '');
        if (fromDb) return fromDb;
        const slug = product.slug || slugifyProductName(product.name);
        const mapped = IMAGE_FILENAME_BY_SLUG[slug];
        if (mapped) return normalizeProductImageSrc(`${IMAGE_DIR_PRIMARY}/${mapped}`);
        const byName = normalizeProductImageSrc(`${IMAGE_DIR_PRIMARY}/${String(product.name || '').trim()}.jpg`);
        return byName || normalizeProductImageSrc(`${IMAGE_DIR_PRIMARY}/${slug}.jpg`);
    }

    window.handleProductImgError = function(imgEl, slug, name) {
        const step = parseInt(imgEl.dataset.imgFallbackStep || '0', 10);
        const mapped = IMAGE_FILENAME_BY_SLUG[slug];
        const cleanName = String(name || '').trim();
        const chain = [
            cleanName ? normalizeProductImageSrc(`${IMAGE_DIR_PRIMARY}/${cleanName}.jpg`) : null,
            cleanName ? normalizeProductImageSrc(`${IMAGE_DIR_PRIMARY}/${cleanName}.png`) : null,
            cleanName ? normalizeProductImageSrc(`${IMAGE_DIR_PRIMARY}/${cleanName}.webp`) : null,
            cleanName ? normalizeProductImageSrc(`${IMAGE_DIR_PRIMARY}/${cleanName}.avif`) : null,
            normalizeProductImageSrc(`${IMAGE_DIR_PRIMARY}/${slug}.jpg`),
            normalizeProductImageSrc(`${IMAGE_DIR_PRIMARY}/${slug}.png`),
            normalizeProductImageSrc(`${IMAGE_DIR_PRIMARY}/${slug}.webp`),
            normalizeProductImageSrc(`${IMAGE_DIR_PRIMARY}/${slug}.avif`),
            normalizeProductImageSrc(`${IMAGE_DIR_ALT}/${slug}.jpg`),
            mapped ? normalizeProductImageSrc(`${IMAGE_DIR_PRIMARY}/${mapped}`) : null,
            FALLBACK_IMAGE
        ].filter(Boolean);

        if (step < chain.length) {
            imgEl.setAttribute('src', chain[step]);
            imgEl.dataset.imgFallbackStep = String(step + 1);
        } else {
            imgEl.setAttribute('src', FALLBACK_IMAGE);
        }
    };

    // Product list (name -> image file):
    // Put images in /image with filename: <slug>.jpg
    // Example: "Kaju Katli" -> image/kaju-katli.jpg
    let products = [];

    /** Map admin DB slugs to the keys used in nav / home tabs (sweets.html?cat=snacks, etc.) */
    function canonicalCategorySlug(slug) {
        if (slug == null || slug === '') return '';
        const s = String(slug).toLowerCase().trim();
        const map = {
            savouries: 'snacks',
            savories: 'snacks',
            savory: 'snacks',
            savoury: 'snacks',
            snack: 'snacks',
            gift: 'gifts',
            gifting: 'gifts',
            'gift-box': 'gifts',
            sweet: 'sweets',
            bakes: 'bakes',
            'podi-thokku': 'podi-thokku',
            'podi and thokku': 'podi-thokku',
        };
        return map[s] || s;
    }

    function productCategoryKey(p) {
        return canonicalCategorySlug(p.category || '');
    }

    function canonicalSubcategorySlug(slug) {
        if (slug == null || slug === '') return '';
        const s = String(slug)
            .toLowerCase()
            .trim()
            .replace(/[_\s]+/g, '-')
            .replace(/-+/g, '-');
        const map = {
            kovilpatti: 'kovilpatti-sweets',
            assorted: 'assorted-sweets',
            traditional: 'traditional-sweets',
            milk: 'milk-sweets',
        };
        return map[s] || s;
    }

    function subcategoryMatches(productSub, targetSub) {
        const p = canonicalSubcategorySlug(productSub || '');
        const t = canonicalSubcategorySlug(targetSub || '');
        if (!t) return true;
        return p === t || p.startsWith(t) || t.startsWith(p);
    }

    function weightToGrams(weightLabel) {
        const w = String(weightLabel || '').trim().toUpperCase();
        if (w.endsWith('KG')) {
            const n = parseFloat(w.replace('KG', '')) || 1;
            return Math.round(n * 1000);
        }
        const m = w.match(/(\d+(?:\.\d+)?)/);
        if (!m) return 0;
        return Math.round(parseFloat(m[1]));
    }

    function baseWeightForProduct(product) {
        const grams = (product.weightOpts || [])
            .map(weightToGrams)
            .filter(Boolean)
            .sort((a, b) => a - b);
        return grams[0] || 250;
    }

    function priceForWeight(product, weightLabel) {
        const selected = weightToGrams(weightLabel);
        const baseWeight = baseWeightForProduct(product);
        if (!selected || !baseWeight) return product.price;
        const multiplier = selected / baseWeight;
        return Math.round((product.price * multiplier) * 100) / 100;
    }

    window.renderProducts = function(containerId, products) {
        const grid = document.getElementById(containerId);
        if (!grid) return;
        
        grid.innerHTML = '';
        if (products.length === 0) {
            grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 40px;">No products found.</p>';
            return;
        }

        products.forEach(p => {
            const isLiked = wishlist.includes(p.name);
            const badgeHtml = p.badge ? `<div class="product-badge badge-${p.badge.toLowerCase()}">${p.badge}</div>` : '';
            const oldPriceHtml = p.oldPrice ? `<span class="old-price">₹${p.oldPrice.toFixed(2)}</span>` : '';
            
            const weightHtml = p.weightOpts.map((w, i) => 
                `<span class="weight-opt ${i===0 ? 'active' : ''}">${w}</span>`
            ).join('');

            const card = document.createElement('div');
            card.className = 'product-card';
            const imgSrc = productImageSrc(p);
            const initialWeight = (p.weightOpts && p.weightOpts.length) ? p.weightOpts[0] : '250GMS';
            const initialPrice = priceForWeight(p, initialWeight);
            card.innerHTML = `
                ${badgeHtml}
                <button class="wishlist-btn"><i class="${isLiked ? 'fas' : 'far'} fa-heart" style="${isLiked ? 'color: #ec4899;' : ''}"></i></button>
                <a href="product.html?id=${p.id}" class="product-img-wrapper">
                    <img src="${imgSrc}" alt="${p.name}" loading="lazy" width="420" height="420" onerror="window.handleProductImgError(this,'${p.slug}','${String(p.name).replace(/'/g, "\\'")}')">
                </a>
                <div class="product-info text-center">
                    <span class="product-weight">${initialWeight}</span>
                    <a href="product.html?id=${p.id}"><h3 class="product-title">${p.name}</h3></a>
                    <div class="current-price">₹${initialPrice.toFixed(2)} ${oldPriceHtml}</div>
                    
                    <div class="weight-options">${weightHtml}</div>

                    <div class="qty-selector">
                        <button class="qty-btn minus-btn">-</button>
                        <span class="qty-val">1</span>
                        <button class="qty-btn plus-btn">+</button>
                    </div>
                    
                    <button class="add-to-cart-btn-full" data-name="${p.name}" data-price="${initialPrice}" data-img="${imgSrc}" data-product-id="${p.id}">
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>
                </div>
            `;
            grid.appendChild(card);
        });

        // Re-attach wishlist logic for dynamically rendered cards
        const newWishlistBtns = grid.querySelectorAll('.wishlist-btn');
        newWishlistBtns.forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const icon = this.querySelector('i');
                const title = this.closest('.product-card').querySelector('.product-title').textContent;
                if(icon.classList.contains('far')) {
                    icon.classList.replace('far', 'fas');
                    this.style.color = '#ec4899';
                    if (!wishlist.includes(title)) wishlist.push(title);
                } else {
                    icon.classList.replace('fas', 'far');
                    this.style.color = '';
                    wishlist = wishlist.filter(item => item !== title);
                }
                localStorage.setItem('bgNaiduWishlist', JSON.stringify(wishlist));
                updateWishlistBadges();
            });
        });

        // Re-attach Add to cart logic
        const newCartBtns = grid.querySelectorAll('.add-to-cart-btn-full');
        newCartBtns.forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const name = this.getAttribute('data-name');
                const price = this.getAttribute('data-price');
                const img = this.getAttribute('data-img');
                const productInfo = this.closest('.product-info');
                
                let qty = 1;
                let weight = '250GMS';
                if (productInfo) {
                    const qtyEl = productInfo.querySelector('.qty-val');
                    if (qtyEl) qty = parseInt(qtyEl.textContent);
                    const activeWeightEl = productInfo.querySelector('.weight-opt.active');
                    if (activeWeightEl) weight = activeWeightEl.textContent;
                }
                
                const itemId = `${name}-${weight}`.replace(/\s+/g, '-').toLowerCase();
                const priceNum = parseFloat(price);
                
                const existingItem = cart.find(item => item.id === itemId);
                if (existingItem) {
                    existingItem.qty += qty;
                } else {
                    cart.push({ id: itemId, name, price: priceNum, img, weight, qty });
                }
                localStorage.setItem('bgNaiduCart', JSON.stringify(cart));
                updateCartBadges();
                
                if (cartModal) {
                    modalImg.src = img;
                    modalName.textContent = name;
                    modalPrice.textContent = '₹' + (priceNum * qty).toFixed(2);
                    if (modalQtyVal) modalQtyVal.textContent = qty;
                    cartModal.classList.add('active');
                }
            });
        });
    };

    function updateCardPriceFromWeight(weightOptEl) {
        const card = weightOptEl.closest('.product-card');
        if (!card) return;
        const btn = card.querySelector('.add-to-cart-btn-full');
        const priceEl = card.querySelector('.current-price');
        if (!btn || !priceEl) return;

        const id = btn.getAttribute('data-product-id');
        const product = products.find(p => String(p.id) === String(id));
        if (!product) return;

        const selectedWeight = weightOptEl.textContent;
        const weightLabelEl = card.querySelector('.product-weight');
        if (weightLabelEl) weightLabelEl.textContent = selectedWeight;

        const newPrice = priceForWeight(product, selectedWeight);
        const oldPriceHtml = product.oldPrice ? `<span class="old-price">₹${product.oldPrice.toFixed(2)}</span>` : '';
        priceEl.innerHTML = `₹${newPrice.toFixed(2)} ${oldPriceHtml}`;
        btn.setAttribute('data-price', String(newPrice));
    }

    window.initFeatureRendering = function() {
        // Auto-render if a target container exists
        if (document.getElementById('featured-sweets-grid')) {
            const sweetPick = products.filter(p => productCategoryKey(p) === 'sweets');
            const featured = (sweetPick.length ? sweetPick : products);
            renderProducts('featured-sweets-grid', featured);
        }

        if (document.getElementById('new-launched-grid')) {
            renderProducts('new-launched-grid', products);
        }

    // Home page: tabbed "Categories Products"
    const homeCatsGrid = document.getElementById('home-categories-grid');
    if (homeCatsGrid) {
        const TABS = Array.from(document.querySelectorAll('.home-tab[data-home-tab]'));

        function productsForHomeTab(tabKey) {
            const key = canonicalCategorySlug(tabKey);
            const list = products.filter(p => productCategoryKey(p) === key);
            return list.length ? list : products;
        }

        function setHomeTab(tabKey) {
            TABS.forEach(t => {
                const active = t.getAttribute('data-home-tab') === tabKey;
                t.classList.toggle('is-active', active);
                t.setAttribute('aria-selected', active ? 'true' : 'false');
            });

            const list = productsForHomeTab(tabKey);
            renderProducts('home-categories-grid', list);
            if (list.length === 0) {
                homeCatsGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 30px; color: #666;">Products will be added soon.</p>';
            }
        }

        TABS.forEach(t => t.addEventListener('click', () => setHomeTab(t.getAttribute('data-home-tab'))));
        setHomeTab('sweets');
    }

    // Wishlist page
    const wishlistGrid = document.getElementById('wishlist-grid');
    if (wishlistGrid) {
        const liked = products.filter(p => wishlist.includes(p.name));
        renderProducts('wishlist-grid', liked);
        if (liked.length === 0) {
            wishlistGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 40px;">No liked items yet.</p>';
        }
    }
    if (document.getElementById('sweets-collection-grid')) {
        const params = new URLSearchParams(window.location.search);
        const cat = params.get('cat');
        const sub = params.get('sub');
        const productSlug = params.get('product');

        const categoryFilter = document.getElementById('category-filter');
        const subcategoryFilter = document.getElementById('subcategory-filter');
        const searchInput = document.getElementById('product-search');
        const headerTitle = document.querySelector('.collection-header h2');

        const qUrl = params.get('q');
        if (searchInput && qUrl) searchInput.value = qUrl;

        let baseList = products.slice();
        if (!cat && !sub && !productSlug) {
            // Like reference "All Collection" — show every product from admin/API
            baseList = products.slice();
        }
        if (cat) {
            const want = canonicalCategorySlug(cat);
            baseList = baseList.filter(p => productCategoryKey(p) === want);
        }
        if (sub) baseList = baseList.filter(p => subcategoryMatches(p.subCategory, sub));
        if (productSlug) baseList = baseList.filter(p => p.slug === productSlug);

        function toLabel(v) {
            return String(v || '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        }

        if (categoryFilter) {
            const categories = [...new Set(products.map(p => p.category).filter(Boolean))];
            categoryFilter.innerHTML = '<option value="">All Items</option>' +
                categories.map(c => `<option value="${c}">${toLabel(c)}</option>`).join('');
            if (cat) {
                const match = categories.find(x => canonicalCategorySlug(x) === canonicalCategorySlug(cat));
                categoryFilter.value = match || cat;
            }
        }

        function fillSubcategoryOptions(categoryValue) {
            if (!subcategoryFilter) return;
            const want = categoryValue ? canonicalCategorySlug(categoryValue) : '';
            const source = want
                ? products.filter(p => productCategoryKey(p) === want)
                : products;
            const subcategories = [...new Set(source.map(p => p.subCategory).filter(Boolean))];
            subcategoryFilter.innerHTML = '<option value="">All Subcategories</option>' +
                subcategories.map(s => `<option value="${s}">${toLabel(s)}</option>`).join('');
        }

        fillSubcategoryOptions(cat || '');
        if (subcategoryFilter && sub) {
            const opts = Array.from(subcategoryFilter.options);
            const m = opts.find(o => subcategoryMatches(o.value, sub));
            if (m) subcategoryFilter.value = m.value;
        }

        function renderCollection() {
            const selectedCat = categoryFilter ? categoryFilter.value : '';
            const selectedSub = subcategoryFilter ? subcategoryFilter.value : '';
            const query = searchInput ? searchInput.value.trim().toLowerCase() : '';

            let filtered = baseList.slice();
            if (selectedCat) {
                const want = canonicalCategorySlug(selectedCat);
                filtered = filtered.filter(p => productCategoryKey(p) === want);
            }
            if (selectedSub) filtered = filtered.filter(p => subcategoryMatches(p.subCategory, selectedSub));
            if (query) filtered = filtered.filter(p => p.name.toLowerCase().includes(query));


            if (headerTitle) {
                headerTitle.textContent =
                    (productSlug && filtered[0] && filtered[0].name) ? filtered[0].name :
                    (selectedCat ? toLabel(selectedCat) : (cat ? toLabel(cat) : 'All products'));
            }
            renderProducts('sweets-collection-grid', filtered);
        }

        if (categoryFilter) {
            categoryFilter.addEventListener('change', () => {
                fillSubcategoryOptions(categoryFilter.value);
                renderCollection();
            });
        }
        if (subcategoryFilter) subcategoryFilter.addEventListener('change', renderCollection);
        if (searchInput) searchInput.addEventListener('input', renderCollection);

        renderCollection();
    }

    // Product detail page hydration
    const detailName = document.getElementById('detail-name');
    if (detailName && products.length) {
        const params = new URLSearchParams(window.location.search);
        const idParam = params.get('id');
        const product = products.find(p => String(p.id) === String(idParam)) || products[0];

        const badgeEl = document.getElementById('detail-badge');
        const priceEl = document.getElementById('detail-price');
        const descEl = document.getElementById('detail-desc');
        const imgEl = document.getElementById('detail-main-img');
        const weightWrap = document.getElementById('detail-weight-opts');
        const addBtn = document.getElementById('detail-add-btn');

        detailName.textContent = product.name;
        if (badgeEl) {
            badgeEl.style.display = product.badge ? 'inline-block' : 'none';
            badgeEl.textContent = product.badge || '';
            badgeEl.className = `product-badge badge-${String(product.badge || '').toLowerCase()}`.trim();
        }
        function updateDetailPrice() {
            const activeWeightEl = document.querySelector('#detail-weight-opts .weight-opt.active');
            const w = activeWeightEl ? activeWeightEl.textContent : (product.weightOpts && product.weightOpts[0]);
            const price = priceForWeight(product, w);
            if (priceEl) priceEl.textContent = `₹${price.toFixed(2)}`;
            if (addBtn) addBtn.setAttribute('data-price', String(price));
        }

        updateDetailPrice();
        if (descEl) {
            const d = (product.description && String(product.description).trim()) || '';
            descEl.textContent = d || `Freshly prepared ${product.name} crafted with authentic ingredients.`;
        }

        const src = productImageSrc(product);
        if (imgEl) {
            imgEl.src = src;
            imgEl.onerror = () => { window.handleProductImgError(imgEl, product.slug, product.name); };
            imgEl.alt = product.name;
        }
        if (weightWrap) {
            weightWrap.innerHTML = product.weightOpts.map((w, i) =>
                `<span class="weight-opt ${i === 0 ? 'active' : ''}">${w}</span>`
            ).join('');
            weightWrap.querySelectorAll('.weight-opt').forEach(opt => {
                opt.addEventListener('click', () => updateDetailPrice());
            });
        }
        if (addBtn) {
            addBtn.setAttribute('data-name', product.name);
            addBtn.setAttribute('data-img', src);
        }
    }
    };

    async function loadProducts() {
        try {
            // Migrated from PHP: previously this fetched api/get_products.php (MySQL-backed).
            // Now reads from js/data-store.js, the pure-JS data layer (localStorage-backed).
            const data = (window.BGN_DATA && window.BGN_DATA.getProducts()) || [];
            if (!Array.isArray(data)) {
                console.warn('Local product data is missing or malformed (is js/data-store.js loaded?).', data);
                products = [];
                initFeatureRendering();
                return;
            }
            products = data.map(p => ({
                id: p.id,
                name: p.name,
                price: parseFloat(p.price) || 0,
                weightOpts: p.weights ? p.weights.split(',').map(s => s.trim()) : ['250GMS'],
                category: p.category_slug || p.category,
                subCategory: p.subcategory_slug || p.subcategory,
                badge: parseFloat(p.rating) >= 4.7 ? 'BESTSELLER' : null,
                img: p.image_path || p.image || '',
                slug: p.slug || slugifyProductName(p.name),
                description: p.description || '',
                oldPrice: null
            }));

            initFeatureRendering();
        } catch (e) {
            console.error('Error loading API products:', e);
            products = [];
            initFeatureRendering();
        }
    }
    loadProducts();

    // 9. Cart Page Rendering Engine
    window.renderCartPage = function() {
        const cartContainer = document.getElementById('full-cart-items');
        if (!cartContainer) return;

        if (cart.length === 0) {
            cartContainer.innerHTML = `
                <div style="text-align: center; padding: 40px;">
                    <i class="fas fa-shopping-basket" style="font-size: 3rem; color: #ccc; margin-bottom: 20px;"></i>
                    <h3 style="margin-bottom: 10px;">Your cart is empty</h3>
                    <p style="color: #666; margin-bottom: 20px;">Looks like you haven't added any sweets yet.</p>
                    <a href="sweets.html" class="btn btn-primary">Start Shopping</a>
                </div>
            `;
            document.getElementById('cart-page-subtotal').textContent = '₹0.00';
            document.getElementById('cart-page-total').textContent = '₹0.00';
            document.getElementById('cart-page-count').textContent = '0';
            return;
        }

        let html = '<div style="display: flex; flex-direction: column; gap: 20px;">';
        let subtotal = 0;
        let totalQty = 0;

        cart.forEach((item, index) => {
            const itemTotal = item.price * item.qty;
            subtotal += itemTotal;
            totalQty += item.qty;

            html += `
                <div class="cart-page-item" style="display: flex; align-items: center; justify-content: space-between; padding: 15px; border: 1px solid #eee; border-radius: 8px;">
                    <div style="display: flex; align-items: center; gap: 15px; flex: 2;">
                        <img src="${item.img}" alt="${item.name}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 4px;">
                        <div>
                            <h4 style="margin: 0 0 5px 0;">${item.name}</h4>
                            <span style="color: #666; font-size: 0.9rem;">Weight: ${item.weight}</span>
                            <div style="color: #d92d20; font-weight: 600; margin-top: 5px;">₹${item.price.toFixed(2)}</div>
                        </div>
                    </div>
                    
                    <div class="qty-selector" style="flex: 1; justify-content: center; display: flex;">
                        <button class="qty-btn cart-page-minus" data-id="${item.id}">-</button>
                        <span class="qty-val">${item.qty}</span>
                        <button class="qty-btn cart-page-plus" data-id="${item.id}">+</button>
                    </div>
                    
                    <div style="flex: 1; text-align: right; font-weight: 700;">
                        ₹${itemTotal.toFixed(2)}
                    </div>
                    
                    <button class="remove-item-btn" data-id="${item.id}" style="background: none; border: none; color: #ef4444; cursor: pointer; padding: 10px; font-size: 1.2rem;">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            `;
        });
        html += '</div>';
        
        cartContainer.innerHTML = html;
        document.getElementById('cart-page-subtotal').textContent = `₹${subtotal.toFixed(2)}`;
        document.getElementById('cart-page-total').textContent = `₹${subtotal.toFixed(2)}`;
        document.getElementById('cart-page-count').textContent = totalQty;

        // Attach event listeners for the cart page controls
        cartContainer.querySelectorAll('.cart-page-minus').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = this.getAttribute('data-id');
                const item = cart.find(i => i.id === id);
                if (item && item.qty > 1) {
                    item.qty--;
                    localStorage.setItem('bgNaiduCart', JSON.stringify(cart));
                    updateCartBadges();
                    renderCartPage();
                }
            });
        });

        cartContainer.querySelectorAll('.cart-page-plus').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = this.getAttribute('data-id');
                const item = cart.find(i => i.id === id);
                if (item) {
                    item.qty++;
                    localStorage.setItem('bgNaiduCart', JSON.stringify(cart));
                    updateCartBadges();
                    renderCartPage();
                }
            });
        });

        cartContainer.querySelectorAll('.remove-item-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = this.getAttribute('data-id');
                cart = cart.filter(i => i.id !== id);
                localStorage.setItem('bgNaiduCart', JSON.stringify(cart));
                updateCartBadges();
                renderCartPage();
            });
        });
    };

    // Auto-render cart page if element exists
    if (document.getElementById('full-cart-items')) {
        renderCartPage();
    }

    // 10. Unified Checkout & Auth Flow
    window.proceedToCheckout = async function(e) {
        if (e) e.preventDefault();
        if (cart.length === 0) {
            alert("Your cart is empty! Add some sweets first.");
            return;
        }
        try {
            const btn = e ? e.target.closest('button, a') : null;
            const origHTML = btn ? btn.innerHTML : '';
            if (btn) {
                btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Secure Checkout...';
                btn.style.pointerEvents = 'none';
            }
            // Migrated from PHP: previously this fetched api/auth.php?action=check (PHP session).
            // Now uses js/auth-local.js, which keeps the same {logged_in, name} response shape.
            const data = await window.BGN_AUTH.request({ action: 'check' });
            if (data.logged_in) {
                window.location.href = 'payment.html';
            } else {
                window.location.href = 'register.html?redirect=payment.html';
            }
            if (btn) {
                setTimeout(() => {
                    btn.innerHTML = origHTML;
                    btn.style.pointerEvents = 'auto';
                }, 3000);
            }
        } catch (err) {
            window.location.href = 'register.html?redirect=payment.html';
        }
    };

    const checkoutBtns = document.querySelectorAll('.checkout-btn, #checkout-btn, a[href="checkout.html"]');
    checkoutBtns.forEach(btn => {
        btn.addEventListener('click', window.proceedToCheckout);
    });

    // 11. Scroll Reveal Animation Logic
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    // 12. Cookie Banner Logic
    const cookieBanner = document.getElementById('cookie-banner');
    const acceptBtn = document.getElementById('accept-cookies');
    if (cookieBanner && !localStorage.getItem('cookiesAccepted')) {
        setTimeout(() => cookieBanner.classList.add('active'), 2000);
    }
    if (acceptBtn) {
        acceptBtn.addEventListener('click', () => {
            cookieBanner.classList.remove('active');
            localStorage.setItem('cookiesAccepted', 'true');
        });
    }

    // 13. Support Trigger logic
    const supportTrigger = document.getElementById('support-trigger');
    if (supportTrigger) {
        supportTrigger.addEventListener('click', () => {
            alert("Support is online! How can we help you today with your sweets order?");
        });
    }

});
