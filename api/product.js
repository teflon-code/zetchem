// Product pages: https://zetchem.vercel.app/products/<id>-<slug>
// Server-rendered per request from data/products.json (rewritten from /products/:slug).
const PRODUCTS = require('../data/products.json');

const SITE = 'https://zetchem.vercel.app';
const WA = '254728251658';
const MAPS = "https://www.google.com/maps/place/ZETCHEM+HEALTHCARE+PHARMACY+%2BCLINIC/@-1.4792921,36.9571566,1028m/data=!3m2!1e3!4b1!4m6!3m5!1s0x182f9ff4d6b41025:0xf01692d979afa3cb!8m2!3d-1.4792921!4d36.9571566!16s%2Fg%2F11vz3jr2mh?hl=en&entry=ttu&g_ep=EgoyMDI2MTIxNC4wIKXMDSoASAFQAw%3D%3D";
const LOGO = "<svg class=\"logo-svg\" viewBox=\"0 0 430 112\" role=\"img\" aria-label=\"Zetchem Healthcare Pharmacy\"><title>Zetchem Healthcare Pharmacy</title><path d=\"M0 4h26v104H0z\" fill=\"#1e5fd0\" rx=\"3\"/><path d=\"M74 4h26v104H74z\" fill=\"#1e5fd0\"/><path d=\"M26 30C50 30 50 74 74 74V56C56 56 52 40 26 40Z\" fill=\"#1e5fd0\"/><path d=\"M26 72C50 72 50 52 74 52\" stroke=\"#1e5fd0\" stroke-width=\"0\" fill=\"none\"/><text x=\"118\" y=\"62\" font-family=\"Inter,Arial,sans-serif\" font-weight=\"800\" font-size=\"58\" fill=\"#15437f\" textLength=\"308\" lengthAdjust=\"spacingAndGlyphs\">Zetchem</text><text x=\"118\" y=\"106\" font-family=\"Inter,Arial,sans-serif\" font-weight=\"700\" font-size=\"44\" fill=\"#2a6cb0\" textLength=\"308\" lengthAdjust=\"spacingAndGlyphs\">Pharmacy</text></svg>";
const FOOT = "<footer>\n  <div class=\"container\">\n    <div class=\"foot-grid\">\n      <div class=\"foot-brand\">\n        <svg class=\"logo-svg\" viewBox=\"0 0 430 112\" role=\"img\" aria-label=\"Zetchem Healthcare Pharmacy\"><title>Zetchem Healthcare Pharmacy</title><path d=\"M0 4h26v104H0z\" fill=\"#1e5fd0\" rx=\"3\"/><path d=\"M74 4h26v104H74z\" fill=\"#1e5fd0\"/><path d=\"M26 30C50 30 50 74 74 74V56C56 56 52 40 26 40Z\" fill=\"#1e5fd0\"/><path d=\"M26 72C50 72 50 52 74 52\" stroke=\"#1e5fd0\" stroke-width=\"0\" fill=\"none\"/><text x=\"118\" y=\"62\" font-family=\"Inter,Arial,sans-serif\" font-weight=\"800\" font-size=\"58\" fill=\"#15437f\" textLength=\"308\" lengthAdjust=\"spacingAndGlyphs\">Zetchem</text><text x=\"118\" y=\"106\" font-family=\"Inter,Arial,sans-serif\" font-weight=\"700\" font-size=\"44\" fill=\"#2a6cb0\" textLength=\"308\" lengthAdjust=\"spacingAndGlyphs\">Pharmacy</text></svg>\n        <p>Your health, our priority. Pharmacy, supplements and wellness care you can trust.</p>\n        <p style=\"margin-top:10px\">Old Namanga Rd, Kitengela, Kenya<br>Open 24 hours</p>\n      </div>\n      <div>\n        <h4>Explore</h4>\n        <ul>\n          <li><a href=\"/#shop\">Shop</a>\n      <a href=\"/#services\">Services</a></li>\n          <li><a href=\"/#about\">About us</a></li>\n          <li><a href=\"/#how\">How it works</a></li>\n          <li><a href=\"/#wellness\">Wellness</a></li>\n          <li><a href=\"/#faq\">FAQ</a></li>\n        </ul>\n      </div>\n      <div>\n        <h4>Connect</h4>\n        <ul>\n          <li><a href=\"tel:+254728251658\">0728 251658</a></li>\n          <li><a href=\"https://wa.me/254728251658\" target=\"_blank\" rel=\"noopener\">WhatsApp</a></li>\n          \n          \n          \n        </ul>\n      </div>\n    </div>\n    <div class=\"foot-bottom\">\n      <span>© __YEAR__ Zetchem Healthcare Pharmacy. All rights reserved.</span>\n      <span>Medicines are dispensed by licensed pharmacists. Please consult your doctor for medical advice.</span>\n    </div>\n  </div>\n</footer>";
const FAV = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='22' fill='%231e5fd0'/%3E%3Cpath d='M28 22v56h12V54h20v24h12V22H60v20H40V22z' fill='%23fff'/%3E%3C/svg%3E";
const IMG = 'https://res.cloudinary.com/apj0g71r/image/upload/c_pad,b_white,w_900,h_900,f_auto,q_auto/';

const BY_ID = new Map(PRODUCTS.map(p => [String(p[0]), p]));
const slugify = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const esc = s => String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const ld = o => JSON.stringify(o).replace(/</g, '\\u003c');
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);

function related(p) {
  const out = [], seen = new Set([p[0]]);
  const add = list => {
    for (const r of list) {
      if (out.length >= 6) break;
      if (!seen.has(r[0])) { seen.add(r[0]); out.push(r); }
    }
  };
  if (p[2]) add(PRODUCTS.filter(r => r[2] === p[2]));
  add(PRODUCTS.filter(r => r[3] === p[3]));
  return out;
}

function page(p) {
  const [id, name, brand, cat, price, img] = p;
  const url = SITE + '/products/' + id + '-' + slugify(name);
  const img900 = img ? IMG + img : '';
  const desc = clip('Buy ' + name + ' in Kenya from Zetchem Healthcare Pharmacy. Order on WhatsApp 0728 251658 or visit us in Kitengela.', 158);
  const productLd = Object.assign(
    { '@context': 'https://schema.org', '@type': 'Product', name, description: desc, sku: String(id), url, category: cat },
    img900 ? { image: [img900] } : {},
    brand ? { brand: { '@type': 'Brand', name: brand } } : {}
  );
  const crumbLd = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
    { '@type': 'ListItem', position: 2, name: 'Shop', item: SITE + '/#shop' },
    { '@type': 'ListItem', position: 3, name: name, item: url }
  ] };
  const waText = encodeURIComponent('Hello Zetchem Healthcare Pharmacy, I would like to order:\n\n• 1 × ' + name + '\n\nPlease confirm availability, price and delivery.');
  const rel = related(p).map(r => '<li><a href="/products/' + r[0] + '-' + slugify(r[1]) + '">' + esc(r[1]) + '</a></li>').join('');
  const title = esc(name) + ' – Price in Kenya | Zetchem Healthcare Pharmacy';

  return `<!doctype html>
<html lang="en-KE">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#0b2a5b">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en-KE" href="${url}">
<meta property="og:type" content="product">
<meta property="og:site_name" content="Zetchem Healthcare Pharmacy">
<meta property="og:title" content="${esc(name)} | Zetchem Healthcare Pharmacy">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="en_KE">
${img900 ? '<meta property="og:image" content="' + esc(img900) + '">' : '<meta property="og:image" content="' + SITE + '/og-image.png">'}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(name)}">
<meta name="twitter:description" content="${esc(desc)}">
<link rel="icon" href="${FAV}" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://res.cloudinary.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css">
<script type="application/ld+json">${ld(productLd)}</script>
<script type="application/ld+json">${ld(crumbLd)}</script>
</head>
<body>
<header class="pp-head"><div class="container pp-head-in">
  <a href="/" class="pp-logo" aria-label="Zetchem Healthcare Pharmacy home">${LOGO}</a>
  <nav aria-label="Main"><a href="/#shop">Shop</a><a href="/#services">Services</a><a href="/#about">About</a><a href="/#faq">FAQ</a></nav>
  <a class="btn btn-wa" href="https://wa.me/${WA}" target="_blank" rel="noopener">WhatsApp</a>
</div></header>
<main class="container pp-main">
  <nav class="pp-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/#shop">Shop</a> / <span>${esc(cat)}</span></nav>
  <div class="pp-grid">
    <div class="pp-img">${img900 ? '<img src="' + esc(img900) + '" alt="' + esc(name) + '" width="900" height="900">' : ''}</div>
    <div>
      <p class="pp-cat">${esc(cat)}</p>
      ${brand ? '<p class="pp-brand">' + esc(brand) + '</p>' : ''}
      <h1 class="pp-h1">${esc(name)}</h1>
      <div class="pp-actions">
        <a class="btn btn-wa" href="https://wa.me/${WA}?text=${waText}" target="_blank" rel="noopener">Order on WhatsApp</a>
        <a class="btn btn-call" href="tel:+${WA}">Call 0728 251658</a>
        <a class="btn btn-call" href="${esc(MAPS)}" target="_blank" rel="noopener">Get directions</a>
      </div>
      <p class="pp-note">Not sure this product suits you? Ask a pharmacist on WhatsApp before you buy. Our team confirms availability and delivery.</p>
      <p class="pp-note"><a href="/#shop" style="color:var(--blue-600);font-weight:600">← Back to the full shop</a></p>
    </div>
  </div>
  ${rel ? '<section class="pp-related" aria-labelledby="rel"><h2 id="rel">You may also like</h2><ul>' + rel + '</ul></section>' : ''}
</main>
${FOOT.replace('__YEAR__', String(new Date().getFullYear()))}
</body>
</html>`;
}

function notFound() {
  return `<!doctype html><html lang="en-KE"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Product not found | Zetchem Healthcare Pharmacy</title><link rel="stylesheet" href="/styles.css"></head>
<body><main class="container pp-main"><h1 class="pp-h1">We could not find that product</h1><p class="pp-note">Browse the full shop or ask our team on WhatsApp.</p>
<div class="pp-actions"><a class="btn btn-wa" href="/#shop">Browse the shop</a><a class="btn btn-call" href="https://wa.me/${WA}">WhatsApp us</a></div></main></body></html>`;
}

module.exports = (req, res) => {
  let slug = (req.query && req.query.slug) || '';
  if (!slug) {
    const pm = /\/products\/([^/?#]+)/.exec(req.url || '');
    slug = pm ? decodeURIComponent(pm[1]) : '';
  }
  slug = String(slug);
  const sm = /^(\d+)-/.exec(slug);
  const p = sm ? BY_ID.get(sm[1]) : null;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (!p) {
    res.statusCode = 404;
    return res.end(notFound());
  }
  const canonical = p[0] + '-' + slugify(p[1]);
  if (slug !== canonical) {
    res.statusCode = 301;
    res.setHeader('Location', '/products/' + canonical);
    return res.end();
  }
  res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
  res.statusCode = 200;
  return res.end(page(p));
};
