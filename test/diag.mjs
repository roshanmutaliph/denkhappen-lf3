import { chromium } from 'playwright';
const URL = 'http://localhost:8080/'; const b = await chromium.launch(); const W = ms => new Promise(r => setTimeout(r, ms));
const t0 = Date.now(); const ts = () => ((Date.now() - t0) / 1000).toFixed(1);
async function seite(n) { const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
  await p.addInitScript(() => { const O = window.WebSocket; window.WebSocket = function (u) { const w = new O(u); const s = w.send.bind(w); w.send = x => { try { const m = JSON.parse(x); console.log('SEND ' + u + ' ' + m[0] + ' ' + (m[0] === 'EVENT' ? m[1].kind : m[1])); } catch { } return s(x); };
    w.addEventListener('open', () => console.log('OPEN ' + u)); w.addEventListener('close', e => console.log('CLOSE ' + u + ' ' + e.code)); w.addEventListener('message', e => { try { const m = JSON.parse(e.data); console.log('RECV ' + u + ' ' + m[0] + ' ' + (m[0] === 'EVENT' ? m[2].kind : m[0] === 'OK' ? m[2] + ' ' + m[3] : m[1])); } catch { } }); return w; }; window.WebSocket.prototype = O.prototype; Object.assign(window.WebSocket, { CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3 }); });
  p.on('console', m => console.log(ts(), n, m.text())); return p; }
const sichtbar = (p, v) => p.evaluate(v => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, v);
const H = await seite('H'), G = await seite('G');
await H.goto(URL); await W(800); await H.click('#duellKnopf'); await H.fill('#dname', 'Hans'); await H.click('#derst'); await H.waitForSelector('.dcode', { timeout: 30000 });
const code = await H.$$eval('.dcode span', s => s.map(x => x.textContent).join('')); console.log(ts(), '=== Raum', code);
await sichtbar(H, 'hidden'); await H.context().setOffline(true); console.log(ts(), '=== Host offline');
await G.goto(URL + '#duell=' + code); await W(1200); await G.fill('#dname', 'Gina'); await G.click('#dbei'); await W(15000);
console.log(ts(), '=== Host online'); await H.context().setOffline(false); await sichtbar(H, 'visible');
for (let i = 0; i < 20; i++) { await W(2000); const s = await G.textContent('#dstatus').catch(() => ''); console.log(ts(), '=== Gast:', s.slice(0, 40)); if (/Verbunden/.test(s)) break; }
await b.close(); process.exit(0);
