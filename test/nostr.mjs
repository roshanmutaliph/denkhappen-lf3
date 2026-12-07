// Prüft öffentliche Nostr-Relays (Port 443): flüchtige Ereignisse (kind 25050) zwischen zwei Verbindungen
import { finalizeEvent, generateSecretKey } from 'nostr-tools/pure';
import WebSocket from 'ws';
const W = ms => new Promise(r => setTimeout(r, ms));
for (const url of process.argv.slice(2)) {
  const res = { url }; const z = 'dhprobe' + Math.random().toString(36).slice(2, 8);
  try {
    const open = () => new Promise((r, f) => { const t = Date.now(); const w = new WebSocket(url); w.on('open', () => r({ w, ms: Date.now() - t })); w.on('error', e => f(e)); setTimeout(() => f(new Error('timeout')), 8000); });
    const A = await open(), B = await open(); res.verbinden = A.ms;
    const msgs = []; B.w.on('message', m => msgs.push(String(m)));
    B.w.send(JSON.stringify(['REQ', 's1', { kinds: [25050], '#t': [z], since: Math.floor(Date.now() / 1000) - 5 }])); await W(500);
    const ev = finalizeEvent({ kind: 25050, created_at: Math.floor(Date.now() / 1000), tags: [['t', z]], content: 'hallo' }, generateSecretKey());
    const t0 = Date.now(); const ok = []; A.w.on('message', m => ok.push(String(m)));
    A.w.send(JSON.stringify(['EVENT', ev]));
    for (let i = 0; i < 40 && !msgs.some(m => m.includes('"hallo"')); i++) await W(100);
    res.zustellung = msgs.some(m => m.includes('"hallo"')) ? Date.now() - t0 : 'keine'; await W(300); res.antwort = ok.slice(0, 1).join('').slice(0, 120);
    // ersetzbares Ereignis (kind 30078) als "Raum": später abrufbar?
    const ev2 = finalizeEvent({ kind: 30078, created_at: Math.floor(Date.now() / 1000), tags: [['d', z], ['t', z]], content: 'raum' }, generateSecretKey());
    A.w.send(JSON.stringify(['EVENT', ev2])); await W(800);
    const C = await open(); const cm = []; C.w.on('message', m => cm.push(String(m))); C.w.send(JSON.stringify(['REQ', 's2', { kinds: [30078], '#t': [z] }])); await W(1500);
    res.gespeichert = cm.some(m => m.includes('"raum"')) ? 'ja' : 'nein';
    A.w.close(); B.w.close(); C.w.close();
  } catch (e) { res.fehler = e.message; }
  console.log(JSON.stringify(res));
}
process.exit(0);
