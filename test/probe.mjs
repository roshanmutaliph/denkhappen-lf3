// Prüft öffentliche MQTT-Broker: Verbindung, retained Nachricht, Nachricht mit QoS1, Warteschlange bei clean:false
import mqtt from 'mqtt';
const B = process.argv.slice(2);
const W = ms => new Promise(r => setTimeout(r, ms));
function con(url, id, clean) { clean = process.env.CLEAN === "1" ? true : clean; return new Promise(r => { const t = Date.now(); const c = mqtt.connect(url, { clientId: id, clean, protocolVersion: 4, connectTimeout: 8000, reconnectPeriod: 0, keepalive: 15 });
  c.on('connect', () => r({ c, ms: Date.now() - t })); c.on('error', e => r({ c, err: e.message })); setTimeout(() => r({ c, err: 'timeout' }), 9000); }); }
for (const url of B) {
  const res = { url }; const z = Math.random().toString(36).slice(2, 8); const top = 'denkhappen/probe/' + z;
  try {
    const a = await con(url, 'dh-pa-' + z, false); if (a.err) { res.fehler = a.err; console.log(JSON.stringify(res)); try { a.c.end(true) } catch { } continue; }
    res.verbinden = a.ms;
    await new Promise(r => a.c.publish(top + '/raum', JSON.stringify({ x: 1 }), { qos: 1, retain: true }, r));
    a.c.subscribe(top + '/g', { qos: 1 });
    const b = await con(url, 'dh-pb-' + z, false); res.verbindenB = b.ms;
    const t0 = Date.now(); const ret = await new Promise(r => { b.c.on('message', (t, m) => { if (t.endsWith('/raum')) r(Date.now() - t0); }); b.c.subscribe(top + '/raum', { qos: 1 }); setTimeout(() => r('keine'), 6000); });
    res.retained = ret;
    const t1 = Date.now(); const rt = await new Promise(r => { a.c.on('message', (t) => { if (t.endsWith('/g')) r(Date.now() - t1); }); b.c.publish(top + '/g', 'hallo', { qos: 1 }); setTimeout(() => r('keine'), 6000); });
    res.nachricht = rt;
    // Warteschlange: A geht offline, B sendet, A kommt mit gleicher ID zurück
    a.c.end(true); await W(800); b.c.publish(top + '/g', 'waehrend-weg', { qos: 1 }); await W(800);
    const a2 = await con(url, 'dh-pa-' + z, false); const q = await new Promise(r => { a2.c.on('message', (t, m) => { if (String(m) === 'waehrend-weg') r('ja'); }); setTimeout(() => r('nein'), 5000); });
    res.warteschlange = q;
    a2.c.publish(top + '/raum', '', { qos: 1, retain: true }); await W(300); a2.c.end(true); b.c.end(true);
  } catch (e) { res.fehler = String(e); }
  console.log(JSON.stringify(res));
}
process.exit(0);
