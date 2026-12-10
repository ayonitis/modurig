# ModuRig progress

| Phase | Status |
| --- | --- |
| 1. Product foundation | Documentation complete |
| 2. Brand and design system | Complete |
| 3. Application foundation and global layout | Complete in Wave 1 |
| 4. Homepage and discovery experience | Complete in Wave 1 |
| 5. Component catalogue | Complete in Wave 2 |
| 6. Product details and retailer price comparison | Complete in Wave 2 |
| 7. Product comparison | Complete in Wave 3 |
| 8. Standard PC Builder | Complete in Wave 3 |
| 9. My Workspace, retailers and supporting pages | Complete in Wave 4 |
| 10. QA, refinement and release | Wave 5 verification complete. Ready for a controlled release. |

## Completed

- Phase 1 defined the MVP scope, ten-phase roadmap, architecture, data model, demo fixtures and release acceptance scenarios.
- Phase 2 delivered the fitted-edge identity, SVG variants, typography and light/dark tokens.
- Wave 1 delivered the static Next.js foundation, responsive shell, homepage, discovery entry points and persistent Light, Dark and System themes.
- Wave 2 replaced catalogue previews with shared category pages, URL-backed search, progressive filters, five sorts and nine-item pagination. Added product details, gallery views where secondary artwork is available, structured specifications, compatibility notes, retailer offers and related items.
- Wave 2 fixtures contain 20 products, four fictional retailers and 26 curated offers. Product, retailer and offer identities are distinct. Eight new hardware illustrations are local WebPs. Reviews are omitted because this fixture set provides no review content.

## Decisions

Light is the first-visit and unreadable-storage theme fallback, as specified in Wave 1. System follows live OS changes when selected. Internal links use native navigation for the static export.

Catalogue price, retailer and availability filters must match one offer. Card prices, counts and catalogue price sorting use the product's full set of demo offers. The catalogue explains this when offer filters are applied. Retailer details list sponsored offers first, then standard offers by ascending price. Unpriced offers follow priced offers within their group. The separate minimum includes all tied retailers and each one's availability. Builder estimates consider available offers only.

Compatibility remains Needs checking for a complete build. CPU product details show specific socket matches and mismatches as examples, and flag firmware support separately. Compare opens the working comparison view. Favourites, comparison and the Builder are implemented.

## Verification

Wave 1 baseline lint, typecheck and production build passed before implementation. Wave 2 passed seven automated Node tests, lint, typecheck and production build. Local HTTP checks verified 69 internal URLs and anchors, all eight category pages, 20 product pages, local hardware images and two unknown-route 404 responses. Chromium covered homepage regression, search, filter combination, price-popover cancellation, mobile drawer focus and Escape, pagination and Back, gallery and specifications, sponsored ranking and availability, keyboard offer-table scrolling, theme behavior and widths from 320px to 1440px. The final browser pass captured no console warnings or errors.

## Wave 3

- Comparison supports two to four different products of one category, repeated product query parameters, tab-local continuity, and highlighted differences between known values. Missing specifications are labelled. Retailer ordering and lowest listed prices remain independent of each other.
- The Standard PC Builder guides from CPU selection through eight slots. Replacing a part preserves the other selections. Checks cover sockets, DDR type, board and case form factor, GPU length, cooler mounting and clearance, known storage support, and PSU headroom. Missing inputs produce an insufficient-information result. Firmware and full system fit still require verification.
- The BDT estimate uses available priced offers. The sample power model adds a 75 W platform allowance to recorded CPU and GPU loads. It flags less than 25% PSU headroom. Versioned browser-local saved builds support save, rename, duplicate, load, delete and starting over. Invalid storage can be reset after confirmation.
- Added one demo CPU and offer so a four-CPU comparison can be exercised with real demo routes. The prior 20 product routes remain available.

## Verification and remaining work

All 14 automated tests, ESLint, TypeScript and the production export passed. Independent Chromium QA verified comparison, responsive local scrolling, the guided builder, retained selections, cost and power estimates, saved-build operations and corrupt-storage recovery. The stable browser run captured no console or network errors. Screen-reader and cross-browser testing remain pending.

The roadmap order is unchanged. Wave 4 completed the Workspace.

## Wave 4

- Workspace provides an overview, favourites and saved builds. A shared version 1 favourites store synchronizes catalogue, product details and Workspace, with explicit clear/reset confirmation and stale-item recovery. Workspace uses the Builder's existing saved-build envelope and manager, including loading by ID, rename, duplicate and delete. It shows component summaries, estimates and fixture compatibility warnings.
- The retailer directory and four profile pages use fictional data. Profiles show associated offers and the per-product lowest listed price calculated across retailers. Retailer surfaces disclose sponsorship. Deals presents four demo price comparisons and explains the absence of qualifying promotions.
- About, FAQ and partnership information explain the planning workflows and limits. The contact demo validates sample text locally with no transmission or storage.

### Wave 4 verification

All 17 Node tests, lint, production export and TypeScript checks passed. The production export regenerated route types after replacing the generic route with explicit pages. Local HTTP checks resolved 138 route and internal-link targets. Independent Chromium QA covered favourites, shared builds, recovery, retailer and Deals pricing, FAQ, demo contact, themes, keyboard interactions and prior-wave flows. The browser checks reported no console errors or failed requests and no horizontal overflow from 320px to 1440px on the tested routes. Cross-browser and screen-reader testing remain pending.

## Wave 5

- Baseline passed all 17 tests, lint, TypeScript and the production build. Final checks passed all 19 tests, lint, TypeScript and the production build. The release scan found no credential patterns, and npm audit reported zero known vulnerabilities for the locked dependencies.
- Removed a redundant catalogue product link from the tab order while preserving visible details. Favourite controls now keep a stable label with a pressed state. Builder saves use random-byte IDs for browser compatibility. SATA checks distinguish a supported motherboard connection from case drive-bay fit, which remains unchecked.
- Verified 138 HTTP route, link and fragment targets, hardware assets and three unknown-route 404s. Chrome 158.0.8127.108 covered full workflows and 91 route/width checks. Edge 158.0.4370.61 covered 49 route/width checks and theme and accessibility metadata. Both used 320, 375, 390, 768, 1024, 1280 and 1440 px with no page-wide overflow or captured console/network failures. A 200% text scaling smoke check passed 26 combinations at 768 and 1440 px.
- Keyboard checks, landmarks, names, alternatives, table semantics, visible focus and reduced motion were reviewed. Seventy tested token pairs passed contrast thresholds. Full screen-reader verification and Firefox/Safari testing remain unverified.
- The six sampled entry routes reference approximately 191–200 kB of gzip-compressed JavaScript on disk. This is an asset estimate. Images are local WebP and fonts are served locally. Field performance and Lighthouse scoring remain unverified.
- QA and independent review found no release blocker within the tested scope. A controlled frontend demo release is appropriate once separately authorized. The application continues to use fictional retailers and sample prices, local storage and limited compatibility estimates. Wave 3–5 changes are uncommitted on main.

See the [release-readiness checklist](ACCEPTANCE_CRITERIA.md#release-readiness-checklist) for the status of each gate.

## Wave 7

- Replaced the catalogue's one-line fallback with a responsive loading layout and reserved space for the introduction on narrow screens.
- Added robots.txt, a 39-URL sitemap, route-specific canonical and social metadata, and four Vercel response headers.
- Independent Chromium 159 cold-cache QA measured CLS of 0.001602 at 1440 × 900 and 0.025678 at 320 × 800 on both the catalogue and its NVMe search. Each result repeated across three runs and one throttled run per combination. Throttling used 150 ms latency, 180000 B/s download, 85000 B/s upload and 4× CPU slowdown. The Wave 6 production audit measured 0.937 for desktop catalogue, 0.324 for mobile catalogue and 0.565 for desktop NVMe.
- Chromium regression checks covered catalogue, comparison, Builder, Workspace and product-detail flows. The local static preview matched the configured response headers and blocked framing. Production delivery, field CLS, new cross-browser checks and screen-reader testing remain open. The catalogue still requires JavaScript to load results.
- Final workspace checks passed: npm test (19/19), npm run lint, npm run build (47/47 static outputs) and npm run typecheck. HTTP checks covered 43 page metadata responses, all eight category routes, all 21 products, all four retailer profiles, robots.txt, sitemap.xml, the social image and the custom 404. Responsive Chromium QA covered 13 representative pages at 320, 375, 390, 768, 1024, 1280 and 1440 px with no horizontal overflow, asset failures or console errors.
