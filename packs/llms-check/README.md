# llms-check

Reads `/llms.txt` and `/llms-full.txt` of a list of sites and records size, link count, markdown links and whether a summary line exists. No dependencies, Node 18+.

```
node check.mjs                       # the 25 sites from 9 Dec 2026
node check.mjs yoursite.com,rival.com > results.json
```

`results-2026-12-09.json` is the run behind the post: 25 sites, 23 with a file; shopify.dev and airtable.com returned 404. Sizes are bytes as served on 9 Dec 2026.
