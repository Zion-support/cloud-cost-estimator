import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { estimateRows } from '../estimator.mjs';

const data = JSON.parse(readFileSync(new URL('../locales.json', import.meta.url), 'utf8'));
const localeFiles = {
  en: 'index.html', 'pt-BR': 'index-pt-br.html', es: 'index-es.html', fr: 'index-fr.html', de: 'index-de.html',
};

test('live example keeps the same amounts and models under all commitments', () => {
  const exact = [
    [1, [234,304,340,22336]], [0.72,[168,219,245,22336]],
    [0.55,[128,167,187,22336]], [0.35,[82,106,119,22336]],
  ];
  for (const [commitment, expected] of exact) {
    const rows = estimateRows(8, 32, 730, commitment);
    assert.deepEqual(rows.map(row => row.model), [2,0,1,3]);
    assert.deepEqual(rows.map(row => Number(row.cost.toFixed(0))), expected);
  }
  assert.deepEqual(estimateRows(0, 0, 0, 1).map(row => [row.model,row.cost]), [[0,0],[1,0],[2,5],[3,8]]);
  const rows=estimateRows(2, 4, 100, 1);
  assert.deepEqual(rows.map(row => [row.model,Number(row.cost.toFixed(0))]), [[0,9],[1,10],[2,12],[3,96]]);
});

test('five independent pages keep all controls/defaults without a form', () => {
  assert.deepEqual(Object.keys(data), Object.keys(localeFiles));
  for (const [lang,file] of Object.entries(localeFiles)) {
    const html = readFileSync(new URL('../'+file, import.meta.url), 'utf8');
    const x=data[lang];
    assert.ok(html.includes('<html lang="'+lang+'">'));
    assert.ok(html.includes('<title>'+x.heading+' | Zion Tech Group</title>'));
    assert.equal((html.match(/rel="alternate" hreflang=/g) || []).length, 6);
    assert.equal((html.match(/aria-current="page"/g) || []).length, 1);
    assert.equal((html.match(/<form\b/g) || []).length, 0);
    assert.equal((html.match(/<label for=/g) || []).length, 4);
    for (const [id,value] of [['v','8'],['m','32'],['h','730']]) {
      assert.ok(html.includes('<input id="'+id+'" type="number" value="'+value+'">'));
    }
    assert.equal(x.labels.length,4);
    assert.equal(x.options.length,4);
    assert.equal(x.result.length,8);
    assert.equal(x.netLinks.length,7);
    assert.equal(x.lowerLinks.length,9);
    assert.ok(Object.values(x).flat().every(v => typeof v==='string' && v.trim()));
  }
  for (const field of ['heading','description','intro','languages','contact','baseline']) {
    assert.equal(new Set(Object.values(data).map(copy => copy[field])).size, 5, field);
  }
});

test('the original 20 app links retain order, with verified recovery, Green picker, LLM, Vendor Comparator, Directory and Discovery targets', () => {
  const original = [
    "https://ziontechgroup.com",
    "https://ziontechgroup.com",
    "https://ziontechgroup.com",
    "https://ziontechgroup.com/green-cloud-picker/",
    "https://ziontechgroup.com/llm-cost-optimizer/",
    "https://ziontechgroup.com/ai-vendor-comparator/",
    "https://ziontechgroup.com/rto-rpo-planner/",
    "https://ziontechgroup.com/roi-calculator/",
    "https://ziontechgroup.com/cloud-services/",
    "https://ziontechgroup.com/contact/",
    "https://ziontechgroup.com/zion-ai-quote-builder/",
    "https://ziontechgroup.com/zion-ai-ticket-triage/",
    "https://ziontechgroup.com/zion-ai-spare-parts-matcher/",
    "https://ziontechgroup.com/zion-ai-field-dispatch-optimizer/",
    "https://ziontechgroup.com/zion-ai-rma-tracker/",
    "https://ziontechgroup.com/zion-ai-agent-marketplace/",
    "https://ziontechgroup.com/zion-app-network/",
    "https://ziontechgroup.com/en/plans/",
    "https://ziontechgroup.com/discovery/",
    "https://ziontechgroup.com/"
  ];
  const greenRoot = 'https://ziontechgroup.com/green-cloud-picker/';
  const recoveryRoot = 'https://ziontechgroup.com/rto-rpo-planner/';
  const llmRoot = 'https://ziontechgroup.com/llm-cost-optimizer/';
  const vendorRoot = 'https://ziontechgroup.com/ai-vendor-comparator/';
  const vendorFolders = {'pt-BR':'pt/',es:'es/',fr:'fr/',de:'de/'};
  const directoryRoot = 'https://ziontechgroup.com/zion-app-network/';
  const directoryFiles = {'en':'directory-en.html','pt-BR':'directory-pt.html','es':'directory-es.html','fr':'directory-fr.html','de':'directory-de.html'};
  const discoveryRoot = 'https://ziontechgroup.com/discovery/';
  const discoveryPaths = {en:'/en/discovery/#dq','pt-BR':'/pt/discovery/#dq',es:'/es/discovery/#dq',fr:'/fr/discovery/#dq',de:'/de/discovery/#dq'};
  const discoveryTarget = lang => 'https://ziontechgroup.com'+discoveryPaths[lang];
  for (const [lang,file] of Object.entries(localeFiles)) {
    const html = readFileSync(new URL('../'+file, import.meta.url), 'utf8');
    const expected = original.map(href => {
      if (href === directoryRoot) return directoryRoot + directoryFiles[lang];
      if (href === discoveryRoot) return discoveryTarget(lang);
      if (href === 'https://ziontechgroup.com/en/plans/' && lang === 'pt-BR') return 'https://ziontechgroup.com/plans/';
      if (lang === 'en') return href;
      if (href === recoveryRoot) return href + file + '#planner-title';
      if (href === greenRoot) return href + file;
      if (href === llmRoot) return href + file + '#cost-comparison';
      if (href === vendorRoot) return href + vendorFolders[lang];
      return href;
    });
    assert.deepEqual([...html.matchAll(/<a href="(https:[^"]+)"/g)].map(match=>match[1]), expected, lang);
    const suffix = lang === 'en' ? '"' : file + '#planner-title" hreflang="' + lang + '"';
    assert.ok(html.includes('<a href="' + recoveryRoot + suffix), lang);
    const greenSuffix = lang === 'en' ? '"' : file + '" hreflang="' + lang + '"';
    assert.ok(html.includes('<a href="' + greenRoot + greenSuffix), lang);
    const llmSuffix = lang === 'en' ? '"' : file + '#cost-comparison" hreflang="' + lang + '"';
    assert.ok(html.includes('<a href="' + llmRoot + llmSuffix), lang);
    const vendorSuffix = lang === 'en' ? '"' : vendorFolders[lang] + '" hreflang="' + lang + '"';
    assert.ok(html.includes('<a href="' + vendorRoot + vendorSuffix + '>' + data[lang].netLinks[3] + '</a>'),lang);
    assert.ok(html.includes('<a href="' + directoryRoot + directoryFiles[lang] + '" style="color:#4da6ff;text-decoration:none" hreflang="' + lang + '"'), lang);
    const discoveryAttrs = ' style="color:#4da6ff" lang="'+lang+'" hreflang="'+lang+'"';
    assert.ok(html.includes('<a href="'+discoveryTarget(lang)+'"'+discoveryAttrs+'>'),lang);
  }
});

test('Plans footer links preserve native language or explicitly disclose English', () => {
  const expected = {
    en:['/en/plans/', '', 'Plans &amp; Pricing'],
    'pt-BR':['/plans/', ' hreflang="pt-BR"', 'Planos e preços'],
    es:['/en/plans/', ' hreflang="en"', 'Planes y precios (en inglés)'],
    fr:['/en/plans/', ' hreflang="en"', 'Offres et tarifs (en anglais)'],
    de:['/en/plans/', ' hreflang="en"', 'Tarife und Preise (auf Englisch)']
  };
  for(const [lang,file] of Object.entries(localeFiles)) {
    const html = readFileSync(new URL('../'+file, import.meta.url), 'utf8');
    const matches = [...html.matchAll(/<a href="https:\/\/ziontechgroup\.com(\/(?:en\/)?plans\/)" style="color:#4da6ff"([^>]*)>([^<]+)<\/a>/g)];
    assert.deepEqual(matches.map(([,href,attrs,label]) => [href,attrs,label]), [expected[lang]], lang);
  }
});


test('README describes the illustrative calculator and all five free native Discovery links', () => {
  const readme=readFileSync(new URL('../README.md',import.meta.url),'utf8');
  assert.match(readme,/fixed illustrative USD rates, not live provider/);
  assert.match(readme,/does not perform rightsizing/);
  assert.doesNotMatch(readme,/Discovery \$99|Exportable estimates|Region and commitment \(RI/);
  for(const lang of ['en','pt','es','fr','de']) assert.ok(readme.includes('https://ziontechgroup.com/'+lang+'/discovery/#dq'));
});

const assumptionsContract = {
  "en": [
    "The estimate uses fixed example USD rates and simplified assumptions. Container runtime is capped at 400 hours in this model, with a $5 minimum before the commitment factor; functions have an $8 minimum and no commitment factor. The factor applies to VM, Kubernetes and containers only. Storage, network transfer, licensing, operations and taxes are not modeled. Validate actual billing units, workload and requirements before choosing.",
    "← lowest modeled estimate",
    "The lowest displayed estimate depends on the assumptions, not a universal winner. It is not a provider quote, a complete cost or a deployment recommendation."
  ],
  "pt-BR": [
    "A estimativa usa tarifas ilustrativas fixas em dólares americanos e premissas simplificadas. Neste modelo, a execução de contêineres é limitada a 400 horas, com mínimo de US$ 5 antes do fator de contratação; as funções têm mínimo de US$ 8 e não recebem esse fator. O fator se aplica apenas a VMs, Kubernetes e contêineres. Armazenamento, transferência de rede, licenças, operações e tributos não são modelados. Valide as unidades de cobrança reais, a carga de trabalho e os requisitos antes de escolher.",
    "← menor estimativa modelada",
    "A menor estimativa exibida depende das premissas, não de um vencedor universal. Não é cotação de fornecedor, custo completo nem recomendação de implantação."
  ],
  "es": [
    "La estimación usa tarifas ilustrativas fijas en dólares estadounidenses y supuestos simplificados. En este modelo, la ejecución de contenedores se limita a 400 horas, con un mínimo de USD 5 antes del factor de contratación; las funciones tienen un mínimo de USD 8 y no reciben ese factor. El factor solo se aplica a VM, Kubernetes y contenedores. No se modelan almacenamiento, transferencia de red, licencias, operaciones ni impuestos. Valide las unidades de facturación reales, la carga de trabajo y los requisitos antes de elegir.",
    "← menor estimación modelada",
    "La menor estimación mostrada depende de los supuestos, no de un ganador universal. No es una cotización de proveedor, un coste completo ni una recomendación de despliegue."
  ],
  "fr": [
    "L’estimation utilise des tarifs illustratifs fixes en dollars américains et des hypothèses simplifiées. Dans ce modèle, le temps d’exécution des conteneurs est plafonné à 400 heures, avec un minimum de 5 USD avant le facteur d’engagement ; les fonctions ont un minimum de 8 USD et ne bénéficient pas de ce facteur. Ce facteur ne s’applique qu’aux VM, à Kubernetes et aux conteneurs. Le stockage, les transferts réseau, les licences, l’exploitation et les taxes ne sont pas modélisés. Vérifiez les unités de facturation réelles, la charge et les exigences avant de choisir.",
    "← estimation modélisée la plus basse",
    "L’estimation affichée la plus basse dépend des hypothèses, pas d’une solution toujours gagnante. Ce n’est ni un devis fournisseur, ni un coût complet, ni une recommandation de déploiement."
  ],
  "de": [
    "Die Schätzung verwendet feste beispielhafte US-Dollar-Tarife und vereinfachte Annahmen. Die Laufzeit der Container ist in diesem Modell auf 400 Stunden begrenzt, mit einem Mindestbetrag von 5 USD vor Anwendung des Bindungsfaktors; Funktionen haben einen Mindestbetrag von 8 USD und keinen Bindungsfaktor. Der Faktor gilt nur für VMs, Kubernetes und Container. Speicher, Netzwerkübertragung, Lizenzen, Betrieb und Steuern werden nicht modelliert. Prüfen Sie vor der Auswahl die tatsächlichen Abrechnungseinheiten, die Arbeitslast und Anforderungen.",
    "← niedrigste modellierte Schätzung",
    "Die niedrigste angezeigte Schätzung hängt von den Annahmen ab; es gibt keinen allgemeinen Gewinner. Sie ist weder ein Anbieterangebot noch eine vollständige Kostenermittlung oder eine Bereitstellungsempfehlung."
  ]
};

test('visible model assumptions and result copy do not promise a universal winner', () => {
  for (const [lang,file] of Object.entries(localeFiles)) {
    const [note,badge,context]=assumptionsContract[lang];
    const html=readFileSync(new URL('../'+file,import.meta.url),'utf8');
    assert.equal(data[lang].assumptions,note,lang);
    assert.deepEqual(data[lang].result.slice(6),[badge,context],lang);
    assert.equal(html.split('<p id="estimate-assumptions">'+note+'</p>').length,2,lang);
    assert.ok(html.includes('id="estimate" type="button" aria-describedby="estimate-assumptions"'),lang);
    const json=html.match(/<script type="application\/json" id="result-copy">([\s\S]*?)<\/script>/)?.[1];
    assert.deepEqual(JSON.parse(json).slice(6),[badge,context],lang);
  }
  // Counterexamples to the old always-on/bursty winner claim are already in the preserved model.
  assert.equal(estimateRows(8,32,730,0.72)[0].model,2);
  assert.equal(estimateRows(2,4,100,1)[0].model,0);
});
