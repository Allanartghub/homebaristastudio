# Moyee Home Barista Studio — local prototype

## Run locally
Double-click `index.html` in Chrome or Edge, or run `python -m http.server 8000` from this folder and open `http://localhost:8000`.

## Product and image data
Edit `products.js`:
- `machines` contains machine-specific copy, specifications, image paths, displayed prices and Shopify mapping fields.
- `items` contains the hotspot and optional products, prices, categories, defaults and assignment.
- `gear` lists the optional products displayed in More Gear.
- `coffeeCatalog.products` accepts real coffee products and variant options. Only an available variant with a real Shopify variant ID and price can be selected.
- `hotspotPositions` holds responsive percentage coordinates.

The folder contains kitchen-scene photos for the Steel DUO PID, Steel UNO PID and Baby T Plus. Machine-specific hero, detail and technical photos are only available for the DUO; those slots remain labelled as pending for the UNO and Baby T Plus rather than reusing the wrong machine image. Product-card images are still pending.

Machine prices are displayed as supplied: UNO PID €1,822, DUO PID €2,204 and Baby T Plus €5,227.50. The setup total sums the displayed prices. The grinder is currently displayed at €0 as requested. Its cart addition remains blocked until its Shopify variant ID is configured and the Shopify price is set to €0. Other supplied accessory prices are displayed directly. “From €7.70” is a coffee catalogue starting price only; it is never assigned to an unspecified coffee bag.

The UNO and Baby T Plus kitchen-scene images are mapped to `images/steel-uno.jpg` and `images/baby-t-plus.jpg` in the machine data. The separate hero, detail and technical image slots remain intentionally unmapped because those image files are not machine-specific product/detail shots.

## Hotspot editor
1. In local development, add `?editHotspots=1` to the page URL to reveal **Adjust hotspot positions**. For example: `http://localhost:8000/?editHotspots=1`.
2. Scroll to **Build your coffee corner** and select **Adjust hotspot positions**.
3. Drag a marker or edit its X/Y percentage values. Arrow keys move a focused marker; Shift + arrow uses the larger step.
4. Use **Copy positions JSON** to copy the coordinates into `products.js`.
5. Remove `?editHotspots=1` from the URL to hide the editor. The editor flag only works on a local file or localhost; it stays hidden on the published storefront. Desktop hover and click are supported; touch users can tap. Escape closes an open product card.

## Current Shopify mapping gaps
- **Variant IDs and product URLs:** pending for the UNO PID, DUO PID, Baby T Plus, E64W S grinder; Timemore tamper, Thermo Rosetta pitcher, Rhino knock box and Acaia Lunar scale; WDT tool, HT distributor, bean-tray scale, dosing cup, bag clips and Comandante grinder; plus every coffee variant.
- **Shopify variant IDs:** still required for the machines, grinder, accessories and selected coffee variants before cart additions can succeed.
- **Grinder price:** currently €0 on the page; confirm and update `items.grinder.price` before enabling its cart addition.
- **Stock and availability:** Shopify remains authoritative at checkout.
- **Coffee catalogue:** product titles, descriptions, images, bag-size variants, grind choices, availability and collection URL are not connected. “From €7.70” is not a selected product price.
- **Cups hotspot:** now assigned to the Timemore PAX Orbital Needle Distributor (WDT Tool) across all machine scenes; it shares selection state with its More Gear card.
- **Machine images:** UNO and Baby T Plus kitchen scenes are provided as `images/steel-uno.jpg` and `images/baby-t-plus.jpg`; their machine-specific hero, detail and technical photos are still missing.
- **Product images:** grinder, coffee, all hotspot accessories and all optional More Gear products are missing.
- Verify compatibility of tampers, distributors, scales and dosing tools with each machine; confirm which accessories are included with each machine.
- Confirm machine voltage, dimensions and included accessories with Moyee.

## Cart integration
The storefront is `https://moyeecoffee.ie/`. The cart action uses Shopify's locale-aware Ajax Cart API (`Shopify.routes.root` + `cart/add.js`), preserves existing cart contents, verifies Shopify's response and redirects to the locale-aware cart route. It only runs on the Shopify storefront and is blocked until selected products have variant IDs; it also blocks the grinder until its Shopify price is confirmed as €0. This local `file:` page cannot add to a live cart.

## Before publication
- Load product prices and stock directly from Shopify when the storefront integration is connected.
- Verify branded product photography permissions and final product copy.
- Test responsive layouts, keyboard and touch interactions, out-of-stock variants, and Shopify cart failures.
- Replace placeholder messages only after the actual assets and catalogue data are ready.

## Moyee brand colours
The prototype uses pink `#E5007D`, yellow `#FFD500`, and white `#FFFFFF`. Update the `--moyee-pink`, `--moyee-yellow`, and `--moyee-white` variables in `styles.css` if the brand guide changes.
