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
| SavedBuild | ID, name, slot-to-product-ID mapping, createdAt and updatedAt. Stored locally. |
| Favourite | Product ID and addedAt. Unique by product ID and stored locally. |
| Comparison | Category and ordered distinct product IDs. Four maximum, two minimum for results. Session UI state. |
| PriceSnapshot (optional, future) | Offer ID, numeric priceBDT and observedAt. MVP fixtures expose current observations on the offer. |

## Validation and derivation

Require referential integrity for curated fixtures and matching retailer ownership for offer promotions. Enforce normalized form for spec values used by rules and store only product IDs from the matching slot category in valid new builds. Validate promotion dates and image ordering. Keep stale local references recoverable when fixture products change.

The eight slots are CPU, Motherboard, CPU Cooler, RAM, GPU, Storage, PSU and PC Case. Evaluate relevant rules every time a slot changes. Use Incompatible for any known failed rule, Needs checking when required evidence is absent, and Compatible when all applicable required checks pass. An absent required counterpart for a selected part yields Needs checking. Empty slots are neutral. CPU-first guides new builds and permits later removal or replacement. Preserve selected parts across changes. Derive estimated component costs and statuses rather than storing calculated values in a build.
