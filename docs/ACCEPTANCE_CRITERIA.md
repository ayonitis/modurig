# ModuRig acceptance criteria

Use these implementation and release checks for regression testing. Use the [page inventory](PRODUCT_BRIEF.md) and [fixture strategy](DEMO_DATA_STRATEGY.md) to set up each scenario.

| Area | Pass condition |
| --- | --- |
| Home | Exact headline appears with an editorial image, routes to discovery and the builder, access to product comparison through discovery, retailer discovery and a working internal partnership CTA. There is no dedicated sponsored product section. |
| Catalogue | All eight categories display. Search and combined filters narrow results, reset restores them, and zero results has recovery. Desktop filters are horizontal and advanced options are progressively revealed. On mobile, apply combined filters by keyboard and verify their values survive reopening the overlay. |
| Product details | Gallery is keyboard-operable. Specs, compatibility facts and offers are easy to find. Missing fields are labelled, retailer links go to internal profiles and any reviews are labelled demo. |
| Compare products | Two to four distinct items of one category align normalized values. Duplicates and invalid additions are handled with feedback, missing values are identified and removal below two yields a prompt. |
| Retailers and About | Directory and profile links resolve. Profiles show demo metadata and sponsorship when applicable. About explains fixture pricing and the partnership model. An unknown slug provides recovery. |
| My Workspace | Empty lists are understandable. A favourite can be added or removed and a named build saved, reopened, edited or deleted. |

## Retailer price ranking

1. Load the four-offer fixture. Verify order ৳10,000 and ৳12,000 sponsored, then ৳9,000 and ৳11,000 standard, with visible and accessible Sponsored labels. Independently assert “Lowest listed price” and the ৳9,000 retailer.
2. Test a tie across groups and confirm both retailers are named with availability. Confirm equal-priced rows within a group use retailer slug order. An unavailable numeric offer can be the lowest listed price and must show its availability. An unpriced row sorts last within its group and cannot win.
3. Test sponsor-only, standard-only, unpriced-only and no-offer states. With no numeric price, show a missing-price state. A promotion changes neither price nor ordering.

## Standard PC Builder

1. A new build guides CPU selection first. Confirm exactly CPU, Motherboard, CPU Cooler, RAM, GPU, Storage, PSU and PC Case are available.
2. Select fixtures with all required facts matching, a definite socket mismatch, and missing BIOS support. Verify Compatible, Incompatible and Needs checking as applicable, with an explanation. For simultaneous failure and missing evidence show Incompatible. Replace or remove the CPU and verify the motherboard stays selected and is re-evaluated.
3. With the two lowest available numeric offers at ৳9,000 and ৳4,000, verify a subtotal of ৳13,000. Include an additional selected part without a usable offer and verify the amount stays ৳13,000 and the omitted part is identified. The subtotal uses each priced selected part once and ignores unavailable prices. For a selected part with a cheaper unavailable offer and a higher available offer, verify that its detail page shows the cheaper listed price and the estimate uses the higher available price. If no selected part is priced, identify the estimate as unavailable.

## Persistence, accessibility and exclusions

Refresh and reopen on the same origin after favourite add/remove and build create/edit/delete. Verify saved slot IDs, name and recomputed estimate. A fresh browser profile has no previous workspace records. Malformed or blocked storage leaves the app usable and a failed write receives visible feedback. Verify retry for unavailable storage and a confirmed reset for unreadable data that affects only the selected feature. A stale product reference has a recovery action. Confirm theme persistence and live OS preference updates in System mode.

At 320px and 200% text zoom, verify reflow without page-wide horizontal overflow, with wider comparison tables locally scrollable. Verify desktop split and mobile stacked builder, keyboard-only journeys, visible focus, dialog Escape and focus return, screen-reader labels and status feedback, contrast and reduced motion.

Confirm there are no cart, checkout, payments, orders, delivery, customer authentication, retailer purchase links, external retailer redirects, backend or database, real integrations, live pricing or interactive 3D Builder. Verify data and timestamps are visibly identified as demo and that local saves require no network calls.

## Release-readiness checklist

| Area | Status | Evidence and limits |
| --- | --- | --- |
| Functional correctness | Verified | Navigation, search and filters, product details and offers, comparison and history, Builder and Workspace, retailer and supporting pages. All 138 HTTP targets resolved. |
| Responsive | Verified for the tested routes | Chrome and Edge at seven widths from 320 to 1440 px. Comparison and offer scrolling stay within their regions. |
| Accessibility | Partially verified | Keyboard workflows, labels, focus, landmarks, image alternatives, tables, tested token contrast, reduced motion and representative 200% text scaling passed. Screen-reader testing remains open. |
| Cross-browser | Partially verified | Full workflows in Chrome. Representative layout, themes and accessibility metadata in Edge. Firefox and Safari were unavailable. |
| Performance | Partially verified | Static export, local font loading, WebP sizes and gzip JavaScript estimates reviewed. Lighthouse and field performance remain unmeasured. |
| Security and integrity | Verified within audit scope | npm audit reported no known locked dependency vulnerabilities. Credential-pattern scan, input handling, storage recovery and contact non-transmission reviewed. |
| Build stability | Verified | All 19 tests, lint, strict TypeScript and production export passed. |
| Demo limitations | Verified and documented | Fictional retailer listings and prices, browser-local data and limited compatibility estimates. |
| Publication | Deferred | Controlled release is recommended. Publication awaits authorization. |

## Wave 7 production refinement

- Catalogue browse and direct NVMe search each measure CLS of 0.10 or less on cold local production-export loads at 320 × 800 and 1440 × 900. Verified in Chromium across three standard runs and one throttled run per combination.
- The static export provides valid robots.txt and sitemap.xml, 39 unique indexable canonical URLs, distinct titles and descriptions, social preview metadata, and noindex on Builder, Compare, Workspace and Contact. Verified against the local export.
- Normal workflows run with the configured headers, and a framing attempt is blocked. Verified in Chromium using a local static server that mirrored vercel.json. Confirm header delivery and crawler files at the production origin after publication.
