# Admin Panel (Pure HTML / CSS / JS)

This folder is a fully client-side admin panel — **no PHP, no MySQL, no server required.**
It manages:
- **Categories**
- **Subcategories**
- **Products** (name, image filename/URL, description, rating, price, weights)

### How it works

All data lives in your browser's `localStorage` (key: `bgnStoreData`), managed by
`../js/data-store.js`. The first time any page of the site loads, it's seeded with
the same catalog that used to live in the old PHP files (28 products, 5 categories,
12 subcategories). Anything you add/edit/delete here is saved locally and is
immediately reflected on the live site (`../index.html`, `../sweets.html`, etc.)
in the same browser.

### Setup

None. Just open `admin/index.html` in a browser (or serve the whole project folder
with any static file server, e.g. `python -m http.server`).

### Images

Product images still live in `../image/`. Since there's no server to receive file
uploads, add a product by typing the filename of an image already in that folder
(or a full image URL) — same as the "Image Filename" option in the old admin panel.

### Resetting data

The dashboard (`index.html`) has a **"Reset to Original Data"** button that wipes
your local changes and restores the original migrated catalog.

### Note on the old admin panel

This replaces the previous PHP + MySQL admin (`admin pannel/`), which required
XAMPP/Apache/MySQL. That folder has been removed — this one has the same look,
the same fields, and the same categories → subcategories → products workflow,
just running entirely in the browser.
