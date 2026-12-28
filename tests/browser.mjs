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


    } finally { await page.close(); }
  }
} finally { await browser.close(); }
