// Echter Duell-Test mit den echten Nostr-Relays (Seite lokal ausgeliefert)
import { chromium } from 'playwright';
const URL = process.env.SEITE || 'http://localhost:8080/';
const b = await chromium.launch(); const W = ms => new Promise(r => setTimeout(r, ms));
const logs = [];
async function seite(n, ctx) { ctx = ctx || await b.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage(); p.on('console', m => logs.push(n + ' ' + m.type() + ': ' + m.text())); p.on('pageerror', e => logs.push(n + ' FEHLER: ' + e.message));
  p.on('websocket', ws => { ws.on('socketerror', e => logs.push(n + ' ws fehler ' + ws.url() + ' ' + e)); }); return p; }
const status = p => p.textContent('#dstatus').then(t => t.replace(/\s+/g, ' ').trim()).catch(() => '–');
const fehler = p => p.textContent('.dfehler').then(t => t.trim()).catch(() => '–');
const sichtbar = (p, v) => p.evaluate(v => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, v);
let gut = 0;
for (let lauf = 1; lauf <= 6; lauf++) {
  const H = await seite('H' + lauf), G = await seite('G' + lauf);
  await H.goto(URL); await W(800); await H.click('#duellKnopf'); await H.fill('#dname', 'Hans'); const t = Date.now(); await H.click('#derst');
  const ok = await H.waitForSelector('.dcode', { timeout: 30000 }).then(() => true).catch(() => false);
  const code = ok ? await H.$$eval('.dcode span', s => s.map(x => x.textContent).join('')) : '';
  const offen = await H.evaluate(() => window.__D ? __D().n.offen() : '?').catch(() => '?');
  console.log(`Lauf ${lauf}: Raum ${ok ? code : 'NICHT erstellt'} nach ${Date.now() - t} ms | ${await status(H)} ${await fehler(H)}`);
  if (!ok) continue;
  const weg = lauf % 2 === 0; // jeder zweite Lauf: Host geht "in WhatsApp" und ist 20 s offline
  if (weg) { await sichtbar(H, 'hidden'); await H.context().setOffline(true); }
  const t2 = Date.now(); await G.goto(URL + '#duell=' + code); await W(1200); await G.fill('#dname', 'Gina'); await G.click('#dbei');
  if (weg) { await W(20000); console.log(`Lauf ${lauf}: Gast, während Host 20 s offline: ${await status(G)} ${await fehler(G)}`); await H.context().setOffline(false); await sichtbar(H, 'visible'); }
  const gok = await G.waitForFunction(() => /Verbunden mit/.test(document.querySelector('#dstatus')?.textContent || ''), null, { timeout: 45000 }).then(() => true).catch(() => false);
  console.log(`Lauf ${lauf}: Gast ${gok ? 'verbunden' : 'NICHT verbunden'} nach ${Date.now() - t2} ms | Gast: ${await status(G)} ${await fehler(G)} | Host: ${await status(H)}`);
  if (gok) { await H.click('#dlos'); let runden = 0;
    for (let i = 0; i < 6; i++) { const a = await H.waitForSelector('.dopts .opt:not([disabled])', { timeout: 20000 }).then(() => true).catch(() => false); const g = await G.waitForSelector('.dopts .opt:not([disabled])', { timeout: 20000 }).then(() => true).catch(() => false); if (!a || !g) break;
      await H.click('.dopts .opt'); await W(800); await G.click('.dopts .opt');
      const e1 = await H.waitForSelector('.dopts .opt.ok', { timeout: 40000 }).then(() => true).catch(() => false); const e2 = await G.waitForSelector('.dopts .opt.ok', { timeout: 40000 }).then(() => true).catch(() => false); if (e1 && e2) runden++; }
    const ende = await G.waitForSelector('.dsieg', { timeout: 20000 }).then(() => true).catch(() => false);
    console.log(`Lauf ${lauf}: ${runden}/6 Runden gespielt, Ergebnis beim Gast: ${ende}`); if (runden === 6 && ende) gut++; }
  await H.context().close(); await G.context().close();
}
console.log(`ERGEBNIS: ${gut}/6 Duelle komplett`);
console.log('--- Protokoll (Fehler/Warnungen) ---'); console.log(logs.filter(l => /FEHLER|error|fehler|warn/i.test(l)).slice(0, 60).join('\n'));
await b.close(); process.exit(0);
