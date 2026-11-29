# Agent shelf check: what your product page tells an AI shopping agent

Open one of your product pages in Chrome, open DevTools (Console), paste `extract.js`, press Enter.

It reports the schema.org Product data on the page, twice:
- `dom`: after the page ran its JavaScript
- `raw`: the same URL fetched again without running JavaScript (what a simple agent sees)

Look for: price, availability, aggregateRating, hasMerchantReturnPolicy, shippingDetails.

On 29 Nov 2026 I ran it on one product page at Allbirds, Glossier, Away, Brooklinen, Gymshark,
SKIMS, Casper, Everlane and Bombas: 9 of 9 stated price and stock, 5 a rating, 0 a return policy
or shipping details. Brooklinen's markup appeared only after JavaScript ran.
