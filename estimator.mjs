// Preserve the existing illustrative model, sort order, floors, and commitment behavior.
export function estimateRows(v, m, h, c) {
  const vm = (v * 0.034 + m * 0.0045) * h * c;
  const k8s = vm * 1.12;
  const srv = Math.max((v * 0.049 + m * 0.006) * Math.min(h, 400), 5) * c;
  const sl = Math.max(v * m * 0.0000166 * 3600 * h * 2, 8);
  return [vm, k8s, srv, sl].map((cost, model) => ({model, cost})).sort((a, b) => a.cost - b.cost);
}

if (typeof document !== 'undefined') {
  const labels = JSON.parse(document.getElementById('result-copy').textContent);
  const currency = new Intl.NumberFormat(document.documentElement.lang, {
    style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0,
  });
  const node = (tag, text) => {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    return el;
  };
  document.getElementById('estimate').addEventListener('click', () => {
    const g = id => +document.getElementById(id).value || 0;
    const rows = estimateRows(g('v'), g('m'), g('h'), g('c'));
    const table = node('table');
    const head = table.createTHead().insertRow();
    for (const label of labels.slice(0, 2)) {
      const th = node('th', label);
      th.scope = 'col';
      head.append(th);
    }
    const body = table.createTBody();
    rows.forEach(({model, cost}, i) => {
      const row = body.insertRow();
      const name = row.insertCell();
      name.textContent = labels[2 + model];
      if (i === 0) {
        const badge = node('b', labels[6]);
        badge.style.color = '#34d399';
        name.append(' ', badge);
      }
      row.insertCell().textContent = currency.format(Number(cost.toFixed(0)));
    });
    const context = node('p', labels[7]);
    context.style.color = '#aab6d0';
    document.getElementById('res').replaceChildren(table, context);
  });
}
