# ModuRig progress

| Phase | Status |
| --- | --- |
| 1. Product foundation | Documentation complete |
| 2. Brand and design system | Complete |
| 3. Application foundation and global layout | Complete in Wave 1 |
| 4. Homepage and discovery experience | Complete in Wave 1 |
| 5. Component catalogue | Complete in Wave 2 |
| 6. Product details and retailer price comparison | Complete in Wave 2 |
| 7–10 | Pending in roadmap order |

## Completed

- Phase 1 defined the MVP scope, ten-phase roadmap, architecture, data model, demo fixtures and release acceptance scenarios.
- Phase 2 delivered the fitted-edge identity, SVG variants, typography and light/dark tokens.
- Wave 1 delivered the static Next.js foundation, responsive shell, homepage, discovery entry points and persistent Light, Dark and System themes.
- Wave 2 replaced catalogue previews with shared category pages, URL-backed search, progressive filters, five sorts and nine-item pagination. Added product details, gallery views where secondary artwork is available, structured specifications, compatibility notes, retailer offers and related items.
- Wave 2 fixtures contain 20 products, four fictional retailers and 26 curated offers. Product, retailer and offer identities are distinct. Eight new hardware illustrations are local WebPs. Reviews are omitted because this fixture set provides no review content.

## Decisions

Light is the first-visit and unreadable-storage theme fallback, as specified in Wave 1. System follows live OS changes when selected. Internal links use native navigation for the static export.

Catalogue price, retailer and availability filters must match one offer. Card prices, counts and catalogue price sorting use the product's full set of demo offers. The catalogue explains this when offer filters are applied. Retailer details list sponsored offers first, then standard offers by ascending price. Unpriced offers follow priced offers within their group. The separate minimum includes all tied retailers and each one's availability. Future Builder estimates will consider available offers only.

Compatibility remains Needs checking for a complete build. CPU product details show specific socket matches and mismatches as examples, and flag firmware support separately. Compare hands off the product to the existing preview. Favourites, complete product comparison, and the PC Builder remain later-phase work.

## Verification

Wave 1 baseline lint, typecheck and production build passed before implementation. Wave 2 passed seven automated Node tests, lint, typecheck and production build. Local HTTP checks verified 69 internal URLs and anchors, all eight category pages, 20 product pages, local hardware images and two unknown-route 404 responses. Chromium covered homepage regression, search, filter combination, price-popover cancellation, mobile drawer focus and Escape, pagination and Back, gallery and specifications, sponsored ranking and availability, keyboard offer-table scrolling, theme behavior and widths from 320px to 1440px. The final browser pass captured no console warnings or errors.

## Outstanding

Screen-reader and cross-browser coverage remain pending. Bengali localization remains future scope. The roadmap sequence is unchanged.

**Next task** — Once approved, begin Phase 7 with the same-category product comparison flow and normalized specification rows.
