# ModuRig product brief

## Vision and audience

ModuRig helps PC builders in Bangladesh discover components, compare specifications and listed retailer prices, and plan a compatible PC in BDT (৳). The tagline is “Everything you need to build better.” The primary audience includes first-time builders, budget-conscious upgraders and experienced enthusiasts. Explain hardware constraints plainly and keep detailed specifications available.

The planned business model is sponsored retailer placement in offer comparisons and clearly labelled retailer discovery. Sponsorship is simulated in the demo. Partnership information is available through an internal CTA. No commercial relationship or retailer endorsement is implied.

## MVP page inventory

| Page | Purpose and requirements |
| --- | --- |
| Home `/` | Editorial hardware hero with “Build better. Buy smarter.” and routes into discovery and the builder. Give product comparison comparable prominence through discovery. Include retailer discovery and an internal partnership CTA. |
| Catalogue `/components`, `/components/[category]` | Browse CPU, Motherboard, CPU Cooler, RAM, GPU, Storage, PSU and PC Case. Provide search, horizontal desktop filters, progressively disclosed category filters, balanced card density, favourites and a compare action. |
| Product detail `/products/[slug]` | Balanced gallery, normalized specifications, prominent compatibility facts and retailer offer table. Any review content carries a demo label. |
| Product comparison `/compare` | Compare two to four distinct products of one category in aligned specification rows. Use product details to compare retailer offers for a single product. |
| Standard PC Builder `/builder` | CPU-first guided selection for the eight catalogue categories, one selection per slot. Use a split workspace on desktop and a selection overlay. Show compatibility reasons and the estimated component total. |
| My Workspace `/workspace` | View and remove favourites. Save, reopen, edit and delete named builds in the current browser. |
| Retailers `/retailers`, `/retailers/[slug]` | Explore demo retailer profiles with informational metadata and a Sponsored label where applicable. |
| About `/about` | Explain the demo, price methodology and partnership model. The partnership CTA leads to this page’s partnership section. |
| Not found | Provide a way back to Home and the catalogue. |

## Retailer visibility and pricing

Display sponsored retailers before standard retailers. Within each group sort priced rows ascending, then unpriced rows, with retailer slug as the tie-break. Label every sponsored row. Calculate “Lowest listed price” independently across all numeric listed prices, including those marked unavailable, and name all tied retailers with their availability. For builder estimates use only numeric offers marked available. Disclose any selected parts omitted from a partial estimate. A promotion is informational. The homepage has no dedicated sponsored product section.

## User journeys

- A first-time builder opens the builder, selects a CPU, checks reasons while choosing each subsequent component and saves a partial or complete build.
- An upgrader filters a category, compares same-category specifications, opens a product and compares retailer prices before saving a favourite.
- A visitor opens a retailer profile from discovery or an offer and reads its demo metadata. The partnership CTA explains the model on ModuRig.

## Scope boundaries

Products, retailers, offers, prices and compatibility facts are curated demo records. Price dates describe their fixture observations. Compatibility reflects the recorded facts, and missing evidence yields “Needs checking.” Build totals estimate component costs only. Favourites and builds are local to the browser origin.

The MVP excludes cart, checkout, payments, orders, delivery, customer accounts, purchase links, external retailer redirects, a backend or database, real retailer integrations and live price fetching. The future interactive 3D Builder is outside the MVP.
