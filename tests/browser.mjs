import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const data = JSON.parse(readFileSync(new URL('../locales.json',import.meta.url),'utf8'));
const home = 'https://ziontechgroup.com/cloud-cost-estimator/';
const suffix = key => key === 'en' ? '' : 'index-' + key.toLowerCase() + '.html';
const langs = Object.keys(data);
const greenHome = 'https://ziontechgroup.com/green-cloud-picker/';
const greenUrl = lang => greenHome + suffix(lang);
const recoveryHome = 'https://ziontechgroup.com/rto-rpo-planner/';
const recoveryUrl = lang => recoveryHome + (lang === 'en' ? '' : suffix(lang) + '#planner-title');
const llmHome = 'https://ziontechgroup.com/llm-cost-optimizer/';
const llmUrl = lang => llmHome + (lang === 'en' ? '' : suffix(lang) + '#cost-comparison');
const localeCode = {'en':'en','pt-BR':'pt','es':'es','fr':'fr','de':'de'};
const vendorHome = 'https://ziontechgroup.com/ai-vendor-comparator/';
const vendorUrl = lang => vendorHome + (lang==='en'?'':localeCode[lang]+'/');
const network = 'https://ziontechgroup.com/zion-app-network/';
const finderUrl = lang => network+'projects-'+localeCode[lang]+'.html#p-cloud-cost-estimator';
const directoryUrl = lang => network+'directory-'+localeCode[lang]+'.html';
const readinessUrl = lang => 'https://ziontechgroup.com/ai-readiness-assessment/' + suffix(lang);
const discoveryPath = {en:'/en/discovery/#dq','pt-BR':'/pt/discovery/#dq',es:'/es/discovery/#dq',fr:'/fr/discovery/#dq',de:'/de/discovery/#dq'};
const discoveryUrl = lang => 'https://ziontechgroup.com' + discoveryPath[lang];
const plansUrlFor = lang => 'https://ziontechgroup.com' + (lang === 'pt-BR' ? '/plans/' : '/en/plans/');
const plansLang = lang => lang === 'pt-BR' ? 'pt-BR' : 'en';
const mime = new Map([['estimator.css','text/css'],['estimator.mjs','text/javascript']]);
for (const lang of langs) mime.set(suffix(lang) || 'index.html','text/html');
const pages = new Map([...mime].map(([key,type]) => [key,{
  type, text: readFileSync(new URL('../'+key,import.meta.url),'utf8'),
}]));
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
const hoursContract = {
  "en": {
    "href": "https://ziontechgroup.com/terraform-cost-guard/cost-review.html#cost-example",
    "note": "Fictional comparison: with 8 vCPUs, 32 GB RAM and on-demand pricing, 730 hours gives USD 304 for VMs and USD 234 for containers. At 400 hours, VMs show USD 166 and containers still show USD 234 because the model already caps container runtime at 400 hours. This is a model effect, not measured savings or equivalent performance. Compare a real change using the same billing units, period and region; no spending or deployment is authorized.",
    "label": "Review a before-and-after Terraform cost example"
  },
  "pt-BR": {
    "href": "https://ziontechgroup.com/terraform-cost-guard/cost-review-pt-br.html#cost-example",
    "note": "Comparação fictícia: com 8 vCPUs, 32 GB de RAM e preços sob demanda, 730 horas resultam em US$ 304 para VMs e US$ 234 para contêineres. Com 400 horas, as VMs mostram US$ 166 e os contêineres continuam em US$ 234 porque o modelo já limita sua execução a 400 horas. É um efeito do modelo, não economia medida nem desempenho equivalente. Compare uma mudança real com as mesmas unidades de cobrança, período e região; nenhum gasto ou implantação é autorizado.",
    "label": "Confira um exemplo de custo Terraform antes e depois"
  },
  "es": {
    "href": "https://ziontechgroup.com/terraform-cost-guard/cost-review-es.html#cost-example",
    "note": "Comparación ficticia: con 8 vCPU, 32 GB de RAM y precios bajo demanda, 730 horas dan 304 USD para las VM y 234 USD para los contenedores. Con 400 horas, las VM muestran 166 USD y los contenedores siguen en 234 USD porque el modelo ya limita su ejecución a 400 horas. Es un efecto del modelo, no un ahorro medido ni un rendimiento equivalente. Compara un cambio real con las mismas unidades de facturación, periodo y región; no se autoriza ningún gasto ni despliegue.",
    "label": "Consulta un ejemplo de coste Terraform antes y después"
  },
  "fr": {
    "href": "https://ziontechgroup.com/terraform-cost-guard/cost-review-fr.html#cost-example",
    "note": "Comparaison fictive : avec 8 vCPU, 32 Go de RAM et des tarifs à la demande, 730 heures donnent 304 USD pour les VM et 234 USD pour les conteneurs. À 400 heures, les VM affichent 166 USD et les conteneurs restent à 234 USD car le modèle plafonne déjà leur exécution à 400 heures. C’est un effet du modèle, non une économie mesurée ni une performance équivalente. Comparez une modification réelle avec les mêmes unités de facturation, la même période et la même région ; aucune dépense ni aucun déploiement n’est autorisé.",
    "label": "Consulter un exemple de coût Terraform avant et après"
  },
  "de": {
    "href": "https://ziontechgroup.com/terraform-cost-guard/cost-review-de.html#cost-example",
    "note": "Fiktiver Vergleich: Bei 8 vCPUs, 32 GB RAM und On-Demand-Preisen ergeben 730 Stunden 304 USD für VMs und 234 USD für Container. Bei 400 Stunden zeigen VMs 166 USD und Container weiterhin 234 USD, weil das Modell ihre Laufzeit bereits auf 400 Stunden begrenzt. Das ist ein Modelleffekt, keine gemessene Einsparung oder gleichwertige Leistung. Vergleichen Sie eine reale Änderung mit denselben Abrechnungseinheiten, demselben Zeitraum und derselben Region; Ausgaben oder die Bereitstellung sind nicht genehmigt.",
    "label": "Terraform-Kostenbeispiel vor und nach einer Änderung ansehen"
  }
};

const exact = [['1',[234,304,340,22336]],['0.72',[168,219,245,22336]],['0.55',[128,167,187,22336]],['0.35',[82,106,119,22336]]];

const browser = await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE});
try {
  for (const width of [390,1366]) for (const lang of langs) {
    const page = await browser.newPage({viewport:{width,height:720}});
    const requests = [];
    const errors = [];
    page.on('request', q => requests.push([q.method(),q.url()]));
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', route => {
      const url = route.request().url();
      const recovery = langs.find(lang => url === recoveryUrl(lang).split('#')[0]);
      if (recovery && route.request().method() === 'GET') {
        // The recovery planner belongs to its own release. Stub only this known
        // route and heading; Chromium must follow the actual native anchor.
        return route.fulfill({contentType:'text/html;charset=utf-8',
          body:'<!doctype html><html lang="'+recovery+'"><main><h1 id="planner-title" tabindex="-1">Recovery planner fixture</h1></main></html>'});
      }
      const green = langs.find(lang => url === greenUrl(lang));
      if (green && route.request().method() === 'GET') {
        // Only resolve the published Green routes; the fixture must not invent
        // a focus fragment or tabindex that the deployed app does not have.
        return route.fulfill({contentType:'text/html;charset=utf-8',
          body:'<!doctype html><html lang="'+green+'"><main><h1>Green Cloud Picker fixture</h1></main></html>'});
      }
      const llm = langs.find(lang => url === llmUrl(lang).split('#')[0]);
      if (llm && route.request().method() === 'GET') {
        // The separate app publishes this native keyboard destination in every locale.
        return route.fulfill({contentType:'text/html;charset=utf-8',
          body:'<!doctype html><html lang="'+llm+'"><main><h1>LLM Cost Optimizer fixture</h1><h2 id="cost-comparison" tabindex="-1">Compare</h2></main></html>'});
      }
      const vendor = langs.find(lang => url === vendorUrl(lang));
      if (vendor && route.request().method() === 'GET') {
        return route.fulfill({contentType:'text/html;charset=utf-8',
          body:'<!doctype html><html lang="'+vendor+'"><head><link rel="canonical" href="'+url+'"></head><main><h1>Vendor comparator fixture</h1></main></html>'});
      }
      if (url === hoursContract[lang].href.split('#')[0] && route.request().method()==='GET') {
        return route.fulfill({contentType:'text/html;charset=utf-8',
          body:'<!doctype html><html lang="'+lang+'"><head><link rel="canonical" href="'+url+'"></head><main><h2 id="cost-example" tabindex="-1">Cost review fixture</h2><table><tbody><tr><td>4</td><td>25</td><td>100</td></tr><tr><td>5</td><td>25</td><td>125</td></tr></tbody></table><a id="cost-estimator-link" href="'+home+suffix(lang)+'#estimator-title">Return to estimator</a></main></html>'});
      }
      if (url === finderUrl(lang).split('#')[0] && route.request().method()==='GET') {
        return route.fulfill({contentType:'text/html;charset=utf-8',
          body:'<!doctype html><html lang="'+lang+'"><main><article id="p-cloud-cost-estimator" tabindex="-1"><a id="open-estimator" href="'+home+suffix(lang)+'#estimator-title">Estimator fixture</a></article></main></html>'});
      }
      if (url === directoryUrl(lang) && route.request().method()==='GET') {
        return route.fulfill({contentType:'text/html;charset=utf-8',
          body:'<!doctype html><html lang="'+lang+'"><head><link rel="canonical" href="'+url+'"></head><main><h1>Directory fixture</h1><a id="return-estimator" href="'+home+suffix(lang)+'#estimator-title">Estimator fixture</a></main></html>'});
      }
      if (url === readinessUrl(lang) && route.request().method()==='GET') {
        // Match the observed entry: the original readiness English link has no fragment.
        const next = home+suffix(lang)+(lang==='en'?'':'#estimator-title');
        return route.fulfill({contentType:'text/html;charset=utf-8',
          body:'<!doctype html><html lang="'+lang+'"><main><h1>Readiness entry fixture</h1><a id="cloud-from-readiness" href="'+next+'">Estimate monthly cost</a></main></html>'});
      }
      if (url === plansUrlFor(lang) && route.request().method()==='GET') {
        return route.fulfill({contentType:'text/html;charset=utf-8',
          body:'<!doctype html><html lang="'+plansLang(lang)+'"><head><link rel="canonical" href="'+url+'"></head><main><h1>Plans fixture</h1></main></html>'});
      }
      if (url === discoveryUrl(lang).split('#')[0] && route.request().method()==='GET') {
        return route.fulfill({contentType:'text/html;charset=utf-8',
          body:'<!doctype html><html lang="'+lang+'"><head><link rel="canonical" href="'+url+'"></head><main><h1>Discovery destination fixture</h1><section id="dq">Free questionnaire</section></main></html>'});
      }
      const file = url.startsWith(home) ? url.slice(home.length) || 'index.html' : '';
      const details = pages.get(file);
      if (!details || route.request().method() !== 'GET') return route.abort();
      return route.fulfill({contentType:details.type+';charset=utf-8',body:details.text});
    });
    try {
      const next = langs[(langs.indexOf(lang) + 1) % langs.length];
      const response = await page.goto(home+suffix(lang)+'#estimator-title');
      assert.equal(response.status(),200);
      const x=data[lang];
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
      assert.equal(await page.title(), x.heading+' | Zion Tech Group');
      assert.equal(await page.locator('meta[name=description]').getAttribute('content'), x.description);
      assert.equal(await page.locator('nav[aria-label]').getAttribute('aria-label'), x.languages);
      assert.equal(await page.locator(':focus').getAttribute('id'),'estimator-title');
      assert.equal(await page.locator('nav [aria-current=page]').getAttribute('hreflang'),lang);
      assert.equal(await page.locator('nav a[hreflang]').count(),5);
      assert.equal(await page.locator('form').count(),0);
      assert.equal(await page.locator('#res').getAttribute('role'),'status');
      const [note,badge,context]=assumptionsContract[lang];
      assert.equal(await page.locator('#estimate-assumptions').innerText(),note);
      assert.equal(await page.locator('#estimate').getAttribute('aria-describedby'),'estimate-assumptions');
      for (let i=0;i<4;i++) assert.equal(await page.getByLabel(x.labels[i],{exact:true}).count(),1);
      assert.deepEqual(await page.locator('select option').allTextContents(), x.options);
      for (const [value,nums] of exact) {
        await page.getByLabel(x.labels[3],{exact:true}).selectOption(value);
        await page.locator('#c').press('Tab');
        assert.equal(await page.locator(':focus').getAttribute('id'),'estimate');
        await page.keyboard.press('Enter');
        await page.locator('#res tbody tr').first().waitFor({state:'visible'});
        assert.deepEqual(await page.locator('#res th').allTextContents(),x.result.slice(0,2));
        assert.equal(await page.locator('#res tr b').innerText(),x.result[6]);
        assert.equal(await page.locator('#res p').innerText(),x.result[7]);
        assert.equal(await page.locator('#res tr b').innerText(),badge);
        assert.equal(await page.locator('#res p').innerText(),context);
        assert.equal(await page.locator('#estimate-assumptions').innerText(),note);
        const currency = new Intl.NumberFormat(lang,{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:0});
        assert.deepEqual(await page.locator('#res tbody tr td:nth-child(2)').allTextContents(),nums.map(n=>currency.format(n)));
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
      }
      const nav = page.locator('nav a[hreflang="'+next+'"]');
      await Promise.all([page.waitForURL(home+suffix(next)+'#estimator-title'),nav.press('Enter')]);
      assert.equal(await page.locator('html').getAttribute('lang'),next);
      assert.equal(await page.locator(':focus').getAttribute('id'),'estimator-title');
      assert.deepEqual(errors,[]);
      assert.ok(requests.every(([method,url])=>method==='GET'&&url.startsWith(home)));
      const links = page.locator('.net ul a');
      const planner = links.nth(4);
      const expected = recoveryUrl(next);
      assert.equal(await links.count(),7);
      assert.equal(await planner.getAttribute('href'),expected);
      assert.equal(await planner.getAttribute('hreflang'),next === 'en' ? null : next);
      await links.nth(3).press('Tab');
      assert.equal(await page.locator(':focus').getAttribute('href'),expected);
      await Promise.all([page.waitForURL(expected),page.keyboard.press('Enter')]);
      assert.equal(await page.locator('html').getAttribute('lang'),next);
      if (next !== 'en') assert.equal(await page.locator(':focus').getAttribute('id'),'planner-title');
      assert.deepEqual(errors,[]);
      assert.equal(requests.filter(([method,url])=>method==='GET'&&url===expected.split('#')[0]).length,1);
      assert.ok(requests.every(([method,url])=>method==='GET'&&(url.startsWith(home)||url===expected.split('#')[0])));
      await page.goto(home+suffix(next)+'#estimator-title');
      const green = links.nth(1);
      const expectedGreen = greenUrl(next);
      assert.equal(await green.getAttribute('href'),expectedGreen);
      assert.equal(await green.getAttribute('hreflang'),next === 'en' ? null : next);
      await links.nth(0).press('Tab');
      assert.equal(await page.locator(':focus').getAttribute('href'),expectedGreen);
      await Promise.all([page.waitForURL(expectedGreen),page.keyboard.press('Enter')]);
      assert.equal(await page.locator('html').getAttribute('lang'),next);
      assert.equal(await page.locator('h1').getAttribute('tabindex'),null);
      assert.equal(requests.filter(([method,url])=>method==='GET'&&url===expectedGreen).length,1);
      assert.ok(requests.every(([method,url])=>method==='GET'&&(url.startsWith(home)||url===expected.split('#')[0]||url===expectedGreen)));
      assert.deepEqual(errors,[]);
      await page.goto(home+suffix(next)+'#estimator-title');
      const llm = links.nth(2);
      const expectedLlm = llmUrl(next);
      assert.equal(await llm.getAttribute('href'),expectedLlm);
      assert.equal(await llm.getAttribute('hreflang'),next === 'en' ? null : next);
      await links.nth(1).press('Tab');
      assert.equal(await page.locator(':focus').getAttribute('href'),expectedLlm);
      await Promise.all([page.waitForURL(expectedLlm),page.keyboard.press('Enter')]);
      assert.equal(await page.locator('html').getAttribute('lang'),next);
      if (next !== 'en') await page.locator('#cost-comparison:focus').waitFor({state:'visible'});
      assert.equal(requests.filter(([method,url])=>method==='GET'&&url===expectedLlm.split('#')[0]).length,1);
      assert.ok(requests.every(([method,url])=>method==='GET'&&(url.startsWith(home)||
        url===expected.split('#')[0]||url===expectedGreen||url===expectedLlm.split('#')[0])));
      assert.deepEqual(errors,[]);
      console.log(lang+' '+width+'px: four commitments, native locale focus, no submission; '+next+' recovery, Green and LLM routes verified');
      const requestsBeforeVendor = requests.length;
      await page.goto(home+suffix(next)+'#estimator-title');
      const vendor = links.nth(3);
      const expectedVendor = vendorUrl(next);
      assert.equal(await vendor.innerText(),data[next].netLinks[3]);
      assert.equal(await vendor.getAttribute('href'),expectedVendor);
      assert.equal(await vendor.getAttribute('hreflang'),next==='en'?null:next);
      await links.nth(2).press('Tab');
      assert.equal(await page.locator(':focus').getAttribute('href'),expectedVendor);
      await Promise.all([page.waitForURL(expectedVendor),page.keyboard.press('Enter')]);
      assert.equal(await page.locator('html').getAttribute('lang'),next);
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),expectedVendor);
      assert.ok(requests.slice(requestsBeforeVendor).every(([method,url])=>method==='GET'&&(url.startsWith(home)||url===expectedVendor)));
      assert.deepEqual(errors,[]);
      console.log(next+' '+width+'px: native Vendor Comparator link and destination verified');
      const requestsBeforeFinder = requests.length;
      const finder = finderUrl(lang);
      const expectedDirectory = directoryUrl(lang);
      const estimator = home+suffix(lang)+'#estimator-title';
      await page.goto(finder);
      await page.locator('#p-cloud-cost-estimator:focus').waitFor();
      await page.keyboard.press('Tab');
      assert.equal(await page.locator('#open-estimator:focus').getAttribute('href'),estimator);
      await Promise.all([page.waitForURL(estimator),page.keyboard.press('Enter')]);
      await page.locator('#estimator-title:focus').waitFor();
      const directoryLink = page.getByRole('link',{name:x.lowerLinks[6],exact:true});
      assert.equal(await directoryLink.getAttribute('hreflang'),lang);
      assert.equal(await directoryLink.getAttribute('href'),expectedDirectory);
      await page.getByRole('link',{name:x.lowerLinks[5],exact:true}).press('Tab');
      assert.equal(await page.locator(':focus').getAttribute('href'),expectedDirectory);
      await Promise.all([page.waitForURL(expectedDirectory),page.keyboard.press('Enter')]);
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),expectedDirectory);
      assert.equal(await page.locator('#return-estimator').getAttribute('href'),estimator);
      assert.ok(requests.slice(requestsBeforeFinder).every(([method,url])=>method==='GET'&&
        (url.startsWith(home)||url===expectedDirectory||url===finder.split('#')[0])));
      assert.deepEqual(errors,[]);
      console.log(lang+' '+width+'px: native Finder → Estimator → matching Directory');
      const requestsBeforeDiscovery = requests.length;
      const readiness = readinessUrl(lang);
      const discovery = discoveryUrl(lang);
      const plansUrl = plansUrlFor(lang);
      await page.goto(readiness);
      await page.keyboard.press('Tab');
      const fromReadiness = page.locator('#cloud-from-readiness:focus');
      const entryUrl = lang==='en'?home:estimator;
      assert.equal(await fromReadiness.getAttribute('href'),entryUrl);
      await Promise.all([page.waitForURL(entryUrl),fromReadiness.press('Enter')]);
      if (lang!=='en') await page.locator('#estimator-title:focus').waitFor();
      const plans = page.getByRole('link',{name:x.lowerLinks[7],exact:true});
      const discoveryLink = page.getByRole('link',{name:x.lowerLinks[8],exact:true});
      assert.equal(await plans.getAttribute('href'),plansUrl);
      assert.equal(await plans.getAttribute('hreflang'),lang==='en'?null:plansLang(lang));
      const planLabels = {en:'Plans & Pricing','pt-BR':'Planos e preços',es:'Planes y precios (en inglés)',fr:'Offres et tarifs (en anglais)',de:'Tarife und Preise (auf Englisch)'};
      assert.equal(await plans.innerText(),planLabels[lang]);
      assert.equal(await discoveryLink.getAttribute('href'),discovery);
      assert.equal(await discoveryLink.getAttribute('hreflang'),lang);
      assert.equal(await discoveryLink.getAttribute('lang'),lang);
      const defaults = async () => Promise.all(['v','m','h','c'].map(id=>page.locator('#'+id).inputValue()));
      assert.deepEqual(await defaults(),['8','32','730','1']);
      assert.equal(await page.locator('#res').innerText(),'');
      await plans.press('Tab');
      assert.equal(await page.locator(':focus').getAttribute('href'),discovery);
      await Promise.all([page.waitForURL(discovery),page.keyboard.press('Enter')]);
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),discovery.split('#')[0]);
      assert.equal(await page.locator('#dq').isVisible(),true);
      await page.goBack();
      await page.waitForURL(entryUrl);
      assert.deepEqual(await defaults(),['8','32','730','1']);
      assert.equal(await page.locator('#res').innerText(),'');
      assert.ok(requests.slice(requestsBeforeDiscovery).every(([method,url])=>method==='GET'&&
        (url.startsWith(home)||url===readiness||url===discovery.split('#')[0])));
      assert.deepEqual(errors,[]);
      console.log(lang+' '+width+'px: native Readiness → Estimator → matching Discovery fixture');
      const requestsBeforePlans = requests.length;
      await page.goto(entryUrl);
      await plans.press('Enter');
      await page.waitForURL(plansUrl);
      assert.equal(await page.locator('html').getAttribute('lang'),plansLang(lang));
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),plansUrl);
      assert.ok(requests.slice(requestsBeforePlans).every(([method,url])=>method==='GET' &&
        (url.startsWith(home)||url===plansUrl)));
      assert.deepEqual(errors,[]);
      console.log(lang+' '+width+'px: keyboard Plans link and destination language verified');
      const beforeHours=requests.length;
      await page.goto(estimator);
      const scenario=hoursContract[lang];
      assert.equal(await page.locator('#hours-comparison').innerText(),scenario.note);
      assert.equal(await page.locator('#terraform-review-link').innerText(),scenario.label);
      assert.deepEqual(await defaults(),['8','32','730','1']);
      const currency = new Intl.NumberFormat(lang,{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:0});
      for(const [hours,amounts] of [['730',[234,304,340,22336]],['400',[166,186,234,12239]]]){
        await page.locator('#h').fill(hours);
        await page.locator('#estimate').press('Enter');
        assert.deepEqual(await page.locator('#res tbody tr td:nth-child(2)').allTextContents(),amounts.map(n=>currency.format(n)));
      }
      await page.locator('#estimate').press('Tab');
      assert.equal(await page.locator('#terraform-review-link:focus').count(),1);
      assert.equal(await page.locator('#terraform-review-link').getAttribute('href'),scenario.href);
      assert.equal(await page.locator('#terraform-review-link').getAttribute('lang'),lang);
      assert.equal(await page.locator('#terraform-review-link').getAttribute('hreflang'),lang);
      assert.equal(await page.locator('#terraform-review-link').getAttribute('aria-describedby'),'hours-comparison');
      await Promise.all([page.waitForURL(scenario.href),page.keyboard.press('Enter')]);
      await page.locator('#cost-example:focus').waitFor();
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),scenario.href.split('#')[0]);
      assert.equal(await page.locator('input,form').count(),0);
      assert.deepEqual(await page.locator('tbody td').allTextContents(),['4','25','100','5','25','125']);
      assert.equal(await page.locator('#cost-estimator-link').getAttribute('href'),estimator);
      await Promise.all([page.waitForURL(estimator),page.locator('#cost-estimator-link').press('Enter')]);
      await page.locator('#estimator-title:focus').waitFor();
      assert.deepEqual(await defaults(),['8','32','730','1']);
      assert.equal(await page.locator('#res').innerText(),'');
      assert.ok(requests.slice(beforeHours).every(([method,url])=>method==='GET'&&(url.startsWith(home)||url===scenario.href.split('#')[0])));
      assert.deepEqual(errors,[]);
      console.log(lang+' '+width+'px: two hours cases, native Terraform keyboard round trip and default state passed');


    } finally { await page.close(); }
  }
} finally { await browser.close(); }
