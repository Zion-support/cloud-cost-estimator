import { readFileSync, writeFileSync } from 'node:fs';

const data = JSON.parse(readFileSync(new URL('../locales.json', import.meta.url), 'utf8'));
const base = 'https://ziontechgroup.com/cloud-cost-estimator/';
const slug = lang => lang === 'en' ? '' : 'index-' + lang.toLowerCase() + '.html';
const esc = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const a = (href, label, attrs = '') => '<a href="' + href + '"' + attrs + '>' + esc(label) + '</a>';
const hub = 'https://ziontechgroup.com';
const net = [
  '', '/green-cloud-picker/', '/llm-cost-optimizer/', '/ai-vendor-comparator/',
  '/rto-rpo-planner/', '/roi-calculator/', '/cloud-services/',
];
const lower = [
  '/zion-ai-quote-builder/', '/zion-ai-ticket-triage/', '/zion-ai-spare-parts-matcher/',
  '/zion-ai-field-dispatch-optimizer/', '/zion-ai-rma-tracker/', '/zion-ai-agent-marketplace/',
  '/zion-app-network/', '/en/plans/', '/discovery/',
];
const style = ' style="color:#4da6ff;text-decoration:none"';

function render(lang, x) {
  const costReview = hub + '/terraform-cost-guard/cost-review' + (lang === 'en' ? '' : '-' + lang.toLowerCase()) + '.html#cost-example';
  const body = [
    '<!doctype html>',
    '<html lang="' + lang + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
    '<title>' + esc(x.heading) + ' | Zion Tech Group</title>',
    '<meta name="description" content="' + esc(x.description) + '">',
    '<link rel="canonical" href="' + base + slug(lang) + '">',
    ...Object.keys(data).map(key => '<link rel="alternate" hreflang="' + key + '" href="' + base + slug(key) + '">'),
    '<link rel="alternate" hreflang="x-default" href="' + base + '">',
    '<link rel="stylesheet" href="./estimator.css"><script type="module" src="./estimator.mjs"></script>',
    '</head><body><main class="wrap">',
    a(hub, 'Zion Tech Group', ' class="brand"'),
    '<nav class="language-switch" aria-label="' + esc(x.languages) + '">',
    ...Object.entries(data).map(([key, copy]) => a('./' + slug(key) + '#estimator-title', copy.name,
      ' lang="' + key + '" hreflang="' + key + '"' + (key === lang ? ' aria-current="page"' : ''))),
    '</nav>',
    '<h1 id="estimator-title" tabindex="-1">☁️ ' + esc(x.heading) + '</h1>',
    '<p style="color:#aab6d0">' + esc(x.intro) + ' ' + a(hub, 'Zion Tech Group') + '.</p>',
    '<p id="estimate-assumptions">' + esc(x.assumptions) + '</p>',
    ...[['v', 8], ['m', 32], ['h', 730]].map(([id,value],i) =>
      '<label for="' + id + '">' + esc(x.labels[i]) + '</label><input id="' + id + '" type="number" value="' + value + '">'),
    '<label for="c">' + esc(x.labels[3]) + '</label><select id="c">',
    ...['1', '0.72', '0.55', '0.35'].map((value, i) => '<option value="' + value + '">' + esc(x.options[i]) + '</option>'),
    '</select><button id="estimate" type="button" aria-describedby="estimate-assumptions">' + esc(x.estimate) + '</button>',
    '<div id="res" role="status" aria-live="polite"></div>',
    '<p id="hours-comparison">' + esc(x.hoursComparison) + '</p>',
    '<p>' + a(costReview, x.terraformLink, ' id="terraform-review-link" lang="' + lang + '" hreflang="' + lang + '" aria-describedby="hours-comparison"') + '</p>',
    '<section class="net"><h2>' + esc(x.net) + '</h2><ul>',
    ...net.map((url, i) => {
      const localizedPlanner = url === '/rto-rpo-planner/' && lang !== 'en';
      const localizedGreen = url === '/green-cloud-picker/' && lang !== 'en';
      const localizedLlm = url === '/llm-cost-optimizer/' && lang !== 'en';
      const localizedVendor = url === '/ai-vendor-comparator/' && lang !== 'en';
      const localized = localizedPlanner || localizedGreen || localizedLlm || localizedVendor;
      const fragment = localizedPlanner ? '#planner-title' : localizedLlm ? '#cost-comparison' : '';
      const localePath = localizedVendor ? (lang === 'pt-BR' ? 'pt' : lang) + '/' : localized ? slug(lang) : '';
      const href = hub + url + localePath + fragment;
      const props = localized ? ' hreflang="' + lang + '"' : '';
      return '<li>' + a(href, x.netLinks[i], props) + '</li>';
    }),
    '</ul><p>' + esc(x.contact) + ' ' + a(hub + '/contact/', x.talk) + '</p></section>',
    '<p style="color:#8793ac;margin-top:30px">© 2026 Zion Tech Group · ' + esc(x.baseline) + '</p>',
    '</main><section style="padding:40px 6vw;border-top:1px solid #1c2540;text-align:center">',
    '<h2 style="color:#4da6ff;font-size:1.2rem">' + esc(x.part) + '</h2>',
    '<p style="color:#9fb0d0;margin-top:8px">' + esc(x.explore) + '</p>',
    '<p style="margin-top:10px;font-size:.92rem">' + lower.slice(0, 7).map((url,i) => {
      const directory = url === '/zion-app-network/';
      const href = directory ? url + 'directory-' + (lang === 'pt-BR' ? 'pt' : lang) + '.html' : url;
      const attrs = directory ? style + ' hreflang="' + lang + '"' : style;
      return a(hub + href, x.lowerLinks[i], attrs);
    }).join(' · ') + '</p>',
    '<p style="margin-top:14px">' + [
      // Plans are published in English and Brazilian Portuguese only.
      a(hub + (lang === 'pt-BR' ? '/plans/' : lower[7]), x.lowerLinks[7],
        ' style="color:#4da6ff"' + (lang === 'en' ? '' : ' hreflang="' + (lang === 'pt-BR' ? lang : 'en') + '"')),
      a(hub + '/' + (lang === 'pt-BR' ? 'pt' : lang) + lower[8] + '#dq', x.lowerLinks[8],
        ' style="color:#4da6ff" lang="' + lang + '" hreflang="' + lang + '"'),
      a(hub + '/', 'ziontechgroup.com'),
    ].join(' · ') + '</p></section>',
    '<script type="application/json" id="result-copy">' + JSON.stringify(x.result).replace(/</g, '\\u003c') + '</script>',
    '</body></html>',
    '',
  ];
  return body.join('\n');
}

for (const [lang, copy] of Object.entries(data)) {
  const file = new URL('../' + (slug(lang) || 'index.html'), import.meta.url);
  const page = render(lang, copy);
  if (process.argv.includes('--check')) {
    if (readFileSync(file, 'utf8') !== page) throw Error('Outdated locale: ' + lang);
  } else writeFileSync(file, page);
}
