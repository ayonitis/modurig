# Technical architecture

## Technology direction

Use a frontend-only application with checked-in, typed fixtures and browser-local persistence. Next.js App Router, TypeScript and semantic CSS custom properties are proposed for Phase 3. Confirm versions and deployment-independent build choices then. Public pages should be generated from local data. Interactive UI runs in the browser. The demo needs no request-time service.

## Routes and ownership

See the [page inventory](PRODUCT_BRIEF.md). Group future source by routes, feature modules, shared UI and demo data. Catalogue owns search and category filters. Comparison owns the current same-category selection through repeated product query parameters and tab-local session storage. Products and Retailers share offer lookup and price ranking. Builder owns slot selections and a pure compatibility evaluator. Builder and Workspace share one saved-build manager and the original version 1 browser-local envelope. Workspace deep-links to Builder by saved build ID. A shared favourites control and store connect discovery, product details and Workspace. Reuse shared buttons, labeled inputs, cards, badges, tables, overlays and feedback states. Keep pricing and compatibility rules independent of UI components.

Validate fixture IDs, slugs, references, timestamps, category specs and duplicates before shipping. Use stable internal links resolved from fixture slugs. Use integer BDT values internally and one shared currency formatter. Build totals and compatibility are derived from the current fixtures. The pure builder engine reports a named check, implicated slots, a severity and a reason. It preserves existing components on replacement. Builder totals use available priced offers only and keep missing prices out of the estimate. Keep promotions display-only.

## Browser state

Version local storage envelopes by feature and initialize them on the client after hydration. Persist favourites, saved builds and explicit theme preference. Default to Light and follow live OS changes when System is selected. The comparison URL preserves explicit selections across reloads. The browser tab session also retains selections for navigation through the catalogue. Saved-build envelopes are versioned, validated before writes, and reset only with explicit confirmation. Validate stored data before use. Unsupported or malformed data must not crash routes or be silently overwritten. Offer retry for unavailable storage and a confirmed, feature-specific reset for unreadable data. Retain stale product references and allow users to remove or replace them. If writes fail, identify the failed save and preserve the working state for the session. Storage is origin-scoped and has no cross-device sync.

## Errors and extension boundaries

Render useful empty states for no results or no offers, use missing-value labels for unknown specs and prices, and provide a recovery route for unknown categories or slugs. Surface invalid selections or failed writes where they occur. Provide a fallback for failed images. Use local fixtures through feature-facing queries and pure functions so a future approved backend can replace data access without changing UI rules. Authentication, retailer integrations and 3D remain outside the MVP.

## Retailers and support

Directory and profile routes resolve fictional retailer metadata from the existing fixtures. Profiles and Deals derive listings and per-product minima from shared offer functions. Deals shows sample comparisons where listings differ and has no historical pricing in its fixture set. The contact form validates sample text locally and has no transmission or storage path.

## Static catalogue loading and discovery

The catalogue Suspense fallback follows the responsive toolbar, filters and card layout. Its decorative placeholders are hidden from assistive technology and its loading message uses a status role. The fallback and hydrated results share a minimum block size so sparse searches keep the footer below the initial viewport. The introduction reserves four lines through 360 px to limit font-related shifts.

The shared route metadata helper uses https://modurig.vercel.app as the canonical origin. Indexable discovery pages appear in the static sitemap. Builder, Compare, Workspace and Contact are crawlable with noindex metadata. Catalogue query strings resolve to the canonical URL for the underlying listing.

The static host applies headers from vercel.json. The CSP addresses framing through frame-ancestors only, preserving the export's existing Next.js and theme scripts. The configuration also sets MIME sniffing protection, a cross-origin referrer policy and restrictions on camera, microphone, geolocation and payment features.
