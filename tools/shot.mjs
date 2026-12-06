import { chromium } from 'playwright';

const SERVER = 'logs/bakradrone server log.txt';
const LOCAL = 'logs/bakradrone local chat.txt';
const CHARTS_READY_TIMEOUT_MS = 15000;

class ChartsNotReadyError extends Error {
  constructor(detail) {
    super(`os gráficos de #clsResults não ficaram prontos em ${CHARTS_READY_TIMEOUT_MS} ms (${detail})`);
    this.name = 'ChartsNotReadyError';
  }
}

function chartsState() {
  const C = window.Chart;
  if (!C) return { ready: false, total: 0, pending: 0, reason: 'Chart.js não carregou' };
  const charts = Object.values(C.instances).filter(c => c.canvas && c.canvas.closest('#clsResults'));
  const pending = charts.filter(c => !c.chartArea || (C.animator && C.animator.running(c))).length;
  return { ready: charts.length > 0 && pending === 0, total: charts.length, pending, reason: charts.length ? 'desenhando' : 'nenhum gráfico criado' };
}

const b = await chromium.launch();
const page = await b.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 2 });
const errs = [];
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });

await page.goto('http://127.0.0.1:5599/index.html', { waitUntil: 'networkidle' });

await page.setInputFiles('#clsServerFileInput', SERVER);
await page.setInputFiles('#clsLocalFileInput', LOCAL);
await page.waitForTimeout(500);
await page.click('#btnClassify');
await page.waitForSelector('#clsResults', { state: 'visible', timeout: 15000 });
try {
  await page.waitForFunction(`(${chartsState})().ready`, null, { timeout: CHARTS_READY_TIMEOUT_MS });
} catch (e) {
  if (e.name !== 'TimeoutError') throw e;
  const state = await page.evaluate(chartsState);
  await b.close();
  throw new ChartsNotReadyError(`${state.reason}: ${state.pending} de ${state.total} pendentes`);
}

const status = await page.textContent('#clsStatus');
console.log('status:', status.trim());

await page.screenshot({ path: 'tools/bakradrone-full.png', fullPage: true });

const results = await page.$('#clsResults');
await results.screenshot({ path: 'tools/bakradrone-results.png' });

if (errs.length) console.log('console errors:', errs.slice(0, 5));
await b.close();
console.log('done');
