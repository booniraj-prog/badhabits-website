# BADHABITS — design prototype → WordPress/WooCommerce handoff

**Status:** this folder is a *design-approval prototype* (static HTML/CSS/JS). It is not the production site. The production build is to be recreated in WordPress + WooCommerce. All photos are royalty-free samples (see `assets/img/CREDITS.md`) and all products, prices and store data are placeholders.

## 1. Template mapping
| Prototype route / view (`js/app.js`) | WordPress / WooCommerce equivalent |
|---|---|
| Header, announcement strip, mobile drawer, search overlay | Template part `header` (block theme) or `header.php`; menu = WP Menus; search = WooCommerce product search (or FiboSearch/Algolia for predictive) |
| Footer, newsletter | Template part `footer`; newsletter form → Mailchimp/Brevo plugin |
| `vHome` (`#/`) | `front-page` template / Home page built from blocks or patterns |
| `vShop` (`#/shop`) with filters, sort, chips | `archive-product` / Shop page; filters via WooCommerce Product Filters (blocks) or FacetWP/Filter Everything; "active chips + clear all" is built into Woo filter blocks |
| `#/shop?cats=…` / `?group=…` | Product category archive (`product_cat`), e.g. `/product-category/diecast-diorama/` |
| `vProduct` | `single-product` template; variants = Variable Products; gallery zoom = Woo built-in; tabs = Woo product tabs (Details / Additional info / custom "What's in the box" tab); PIN check = Pincode/ETA plugin or Shiprocket |
| Mini-cart drawer | WooCommerce Mini-Cart block (drawer mode) |
| `vCart`, coupon | Cart page / Cart block; coupons = WooCommerce → Marketing → Coupons |
| `vCheckout` | Checkout block (or CheckoutWC for the stepper UX). India: gateway = Razorpay / Cashfree / PayU; COD = built-in COD method |
| `vOrder` | Order-received (thank-you) endpoint; tracking = AfterShip / Shiprocket tracking plugin |
| `vStores` | Custom Post Type `store` (fields via ACF/Meta Box: address, lat/lng, hours, phone, WhatsApp, photo) + map (Google Maps / OpenStreetMap plugin) + Page "Stores" |
| `vAbout`, `vContact`, `vPolicy` | Standard Pages; contact = WPForms/Fluent Forms |
| Wishlist | YITH WooCommerce Wishlist or TI Wishlist |
| Recently viewed | WooCommerce "Recently Viewed Products" widget/block |
| Back-in-stock form | "Back in stock notifier" plugin |
| Cookie banner | Complianz / CookieYes (keep "Essential only" and "Accept" equally prominent) |

## 2. Data model
- Products (`js/data.js` → `PRODUCTS`): name, category, price, mrp (regular vs sale), stock, variants (name + price delta + out), badge (use a tag/attribute or Woo "sale"/"new" label), 4 images (featured + gallery).
- Categories: the 7 filter categories + homepage "Shop by Category" medallions = `product_cat` taxonomy with a category image each (use Woo category thumbnail for the medallion image).
- Stores (`STORES`): CPT `store`.
- Coupons, shipping rates, COD flag: configure in Woo; nothing to port.

## 3. Design tokens (put in `theme.json` / Global Styles)
- Colors: logo red `#DC4D45` (header only, matches logo panel), brand red `#C8161D` (CTAs, badges, active), red-dark `#A30F15`, black `#0E0E0E`, white, neutrals `#F5F5F4 #E7E5E4 #A8A29E #57534E`.
- Fonts: **Poppins** (all text; 400/500/600/700/800) — load via Google Fonts or self-host (preferable for GDPR/performance).
- Radius 10px / buttons 8px; hard offset shadows (`5px 5px 0 black|red`) are the signature hover/elevation style; 2px black borders on cards/buttons.
- Breakpoints used: 1100 / 860 / 560 px. Grid: 4 cols desktop, 3 tablet, 2 phone.
- All tokens are CSS variables at the top of `css/styles.css`.

## 4. Behaviour to reproduce
- Sticky header, announcement strip, 3-slide hero (autoplay 6.5 s, pause on hover/focus, swipe, dots, reduced-motion respected).
- Category medallions (circle with speed-line background; final art = transparent cut-out photo overflowing the circle).
- Product cards: image, badge (New / Best Seller / Limited / Low stock / Sold out), wishlist heart, price (+ strikethrough MRP), quick-add; variable products open a quick-select dialog instead of navigating.
- Mini-cart opens after add-to-cart. Focus is trapped in dialogs/drawers, Esc closes, focus returns to the trigger.
- Never claim: free shipping, delivery dates, ratings, "N people viewing" unless real data exists.
- Checkout: Indian PIN validation (`^[1-9][0-9]{5}$`), 10-digit mobile, guest checkout, optional account, remembered details.

## 5. Things the prototype deliberately fakes
Payments, shipping rates, order IDs/tracking, notifications, accounts, newsletter, contact form, back-in-stock, analytics. Do not port this code; use the plugins above.

## 6. Content still needed (from the brief's checklist)
Final logo (SVG/transparent PNG), real product data & photos (square, ≥1200 px, plus transparent PNG cut-outs for category medallions), verified store addresses/coordinates/hours/phones, policies (Shipping, Returns, Terms, Privacy), approved About text, announcement-strip wording, payment/shipping provider decisions, GA/Meta Pixel IDs.

## 7. SEO notes
WordPress gives real URLs (`/product/…`, `/product-category/…`) — the prototype's `#/` routes are for demo only. Use Rank Math/Yoast for titles, OG, sitemaps; WooCommerce emits Product JSON-LD (the prototype's `seo()` shows the target fields).

## Account, search, added-to-cart and order pages (v4)
| Prototype route | WooCommerce equivalent |
|---|---|
| `#/account/login`, `/register`, `/forgot` | My Account login/registration + lost-password (WooCommerce core) |
| `#/account`, `/orders`, `/order/ID`, `/addresses`, `/profile` | My Account dashboard, Orders, View Order, Addresses, Account Details |
| `#/search?q=` | Product search results (`?s=&post_type=product`) with category chips and sort |
| `#/added` | "Added to cart" confirmation page / notice with related products (cross-sells) |
| `#/cart`, `#/checkout`, `#/order/ID` | Cart, Checkout, Order-received (thank-you) |
| `#/track?id=` | Order tracking form (WooCommerce `[woocommerce_order_tracking]`) |
Demo only: accounts and orders live in localStorage, no passwords are stored, and the two seeded "demo order" entries and tracking statuses are fake.
