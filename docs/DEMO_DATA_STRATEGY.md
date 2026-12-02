# Demo data strategy

## Fixture design

Curate synthetic component records for all eight categories. Seed at least two comparable products per category, plus matching and mismatching builder configurations. Use fictional retailer names and locations or location descriptions that do not imply real partnerships. Include sponsored, standard, sponsor-only, no-sponsor and no-offer examples. Provide consistent crops, appropriate alt text and no implied endorsements.

Each offer has a fixture observation timestamp, demo source label, optional integer BDT price and explicit availability. Display “Demo price” alongside the observation date and explain it on About. All examples and any sample reviews are demo content. No real-time or verified claims are made. Display missing values explicitly.

## Sponsorship fixture

| Display order | Fictional retailer | Sponsorship | Demo price |
| --- | --- | --- | --- |
| 1 | Benchline Hardware | Sponsored | ৳10,000 |
| 2 | Bracket Components | Sponsored | ৳12,000 |
| 3 | Circuit Shelf | Standard | ৳9,000 |
| 4 | Rig Corner | Standard | ৳11,000 |

The example offers are available. The lowest listed price is independently displayed as ৳9,000. Add fixtures for ties across groups, an unavailable priced offer and an unpriced offer. Use the [ranking policy](PRODUCT_BRIEF.md) consistently on product details and any lowest-price displays. Include a labelled demo promotion whose text does not alter price or ordering.

## Compatibility fixtures

Cover CPU socket and supported CPU/BIOS data, RAM type, capacity and slots, cooler socket and case clearance, motherboard and PSU form factors, GPU clearance and power connections, storage interface and connector availability, and an estimated power requirement versus PSU wattage. Include room for explicit unknown facts so missing data can trigger Needs checking. Maintain stable IDs, category schemas, normalized units and internal references. Include one selected component with no available numeric offer to exercise partial totals.
