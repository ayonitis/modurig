# Data model

Stable string IDs identify entities. Slugs are unique within their route namespace. Date-time values are ISO 8601 with a timezone. Numeric prices are positive integer BDT. Optional values are explicitly absent and never encoded as zero.

| Entity | Fields and relationships |
| --- | --- |
| Product | ID, slug, category, brand, name, summary. Has specifications, images and retailer offers. |
| ProductSpecification | Product ID, category-defined key, typed value and unit where applicable. Unique per product and key. Normalize units per key. |
| ProductImage | ID, product ID, local path, alt text or decorative flag, sort order. |
| Retailer | ID, slug, display name, demo location and description, sponsored flag. Has offers. No purchase URL. |
| RetailerOffer | ID, product ID, retailer ID, optional priceBDT, availability state (available, unavailable or unknown), observedAt and demo attribution. One current offer per product and retailer in the MVP. |
| Promotion | ID, retailer ID, optional offer ID, display text and optional start/end times. Informational and distinct from sponsorship. |
| CompatibilityRule | ID, applicable categories, required typed spec keys with unit, predicate ID and outcome reason. Rules use known evaluator functions. |
| SavedBuild | ID, name and slot-to-product-slug mapping in a version 1 browser-local envelope. Unknown saved slugs remain visible for recovery. |
| Favourite | Unique product slug in the version 1 browser-local favourites envelope. Stale slugs remain removable. |
| Comparison | Category and ordered distinct product IDs. Four maximum, two minimum for results. Repeated URL parameters and tab-local session storage. |
| PriceSnapshot (optional, future) | Offer ID, numeric priceBDT and observedAt. MVP fixtures expose current observations on the offer. |

## Validation and derivation

Require referential integrity for curated fixtures and matching retailer ownership for offer promotions. Enforce normalized form for spec values used by rules and store only product IDs from the matching slot category in valid new builds. Validate promotion dates and image ordering. Keep stale local references recoverable when fixture products change.

The eight slots are CPU, Motherboard, CPU Cooler, RAM, GPU, Storage, PSU and PC Case. Evaluate relevant rules every time a slot changes. Report Incompatible for a known mismatch, Warning for limited measured headroom, Insufficient information when evidence is missing, and Compatible for a supported passing check. An absent required counterpart for a selected part yields Needs checking. Empty slots are neutral. CPU-first guides new builds and permits later removal or replacement. Preserve selected parts across changes. Derive estimated component costs and statuses rather than storing calculated values in a build.

## Builder fixture extensions

Power values and selected cooler, case and motherboard storage limits are curated alongside the core fixtures. Supported checks cover CPU/motherboard socket, motherboard/RAM generation, motherboard/case form factor, GPU clearance, cooler socket and case fit, known storage connections, and PSU headroom. The sample load uses CPU and GPU design loads plus a 75 W platform allowance, with a warning below 25% headroom. Firmware, actual load variation and physical connector details still require verification.
