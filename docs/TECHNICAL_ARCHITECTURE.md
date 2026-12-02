# Technical architecture

## Technology direction

Use a frontend-only application with checked-in, typed fixtures and browser-local persistence. Next.js App Router, TypeScript and semantic CSS custom properties are proposed for Phase 3. Confirm versions and deployment-independent build choices then. Public pages should be generated from local data. Interactive UI runs in the browser. The demo needs no request-time service.

## Routes and ownership

See the [page inventory](PRODUCT_BRIEF.md). Group future source by routes, feature modules, shared UI and demo data. Catalogue owns search and category filters. Comparison owns the current same-category selection. Products and Retailers share offer lookup and price ranking. Builder owns slot selections and a pure compatibility evaluator. Workspace owns browser-local favourites and saved builds. Reuse shared buttons, labeled inputs, cards, badges, tables, overlays and feedback states. Keep pricing and compatibility rules independent of UI components.

Validate fixture IDs, slugs, references, timestamps, category specs and duplicates before shipping. Use stable internal links resolved from fixture slugs. Use integer BDT values internally and one shared currency formatter. Build totals and compatibility are derived from the current fixtures. Keep promotions display-only.

## Browser state

Version local storage envelopes by feature and initialize them on the client after hydration. Persist favourites, saved builds and explicit theme preference. Default to System theme and listen for OS changes in that mode. Product comparison is session UI state without a reload guarantee. Validate stored data before use. Unsupported or malformed data must not crash routes or be silently overwritten. Offer retry for unavailable storage and a confirmed, feature-specific reset for unreadable data. Retain stale product references and allow users to remove or replace them. If writes fail, identify the failed save and preserve the working state for the session. Storage is origin-scoped and has no cross-device sync.

## Errors and extension boundaries

Render useful empty states for no results or no offers, use missing-value labels for unknown specs and prices, and provide a recovery route for unknown categories or slugs. Surface invalid selections or failed writes where they occur. Provide a fallback for failed images. Use local fixtures through feature-facing queries and pure functions so a future approved backend can replace data access without changing UI rules. Authentication, retailer integrations and 3D remain outside the MVP.
