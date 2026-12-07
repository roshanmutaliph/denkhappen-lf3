// Echter Duell-Test gegen die veröffentlichte Seite und die echten Broker
import { chromium } from 'playwright';
const URL = process.env.SEITE || 'https://roshanmutaliph.github.io/denkhappen-lf3/';
const b = await chromium.launch(); const W = ms => new Promise(r => setTimeout(r, ms));
const logs = [];
async function seite(n) { const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage(); p.on('console', m => logs.push(n + ' ' + m.type() + ': ' + m.text())); p.on('pageerror', e => logs.push(n + ' FEHLER: ' + e.message));
  p.on('websocket', ws => { logs.push(n + ' ws ' + ws.url()); ws.on('close', () => logs.push(n + ' ws zu ' + ws.url())); ws.on('socketerror', e => logs.push(n + ' ws fehler ' + ws.url() + ' ' + e)); });
  p.on('requestfailed', r => logs.push(n + ' request fehlgeschlagen ' + r.url() + ' ' + r.failure()?.errorText));
  return p; }
const status = p => p.textContent('#dstatus').then(t => t.replace(/\s+/g, ' ').trim()).catch(() => '–');
const fehler = p => p.textContent('.dfehler').then(t => t.trim()).catch(() => '–');
for (let lauf = 1; lauf <= 3; lauf++) {
  const H = await seite('H' + lauf), G = await seite('G' + lauf);
  await H.goto(URL); await W(1000); await H.click('#duellKnopf'); await H.fill('#dname', 'Hans'); const t = Date.now(); await H.click('#derst');
  const ok = await H.waitForSelector('.dcode', { timeout: 30000 }).then(() => true).catch(() => false);
  const code = ok ? await H.$$eval('.dcode span', s => s.map(x => x.textContent).join('')) : '';
  console.log(`Lauf ${lauf}: Raum ${ok ? code : 'NICHT erstellt'} nach ${Date.now() - t} ms | ${await status(H)} | ${await fehler(H)}`);
  if (!ok) continue;
  const t2 = Date.now(); await G.goto(URL + '#duell=' + code); await W(1500); await G.fill('#dname', 'Gina'); await G.click('#dbei');
  const gok = await G.waitForFunction(() => /Verbunden mit/.test(document.querySelector('#dstatus')?.textContent || ''), null, { timeout: 60000 }).then(() => true).catch(() => false);
  console.log(`Lauf ${lauf}: Gast ${gok ? 'verbunden' : 'NICHT verbunden'} nach ${Date.now() - t2} ms | Gast: ${await status(G)} ${await fehler(G)} | Host: ${await status(H)}`);
  if (gok) { await H.click('#dlos'); const f = await G.waitForSelector('.dopts .opt', { timeout: 20000 }).then(() => true).catch(() => false); console.log(`Lauf ${lauf}: erste Frage beim Gast: ${f}`); }
  await H.context().close(); await G.context().close();
}
console.log('--- Protokoll ---'); console.log(logs.filter(l => !/ping/.test(l)).slice(0, 120).join('\n'));
await b.close(); process.exit(0);
