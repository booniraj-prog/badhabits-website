# BADHABITS storefront (front-end build from the design brief)

Run: `node serve.js` → http://localhost:5173 (or open `index.html` via any static host).

## What's built (all 9 brief screens)
Home (hero, category shortcuts, tiles, New Arrivals / Best Sellers carousels, Instagram, store CTA) · Shop with filters, sort, chips, load-more, mobile filter drawer · Product page (gallery + zoom, variants, qty vs stock, PIN check, tabs, related) · Cart (qty, remove, coupon) · Checkout (validation, Indian PIN, shipping, UPI/card/NB/COD) · Order confirmation (success/pending states) · Store locator (3 stores, map panel, About, value strip) · Mobile layout (drawer nav, full-screen search, sticky Add to Cart) · plus Collections, About, Contact, Wishlist, policy pages.

## Placeholders to replace before launch (per the brief's checklist)
- **Catalogue** – `js/data.js`: all names, prices, stock, variants are demo. Images are generated "photo coming soon" art.
- **Logo** – `assets/logo.jpg` is cropped from the PDF (low-res, red background). Get the original PNG/SVG.
- **Hero** – illustrated SVG stand-in; mockup imagery from the PDF was not reused (rights unconfirmed).
- **Stores** – no addresses/hours/phones invented. "Directions" does a Google Maps search by name; map pins are decorative. Add verified addresses + coordinates.
- **Checkout** – no payment is taken. `wireCheckout()` marks the stub where server-side order creation + gateway session go. Shipping rates and COD flag (`COD_ENABLED`) are demo values.
- **Coupons** – `BAD10`, `WELCOME200` are demo codes in `data.js`.
- **Policies / About / Contact** – placeholder text; forms don't send.
- Order tracking, notifications (email/SMS/WhatsApp), accounts, analytics/Pixel, SEO structured data: not connected.

Cart, wishlist and demo orders persist in `localStorage`.
