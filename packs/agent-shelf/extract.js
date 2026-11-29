// Run on a product page in a real browser, 29 Nov 2026. Reads the schema.org Product markup an AI
// shopping agent can parse: from the rendered page, and from the raw HTML (fetch of the same URL, no JS).
(async () => {
  const walk = (o, acc) => { if (Array.isArray(o)) o.forEach(x => walk(x, acc)); else if (o && typeof o === 'object') { const t = [].concat(o['@type'] || []); if (t.includes('Product') || t.includes('ProductGroup')) acc.push(o); Object.values(o).forEach(v => walk(v, acc)); } return acc; };
  const find = (o, k) => { if (Array.isArray(o)) { for (const x of o) { const r = find(x, k); if (r !== undefined) return r; } } else if (o && typeof o === 'object') { if (k in o) return o[k]; for (const v of Object.values(o)) { const r = find(v, k); if (r !== undefined) return r; } } return undefined; };
  const parse = txts => txts.flatMap(t => { try { return [JSON.parse(t)]; } catch { return []; } });
  const read = blocks => { const p = walk(blocks, []); return { product: p.length > 0, name: find(p, 'name'), price: find(p, 'price') ?? find(p, 'lowPrice'), currency: find(p, 'priceCurrency'), availability: find(p, 'availability'), returns: find(p, 'hasMerchantReturnPolicy') !== undefined, shipping: find(p, 'shippingDetails') !== undefined, rating: find(p, 'aggregateRating') !== undefined }; };
  const dom = read(parse([...document.querySelectorAll('script[type="application/ld+json"]')].map(s => s.textContent)));
  const raw = await (await fetch(location.href, { credentials: 'omit' })).text();
  const rawBlocks = parse([...raw.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]));
  return { url: location.href, dom, raw: read(rawBlocks), rawBytes: raw.length };
})()
