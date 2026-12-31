// Kleine Oberflächen-Helfer. Texte werden immer als Text gesetzt, nie als HTML.
(function(){
const U = LP.ui = {};
U.h = (tag,a,...kinder) => { const [t,...kl]=tag.split('.'); const e=document.createElement(t||'div'); if(kl.length)e.className=kl.join(' ');
 for(const k in (a||{})){ const v=a[k]; if(v===undefined||v===null||v===false)continue; if(k==='on')for(const ev in v)e.addEventListener(ev,v[ev]); else if(k==='klick')e.addEventListener('click',v); else if(k==='stil')for(const s in v)e.style.setProperty(s,v[s]); else if(k==='kl')e.className+=' '+v; else if(['value','checked','disabled','selected'].includes(k))e[k]=v; else e.setAttribute(k,v===true?'':v); }
 U.an(e,kinder); return e; };
U.an = (e,k) => { for(const x of k.flat(9)) if(x!==null&&x!==undefined&&x!==false&&x!=='') e.append(x.nodeType?x:document.createTextNode(String(x))); return e; };
U.md = t => { const aus=[]; String(t||'').split(/(\*\*[^*]+\*\*)/).forEach(s=>{ if(s.startsWith('**'))aus.push(U.h('strong',{},s.slice(2,-2))); else if(s)aus.push(s); }); return aus; };
U.$ = (s,e=document) => e.querySelector(s);
U.leeren = e => { while(e.firstChild)e.firstChild.remove(); return e; };
let tt; U.toast = (t,art='') => { let b=U.$('#toast'); if(!b){b=U.h('div',{id:'toast',role:'status','aria-live':'polite'});document.body.append(b);} b.textContent=t; b.className='da '+art; clearTimeout(tt); tt=setTimeout(()=>b.className='',Math.max(2600,t.length*55)); };
U.fenster = (titel,inhalt,knoepfe=[['Schließen']]) => new Promise(ok=>{ const alt=document.activeElement; const zu=w=>{d.close();d.remove();alt&&alt.focus&&alt.focus();ok(w);};
 const d=U.h('dialog.fenster',{'aria-label':titel},U.h('h2',{},titel),U.h('div.finhalt',{},inhalt),U.h('div.fknoepfe',{},knoepfe.map(([n,w,kl])=>U.h('button',{type:'button',kl:kl||'',klick:()=>zu(w)},n))));
 d.addEventListener('cancel',e=>{e.preventDefault();zu(undefined);}); document.body.append(d); d.showModal(); });
U.balken = (p,name) => U.h('div.balken',{role:'progressbar','aria-valuenow':Math.round(p),'aria-valuemin':0,'aria-valuemax':100,'aria-label':name||'Fortschritt'},U.h('i',{stil:{width:Math.max(0,Math.min(100,p))+'%'}}));
U.datum = t => { if(!t)return '–'; const [y,m,d]=String(t).slice(0,10).split('-').map(Number); return new Date(y,m-1,d).toLocaleDateString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit'}); };
// Vorlesen: Stimme des Geräts, kein Dienst im Internet nötig
U.lies = t => { if(!('speechSynthesis' in window)){U.toast('Vorlesen geht in diesem Browser nicht.');return;} const s=speechSynthesis; if(s.speaking){s.cancel();return;} const u=new SpeechSynthesisUtterance(t.replace(/\*\*/g,'').replace(/§§/g,'Paragrafen').replace(/§/g,'Paragraf').replace(/BGB/g,'B G B')); u.lang='de-DE'; u.rate=.95; const v=s.getVoices().find(v=>v.lang==='de-DE'&&v.localService)||s.getVoices().find(v=>v.lang.startsWith('de')); if(v)u.voice=v; s.speak(u); };
// Video erst beim Antippen laden. f: {id,t,d,v}
U.film = (f,art='Video zum Fall') => { if(!f)return null; const u='videos/'+f.id,q='?v='+f.v,box=U.h('div.film',{}); box.append(U.h('button.filmknopf',{type:'button',klick:()=>{ const e=U.h('video',{src:u+'.mp4'+q,poster:u+'.jpg'+q,controls:true,playsinline:true,preload:'metadata','aria-label':art+': '+f.t}); U.leeren(box).append(e); U.stumm(); e.play().catch(()=>{}); }},U.h('img',{src:u+'.jpg'+q,alt:'',loading:'lazy'}),U.h('span',{},'▶ Video: '+f.t,U.h('small',{},f.d+' Minuten, mit Text. Am besten im Vollbild und quer.')))); return box; };
U.stumm = () => { try{speechSynthesis.cancel();}catch(e){} };
})();

// Lernpfad LF 3 – Kern: reine Logik ohne Oberfläche (läuft auch im Test unter Node)
(function(){
const N = LP.kern = {};

// ---------- Kapitel
LP.kapitel = [
 {n:'Warm-up',u:'Kurze Wiederholung A1 bis A13',i:'🔥',k:['A1','A2','A3','A4','A5','A6','A7','A8','A9','A10','A11','A12','A13']},
 {n:'Vertrag und Pflichten',u:'Was ein Kaufvertrag auslöst',i:'🤝',k:['A14','A15','A16','A20'],w:'vertrag'},
 {n:'Wenn Verträge wackeln',u:'Nichtig oder anfechtbar?',i:'⚖️',k:['A17','A18','A19'],w:'baum'},
 {n:'Freiheit, Form und AGB',u:'Was erlaubt ist und wo Grenzen sind',i:'📜',k:['A21','A22','A23','A24','A25','A26']},
 {n:'Ersatzteile',u:'Drei Gruppen, sechs Arten',i:'🔧',k:['A27','A28']},
 {n:'Wem gehört das?',u:'Besitz, Eigentum, Eigentumsvorbehalt',i:'🔑',k:['B1','B2','B3','B4'],w:'eigentum'},
 {n:'Richtig einkaufen',u:'Lieferer finden, rechnen, entscheiden',i:'🛒',k:['C1','C2','C3','C4','C5','C6'],w:'angebot'},
 {n:'Prüfungstraining',u:'Gemischte Aufgaben auf Zeit',i:'🎯',k:[]}
];
LP.kapVon = c => LP.kapitel.findIndex(x=>x.k.includes(c));
N.codes = LP.kapitel.flatMap(x=>x.k);
// Kurze Wiederholung: alles, was im Unterricht schon dran war. Das Warm-up gehört immer dazu, jede Klasse kann weiter sein.
N.folge = N.codes.slice().sort((a,b)=>a[0].localeCompare(b[0])||a.slice(1)-b.slice(1));
N.warmBis = c => { const i=N.folge.indexOf(c), z=LP.kapitel[0].k; return new Set(i<z.length?z:N.folge.slice(0,i+1)); };
N.setzeWarm = c => { N.WARM = N.warmBis(c); };
N.setzeWarm();
// Zwei Wege: „voll“ = alle Kann-Sätze, „kern“ = diese hier und die Lernszenarien sind freiwillig. Die Lehrkraft kann die Auswahl je Klasse ändern (cfg.frei).
N.FREI_STD = ['A22','A25','A26','A27','A28','C5'];
N.setzeCfg = (cfg={}) => { N.setzeWarm(cfg.warm); N.FREI = new Set(Array.isArray(cfg.frei)?cfg.frei:N.FREI_STD); };
N.setzeCfg();
N.WEGE = {voll:'Voller Weg',kern:'Kernweg'};
// Was schon im Unterricht war, bleibt auf beiden Wegen dabei: Es wird ohnehin nur kurz wiederholt
N.freiListe = () => N.codes.filter(c=>N.FREI.has(c)&&!N.WARM.has(c));
N.kernweg = st => st.weg?.a==='kern'&&N.freiListe().length>0;
N.frei = (st,c) => N.kernweg(st)&&N.FREI.has(c)&&!N.WARM.has(c);
N.STATUS = {offen:'noch offen',arbeit:'in Arbeit',wackelt:'wackelt',fertig:'erarbeitet',sicher:'gesichert'};

// ---------- Hilfen
N.tag = (d=new Date()) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
N.plus = (tag,n) => { const [y,m,d]=tag.split('-').map(Number); return N.tag(new Date(y,m-1,d+n,12)); };
N.diff = (a,b) => { const f=t=>{const [y,m,d]=t.split('-').map(Number);return Date.UTC(y,m-1,d)/864e5}; return Math.round(f(b)-f(a)); };
// Unterrichtsstunden je Klasse: Wochentag (1 = Montag) und Zahl der Stunden. Andere Klassen rechnen wie die AKT26A.
N.STUNDEN = {AKT26A:{1:2,3:4},AKT26B:{2:2,5:4}};
N.FERIEN = [['2026-12-23','2027-01-06'],['2027-03-22','2027-04-03']]; // NRW
N.stunden = name => N.STUNDEN[String(name||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6)]||N.STUNDEN.AKT26A;
N.stundenAm = (d,name) => { const [y,m,t]=d.split('-').map(Number); return N.FERIEN.some(f=>d>=f[0]&&d<=f[1])?0:N.stunden(name)[new Date(y,m-1,t,12).getDay()]||0; };
N.istStunde = (d,name) => N.stundenAm(d,name)>0;
const suche=(d,name,r)=>{ for(let i=0;i<40;i++){ d=N.plus(d,r); if(N.istStunde(d,name)) return d; } return ''; };
N.naechsteStunde = (d,name) => suche(d,name,1);
N.letzteStunde = (d,name) => suche(d,name,-1);
// Unterrichtsstunden bis zum Tag vor der Klassenarbeit. Heute zählt mit, ab 14 Uhr nicht mehr.
N.stundenBis = (ka,name,d) => { let n=0; for(let t=d||(new Date().getHours()<14?N.tag():N.plus(N.tag(),1));t<ka;t=N.plus(t,1)) n+=N.stundenAm(t,name); return n; };
// Stunden am Tag der Klassenarbeit davor: Geschrieben wird in der 5. Stunde, an einem Tag mit vier Stunden bleiben zwei
N.stundenVorKa = (ka,name) => N.stundenAm(ka,name)===4?2:0;
N.hStd = n => n===1?'1 Unterrichtsstunde':n+' Unterrichtsstunden';
// Ziel für heute: der Anteil, den die heutigen Stunden an allen Stunden bis zur Klassenarbeit haben
N.tagesziel = (offen,cfg={},name=cfg.klasse,d=N.tag()) => { const ka=cfg.ka||'2027-01-20',alle=N.stundenBis(ka,name,d); return Math.max(cfg.min||2,alle?Math.min(10,Math.ceil(offen*N.stundenAm(d,name)/alle)):0); };
N.proStunde = (offen,std) => { const x=offen/Math.max(1,std),a=Math.floor(x),b=Math.ceil(x); return x<=1?'höchstens einer':a===b?'etwa '+a:`etwa ${a} bis ${b}`; };
N.neuOffen = st => N.codes.filter(c=>!N.WARM.has(c)&&!N.frei(st,c)&&!N.fertig(N.von(st,c))).length;
// Vorschlag für den Kernweg: Wer weniger als 60 % von dem geschafft hat, was bis heute nötig wäre. Gezählt werden die Unterrichtsstunden vom ersten Üben
// bis gestern. Ein kurz wiederholter Kann-Satz zählt 0,15, weil er viel schneller geht als ein neuer.
N.rueckstand = (st,cfg={},d=N.tag()) => { const erst=(st.tage||[])[0],ka=cfg.ka||'2027-01-20'; if(N.kernweg(st)||!erst||d>ka||!N.freiListe().length) return null; const alle=N.stundenBis(ka,cfg.klasse,erst),std=alle-N.stundenBis(ka,cfg.klasse,d); if(std<2) return null;
 const g=c=>N.WARM.has(c)?.15:1,s=f=>N.codes.filter(f).reduce((x,c)=>x+g(c),0),neu=N.codes.filter(c=>!N.WARM.has(c)),da=c=>N.fertig(N.von(st,c)); return s(da)<.6*s(()=>1)*std/alle?{std,alle,ist:neu.filter(da).length,neu:neu.length,warm:N.WARM.size,warmDa:[...N.WARM].filter(da).length}:null; };
// Auf der Lernseite höchstens einmal am Tag und nach zwei Absagen gar nicht mehr
N.wegFrage = (st,cfg,d=N.tag()) => st.weg?.nein===d||(st.weg?.nn||0)>=2?null:N.rueckstand(st,cfg,d);
N.rng = seed => { let a=(seed>>>0)||1; return ()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; };
N.hash = s => { let h=2166136261; for(const c of String(s)){ h^=c.codePointAt(0); h=Math.imul(h,16777619);} return h>>>0; };
N.misch = (arr,r=Math.random) => { const a=arr.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
N.item = id => (N._idx ||= Object.fromEntries(LP.items.map(i=>[i.id,i])))[id];
N.itemsVon = c => (N._von ||= LP.items.reduce((m,i)=>{(m[i.k] ||= []).push(i);return m;},{}))[c]||[];
// Profi-Aufgaben (Stufe 3): Abzeichen x.pf, sobald eine davon richtig gelöst ist
N.profiVon = c => N.itemsVon(c).find(i=>i.s===3);
N.profiStand = st => { const alle=N.codes.filter(N.profiVon); return {alle,hat:alle.filter(c=>N.von(st,c).pf),bereit:alle.filter(c=>N.fertig(N.von(st,c))&&!N.von(st,c).pf)}; };
N.tagsVon = it => { const t=new Set(); if(it.tag)t.add(it.tag); for(const l of [it.o,it.g,it.alt]) (l||[]).forEach(x=>Array.isArray(x)&&x[1]&&t.add(x[1])); (it.diag||[]).forEach(d=>t.add(d[1])); return t; };
N.hauptTag = c => { N._ht ||= {}; if(N._ht[c]) return N._ht[c]; const z={}; N.itemsVon(c).forEach(i=>N.tagsVon(i).forEach(t=>z[t]=(z[t]||0)+1)); return N._ht[c]=Object.keys(z).sort((a,b)=>z[b]-z[a])[0]||''; };
const REG=/^(duell|text|sim|baum|fehler|kalk|tisch)$/;
N.begruendet = it => REG.test(it.t);

// ---------- Zahlen
N.zahl = s => { s=String(s??'').replace(/[\s€%]|EURO?|Prozent|Stück|Stk\.?|Punkte?|Pkt\.?/gi,'').replace(/[−–]/g,'-'); if(!s) return NaN;
 if(s.includes(',')) s=s.replace(/\./g,'').replace(',','.'); else if(/^-?\d{1,3}(\.\d{3})+$/.test(s)) s=s.replace(/\./g,'');
 return /^-?\d*\.?\d+$|^-?\d+\.$/.test(s)?parseFloat(s):NaN; };
// Rechnet auch kleine Rechenwege aus: „20*540“, „540-10%“ (Prozent vom Wert davor), „3 % von 486“. Nur Zahlen und Rechenzeichen, sonst NaN.
N.term = s => { s=String(s??'').replace(/von/gi,'*').replace(/Prozent/gi,'%').replace(/[\s€]|EURO?/gi,'').replace(/[−–]/g,'-').replace(/[×xX·]/g,'*').replace(/[:÷]/g,'/').replace(/^=/,''); if(!/[*/+%()]|\d-/.test(s)) return N.zahl(s);
 const t=s.match(/[\d.,]+|[-+*/()%]/g)||[]; if(t.join('')!==s) return NaN; let i=0; const zahl=()=>{ if(t[i]==='-'){i++;const x=zahl();return {v:-x.v,p:x.p};} let v; if(t[i]==='('){i++;v=summe();if(t[i++]!==')')return {v:NaN};} else v=N.zahl(t[i++]); const p=t[i]==='%'; if(p)i++; return {v,p}; };
 const mal=()=>{ let a=zahl(),v=a.p?a.v/100:a.v,p=a.p; while(t[i]==='*'||t[i]==='/'){ const o=t[i++],b=zahl(),w=b.p?b.v/100:b.v; v=o==='*'?v*w:v/w; p=false; } return {v,p}; };
 const summe=()=>{ let v=mal().v; while(t[i]==='+'||t[i]==='-'){ const o=t[i++],b=mal(),w=b.p?v*b.v:b.v; v+=o==='+'?w:-w; } return v; };
 const v=summe(); return i===t.length&&isFinite(v)?v:NaN; };
// Einheit, die jemand selbst dazugeschrieben hat: '€', '%', 'Stück', 'Punkte' oder ''. In einem Rechenweg wie „540-10% €“ zählt das €.
N.einheit = s => { s=String(s??'').trim(); if(/€|EURO?/i.test(s)) return '€'; if(/(Stück|Stk\.?)$/i.test(s)) return 'Stück'; if(/(Punkte?|Pkt\.?)$/i.test(s)) return 'Punkte'; return !N.istTerm(s.replace(/\s*(%|Prozent)$/i,''))&&/(%|Prozent)$/i.test(s)?'%':''; };
// Wert eines Rechenfelds: erst als Zahl mit Einheit, sonst als Rechenweg
N.wert = s => { const v=N.zahl(s); return isNaN(v)?N.term(s):v; };
N.istTerm = s => /[*/+%()×x:÷·]|von|\d\s*[-−–]\s*\d/i.test(String(s));
N.euro = c => (c/100).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2});
N.pruefZahl = (it,s) => { const v=N.zahl(s); if(isNaN(v)) return {leer:true};
 if(Math.abs(v-it.z)<=(it.tol??0.011)) return {ok:true};
 const d=(it.diag||[]).find(d=>Math.abs(v-d[0])<=0.011); return {ok:false,tag:d?d[1]:it.tag,fb:d?d[2]:''}; };

// ---------- Bezugskalkulation (alles in Cent)
const ART=[['Scheinwerfer',38,95],['Batterien',52,98],['Ladekabel',88,145],['Dachträger',64,120],['Kindersitze',72,135],['Wagenheber',34,68],['Stoßdämpfer',41,79],['Fußmattensets',14,32],['Starthilfekabel',12,28],['Kompressoren',36,74]];
const w=(r,a)=>a[Math.floor(r()*a.length)];
N.rechne = a => { const st=(a.staffel||[]).filter(s=>a.menge>=s[0]); // a.ab: Rabatt erst ab dieser Menge. a.mind: darunter kommt ein Aufschlag auf den Preis (als negativer Rabatt gerechnet). a.je: gerechnet wird je Stück.
 const rs=a.staffel?(st.length?st[st.length-1][1]:0):a.mind?(a.menge<a.mind?-a.auf:0):a.ab&&a.menge<a.ab?0:a.rabatt, stk=a.je?1:a.menge;
 const lep=stk*a.preis, rab=Math.sign(rs)*Math.round(lep*Math.abs(rs)/100+1e-7), zep=lep-rab, sko=Math.round(zep*a.skonto/100+1e-7), bep=zep-sko, bk=N.bezug(a,zep), bp=bep+bk;
 return {rs,lep,rab,zep,sko,bep,bk,bp,stk:Math.round(bp/stk)}; };
N.bezug = (a,zep) => a.bkArt==='prozent'?Math.round(zep*a.bk/100+1e-7):a.bkArt==='stueck'?a.bk*(a.je?1:a.menge):a.je?Math.round(a.bk/a.menge+1e-7):a.bk;
N.kalkAufgabe = (gen,seed) => { const r=N.rng(seed); const [art,lo,hi]=w(r,ART); const preis=()=>(lo+Math.floor(r()*(hi-lo)))*100+w(r,[0,0,50,90,20]);
 const basis=()=>({name:'',menge:w(r,[12,15,20,24,25,30,40,45,50,60]),preis:preis(),rabatt:w(r,[4,5,8,10,12,15]),skonto:w(r,[2,3]),bk:w(r,[18,24,35,45,60])*100,bkArt:'pauschal'});
 const a=basis(); a.art=art;
 if(gen==='leicht'){ a.menge=w(r,[10,20,30,40]); a.preis=Math.round(a.preis/500)*500; a.rabatt=w(r,[5,10]); a.skonto=2; }
 if(gen==='mittel'){ a.bkArt='stueck'; a.bk=w(r,[60,80,120,150,45]); }
 if(gen==='staffel'){ const s1=w(r,[10,20]), s2=s1+w(r,[20,30]); a.staffel=[[s1,w(r,[4,5])],[s2,w(r,[8,10])],[s2+50,w(r,[12,15])]]; a.menge=w(r,[s1+w(r,[2,5]),s2,s2+w(r,[4,10]),s2+45]); }
 if(gen==='vergleich'){ for(let v=0;v<200;v++){ const A=basis(),B=basis(); B.menge=A.menge; A.art=B.art=art; A.name='A';B.name='B';
   A.bkArt='stueck'; A.bk=w(r,[50,80,110,140]); B.preis=Math.round(A.preis*(1.03+r()*0.12)/10)*10; B.rabatt=A.rabatt+w(r,[4,6,8]); if(r()<.5){B.bk=0;B.bkArt='frei';}
   const x=N.rechne(A),y=N.rechne(B); const q=Math.abs(x.bp-y.bp)/Math.min(x.bp,y.bp); if(q>.008&&q<.08) return {gen,ang:[A,B],besser:x.bp<y.bp?0:1}; } }
 if(gen==='prozent'){ a.bkArt='prozent'; a.bk=w(r,[3,4,5]); }
 if(gen==='falle'){ if(r()<.5){ a.ab=a.menge+w(r,[5,10,20,40]); a.rabatt=w(r,[8,10,12]); } else { a.mind=a.menge+w(r,[5,10,20]); a.auf=w(r,[4,5,8]); a.rabatt=0; } a.bkArt=w(r,['prozent','stueck']); a.bk=a.bkArt==='prozent'?w(r,[3,4]):w(r,[60,80,120]); }
 if(a.menge===80&&a.preis===8200) a.preis=8400;
 return {gen,ang:[a]}; };
N.kalkText = a => { const z=[`${a.menge} ${a.art}`,`Listenpreis ${N.euro(a.preis)} € je Stück`]; z.push(a.staffel?'Mengenrabatt: '+a.staffel.map(s=>`ab ${s[0]} Stück ${s[1]} %`).join(', '):a.mind?`Mindestabnahme ${a.mind} Stück, darunter ${a.auf} % Mindermengenaufschlag`:a.ab?`${a.rabatt} % Rabatt ab ${a.ab} Stück`:a.rabatt?`${a.rabatt} % Rabatt`:'kein Rabatt'); z.push(a.skonto?`${a.skonto} % Skonto (wird genutzt)`:'zahlbar ohne Abzug (kein Skonto)');
 z.push(a.bkArt==='frei'?'Lieferung frei Haus':a.bkArt==='prozent'?`Fracht ${a.bk} % vom Zieleinkaufspreis`:a.bkArt==='stueck'?`Bezugskosten ${N.euro(a.bk)} € je Stück`:`Bezugskosten ${N.euro(a.bk)} € pauschal je Lieferung`); return z; };
N.kalkZeilen = {leicht:['lep','rab','zep','sko','bep','bk','bp'],mittel:['lep','rab','zep','sko','bep','bk','bp'],staffel:['lep','zep','bep','bp'],prozent:['zep','bep','bk','bp'],falle:['zep','bep','bk','bp'],vergleich:['zep','bep','bp']};
N.ZEILE = {lep:'Listeneinkaufspreis',rab:'− Liefererrabatt',zep:'= Zieleinkaufspreis',sko:'− Liefererskonto',bep:'= Bareinkaufspreis',bk:'+ Bezugskosten',bp:'= Bezugspreis'};
// Prüft Zeile für Zeile mit Folgefehlern: Wer oben falsch lag, unten aber richtig weiterrechnet, bekommt das gesagt.
N.kalkPruef = (a,ein) => { const s=N.rechne(a), z={}, aus=[]; const nah=(x,y)=>Math.abs(x-y)<=1; let erster=null;
 const W=k=>z[k]!==undefined?z[k]:null; const cent=k=>{const v=N.wert(ein[k]);return isNaN(v)?null:Math.round(v*100);};
 for(const k of ['lep','rab','zep','sko','bep','bk','bp']) if(k in ein) z[k]=cent(k);
 const g=(k,f)=>W(k)!==null?W(k):f; // eigener Wert, sonst richtiger Folgewert
 const lep=g('lep',s.lep), rab=g('rab',s.rab), zep=g('zep',lep-rab), sko=g('sko',Math.round(zep*a.skonto/100+1e-7)), bep=g('bep',zep-sko), bk=g('bk',N.bezug(a,zep));
 const soll={lep:s.lep,rab:Math.round(lep*s.rs/100+1e-7),zep:lep-(('rab' in ein)?rab:s.rab),sko:Math.round(zep*a.skonto/100+1e-7),bep:zep-(('sko' in ein)?sko:Math.round(zep*a.skonto/100+1e-7)),bk:N.bezug(a,zep),bp:bep+bk};
 const alle=(a.staffel||[]).map(x=>x[1]).filter(p=>p!==s.rs);
 const diag={
  lep:v=>['RECHNEN',nah(v,a.preis)?'Das ist der Preis für ein Stück. Nimm ihn mal die Menge.':'Rechne Menge mal Preis.'],
  rab:v=>alle.some(p=>nah(v,lep*p/100))?['RABATT','Du hast die falsche Rabattstufe genommen. Schau, ab welcher Menge sie gilt.']:['RABATT','Rechne den Rabatt vom Listeneinkaufspreis.'],
  zep:v=>a.ab&&!s.rs&&nah(v,lep-lep*a.rabatt/100)?['RABATT',`Den Rabatt gibt es erst ab ${a.ab} Stück. Bestellt werden nur ${a.menge}.`]:a.mind&&s.rs&&nah(v,lep)?['RABATT',`Hier fehlt der Aufschlag. ${a.menge} Stück liegen unter der Mindestabnahme von ${a.mind} Stück.`]:a.mind&&s.rs&&nah(v,lep+rab)?['RABATT','Der Aufschlag kommt dazu. Du hast ihn abgezogen.']:!s.rs?['RABATT','Hier gibt es keinen Abzug und keinen Aufschlag. Der Zieleinkaufspreis ist so hoch wie der Listeneinkaufspreis.']:s.rs<0?['RECHNEN','Listeneinkaufspreis plus Mindermengenaufschlag.']:nah(v,lep+rab)?['RABATT','Rabatt wird abgezogen, nicht aufgeschlagen.']:nah(v,rab)?['RABATT','Das ist nur der Rabatt. Ziehe ihn vom Listeneinkaufspreis ab.']:alle.some(p=>nah(v,lep-lep*p/100))?['RABATT','Du hast die falsche Rabattstufe genommen.']:['RECHNEN','Listeneinkaufspreis minus Rabatt.'],
  sko:v=>nah(v,lep*a.skonto/100)?['BASIS','Du hast das Skonto vom Listeneinkaufspreis gerechnet. Nimm den Zieleinkaufspreis.']:['RECHNEN','Skonto in Prozent vom Zieleinkaufspreis.'],
  bep:v=>!a.skonto?['SKONTO','Ohne Skonto ist der Bareinkaufspreis so hoch wie der Zieleinkaufspreis.']:nah(v,zep-lep*a.skonto/100)?['BASIS','Du hast das Skonto vom Listeneinkaufspreis gerechnet. Nimm den Zieleinkaufspreis.']:nah(v,zep+sko)?['SKONTO','Skonto wird abgezogen, nicht aufgeschlagen.']:nah(v,zep)?['SKONTO','Hier fehlt der Skontoabzug.']:['RECHNEN','Zieleinkaufspreis minus Skonto.'],
  bk:v=>a.je&&a.bkArt==='pauschal'&&nah(v,a.bk)?['BEZUG',`Die Pauschale gilt für die ganze Lieferung. Teile sie durch ${a.menge} Stück.`]:a.bkArt==='prozent'?(nah(v,bep*a.bk/100)||nah(v,lep*a.bk/100)?['BEZUG','Die Prozente gelten hier vom Zieleinkaufspreis.']:nah(v,a.bk*100)?['BEZUG','Das sind Prozent, keine Euro. Rechne sie vom Zieleinkaufspreis.']:['BEZUG','Rechne die Fracht in Prozent vom Zieleinkaufspreis.']):a.bkArt==='frei'?['BEZUG','Frei Haus heißt: Der Lieferer zahlt den Transport. Trage 0 ein.']:a.bkArt==='stueck'&&nah(v,a.bk)?['BEZUG','Die Bezugskosten gelten je Stück. Nimm sie mal die Menge.']:a.bkArt==='pauschal'&&nah(v,a.bk*a.menge)?['BEZUG','Pauschal heißt: einmal für die ganze Lieferung.']:['BEZUG','Lies noch einmal nach, wie die Bezugskosten angegeben sind.'],
  bp:v=>nah(v,bep-bk)?['BEZUG','Bezugskosten kommen dazu, sie werden nicht abgezogen.']:nah(v,bep)&&bk?['BEZUG','Hier fehlen die Bezugskosten.']:a.bkArt==='stueck'&&nah(v,bep+a.bk)?['BEZUG','Die Bezugskosten gelten je Stück. Nimm sie mal die Menge.']:a.bkArt==='pauschal'&&nah(v,bep+a.bk*a.menge)?['BEZUG','Pauschal heißt: einmal für die ganze Lieferung.']:!a.je&&nah(v,s.stk)?['RECHNEN','Das ist der Preis je Stück. Gefragt ist die ganze Menge.']:['RECHNEN','Bareinkaufspreis plus Bezugskosten.']};
 for(const k in z){ const v=z[k]; if(v===null){aus.push({k,leer:true});continue;}
  if(nah(v,s[k])) aus.push({k,ok:true}); else if(nah(v,soll[k])) aus.push({k,ok:false,folge:true,soll:s[k]});
  else { const [tag,fb]=diag[k](v); if(!erster) erster={k,tag,fb}; aus.push({k,ok:false,tag,fb,soll:s[k]}); } }
 return {zeilen:aus,ok:aus.every(x=>x.ok),leer:aus.some(x=>x.leer),erster,s}; };

// Rechentisch: vier Angebote je Stück, mit den typischen Fallen. Das Angebot mit dem höchsten Rabatt gewinnt nie.
const LIEF=['Hansa-Teile','PartsPro','Teile Quandel','Lahn-Autoteile'];
N.tischAufgabe = seed => { const r=N.rng(seed); for(let v=0;v<400;v++){ const [art,lo,hi]=w(r,ART.filter(x=>x[1]>=34)),menge=w(r,[12,15,20,24,25,30]),g=lo+Math.floor(r()*(hi-lo)),pr=f=>Math.round(g*f*2)*50;
  const A=[{preis:pr(1),rabatt:0,skonto:3,bkArt:'frei',bk:0},{preis:pr(1.02+r()*.1),rabatt:w(r,[8,10,12]),ab:menge+w(r,[5,10,15]),skonto:w(r,[2,3]),bkArt:'pauschal',bk:menge*w(r,[80,120,150,200])},{preis:pr(1.2+r()*.1),rabatt:20,skonto:2,bkArt:'prozent',bk:w(r,[3,4])},{preis:pr(.92+r()*.08),rabatt:0,mind:menge+w(r,[5,10]),auf:w(r,[4,5,8]),skonto:0,bkArt:'stueck',bk:w(r,[90,120,150])}];
  const ang=N.misch(A,r).map((x,i)=>({...x,name:LIEF[i],menge,art,je:1})),bp=ang.map(x=>N.rechne(x).bp),s=[...bp].sort((x,y)=>x-y),b=bp.indexOf(s[0]); if(s[1]-s[0]<s[0]*.006||s[3]>s[0]*1.16||ang[b].rabatt===20||new Set(bp).size<4)continue; return {menge,art,ang,bp,besser:b}; } };

// ---------- Freitext: erst Regeln, dann (falls eingeschaltet) KI
N.pruefText = (it,text) => { const t=String(text||'').toLowerCase().replace(/\s+/g,' ').trim(); const worte=t.split(' ').filter(x=>/[a-zäöüß]{2,}/.test(x));
 if(worte.length<6) return {kurz:true};
 if(new Set(worte).size/worte.length<.4||!/[aeiouäöü]/.test(t)) return {kurz:true};
 const treffer=it.krit.map(k=>new RegExp(k.rx,'i').test(t)); const n=treffer.filter(Boolean).length;
 return {treffer,n,von:it.krit.length,ok:n===it.krit.length,halb:n<it.krit.length&&n>=it.krit.length/2}; };

// ---------- Lernstand je Kann-Satz
const IV=[1,3,7,14];
N.neu = () => ({v:1,k:{},ps:[],n:0,tage:[],ts:0});
N.leer = () => ({s:'offen',n:0,r:0,f:0,se:0,fr:0,s2:0,bg:0,kw:0,iv:0,wd:'',seit:'',tg:[],tags:{},lz:[],hi:0,lo:0,sch:0,pf:0,v:'',ts:0});
N.von = (st,c) => st.k[c] || N.leer();
N.fertig = x => x.s==='fertig'||x.s==='sicher';
N.ziel = c => N.WARM.has(c)?1:3;
// Wie viele richtige Antworten in Folge fehlen noch?
// Pflichtaufgaben: m:1 immer, m:2 nur auf dem vollen Weg. Ohne sie ist ein neuer Kann-Satz nicht erarbeitet. x.mu merkt sich, was davon geschafft ist.
// zw:1 = feste zweite Aufgabe in der kurzen Wiederholung schon unterrichteter Kann-Sätze
N.muss = (st,c) => N.WARM.has(c)?N.itemsVon(c).filter(i=>i.zw):N.itemsVon(c).filter(i=>i.m===1||i.m===2&&!N.kernweg(st));
N.mussOffen = (st,c) => N.muss(st,c).filter(i=>!(N.von(st,c).mu||[]).includes(i.id));
N.fortschritt = (x,c) => { if(N.fertig(x)) return 1; const z=N.noetig(x,c); const teile=[Math.min(x.se,z)/z]; if(!N.WARM.has(c)){teile.push(x.s2?1:0,x.bg?1:0); return Math.min(.95,teile[0]*.6+teile[1]*.2+teile[2]*.2);} return Math.min(.9,teile[0]); };
N.noetig = (x,c) => N.WARM.has(c)?(x.f||N.itemsVon(c).some(i=>i.zw)?2:1):x.s==='wackelt'?2:x.sch?2:3;

// Tageszähler für die Lehrkraft: st.tz[Tag] = [Aufgaben, davon richtig]
N.zaehleTag = (st,d,gut) => { const z=st.tz||={},t=z[d]||[0,0]; z[d]=[t[0]+1,t[1]+(gut?1:0)]; const k=Object.keys(z).sort(); if(k.length>40) delete z[k[0]]; };
// Was hat jemand an einem Tag geschafft? n=null heißt: geübt, aber damals wurden die Aufgaben noch nicht gezählt
N.tagwerk = (st,d) => { const t=st.tz?.[d],da=N.codes.filter(c=>st.k[c]?.tg?.includes(d)); return {n:t?t[0]:da.length||(st.tage||[]).includes(d)?null:0,r:t?t[1]:0,k:N.codes.filter(c=>{const x=st.k[c];return x&&x.fertigAm===d&&!x.hk&&N.fertig(x);}),da}; };
/* Verbucht eine Antwort.
   erg: 'ok' | 'halb' | 'nein'; o:{sicher:true|false|undefined, tag, schnell:bool (geraten?), modus:'check'|'loop'|'wdh'|'pruef'|'klasse'} */
N.buche = (st,it,erg,o={},jetzt=new Date()) => {
 const c=it.k, x=st.k[c]=Object.assign(N.leer(),st.k[c]), d=N.tag(jetzt), warm=N.WARM.has(c); const vorher=x.s;
 x.n++; st.n++; x.ts=st.ts=+jetzt; N.zaehleTag(st,d,erg==='ok'); if(!x.seit) x.seit=d;
 if(!x.tg.includes(d)){x.tg.push(d); if(x.tg.length>12)x.tg.shift();}
 if(!st.tage.includes(d)){st.tage.push(d); if(st.tage.length>60)st.tage.shift();}
 x.lz=[it.id,...x.lz.filter(i=>i!==it.id)].slice(0,6);
 if((it.m||it.zw)&&erg!=='nein'&&!(x.mu||[]).includes(it.id)) x.mu=[...(x.mu||[]),it.id];
 if(erg==='ok'&&st.ln?.[c]?.g===0) st.ln[c]={g:1,d,ts:+jetzt}; // im Lernzettel als unsicher markiert, jetzt gezeigt
 // Offene Fehler: x.fi = [[Aufgabe, Zahl der Antworten beim Fehler]]. Sie kommen nach mindestens zwei anderen Aufgaben wieder, bis sie einmal richtig waren.
 if(erg==='ok'&&!o.schnell){ if(x.fi) x.fi=x.fi.filter(f=>f[0]!==it.id); } else if(o.modus!=='profi') x.fi=[...(x.fi||[]).filter(f=>f[0]!==it.id),[it.id,x.n]].slice(-4);
 if(o.modus!=='profi') x.v=((x.v||'')+(o.schnell?{ok:'R',halb:'H',nein:'F'}:{ok:'r',halb:'h',nein:'f'})[erg]).slice(-8); // letzte 8 Antworten, groß = sehr schnell
 let art='';
 if(o.schnell&&erg==='ok') erg='halb'; // zu schnell für Lesen und Denken: zählt nicht als Beweis
 if(o.modus==='profi'&&erg!=='ok'){ if(x.s==='offen')x.s='arbeit'; if(erg==='nein')x.f++; } // freiwillig und ohne Risiko: der Kann-Satz bleibt, was er ist
 else if(erg==='ok'){
  x.r++; x.fr=0; x.se++; if(it.s>=2)x.s2=1; if(N.begruendet(it))x.bg=1; if(it.s===3)x.pf=1;
  if(x.n===1&&o.sicher===true) x.sch=1;
  if(N.fertig(x)){ if(x.wd&&d>=x.wd){ x.iv=Math.min(x.iv+1,IV.length-1); x.s='sicher'; x.wd=N.plus(d,IV[x.iv]); art='gesichert'; } }
  else { if(x.s==='offen') x.s='arbeit';
   const passt=x.s==='wackelt'||((warm||x.s2&&x.bg)&&!N.mussOffen(st,c).length);
   if(x.se>=N.noetig(x,c)&&passt&&!(warm&&x.n===1&&o.sicher===false)){ x.s='fertig'; x.iv=0; x.wd=N.plus(d,warm?3:IV[0]); x.hi=0; x.lo=0; x.fertigAm=d; art=vorher==='wackelt'?'repariert':'erarbeitet'; } }
 } else if(erg==='halb'){ if(x.s==='offen')x.s='arbeit'; }
 else {
  x.f++; x.fr++; x.se=0; x.lo++; if(o.sicher===true)x.kw++;
  const t=o.tag||N.hauptTag(c); if(t){x.tags[t]=(x.tags[t]||0)+1;}
  if(N.fertig(x)){ x.s='wackelt'; x.wd=d; x.lo=1; x.seit=d; art='wackelt'; } else if(x.s==='offen') x.s='arbeit';
  if(x.lo>=5&&!x.hi){ x.hi=1; x.wd=N.plus(d,1); art='hilfe'; }
 }
 return {art,x,vorher,erg}; };

// Fehlerart: hilft Lernenden und Lehrkraft, den Fehler einzuordnen
N.fehlerArt = (x,o) => { const t=o.tag; if(t&&((x.tags[t]||0)>=2||o.sicher===true)) return 'konzept'; if(x.r>=3&&x.fr<=1) return 'fluechtig'; return 'luecke'; };

// Nächste Aufgabe in der Schleife: Zwilling zum Fehler, sonst das, was zum Nachweis noch fehlt
N.naechste = (st,c,o={},r=Math.random) => { const x=N.von(st,c), alle=N.itemsVon(c).filter(i=>!(o.ohne||[]).includes(i.id)); const neu=i=>{const p=x.lz.indexOf(i.id);return p<0?0:6-p;};
 let k=alle.filter(i=>i.id!==x.lz[0]); if(!k.length)k=alle;
 const mo=N.mussOffen(st,c).map(i=>i.id), satt=x.se>=1&&(N.WARM.has(c)||x.s2&&x.bg)&&x.se+1>=N.noetig(x,c);
 const punkte=i=>{ let p=-3*neu(i)+r();
  if(mo.includes(i.id)&&(x.se>=1||x.n>=3)&&!o.wdh) p+=satt?30:i.s===3?9:6; // Pflichtaufgaben kommen, sobald die Grundlagen sitzen
  if(i.t==='merk'&&N.WARM.has(c)&&x.n===0) p+=20; // schon unterrichtet: gleich aus dem Kopf abfragen
  if(i.s===3) p-=N.fertig(x)||o.profi?0:7;
  const fi=(x.fi||[]).find(f=>f[0]===i.id); if(fi&&!o.check) p+=x.n-fi[1]>=2||o.wdh?20:-4; // Fehler mit Abstand noch einmal
  if(o.tag&&N.tagsVon(i).has(o.tag)) p+=5;
  if(x.fr>=2) p+=i.s===1?6:0;
  else if(x.se===0&&x.n>0) p+=i.s===1?2:1;
  else if(x.se>=1){ if(!x.s2&&i.s===2)p+=4; if(!x.bg&&N.begruendet(i))p+=4; }
  if(x.n<2&&!o.check&&!N.WARM.has(c)){ if(x.n===0&&i.s===1) p+=9; if(/^(sim|text|kalk|tisch|merk)$/.test(i.t)) p-=5; } // nach dem Input leicht beginnen, dann steigern
  if(o.check) p+=(i.s===2&&/^(wahl|korb|fehler)$/.test(i.t))?8:0;
  if(o.wdh) p+=/^(sim|text|kalk|tisch)$/.test(i.t)||i.s===3?-20:i.s>=2?4:0; // die Wiederholung bleibt kurz
  if(o.typ&&i.t===o.typ) p-=3;
  return p; };
 return k.map(i=>[punkte(i),i]).sort((a,b)=>b[0]-a[0])[0]?.[1]; };

// ---------- Kapitel öffnen und Tagesplan
// Das Prüfungstraining fragt nur Geübtes ab. Es öffnet sich ab 10 neuen erarbeiteten Kann-Sätzen, in der letzten Woche schon ab 4.
N.PRUEF = {ab:10,kurz:4};
N.kapFertig = (st,i) => LP.kapitel[i].k.every(c=>{const x=N.von(st,c);return N.frei(st,c)||N.fertig(x)||x.s==='wackelt'||x.hi;});
N.kapOffen = (st,i,cfg={},d=N.tag()) => { if(i===0) return true; const z=(cfg.kap||{})[i]; if(z==='auf')return true; if(z==='zu')return false; if(z&&/^\d{4}/.test(z)&&d>=z) return true;
 const w=N.warmBis(cfg.warm); if(LP.kapitel[i].k.some(c=>w.has(c))) return true;
 if(i===7){ if([1,2,3,4,5,6].every(j=>N.kapFertig(st,j))) return true; const n=N.codes.filter(c=>!N.WARM.has(c)&&N.fertig(N.von(st,c))).length,t=cfg.ka?N.diff(d,cfg.ka):99; return n>=N.PRUEF.ab||n>=N.PRUEF.kurz&&t<=7; } return N.kapFertig(st,i-1)&&N.kapOffen(st,i-1,cfg,d); };
// Wo steht jemand gerade? Regel: Solange in einem früheren Kapitel etwas offen ist, auch Freiwilliges vom Kernweg, geht es nie von selbst ins nächste.
// Alle Wege im Ablauf fragen hier nach. Weiter kommt nur, wer Freiwilliges ausdrücklich überspringt (st.ue[Kapitel]).
// vor: früheres Kapitel, neu: nächster neuer Kann-Satz danach; frei: dort ist nur Freiwilliges offen; hilfe: dort ist nur offen, was heute schon Hilfe brauchte
N.dran = (st,cfg={},d=N.tag()) => { const p=N.plan(st,cfg,d),n=p.stationen[0]; if(!n) return null; const kn=LP.kapVon(n),k=LP.kapitel[kn].k,zu=c=>{const x=N.von(st,c);return x.hi&&x.wd>d;}; let wartet=null;
 if(!N.WARM.has(n)) for(let i=1;i<kn;i++){ const l=LP.kapitel[i].k; if(!N.kapOffen(st,i,cfg,d)) continue;
  const off=l.filter(c=>!N.fertig(N.von(st,c))),fw=off.filter(c=>N.frei(st,c)),muss=l.some(c=>st.k[c]?.n>0&&!N.WARM.has(c))?off.filter(c=>!N.frei(st,c)):[];
  const m=muss.find(c=>!zu(c)); if(m) return {c:m,i,off,vor:true,neu:n};
  const f=!st.ue?.[i]&&fw.find(c=>!zu(c)); if(f) return {c:f,i,off,vor:true,frei:!muss.length,neu:n};
  if(!wartet&&(muss.length||(fw.length&&!st.ue?.[i]))) wartet={c:muss[0]||fw[0],i,off,vor:true,frei:!muss.length,hilfe:true,neu:n}; }
 if(wartet&&!k.some(c=>st.k[c]?.n>0)) return wartet; // etwas Neues beginnt dann nur auf eigenen Wunsch
 return {c:!N.WARM.has(n)&&p.stationen.find(c=>k.includes(c)&&!N.WARM.has(c)&&st.k[c]?.n>0)||n,i:kn,off:k.filter(c=>!N.fertig(N.von(st,c)))}; };
// Freiwilliges ausdrücklich überspringen: gilt für alle Kapitel vor dem Kann-Satz neu
N.ueberspringe = (st,neu) => { st.ue=st.ue||{}; for(let i=1;i<LP.kapVon(neu);i++) if(LP.kapitel[i].k.some(c=>N.frei(st,c)&&!N.fertig(N.von(st,c)))) st.ue[i]=1; };
// Wiederholt wird nur, was diese Person hier selbst schon geübt hat (x.n > 0), nie ein neuer Kann-Satz.
N.faellig = (st,d=N.tag()) => N.codes.filter(c=>{const x=st.k[c];return x&&x.n>0&&x.wd&&x.wd<=d&&(N.fertig(x)||x.s==='wackelt'||x.hi);})
 .sort((a,b)=>{const p=c=>{const x=st.k[c],w=N.WARM.has(c)?4:0;return st.ln?.[c]?.g===0?0:x.s==='wackelt'?(x.seit<d?0:2+w):x.hi?0:(x.s==='fertig'?1:3)+w;};return p(a)-p(b)||st.k[a].wd.localeCompare(st.k[b].wd);});
// Kurze Wiederholung: höchstens etwa 5 Minuten am Tag. st.wh = {d Tag, n Aufgaben, s Sekunden}
N.WDH = {n:8,s:270};
N.whFrei = (st,d=N.tag()) => { const w=st.wh?.d===d?st.wh:{n:0,s:0}; return (w.s||0)>=N.WDH.s?0:Math.max(0,N.WDH.n-w.n); };
N.whPlus = (st,sek,d=N.tag()) => { const w=st.wh?.d===d?st.wh:{n:0,s:0}; st.wh={d,n:w.n+1,s:Math.round((w.s||0)+Math.min(90,sek))}; };
N.plan = (st,cfg={},d=N.tag()) => { N.setzeCfg(cfg); const f=N.faellig(st,d).filter(c=>!st.k[c].hi), muss=f.slice(0,N.whFrei(st,d)), stat=[], frei=[];
 for(let i=0;i<7;i++) if(N.kapOffen(st,i,cfg,d)) for(const c of LP.kapitel[i].k){const x=N.von(st,c); if(!N.fertig(x)&&(x.s!=='wackelt'||!x.n)&&!(x.hi&&x.wd>d)) (N.frei(st,c)?frei:stat).push(c);}
 stat.sort((a,b)=>N.WARM.has(b)-N.WARM.has(a)); // erst die kurzen Wiederholungen
 return {muss,rest:f.length-muss.length,stationen:stat,frei,heute:N.codes.filter(c=>st.k[c]?.fertigAm===d&&!N.WARM.has(c)).length}; };
// ---------- Zeitplan: Wie weit muss man wann sein? Gerechnet wird in Minuten Übungszeit. Annahmen: 30 Minuten je Unterrichtsstunde (der Rest geht für Anfang,
// Wiederholung und Gespräche weg), 7 Minuten je neuem Kann-Satz (C4: 12), 1 bis 2 Minuten je kurz wiederholtem, dazu die Zeit für den Input.
// „Spätestens“ heißt: Wer an dieser Marke steht, schafft den Rest noch in den Stunden vor der Klassenarbeit. Die Stunden am Tag selbst bleiben Reserve.
N.ZEIT = {std:30,neu:7,c4:12,warm:1,warm2:2,misch:2,kern:1.1}; // misch: nur die Begründung, die drei kurzen Aufgaben zählen zur Wiederholung; kern: Wer den Kernweg wählt, bekommt mehr Zeit je Kann-Satz
// Ungefähre Uhrzeiten der Stunden, damit der Plan während des Unterrichts mitläuft
N.UHR = {AKT26A:{1:[680,785],3:[580,785]},AKT26B:{2:[480,570],5:[580,785]}};
N.dauerK = c => N.WARM.has(c)?(N.itemsVon(c).some(i=>i.zw)?N.ZEIT.warm2:N.ZEIT.warm):c==='C4'?N.ZEIT.c4:N.ZEIT.neu;
const rest14=(d,name,jetzt)=>{ if(N.tag(jetzt)!==d)return 1; const m=jetzt.getHours()*60+jetzt.getMinutes(),u=(N.stunden(name)===N.STUNDEN.AKT26B?N.UHR.AKT26B:N.UHR.AKT26A)[jetzt.getDay()]; return u?Math.max(0,Math.min(1,(u[1]-m)/(u[1]-u[0]))):0; };
N.zeit = (st,cfg={},jetzt=new Date()) => { N.setzeCfg(cfg); const ka=cfg.ka||'2027-01-20',name=cfg.klasse,d=N.tag(jetzt); if(d>=ka) return null;
 const folge=[...N.WARM,...N.codes.filter(c=>!N.WARM.has(c)&&!N.frei(st,c))],gel=new Set(); let ges=0,ist=0; const bis=[];
 const fk=N.kernweg(st)?N.ZEIT.kern:1; for(const c of folge){ const w=N.dauerK(c)*fk,x=N.von(st,c),i=!N.WARM.has(c)&&LP.inputVon?.(c); ges+=w; ist+=w*(N.fertig(x)?1:N.fortschritt(x,c)); if(i&&!gel.has(i.id)){ gel.add(i.id); ges+=i.min*fk; if(st.inp?.[i.id]||N.fertig(x))ist+=i.min*fk; } const mi=LP.kapVon(c); if(mi&&folge.filter(y=>LP.kapVon(y)===mi).pop()===c&&N.mxCodes(st,mi,true).length>1){ const mx=st.mr?.[mi]||{}; ges+=N.ZEIT.misch*fk; if(mx.e||mx.sp?.[1]>1)ist+=N.ZEIT.misch*fk; } bis.push([c,ges]); }
 const tage=[]; for(let t=d;t<ka;t=N.plus(t,1)){ const n=N.stundenAm(t,name)*rest14(t,name,jetzt); if(n>0)tage.push([t,n*N.ZEIT.std]); }
 let v=tage.reduce((s,x)=>s+x[1],0); const frei=v; if(!frei) return null;
 // Marke je Unterrichtstag: Bis wohin muss man an dessen Ende spätestens sein?
 const marken=tage.map(([t,m])=>{ v-=m; const pos=Math.max(0,ges-v); return {d:t,pos,c:bis.filter(b=>b[1]<=pos+2).pop()?.[0]||''}; });
 return {ges,ist,frei,soll:Math.max(0,ges-frei),puffer:Math.round(frei-(ges-ist)),marken,fertig:ges-ist<.5}; };
// Passt ein Fall mit so vielen Minuten noch hinein? 'gut' = danach noch im Plan, 'eng' = bis eine Stunde Rückstand, sonst 'spaeter'
N.passt = (z,min) => !z?'':z.puffer>=min?'gut':z.puffer>=min-60?'eng':'spaeter';
N.zaehle = st => { const z={offen:0,arbeit:0,wackelt:0,fertig:0,sicher:0}; N.codes.forEach(c=>z[N.von(st,c).s]++); return z; };
N.prozent = st => Math.round(100*N.codes.reduce((s,c)=>s+N.fortschritt(N.von(st,c),c),0)/N.codes.length);
// Hängt fest: an zwei Tagen geübt und nicht geschafft, seit über einer Woche offen, oder drei Fehlversuche ohne Erfolg
N.haengt = (x,d=N.tag()) => (x.s==='arbeit'||x.s==='wackelt')&&(x.hi===1||x.lo>=3||(x.seit&&(x.tg.filter(t=>t>=x.seit).length>=2||N.diff(x.seit,d)>7)));

// Auffällig in den letzten Antworten: wiederholt falsch (3 in Folge, 4 der letzten 6 oder Hilfe nötig) und sehr schnell (3 der letzten 6)
N.auffaellig = x => { const l=(x.v||'').slice(-6),fl=[...l].filter(z=>/f/i.test(z)).length,sn=[...l].filter(z=>/[RHF]/.test(z)).length,a={falsch:0,schnell:0,text:[]};
  if(x.fr>=3||(!N.fertig(x)&&(x.hi===1||fl>=4))){ a.falsch=Math.max(x.fr>=3?x.fr:0,fl)||x.lo; a.text.push(x.fr>=3?`${x.fr}× hintereinander falsch`:fl>=4?`${fl} der letzten ${l.length} Antworten falsch`:`${x.lo}× falsch, braucht Hilfe`); }
  if(sn>=3){ a.schnell=sn; a.text.push(`${sn} der letzten ${l.length} Antworten sehr schnell`); } return a; };

// ---------- Lehrkraft-Eingriffe übernehmen, Stände zusammenführen
N.eingriff = (st,lk={}) => { let n=0; for(const c in lk){ const e=lk[c], x=st.k[c]=Object.assign(N.leer(),st.k[c]); if(!e||(x.lk||0)>=e.ts) continue; x.lk=e.ts; n++; x.ts=Math.max(x.ts,e.ts); const d=N.tag(new Date(e.ts));
  if(e.a==='haken'||e.a==='wdh'){x.fr=0;x.v='';} if(e.a==='haken'){x.s='fertig';x.hi=0;x.lo=0;x.iv=0;x.wd=x.n?N.plus(d,3):'';x.fertigAm=d;x.hk=1;} if(e.a==='wdh'){x.s=x.n?'wackelt':'offen';x.se=0;x.lo=0;x.hi=0;x.seit=x.n?d:'';x.wd=x.n?d:'';x.hk=0;} } return n; };
N.vereine = (a,b) => { const z=N.neu(); for(const c of new Set([...Object.keys(a.k||{}),...Object.keys(b.k||{})])){ const x=a.k?.[c],y=b.k?.[c]; z.k[c]=!x?y:!y?x:(x.ts>=y.ts?x:y); }
 const ga=a.weg,gb=b.weg; if(ga||gb) z.weg=!ga?gb:!gb?ga:ga.ts>=gb.ts?ga:gb; const wa=a.wh,wb=b.wh; if(wa||wb) z.wh=!wa?wb:!wb?wa:wa.d===wb.d?(wa.n>=wb.n?wa:wb):(wa.d>wb.d?wa:wb); z.n=Math.max(a.n||0,b.n||0); z.ts=Math.max(a.ts||0,b.ts||0); z.tage=[...new Set([...(a.tage||[]),...(b.tage||[])])].sort().slice(-60);
 for(const f of ['er','sz','inp','ls','mr','ln']){ const x=a[f]||{},y=b[f]||{}; if(a[f]||b[f]){ z[f]={}; for(const c of new Set([...Object.keys(x),...Object.keys(y)])) z[f][c]=!x[c]?y[c]:!y[c]?x[c]:(x[c].ts>=y[c].ts?x[c]:y[c]); } }
 if(a.tz||b.tz){ z.tz={}; for(const t of [...new Set([...Object.keys(a.tz||{}),...Object.keys(b.tz||{})])].sort().slice(-40)){ const x=a.tz?.[t]||[0,0],y=b.tz?.[t]||[0,0]; z.tz[t]=x[0]>=y[0]?x:y; } }
 if(a.ue||b.ue) z.ue={...a.ue,...b.ue};
 const p={}; [...(a.ps||[]),...(b.ps||[])].forEach(e=>p[e.ts]=e); z.ps=Object.values(p).sort((x,y)=>x.ts-y.ts).slice(-10); return z; };

// ---------- Lernszenarien: st.sz[id] = {v1,v2 (Abstimmung vorher/nachher), m ('p' zu zweit, 'g' zu dritt, 'a' allein), p (erreichter Schritt), g (Antworten im Gespräch), t (Ergebnis), tr (Bewertung), r (freiwillige Fragen), e (Tag gelöst), sp (verschoben: Tag, Anzahl)}
N.szVon = (st,id) => st.sz?.[id]||{};
N.szFolge = s => N.misch(s.v.map((_,i)=>i),N.rng(N.hash(s.id)));
N.szPasst = (x,re) => new RegExp(re,'i').test(String(x||'').toLowerCase().replace(/\s+/g,' '));
// Kommt von selbst: Fall vor der ersten passenden Station, Gespräch nach der letzten. Was schon im Unterricht war, kommt als Wiederholung,
// wenn sonst nichts Neues mehr offen ist. Am Tag der Klassenarbeit kommt keins mehr.
// Auf dem Kernweg kommt kein Fall von selbst, im Kapitel bleibt er zu finden.
N.szPlan = (st,cfg={},d=N.tag()) => { const p=N.plan(st,cfg,d),erste=p.stationen[0]; if(N.kernweg(st)||p.muss.length||(erste&&N.WARM.has(erste))||(cfg.ka&&d>=cfg.ka)) return null; let alt=null;
 for(const s of LP.szen||[]){ const x=N.szVon(st,s.id),neu=s.k.filter(c=>!N.WARM.has(c)); if(x.e||(x.sp&&(x.sp[0]===d||x.sp[1]>=2))||!N.kapOffen(st,s.kap,cfg,d)) continue;
  if(x.v1===undefined&&(LP.lsit||[]).some(l=>l.statt.includes(s.id)||l.danach.includes(s.id)&&N.lsVon(st,l.id).e)) continue; // steckt schon in der Lernsituation, bleibt im Kapitel freiwillig
  if(neu.length*2<=s.k.length){ if(!erste&&!alt&&s.k.every(c=>N.fertig(N.von(st,c)))) alt={s,art:'loesen'}; continue; }
  if(neu.every(c=>N.fertig(N.von(st,c)))) return {s,art:'loesen'};
  if(x.v1===undefined&&neu.includes(erste)&&!neu.some(c=>N.fertig(N.von(st,c)))) return {s,art:'start'}; }
 return alt; };

// ---------- Lernsituationen (situation.js): st.ls[id]. Angeboten wird eine, sobald alle ihre Kann-Sätze erarbeitet sind, höchstens zweimal und nicht am Tag der Klassenarbeit.
N.lsVon = (st,id) => st.ls?.[id]||{};
N.lsUnd = a => a.length<2?a.join(''):a.slice(0,-1).join(', ')+' und '+a[a.length-1];
// Was sagt die eingetragene Person selbst? x = ihr Stand in dieser Lernsituation, von = wer sie eingetragen hat
N.lsAntwort = (x,von) => (x.nein||[]).includes(von)?'nein':x.von===von||(x.be||[]).includes(von)||(x.m&&!x.von&&(x.gr||[]).includes(von))?'ja':'';
// Texte der Lernsituation für die KI-Rückmeldung (rubriken.js): Vermerk, Mail, Wendung und Transfer
N.lsTexte = s => { const b=s.bsp[0],t=(id,f,q,m)=>({id:s.id+id,t:'text',f:s.kurz+' Verschiedene Entscheidungen sind richtig, bewertet wird die Begründung. '+s.ki,q,krit:s.krit.filter(k=>k.f===f),muster:m});
 return [t('-V','v','Schreibe einen Vermerk. '+s.prod[0].replace(/^ein Vermerk für /,'Für '),b.v1+' '+b.v2),t('-M','m',s.w.ma.join('. '),b.m),...s.wend.a.map(a=>({...a,f:s.wend.f.join(' ')})),{...s.trans.a,f:s.trans.f.join(' ')}]; };
// Punktetabelle: Summe je Angebot bei den gewählten Gewichten, das beste zuerst
N.lsPunkte = (s,gw) => s.nutz.a.map(a=>[a[0],a[2].reduce((x,p,i)=>x+p*gw[i],0)/100]).sort((a,b)=>b[1]-a[1]);
// Woran man sieht, ob ein Schritt gelungen ist: ph Schritt, t für die Klasse, k kurz für eine Person, tipp für die nächste Stunde, f(x) ja, nein oder undefined (noch nicht so weit)
N.lsMess = s => { if(s.zug)return s.zug.filter(T=>T.krit?.length||T.art).map(T=>({ph:T.ph,k:T.n,t:T.n+': auf Anhieb vollständig',tipp:T.muster,f:x=>{ const e=x.mf?.[T.id]?.e; return e===undefined?undefined:e===1; }})); const D=s.dok.filter(d=>d.r!=='-'); return [
 {ph:1,k:'Mails zuordnen',t:'Mails richtig zugeordnet',tipp:'Zeigt zwei Unterlagen groß und fragt: Wobei hilft uns das?',f:x=>{ if(D.some(d=>x.o?.[d.id]===undefined))return; return D.reduce((a,d)=>a+(x.o[d.id]===d.r?1:[...d.r].some(q=>x.o[d.id].includes(q))?.5:0),0)/D.length>=.7; }},
 ...s.zeit.filter(v=>v.brauch).map(v=>{ const n=s.fra.find(f=>f.id===v.brauch); return {ph:1,k:'Nachfrage bei '+n.n,t:'Die wichtigste Nachfrage gestellt ('+n.n+')',tipp:v.fehlt+' Gemeinsam überlegen: Wen kann man das fragen?',f:x=>x.z||(x.n||[]).length>2?(x.n||[]).slice(0,3).includes(v.brauch):undefined}; }),
 {ph:1,k:'Womit anfangen?',t:'Sofort gewusst, was zuerst zu klären ist',tipp:s.zuerst.e[0].replace(/^Genau\. /,''),f:x=>x.pl?.length?x.pl[0]===0:undefined},
 ...s.zeit.map(v=>({ph:2,k:v.n||v.d,t:(v.n||v.d)+': auf Anhieb richtig eingeordnet',tipp:v.t+' Richtig: '+s.arten[v.a].replace(/\.?$/,'. ')+v.e,f:x=>{ const e=x.z?.[v.id]; return e&&(e[0]===v.a||e[1]>1)?!(e[4]??e[1]):undefined; }})),
 {ph:2,k:'Fazit',t:'Richtiges Fazit gezogen',tipp:s.urteil.q+' '+s.urteil.o[0]+' '+s.urteil.e[0].replace(/^Genau\. /,''),f:x=>x.u===undefined?undefined:x.u===0},
 ...s.rech.map((q,j)=>({ph:3,k:'Rechnung '+(j+1),t:`Rechnung ${j+1} auf Anhieb gelöst`,tipp:q.q+' '+q.w,f:x=>{ const e=x.r?.[q.id]; return e&&(e[0]||e[1]>1)?!!e[0]&&!e[1]:undefined; }})),
 ...s.krit.map((q,j)=>({ph:4,k:'„'+q.t.replace(/\.$/,'')+'“',t:'Im Text: '+q.t,tipp:'Lest zwei Texte gemeinsam und sucht die Stelle. Die Seite prüft nur Stichworte und kann sich irren.',f:x=>x.kt?!!x.kt[j]:undefined})),
 ...s.wend.a.filter(a=>!a.frei).map(a=>({ph:5,k:'Wendung',t:'Wendung vollständig gelöst',tipp:a.muster,f:x=>x.tx?.[a.id]?x.tx[a.id][0]===1:undefined}))]; };
// Auswertung für mehrere Stände: gut ab drei Vierteln, gehakt unter 60 Prozent, jeweils die deutlichsten zuerst. Schritte, die erst wenige erreicht haben, stehen hinten.
N.lsBlick = (s,xs) => { const alle=N.lsMess(s).map(m=>{ const w=xs.map(m.f).filter(q=>q!==undefined); return {...m,von:w.length,ja:w.filter(Boolean).length}; }).filter(m=>m.von),q=m=>m.ja/m.von,viel=m=>+(m.von*2>=xs.length); return {alle,gut:alle.filter(m=>q(m)>=.75).sort((a,b)=>viel(b)-viel(a)||q(b)-q(a)||b.von-a.von),hakt:alle.filter(m=>q(m)<.6).sort((a,b)=>viel(b)-viel(a)||q(a)-q(b)||b.von-a.von)}; };
N.lsPlan = (st,cfg={},d=N.tag()) => { const p=N.plan(st,cfg,d); if(N.kernweg(st)||p.muss.length||(p.stationen[0]&&N.WARM.has(p.stationen[0]))||(cfg.ka&&d>=cfg.ka)) return null;
 const dr=N.dran(st,cfg,d); // erst das Kapitel zu Ende, dann der große Fall
 if(dr&&cfg.ka&&(new Date(cfg.ka)-new Date(d))/864e5<7) return null; // in der letzten Woche gehen offene Kann-Sätze vor
 return (LP.lsit||[]).find(s=>{ const x=N.lsVon(st,s.id); return !x.m&&!x.e&&!(x.sp&&(x.sp[0]===d||x.sp[1]>=2))&&N.kapOffen(st,s.kap,cfg,d)&&!(dr&&(dr.i<s.kap||dr.i===s.kap&&!dr.hilfe))&&s.k.every(c=>N.fertig(N.von(st,c))); })||null; };

// ---------- Mischrunde am Kapitelende: drei kurze Aufgaben quer durch das Kapitel, der Kann-Satz steht erst nach der Antwort da, dann eine Begründung in eigenen Worten.
// st.mr[Kapitel] = {e Tag geschafft, r richtig, n Aufgaben, sp (verschoben: Tag, Anzahl), ts}. Gefragt wird nur selbst Geübtes.
N.MISCH = {1:'A20h',2:'A17h',3:'A24g',4:'A27f',5:'B1h',6:'C4j'}; // Begründung je Kapitel, vorhandene Profi-Aufgaben: gleiches Raster, ein Fehler kostet nichts
N.mxCodes = (st,i,alle) => LP.kapitel[i].k.filter(c=>alle?!N.frei(st,c):N.von(st,c).n>0&&N.fertig(N.von(st,c)));
N.mxOffen = (st,i) => i>0&&i<7&&LP.kapitel[i].k.every(c=>N.fertig(N.von(st,c))||N.frei(st,c)&&st.ue?.[i])&&N.mxCodes(st,i).length>1;
N.mxPlan = (st,cfg={},d=N.tag()) => { const p=N.plan(st,cfg,d); if(p.muss.length||(p.stationen[0]&&N.WARM.has(p.stationen[0]))||(cfg.ka&&d>=cfg.ka)) return 0;
 for(let i=1;i<7;i++){ const x=st.mr?.[i]||{}; if(!x.e&&!(x.sp&&(x.sp[0]===d||x.sp[1]>=2))&&N.kapOffen(st,i,cfg,d)&&N.mxOffen(st,i)) return i; } return 0; };
N.mxItems = (st,i,r=Math.random) => { const cs=N.mxCodes(st,i),tx=N.item(N.MISCH[i]),kand=[tx,...N.misch(cs.map(N.profiVon).filter(Boolean),r)].filter(y=>y.t==='text'&&cs.includes(y.k)),text=kand.find(y=>!N.von(st,y.k).pf)||kand[0];
 const kurz=c=>N.itemsVon(c).filter(y=>/^(wahl|duell|korb|multi|fehler|zahl)$/.test(y.t)&&y.s<3),wert=y=>{ const x=N.von(st,y.k),l=x.lz.indexOf(y.id); return r()+(y.s>1?1.5:0)+((x.fi||[]).some(f=>f[0]===y.id)?4:0)-(l<0?0:6-l)*.5; };
 // zuerst jeden Kann-Satz einmal, Wackliges und offene Fehler vorn, der Kann-Satz der Begründung zuletzt
 const folge=N.misch(cs,r).sort((a,b)=>(N.von(st,b).fi||[]).length-(N.von(st,a).fi||[]).length||(a===text?.k)-(b===text?.k)),aus=[];
 for(let n=0;n<3;n++) for(const c of folge){ if(aus.length>=3)break; const k=kurz(c).filter(y=>!aus.includes(y)).sort((a,b)=>wert(b)-wert(a))[0]; if(k)aus.push(k); }
 return [...N.misch(aus,r),...(text?[text]:[])]; };

// ---------- Lernzettel: Selbsteinschätzung st.ln[c] = {g 1 gewusst | 0 noch nicht, d Tag, wd alter Termin, ts}. Sie ist kein Nachweis und ändert den Status nie.
// „Noch nicht“ holt den Kann-Satz nur in die nächste Wiederholung vor.
N.lnSetz = (st,c,g,jetzt=new Date()) => { const d=N.tag(jetzt),x=st.k[c],alt=st.ln?.[c]; if(!x||!x.n) return ''; st.ln=st.ln||{}; const wd=alt?.g===0&&alt.d===d?alt.wd:x.wd;
 if(!g&&N.fertig(x)){ const m=N.plus(d,1); x.wd=wd&&wd<m?wd:m; } else if(g&&alt?.g===0&&alt.d===d&&N.fertig(x)) x.wd=wd;
 st.ln[c]={g:g?1:0,d,ts:+jetzt}; if(!g)st.ln[c].wd=wd; x.ts=st.ts=+jetzt; return g?'gewusst':N.fertig(x)?'vor':'uebt'; };

// ---------- Prüfungstraining: gemischt, gewichtet nach Schwächen, ohne die echten Aufgaben
N.pruefung = (st,n=12,r=Math.random,bereich) => { const cs=bereich||N.codes.filter(c=>!LP.kapitel[0].k.includes(c)).concat(['A8','A11','A13']).filter(c=>N.von(st,c).n>0); // nur, was schon geübt wurde
 const nach=cs.map(c=>{const x=N.von(st,c);return [r()+(x.s==='wackelt'?.6:x.s==='sicher'?-.3:x.s==='offen'?-.5:.1),c];}).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
 const aus=[]; const mussC=nach.filter(c=>c==='C4').concat(nach.filter(c=>c!=='C4')); for(const c of mussC){ if(aus.length>=n)break; const k=N.itemsVon(c).filter(i=>!/^(sim|tisch)$/.test(i.t)&&(i.s>=2||LP.kapitel[0].k.includes(c))&&(i.t!=='text'||aus.filter(y=>y.t==='text').length<2)); if(k.length) aus.push(k[Math.floor(r()*k.length)]); }
 return N.misch(aus,r); };
// Klassen-Check: alle bekommen dieselben Aufgaben
N.klassenItems = (codes,seed,proSatz=1) => { const r=N.rng(seed), aus=[]; for(const c of codes){ let k=N.itemsVon(c).filter(i=>/^(wahl|duell|fehler)$/.test(i.t)); if(!k.length)k=N.itemsVon(c).filter(i=>/^(korb|multi|zahl)$/.test(i.t)); aus.push(...N.misch(k,r).slice(0,proSatz).map(i=>i.id)); } return aus; };
})();

// Grafiken zu den Kann-Sätzen: ein SVG je Satz, aufgebaut in Schritten (data-s). Dieselben Grafiken laufen im Erklärvideo.
(function(){
const G = LP.grafik = {}, esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
// t: Text (| = neue Zeile), b: Kasten, p: Pfeil, l: Linie, s: Schritt
const t=(x,y,s,o={})=>{const z=String(s).split('|'),g=o.g||26,h=Math.round(g*1.22);return `<text x="${x}" y="${y}" font-size="${g}" text-anchor="${o.a||'middle'}" class="${o.k||''}${o.f?' f':''}">`+z.map((v,i)=>`<tspan x="${x}" dy="${i?h:0}">${esc(v)}</tspan>`).join('')+'</text>';};
const b=(x,y,w,h,k,s,o={})=>{const r=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r??14}" class="k ${k}"/>`;if(!s)return r;const g=o.g||26,n=String(s).split('|').length,lh=Math.round(g*1.22);return r+t(o.a==='start'?x+16:x+w/2,y+h/2-(n-1)*lh/2+g*.36,s,{...o,g,k:k+'t'});};
const p=(x1,y1,x2,y2,k='')=>{const a=Math.atan2(y2-y1,x2-x1),q=(d,w)=>`${(x2-d*Math.cos(a)+w*Math.sin(a)).toFixed(1)},${(y2-d*Math.sin(a)-w*Math.cos(a)).toFixed(1)}`;return `<line x1="${x1}" y1="${y1}" x2="${(x2-12*Math.cos(a)).toFixed(1)}" y2="${(y2-12*Math.sin(a)).toFixed(1)}" class="pf ${k}"/><polygon points="${x2},${y2} ${q(18,10)} ${q(18,-10)}" class="ps ${k}"/>`;};
const l=(x1,y1,x2,y2,k='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="pf ${k}"/>`;
const s=(n,...k)=>`<g data-s="${n}">${k.join('')}</g>`;
const G0=(c,hoehe,alt,...k)=>{G[c]={h:hoehe,alt,svg:k.join('')};};
const E=(x,y,e,g=46)=>`<text x="${x}" y="${y}" font-size="${g}" text-anchor="middle">${e}</text>`;

G0('A14',430,'Zeitstrahl: Am Dienstag entsteht der Kaufvertrag, das Verpflichtungsgeschäft. Am Freitag wird geliefert, später bezahlt, das ist die Erfüllung. Eigentümer wird der Käufer erst mit der Übergabe.',
 s(1,t(160,34,'Verpflichtung',{f:1}),b(20,50,280,118,'bl','Dienstag|Kaufvertrag|§ 433 BGB'),t(160,200,'🤝 versprochen',{k:'le'})),
 s(2,p(305,109,345,109),t(485,34,'Erfüllung',{f:1}),b(350,50,270,118,'gr','Freitag: Übergabe|Später: Zahlung|§ 929 BGB'),t(485,200,'📦 💶 eingelöst',{k:'le'})),
 s(3,t(20,266,'Wem gehört die Ware?',{a:'start',f:1}),b(20,284,325,58,'ge','noch dem Verkäufer')),
 s(4,b(350,284,270,58,'gr','dem Käufer'),l(347,240,347,360,'st'),t(347,392,'Übergabe',{f:1})));
G0('A15',400,'Der Verkäufer muss die Sache übergeben, Eigentum verschaffen und mangelfrei liefern. Der Käufer muss zahlen und abnehmen.',
 s(1,t(155,36,'Verkäufer',{f:1,g:30}),b(15,54,280,86,'bl','1. Sache|übergeben')),s(2,b(15,152,280,86,'bl','2. Eigentum|verschaffen')),s(3,b(15,250,280,86,'bl','3. mangelfrei|liefern')),
 s(4,t(485,36,'Käufer',{f:1,g:30}),b(345,54,280,86,'ge','1. Kaufpreis|zahlen')),s(5,b(345,152,280,86,'ge','2. Ware|abnehmen')),
 s(1,t(155,376,'§ 433 Abs. 1 BGB',{k:'le'})),s(4,t(485,376,'§ 433 Abs. 2 BGB',{k:'le'})));
G0('A16',380,'Zahlt der Käufer nicht rechtzeitig, droht Zahlungsverzug. Nimmt er die Ware nicht ab, droht Annahmeverzug.',
 s(1,t(150,36,'Pflicht des Käufers',{f:1}),b(15,56,270,100,'ge','💶 Kaufpreis|zahlen')),s(2,p(292,106,350,106),b(355,56,270,100,'ro','zahlt zu spät:|Zahlungsverzug')),
 s(3,b(15,186,270,100,'ge','📦 Ware|abnehmen')),s(4,p(292,236,350,236),b(355,186,270,100,'ro','nimmt nicht ab:|Annahmeverzug')),
 s(5,t(320,340,'Der Vertrag bleibt trotzdem bestehen.',{f:1})));
G0('A17',470,'Nichtig: von Anfang an unwirksam. Anfechtbar: gültig, bis angefochten wird, dann rückwirkend nichtig. Schwebend unwirksam: wartet auf die Eltern.',
 s(1,t(20,36,'Nichtig',{a:'start',f:1,g:30}),b(20,50,600,56,'ro','✗ von Anfang an unwirksam')),
 s(2,t(20,162,'Anfechtbar',{a:'start',f:1,g:30}),b(20,176,330,56,'gr','✓ erst einmal gültig')),
 s(3,b(360,176,260,56,'ge','Anfechtung!')),s(4,p(600,262,30,262,'ro'),t(320,292,'rückwirkend nichtig (§ 142 BGB)',{k:'le'})),
 s(5,t(20,352,'Schwebend unwirksam',{a:'start',f:1,g:30}),b(20,366,330,86,'ge','⏳ Vertrag eines|Minderjährigen wartet'),b(370,366,250,86,'','Eltern sagen|Ja oder Nein')));
G0('A18',450,'Vier Schubladen der Nichtigkeit: Person, Ernst, Form, Inhalt.',
 s(1,b(15,15,300,200,'bl'),t(165,55,'👤 Person',{f:1,g:30,k:'blt'}),t(165,98,'geschäftsunfähig|bewusstlos, gestört|§ 105 BGB',{k:'blt',g:25})),
 s(2,b(325,15,300,200,'ge'),t(475,55,'🎭 Ernst',{f:1,g:30,k:'get'}),t(475,98,'Scheingeschäft § 117|Scherz § 118|BGB',{k:'get',g:25})),
 s(3,b(15,230,300,200,'gr'),t(165,270,'📝 Form',{f:1,g:30,k:'grt'}),t(165,313,'vorgeschriebene|Form fehlt|§ 125 BGB',{k:'grt',g:25})),
 s(4,b(325,230,300,200,'ro'),t(475,270,'⛔ Inhalt',{f:1,g:30,k:'rot'}),t(475,313,'verboten § 134|sittenwidrig § 138|BGB',{k:'rot',g:25})));
G0('A19',600,'Wo ist der Fehler passiert? Beim Schreiben, im Kopf, an der Sache, unterwegs, durch Lüge oder Druck.',
 t(20,34,'Was ist passiert?',{a:'start',f:1}),t(340,34,'Anfechtungsgrund',{a:'start',f:1}),
 ...[['✍️ vertippt','Erklärungsirrtum|§ 119 Abs. 1'],['💭 Wort falsch|verstanden','Inhaltsirrtum|§ 119 Abs. 1'],['🔍 an der Sache|geirrt','Eigenschaftsirrtum|§ 119 Abs. 2'],['📨 falsch|übermittelt','Übermittlungsirrtum|§ 120']].map(([a,c],i)=>s(i+1,b(15,50+i*92,290,80,'',a),p(310,90+i*92,335,90+i*92),b(340,50+i*92,285,80,'bl',c,{g:25}))),
 s(5,b(15,422,290,80,'','🤥 belogen|oder bedroht'),p(310,462,335,462),b(340,422,285,80,'ro','Täuschung, Drohung|§ 123',{g:25})),
 s(6,b(15,520,290,66,'ge','Irrtum:|unverzüglich'),b(340,520,285,66,'ge','Täuschung, Drohung:|1 Jahr',{g:25})));
G0('A20',560,'Entscheidungsweg: Gab es ein verbindliches Angebot und passt die Bestellung dazu, ist sie die Annahme. Sonst ist sie ein Antrag.',
 s(1,b(120,12,400,82,'ge','Gab es vorher ein|verbindliches Angebot?')),
 s(2,p(200,98,160,140,''),t(140,122,'ja',{f:1}),b(15,145,300,82,'ge','Bestellung pünktlich|und unverändert?')),
 s(3,p(165,232,165,278),t(195,264,'ja',{f:1}),b(15,283,300,82,'bl','Bestellung =|Annahme')),
 s(4,p(440,98,480,278),t(500,190,'nein',{f:1}),p(318,190,385,278),t(386,232,'nein',{f:1}),b(335,283,290,82,'ge','Bestellung =|Antrag')),
 s(5,p(480,370,480,404),b(335,408,290,60,'','Bestätigung, Lieferung',{g:25}),p(480,472,480,496)),
 s(3,p(165,370,165,496)),s(6,b(15,500,610,52,'gr','✓ Kaufvertrag')));
G0('A21',380,'Drei Teile der Vertragsfreiheit: Abschlussfreiheit, Inhaltsfreiheit, Formfreiheit.',
 ...[['Abschluss','ob und|mit wem?','🤝','Großhändler|selbst|aussuchen','bl'],['Inhalt','was?','📋','5 % Rabatt|aushandeln','ge'],['Form','wie?','💬','am Telefon|bestellen','gr']].map(([n,f,e,x,k],i)=>s(i+1,b(12+i*210,12,196,350,k),E(110+i*210,70,e),t(110+i*210,118,n,{f:1,g:30,k:k+'t'}),t(110+i*210,160,f,{k:k+'t'}),t(110+i*210,262,x,{k:k+'t',g:25}))));
G0('A22',470,'Grenzen der Vertragsfreiheit beim Abschluss, beim Inhalt und bei der Form.',
 ...[['Abschluss','Strom-Grundversorgung,|Kfz-Haftpflicht,|keine Diskriminierung (AGG)','bl'],['Inhalt','Verbote § 134 BGB,|gute Sitten § 138 BGB,|Verbraucherschutz','ge'],['Form','Notar beim|Grundstückskauf|§ 311b BGB','gr']].map(([n,x,k],i)=>s(i+1,b(12,12+i*152,190,138,k,n,{g:30,f:1}),t(228,94+i*152,'🚧',{g:38}),b(256,12+i*152,372,138,'',x,{g:25}))));
G0('A23',560,'Treppe der Formvorschriften: Textform, Schriftform, öffentliche Beglaubigung, notarielle Beurkundung.',
 s(4,b(12,12,616,124,'ro'),t(30,52,'🏛️ Notarielle Beurkundung',{a:'start',f:1,g:29,k:'rot'}),t(30,88,'Notar: ganzer Inhalt (§ 128 BGB)|Grundstückskauf',{a:'start',k:'rot'})),
 s(3,b(62,148,566,124,'ge'),t(80,188,'🔏 Öffentliche Beglaubigung',{a:'start',f:1,g:29,k:'get'}),t(80,224,'Notar: nur Unterschrift (§ 129 BGB)|Anmeldung zum Handelsregister',{a:'start',k:'get',g:25})),
 s(2,b(112,284,516,124,'bl'),t(130,324,'✍️ Schriftform',{a:'start',f:1,g:29,k:'blt'}),t(130,360,'eigene Unterschrift (§ 126 BGB)|Kündigung des Arbeitsvertrags',{a:'start',k:'blt'})),
 s(1,b(162,420,466,124,''),t(180,460,'📧 Textform',{a:'start',f:1,g:29}),t(180,496,'lesbar, ohne Unterschrift|z. B. E-Mail (§ 126b BGB)',{a:'start'})),
 s(5,p(24,544,24,150,''),t(40,484,'immer|strenger',{g:24,k:'le',a:'start'})));
G0('A24',500,'AGB gelten gegenüber Verbrauchern bei Hinweis, Lesemöglichkeit und Einverständnis. Eine persönliche Absprache geht vor.',
 s(1,b(12,12,616,64,'bl','👉 1. deutlicher Hinweis',{a:'start',f:1})),s(2,b(12,86,616,64,'bl','👀 2. Möglichkeit zum Lesen',{a:'start',f:1})),s(3,b(12,160,616,64,'bl','👍 3. Kunde ist einverstanden',{a:'start',f:1})),
 s(4,p(320,230,320,262),b(12,268,616,62,'gr','✓ Die AGB gelten (§ 305 Abs. 2 BGB)',{f:1})),
 s(5,b(12,356,300,128,'ge','💬 Persönliche|Absprache|§ 305b BGB'),t(341,430,'>',{g:44,f:1}),b(370,356,258,128,'','📄 AGB')));
G0('A25',450,'In die AGB gehört, was für alle gleich ist. In den Vertrag gehört das Persönliche.',
 s(1,b(12,12,330,420,'bl'),t(177,54,'📄 AGB',{f:1,g:30,k:'blt'}),t(177,88,'für alle gleich',{k:'blt'})),
 s(2,t(34,142,'🚚 Lieferung|💶 Zahlung, Verzug|🔑 Eigentumsvorbehalt|🔧 Mängel, Haftung|📍 Erfüllungsort,|      Gerichtsstand',{a:'start',k:'blt',g:27})),
 s(3,b(362,12,266,420,'ge'),t(495,54,'🖊️ Vertrag',{f:1,g:30,k:'get'}),t(495,88,'nur dieser Kunde',{k:'get'}),t(384,142,'🙂 Name|🚗 Fahrzeug|🏷️ Preis|📅 Termin',{a:'start',k:'get',g:27})));
G0('A26',420,'AGB sparen Zeit und Geld, können aber Kunden benachteiligen. Deshalb schützt das BGB.',
 s(1,b(12,12,300,220,'gr'),t(162,54,'👍 Nutzen',{f:1,g:30,k:'grt'}),t(162,98,'spart Zeit und Kosten|gleiche Abläufe|weniger Streit|Risiken begrenzen',{k:'grt',g:25})),
 s(2,b(328,12,300,220,'ro'),t(478,54,'⚠️ Gefahr',{f:1,g:30,k:'rot'}),t(478,98,'einseitig formuliert|klein gedruckt|selten gelesen',{k:'rot',g:25})),
 s(3,p(478,236,420,284,'ro'),b(12,290,616,114,'bl','🛡️ Schutz durch das BGB|Unfaire Klauseln sind unwirksam|(§§ 305 bis 310 BGB)',{g:27})));
G0('A27',470,'Drei Arten von Ersatzteilen, geordnet nach Vorgabe und Qualität.',
 s(1,l(12,150,628,150,'st'),t(628,106,'Qualität des|Originals',{a:'end',k:'le',g:24})),
 s(2,b(24,150,184,200,'gr','📦|Original|nach Vorgabe',{f:1,g:26})),
 s(3,b(228,112,184,238,'bl','📦|gleich-|wertig',{f:1,g:26})),
 s(4,b(432,230,184,120,'ro','📦 unter-|schiedlich',{f:1,g:26})),
 s(2,t(116,384,'Vorgaben des|Fahrzeug-|herstellers',{g:24})),s(3,t(320,384,'anderer Herstel-|ler, mindestens|so gut',{g:24})),s(4,t(524,384,'passt zum Al-|ter des Autos',{g:24})));
G0('A28',430,'Ein Zulieferer fertigt das gleiche Teil für zwei Schachteln. Beide enthalten ein Originalteil.',
 s(1,b(150,12,340,92,'','🏭 Zulieferer fertigt nach|Vorgabe der Automarke')),
 s(2,p(230,108,150,158),b(12,162,290,104,'bl','📦 Schachtel der|Automarke')),s(3,p(410,108,490,158),b(338,162,290,104,'ge','📦 Schachtel des|Zulieferers')),
 s(4,p(157,270,250,318),p(483,270,390,318),b(12,322,616,92,'gr','Gleiche Fertigung =|beides Originalteile',{f:1,g:29})));
G0('B1',500,'Besitz heißt haben, Eigentum heißt gehören. Beim Leasing, beim Dieb und in der Bücherei fallen beide auseinander.',
 s(1,b(12,12,300,150,'ge','🖐️ Besitz|„Ich habe es.“|§ 854 BGB',{g:28})),s(2,b(328,12,300,150,'bl','📜 Eigentum|„Es gehört mir.“|§ 903 BGB',{g:28})),
 s(3,t(20,212,'Beispiele',{a:'start',f:1}),b(12,230,190,76,'','🚗 Leasing',{f:1}),b(212,230,200,76,'ge','Fahrschule'),b(422,230,206,76,'bl','Leasingfirma')),
 s(4,b(12,316,190,76,'','📖 Bücherei',{f:1}),b(212,316,200,76,'ge','du'),b(422,316,206,76,'bl','Bücherei')),
 s(5,b(12,402,190,76,'','🕵️ Diebstahl',{f:1}),b(212,402,200,76,'ge','der Dieb'),b(422,402,206,76,'bl','der Bestohlene',{g:25})));
G0('B2',450,'Einfacher Eigentumsvorbehalt: Der Käufer fährt das Auto ab dem ersten Tag. Eigentümer wird er mit der letzten Rate.',
 s(1,b(12,12,190,76,'','🚗 Übergabe',{f:1}),b(214,12,220,76,'','Rate 1 … 23'),b(446,12,182,76,'gr','Rate 24 ✓',{f:1})),
 s(2,t(20,136,'Wer besitzt das Auto?',{a:'start',f:1}),b(12,152,616,60,'ge','🖐️ die Käuferin')),
 s(3,t(20,262,'Wem gehört das Auto?',{a:'start',f:1}),b(12,278,422,60,'bl','📜 dem Verkäufer')),s(4,b(446,278,182,60,'ge','der Käuferin'),l(440,96,440,348,'st')),
 s(5,t(320,396,'Alles bezahlt? Dann geht das Eigentum|automatisch über (§ 449 BGB).')));
G0('B3',480,'Verlängerter Eigentumsvorbehalt: Der Händler verkauft weiter, die Forderung gegen den Endkunden geht an den Lieferer.',
 s(1,b(12,12,200,92,'bl','🏭 Lieferer',{f:1}),p(216,58,424,58),t(320,44,'Ware'),b(428,12,200,92,'ge','🏪 Händler',{f:1}),t(528,136,'Rechnung offen',{k:'le',g:25})),
 s(2,p(528,150,528,238),t(540,204,'Ware',{a:'start'}),b(428,242,200,92,'gr','🙂 Kunde',{f:1}),t(528,366,'jetzt Eigentümer',{k:'le',g:25})),
 s(3,p(424,288,130,110,'ro'),t(60,212,'💶 Forderung',{a:'start',f:1,g:29,k:'rot2'})),
 s(4,b(12,392,616,76,'ro','Ware weg? Der Lieferer bekommt|die Forderung gegen den Kunden.',{g:27})));
G0('B4',430,'Erweiterter Eigentumsvorbehalt: Erst wenn alle Rechnungen bezahlt sind, gehört die Ware dem Käufer.',
 s(1,b(12,12,300,104,'gr','Mai: Lack geliefert|✓ bezahlt',{g:27})),s(2,b(328,12,300,104,'ro','Juni: Lack geliefert|✗ noch offen',{g:27})),
 s(3,p(162,120,250,166),p(478,120,390,166),b(12,170,616,92,'bl','📜 Mai-Lack und Juni-Lack|gehören noch dem Lieferer',{g:28})),
 s(4,p(320,268,320,304),b(12,308,616,104,'ge','Erst wenn ALLE Rechnungen bezahlt|sind, gehört dem Händler die Ware.',{g:28})));
G0('C1',430,'Interne Bezugsquellen liegen im Betrieb, externe außerhalb.',
 s(1,b(12,12,300,400,'bl'),t(162,56,'🏢 intern',{f:1,g:30,k:'blt'}),t(162,90,'schnell, bewährt',{k:'blt'}),t(34,146,'Liefererdatei|Artikeldatei|alte Angebote|Einkaufsstatistik|Kolleginnen und|Kollegen',{a:'start',k:'blt',g:27})),
 s(2,b(328,12,300,400,'ge'),t(478,56,'🌍 extern',{f:1,g:30,k:'get'}),t(478,90,'neue Lieferer',{k:'get'}),t(350,146,'Internet, B2B|Fachmessen|Fachzeitschriften|Kataloge|Branchenbuch|Vertreter, IHK',{a:'start',k:'get',g:27})));
G0('C2',480,'Bestandteile einer bestimmten Anfrage: Was, wie gut, wie viel, wann, zu welchen Bedingungen.',
 s(1,b(12,12,616,52,'','✉️ Anfrage: unverbindlich und formfrei',{f:1})),
 ...[['Was?','Ladekabel Typ 2, 5 m'],['Wie gut?','11 kW, geprüfte Qualität'],['Wie viel?','40 Stück'],['Wann?','Lieferung bis 12. März'],['Bedingungen?','Preis, Rabatt, Skonto, Fracht']].map(([q,a],i)=>s(i+2,b(12,76+i*80,210,70,'bl',q,{f:1}),b(232,76+i*80,396,70,'',a))));
G0('C3',470,'Zahlungszeitpunkte: Vorauszahlung vor der Lieferung, Zahlung bei Lieferung, Zahlungsziel danach. Skonto belohnt schnelle Zahlung.',
 s(1,p(20,130,624,130),b(222,96,196,68,'','📦 Lieferung',{f:1})),
 s(2,b(12,12,196,72,'ro','Voraus-|zahlung'),t(110,196,'Risiko:|Käufer',{k:'le'})),
 s(3,b(222,12,196,72,'gr','Zug um Zug'),t(320,196,'Risiko:|gering',{k:'le'})),s(4,b(432,12,196,72,'ge','Zahlungsziel|20 Tage'),t(530,196,'Risiko:|Verkäufer',{k:'le'})),
 s(5,t(20,284,'Rechnung 500 €, 3 % Skonto in 8 Tagen',{a:'start',f:1}),b(12,302,246,70,'gr','Tag 1 bis 8')),s(6,b(268,302,360,70,'ge','Tag 9 bis 20')),
 s(5,t(135,412,'485 €',{f:1,g:32})),s(6,t(448,412,'500 €',{f:1,g:32})),s(6,t(320,454,'Skonto = Belohnung für Tempo',{k:'le'})));
const st=[['Listeneinkaufspreis','20 × 50 €','1.000 €','bl'],['− Rabatt 10 %','von 1.000 €','− 100 €',''],['Zieleinkaufspreis','','900 €','bl'],['− Skonto 2 %','von 900 €','− 18 €',''],['Bareinkaufspreis','','882 €','bl'],['+ Bezugskosten','Fracht','+ 30 €',''],['Bezugspreis','','912 €','gr']];
G0('C4',490,'Rechenschema: Listeneinkaufspreis 1.000 Euro, minus Rabatt 100, Zieleinkaufspreis 900, minus Skonto 18, Bareinkaufspreis 882, plus Fracht 30, Bezugspreis 912 Euro.',
 ...st.map(([n,x,w,k],i)=>s(i+1,b(12,10+i*67,616,60,k),t(28,49+i*67,n,{a:'start',f:!!k,k:k?k+'t':''}),x?t(440,49+i*67,x,{a:'end',k:'le',g:24}):'',t(612,49+i*67,w,{a:'end',f:1,g:28,k:k?k+'t':''}))));
G0('C5',480,'Scoring-Tabelle: Gewicht mal Punkte. Lieferer A kommt auf 6,0, Lieferer B auf 7,5 Punkte.',
 s(1,b(12,12,250,64,'','Kriterium',{f:1}),b(12,86,250,84,'bl','Preis'),b(12,180,250,84,'bl','Lieferzeit')),
 s(2,b(270,12,110,64,'','Gew.',{f:1}),b(270,86,110,84,'','50 %'),b(270,180,110,84,'','50 %')),
 s(3,b(388,12,116,64,'','A',{f:1}),b(512,12,116,64,'','B',{f:1}),b(388,86,116,84,'','8|Punkte',{g:25}),b(512,86,116,84,'','6|Punkte',{g:25}),b(388,180,116,84,'','4|Punkte',{g:25}),b(512,180,116,84,'','9|Punkte',{g:25})),
 s(4,t(20,316,'A: 0,5 × 8 + 0,5 × 4 = 4,0 + 2,0',{a:'start'}),t(20,354,'B: 0,5 × 6 + 0,5 × 9 = 3,0 + 4,5',{a:'start'})),
 s(5,b(12,380,300,84,'','A: 6,0 Punkte',{g:29}),b(328,380,300,84,'gr','✓ B: 7,5 Punkte',{f:1,g:29})));
G0('C6',400,'Vorteile: ganzes Bild, nachvollziehbar, anpassbar. Nachteile: subjektiv, aufwendig, scheinbar genau.',
 s(1,b(12,12,300,300,'gr'),t(162,58,'👍 Vorteile',{f:1,g:30,k:'grt'}),t(162,112,'zählt mehr als|nur den Preis',{k:'grt',g:27})),s(2,t(162,196,'nachvollziehbar',{k:'grt',g:27}),t(162,246,'passt zum Betrieb',{k:'grt',g:27})),
 s(3,b(328,12,300,300,'ro'),t(478,58,'👎 Nachteile',{f:1,g:30,k:'rot'}),t(478,112,'subjektiv: Menschen|vergeben Punkte',{k:'rot',g:27})),s(4,t(478,196,'kostet Zeit',{k:'rot',g:27}),t(478,246,'wirkt genauer,|als es ist',{k:'rot',g:27})),
 s(5,t(320,366,'Mehr sehen, aber nicht ganz objektiv.',{f:1})));
G.bild = c => { const g=G[c]; if(!g)return null; const d=new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 ${g.h}" class="grafik" role="img" aria-label="${esc(g.alt).replace(/"/g,'&quot;')}">${g.svg}</svg>`,'image/svg+xml'); return document.importNode(d.documentElement,true); };
})();

// Erzeugt aus video/drehbuch.js und src/videos
LP.filme={"kaufvertrag":{"t":"Kaufvertrag und Pflichten","d":"0:54","v":"b3121e"},"wackeln":{"t":"Nichtig oder anfechtbar?","d":"1:11","v":"534b60"},"bestellung":{"t":"Die Bestellung","d":"0:56","v":"ec329e"},"freiheit":{"t":"Vertragsfreiheit und ihre Grenzen","d":"0:50","v":"e30f76"},"form":{"t":"Formvorschriften","d":"0:57","v":"540083"},"agb":{"t":"AGB: das Kleingedruckte","d":"0:59","v":"b28657"},"teile":{"t":"Original oder gleichwertig?","d":"0:52","v":"bdec21"},"eigentum":{"t":"Besitz oder Eigentum?","d":"0:43","v":"e28f96"},"vorbehalt":{"t":"Der Eigentumsvorbehalt","d":"0:56","v":"311b80"},"einkauf":{"t":"Lieferer finden und anfragen","d":"1:00","v":"4dc1df"},"bezugspreis":{"t":"Den Bezugspreis berechnen","d":"1:00","v":"bee2e9"},"scoring":{"t":"Angebote mit Punkten vergleichen","d":"0:52","v":"52dfae"}};

// Zeichnet die Input-Teile aus src/inhalt/07_input.js: auf der Lernseite, als Fenster über einer Aufgabe und groß für den Prowise.
(function(){
const {h,md,leeren}=LP.ui,Q=LP.input={}; const merk={}; // Eingaben bleiben, bis die Seite neu geladen wird
const absatz=x=>h('p',{},md(x));
const zeile=(...k)=>h('tr',{},...k);
const TEILE={
 fall:(i,x)=>h('div.bsp',{},h('b',{},'Der Fall'),absatz(x)),
 film:(i,id)=>{ const s=(LP.szen||[]).find(z=>z.film?.id===id); return LP.ui.film(s?s.film:(LP.filme||{})[id]&&{id,...LP.filme[id]},s?'Video zum Fall':'Erklärvideo'); },
 bild:(i,c)=>h('figure',{},LP.grafik.bild(c)),
 t:(i,u,...x)=>[h('h3',{},u),x.map(absatz)],
 gesetz:(i,u,...x)=>h('div.gesetz',{},h('b',{},u),x.map(y=>y[0]==='→'?h('p.heisst',{},md(y)):absatz(y))),
 zwei:(i,...k)=>h('div.gegen',{},k.map(([u,...x])=>h('div',{},h('h3',{},u),x.map(absatz)))),
 merke:(i,x)=>h('p.merke',{},'💡 '+x),
 // Auf schmalen Bildschirmen steht der Spaltenkopf vor jedem Wert
 tab:(i,kopf,zeilen,fuss)=>[h('table.itab',{kl:kopf.length>3?'eng':''},h('thead',{},zeile(kopf.map(k=>h('th',{scope:'col'},k)))),h('tbody',{},zeilen.map(z=>zeile(z.map((w,j)=>j?h('td',{'data-k':kopf[j]},md(w)):h('th',{scope:'row'},md(w))))))),fuss&&h('p.klein',{},fuss)],
 // Ein Blatt Papier mit Briefkopf, daneben je Absatz ein gelber Zettel. „Überschrift|Text“ ergibt einen Absatz mit Überschrift.
 brief:(i,u,saetze,o)=>[u&&h('h3',{},u),h('div.brief',{},h('div.blatt',{'aria-hidden':'true'}),h('div.bkopf',{},h('p.bfirma',{},o.firma),h('p.btitel',{},o.titel),h('p.bunter',{},o.unter)),
  saetze.map(([a,b])=>{ const [k,s]=a.includes('|')?a.split('|'):['',a]; return h('div.bsatz',{},h('div.btext',{},k&&h('b',{},k),h('p',{},s)),h('p.zettel',{},md(b))); }),h('p.bfuss',{},o.fuss||''))],
 loesung:(i,u,fall,schritte)=>h('div.mloes',{},h('h3',{},u),absatz(fall),h('ol',{},schritte.map(([a,b])=>h('li',{},h('b',{},a),absatz(b))))),
 rechnung:(i,u,zeilen,fuss)=>h('div.rechn',{},h('h3',{},u),zeilen.map(([a,b,c,d])=>h('div.rz',{kl:/^[−+]/.test(a)?'ab':''},h('span.ra',{},a,b&&h('small',{},b)),h('b.rb',{},c),d&&h('p.klein',{},md(d)))),fuss&&h('p.klein',{},fuss)),
 fuell:(i,u,auftrag,gruende,faelle)=>{ const m=merk[i.id+'f']||=faelle.map(()=>-1),box=h('div.fuell',{}); const mal=(pruef)=>{ leeren(box); let r=0;
   const felder=faelle.map(([f,ok,e],n)=>{ const s=h('select',{'aria-label':'Grund für Fall '+(n+1),on:{change:x=>{m[n]=+x.target.value;k.classList.remove('r','f');k.querySelector('.fe')?.remove();}}},h('option',{value:-1},'Grund wählen …'),gruende.map((g,j)=>h('option',{value:j,selected:m[n]===j},g))); const gut=m[n]===ok; if(gut)r++; const k=h('div.kz',{kl:pruef&&m[n]>=0?(gut?'r':'f'):''},h('p',{},(n+1)+'. '+f),s,pruef&&m[n]>=0&&h('p.fe',{},gut?'✓ '+e:'✗ Noch nicht. Lies oben noch einmal nach.')); return k; });
   const st=h('p.klein',{role:'status'},pruef?`${r} von ${faelle.length} richtig.`+(r===faelle.length?' Die Tabelle ist fertig. Du findest sie hier später wieder.':''):'');
   LP.ui.an(box,[h('h3',{},u),h('p',{},auftrag),h('div.korb',{},felder),st,h('div.knopfreihe',{},h('button.neben',{type:'button',klick:()=>{if(m.every(x=>x<0)){st.textContent='Wähle zuerst einen Grund aus.';return;}mal(true);}},'Tabelle prüfen'),h('button.link',{type:'button',klick:()=>{faelle.forEach((f,n)=>m[n]=f[1]);mal(true);}},'Lösung zeigen'))]); };
  mal(m.some(x=>x>=0)); return box; },
 luecken:(i,u,auftrag,zeilen)=>{ const m=merk[i.id+'l']||={},box=h('div.rechn.fuell',{}),E=c=>(c/100).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' €'; const mal=pruef=>{ leeren(box); let r=0,n=0;
   const z=zeilen.map(([a,b,c,da,e],j)=>{ const ab=/^[−+]/.test(a)?'ab':''; if(da)return h('div.rz',{kl:ab},h('span.ra',{},a,b&&h('small',{},b)),h('b.rb',{},E(c))); n++; const v=LP.kern.zahl(m[j]),zok=Math.abs(v*100-c)<.5,eh=LP.kern.einheit(m[j])==='€',gut=zok&&eh; if(gut)r++; const f=pruef&&m[j]; return h('div.rz',{kl:ab},h('span.ra',{},a,b&&h('small',{},b)),h('span.rb',{},h('input',{inputmode:'text',placeholder:'mit Einheit','aria-label':a+', mit Einheit',value:m[j]||'',kl:f?(gut?'r':'f'):'',on:{input:x=>{m[j]=x.target.value;x.target.classList.remove('f');}}})),f&&h('p.klein',{},gut?'✓ '+e.split('. Hast du')[0]:'✗ '+(!eh?(zok?'Die Zahl stimmt. ':'')+(LP.kern.einheit(m[j])?'Die Einheit passt hier nicht.':'Es fehlt die Einheit.'):e.includes('Hast du')&&Math.abs(v*100-4800)<.5?'Du hast vom Listeneinkaufspreis gerechnet. Nimm den Zieleinkaufspreis.':'Noch nicht. Schau in das Beispiel oben.'))); });
   const st=h('p.klein',{role:'status'},pruef?`${r} von ${n} Zeilen richtig.`+(r===n?' Je Stück sind das 75,98 €.':''):'');
   LP.ui.an(box,[h('h3',{},u),h('p',{},auftrag),z,st,h('div.knopfreihe',{},h('button.neben',{type:'button',klick:()=>{if(!Object.values(m).some(Boolean)){st.textContent='Trage zuerst eine Zahl mit Einheit ein.';return;}mal(true);}},'Rechnung prüfen'),h('button.link',{type:'button',klick:()=>{zeilen.forEach((x,j)=>{if(!x[3])m[j]=E(x[2]);});mal(true);}},'Lösung zeigen'))]); };
  mal(Object.values(m).some(Boolean)); return box; },
 anim:(i,u,auftrag)=>h('div.anim',{},h('h3',{},u),h('p',{},auftrag),bewegt())
};
// Animation Eigentumsvorbehalt. Je Schritt: Text, dann Platz (0 Lieferer, 1 Händler, 2 Kundin) von Ware und Eigentum je Lieferung, Geldzeile
const EV=[['Einfach',['Dachbox'],[
  ['Colonia verkauft Rhein-Mobil eine Dachbox. Vereinbart ist ein einfacher Eigentumsvorbehalt.',[0],[0],''],
  ['Colonia liefert. Rhein-Mobil hat die Box jetzt im Lager und ist Besitzer. Eigentümer bleibt Colonia, denn die Rechnung ist offen.',[1],[0],'Rechnung offen',1],
  ['Rhein-Mobil bezahlt. Das Eigentum geht automatisch über. So soll es sein.',[1],[1],'✓ bezahlt',0],
  ['Was aber, wenn Rhein-Mobil die Box verkauft, bevor Colonia sein Geld hat? Dann gehört sie der Kundin. Colonia hat nur noch eine offene Rechnung. Hier hilft der einfache Vorbehalt nicht mehr.',[2],[2],'Rechnung offen',1]]],
 ['Verlängert',['Dachbox'],[
  ['Neuer Vertrag, diesmal mit verlängertem Eigentumsvorbehalt. Die Box liegt bei Rhein-Mobil und gehört noch Colonia.',[1],[0],'Rechnung offen',1],
  ['Rhein-Mobil verkauft die Box an eine Kundin. Sie will später zahlen. Die Box gehört jetzt ihr.',[2],[2],'💶 Kundin schuldet Geld',2],
  ['Jetzt kommt die Verlängerung: Die Forderung gegen die Kundin gehört Colonia. Das ist der Ersatz für die Dachbox.',[2],[2],'💶 Forderung',0]]],
 ['Erweitert',['Lack Mai','Lack Juni'],[
  ['Colonia liefert im Mai und im Juni Lack. Vereinbart ist ein erweiterter Eigentumsvorbehalt. Beide Rechnungen sind offen.',[1,1],[0,0],'Mai und Juni offen',1],
  ['Rhein-Mobil bezahlt die Rechnung aus dem Mai. Trotzdem gehört auch der Mai-Lack noch Colonia, denn die Rechnung vom Juni ist offen.',[1,1],[0,0],'Mai ✓, Juni offen',1],
  ['Rhein-Mobil bezahlt auch den Juni. Erst jetzt sind alle Rechnungen bezahlt, und beide Lieferungen gehören auf einen Schlag Rhein-Mobil.',[1,1],[1,1],'✓ alles bezahlt',0]]]];
const bewegt=()=>{ let a=0,n=0,uhr=null; const buehne=h('div.ebuehne',{role:'img'}),text=h('p.etext',{'aria-live':'polite'}),wahl=h('div.segm.breit'),knoepfe=h('div.knopfreihe'); let marken=[];
 const halt=()=>{clearInterval(uhr);uhr=null;};
 const bau=()=>{ leeren(buehne); const [,ware]=EV[a]; marken=[]; const reihe=(name,art,zahl)=>{ const spur=h('div.espur',{}); for(let i=0;i<zahl;i++){const m=h('span.emarke',{kl:art});spur.append(m);marken.push([art,i,m]);} return [h('b.ename',{},name),spur]; };
  LP.ui.an(buehne,[h('div.ekoepfe',{},['🏭 Colonia','🏪 Rhein-Mobil','🙂 Kundin'].map(x=>h('span',{},x))),reihe('Besitz: Wer hat die Ware?','w',ware.length),reihe('Eigentum: Wem gehört sie?','e',ware.length),reihe('Geld','g',1)]); };
 const mal=()=>{ const [name,ware,S]=EV[a],[t,w,e,g,wo]=S[n]; marken.forEach(([art,i,m])=>{ const p=art==='w'?w[i]:art==='e'?e[i]:wo; m.textContent=art==='w'?'📦 '+ware[i]:art==='e'?'📜 '+ware[i]:g; m.hidden=art==='g'&&!g; m.style.setProperty('--p',p||0); m.style.setProperty('--z',i); }); const O=['Colonia','Rhein-Mobil','Kundin'];
  buehne.setAttribute('aria-label',`${name}, Schritt ${n+1}: `+ware.map((x,i)=>`${x} liegt bei ${O[w[i]]} und gehört ${O[e[i]]}`).join('; ')+(g?'. '+g:'')); leeren(text).append(h('b',{},`${name}, Schritt ${n+1} von ${S.length}: `),t);
  leeren(wahl).append(...EV.map(([x],j)=>h('button',{type:'button','aria-pressed':String(j===a),klick:()=>{halt();a=j;n=0;bau();mal();}},x)));
  const ende=n===S.length-1,letzte=ende&&a===EV.length-1; const vor=()=>{ if(!ende)n++; else {a=letzte?0:a+1;n=0;bau();} mal(); };
  leeren(knoepfe).append(h('button.neben',{type:'button',disabled:!n,klick:()=>{halt();n--;mal();}},'Zurück'),h('button.neben',{type:'button',klick:()=>{halt();vor();}},letzte?'Von vorn':ende?'Weiter: '+EV[a+1][0]:'Nächster Schritt'),h('button.link',{type:'button',klick:()=>{ if(uhr){halt();return mal();} uhr=setInterval(()=>{ if(!buehne.isConnected)return halt(); if(a===EV.length-1&&n===EV[a][2].length-1){halt();return mal();} n<EV[a][2].length-1?n++:(a++,n=0,bau()); mal(); },6500); mal(); }},uhr?'⏸ Anhalten':'▶ Von selbst abspielen')); };
 bau(); mal(); return h('div',{},wahl,buehne,text,knoepfe); };
Q.teile=i=>i.b.map(([art,...x])=>TEILE[art](i,...x)).flat(3).filter(Boolean);
// Text zum Vorlesen: alles, was Fließtext ist
Q.text=i=>i.t+'. '+i.b.filter(b=>/^(fall|t|gesetz|zwei|brief|loesung|merke)$/.test(b[0])).map(b=>JSON.stringify(b[0]==='brief'?[b[3].titel,b[2]]:b.slice(1)).replace(/[[\]"→|]+,?/g,' ')).join(' ').replace(/[📦🖐📜⚖🏢🌍👍👎⚠✗✎]/gu,'');
Q.kopf=i=>[h('p.ober',{},`📖 Input · etwa ${i.min} Minuten · für ${i.k.join(', ')}`),h('h1',{tabindex:'-1',kl:'kleiner'},i.t)];
Q.voll=(i,o={})=>[...Q.kopf(i),!o.gross&&h('button.link',{type:'button',klick:()=>LP.ui.lies(Q.text(i))},'🔊 Vorlesen'),...Q.teile(i),i.buch&&h('p.klein',{},'📘 Zum Nachlesen im Arbeitsheft: '+i.buch)];
// Als Fenster über der laufenden Aufgabe. Die Aufgabe dahinter bleibt, wie sie ist.
Q.fenster=i=>new Promise(ok=>{ const alt=document.activeElement; const zu=()=>{LP.ui.stumm();d.close();d.remove();alt?.focus?.({preventScroll:true});ok();}; const d=h('dialog.fenster.inputf',{'aria-label':'Input: '+i.t},h('div.ifzu',{},h('b',{},'📖 Input'),h('button.neben',{type:'button',klick:zu},'✕ Schließen')),h('div.info',{},Q.voll(i)),h('button.haupt',{type:'button',klick:zu},'Zurück zur Aufgabe')); d.addEventListener('cancel',e=>{e.preventDefault();zu();}); document.body.append(d); d.showModal(); d.scrollTop=0; });
Q.knopf=(c,text='📖 Input')=>{ const i=c&&LP.inputVon(c); return i&&h('button.link',{type:'button',klick:()=>Q.fenster(i)},text); };
})();

// Auswertung für die Lehrkraft: reine Logik ohne Oberfläche. Aus Lernstand und einzelnen Antworten wird ein Urteil je Aufgabe, Kann-Satz und Person.
(function(){
const N=LP.kern,A=LP.aw={};
A.runde=n=>Math.max(5,Math.round(n/5)*5);
// ---------- Klasse: Wo steht diese Person, und braucht sie mich?
A.ARTEN={hilfe:'braucht dich',hinter:'hinter dem Plan',plan:'im Plan',fertig:'alles geschafft',neu:'noch nicht gestartet'};
A.stand=(st,cfg,jetzt=new Date())=>{ const d=N.tag(jetzt),grund=[],codes=N.codes.filter(c=>st.k[c]?.n>0); let hilfe=false,schnell=0;
 for(const c of codes){ const x=N.von(st,c),u=N.auffaellig(x); if(u.schnell)schnell++; if(u.falsch||x.hi){ hilfe=true; grund.push({c,t:x.fr>=3?`${x.fr}× hintereinander falsch`:x.hi?'braucht Hilfe':`${u.falsch} der letzten ${Math.min(6,(x.v||'').length)} falsch`,w:3}); } else if(N.haengt(x,d))grund.push({c,t:'hängt fest',w:1}); }
 if(schnell>=3){ hilfe=true; grund.push({c:'',t:`antwortet sehr schnell (bei ${schnell} Kann-Sätzen)`,w:2}); }
 grund.sort((a,b)=>b.w-a.w); const z=N.zeit(st,cfg,jetzt),offen=N.neuOffen(st),fertig=N.codes.every(c=>N.frei(st,c)||N.fertig(N.von(st,c)));
 const zurueck=z?z.puffer<-35:offen>0; const art=!st.n?'neu':hilfe?'hilfe':fertig?'fertig':zurueck?'hinter':'plan';
 return {art,grund,zurueck:z&&z.puffer<0?A.runde(-z.puffer):0,ist:N.codes.filter(c=>N.fertig(N.von(st,c))).length,bei:N.dran(st,cfg,d)?.c||''}; };
A.quote=st=>{ let r=0,n=0; for(const c in st.k){r+=st.k[c].r||0;n+=st.k[c].n||0;} return n>=5?Math.round(100*r/n):null; };

// ---------- Person: Antworten zu Aufgaben bündeln
// „Ich habe geraten“ kommt als eigene Meldung hinterher und nimmt die Antwort davor zurück
A.aufgaben=er=>{ const m=new Map(); for(const e of [...er].sort((a,b)=>a.t-b.t)){ const it=N.item(e.i); if(!it)continue; let q=m.get(e.i); if(!q)m.set(e.i,q={it,v:[]}); const l=q.v[q.v.length-1]; if(e.m==='geraten'){ if(l){l.r=2;l.geraten=1;} continue; } q.v.push({...e}); }
 return [...m.values()].filter(q=>q.v.length).map(q=>({...q,erste:q.v[0].r===1&&!q.v[0].z,falsch:q.v.some(e=>e.r===0),gut:q.v[q.v.length-1].r===1})); };
// Später abgefragt: kurze Wiederholung, Mischrunde, Prüfungstraining und Klassen-Check
A.SPAETER=/^(wdh|pruef|klasse|misch)/;
A.summe=(l,f)=>({r:l.filter(f).length,n:l.length});
A.URTEIL={sitzt:['✓','sitzt'],muehe:['✓','geschafft, mit Fehlern'],dabei:['…','in Arbeit'],unsicher:['!','unsicher'],offen:['○','noch nicht bearbeitet']};
// Urteil je Kann-Satz. Regel: „sitzt“ = erarbeitet, mindestens drei von vier Aufgaben beim ersten Versuch richtig und kein Fehler mehr offen.
A.satz=(st,c,l)=>{ const x=N.von(st,c),q=l.filter(a=>a.it.k===c); const e=q.length?A.summe(q,a=>a.erste):{r:x.r,n:x.n},offen=q.length?q.filter(a=>!a.gut).length:(x.fi||[]).length,u=N.auffaellig(x);
 const art=!x.n&&!x.hk?'offen':x.s==='wackelt'||u.falsch||x.hi?'unsicher':N.fertig(x)?(x.hk&&!x.n||e.n&&e.r/e.n>=.75&&!offen?'sitzt':'muehe'):offen>=2||offen&&e.r/e.n<.5?'unsicher':'dabei';
 return {c,x,l:q,erste:e,offen,art,u}; };
A.note=(q,gut=80,mittel=60)=>q.n<5?'':100*q.r/q.n>=gut?'gut':100*q.r/q.n>=mittel?'mittel':'schwach';
A.person=(st,er)=>{ const l=A.aufgaben(er),alle=l.flatMap(a=>a.v.map(e=>({...e,it:a.it}))),saetze=N.codes.map(c=>A.satz(st,c,l));
 const f=l.filter(a=>a.falsch),sp=alle.filter(e=>A.SPAETER.test(e.m)),bg=l.filter(a=>N.begruendet(a.it));
 const werte=[
  {k:'erste',t:'Auf Anhieb richtig',q:A.summe(l,a=>a.erste),e:'Anteil der Aufgaben, die beim ersten Versuch richtig waren. Zeigt, wie gut der Input verstanden wurde.'},
  {k:'behalten',t:'Später noch gewusst',q:A.summe(sp,e=>e.r===1),e:'Richtige Antworten in Wiederholung, Mischrunde, Prüfungstraining und Klassen-Check. Das sagt am meisten über die Klassenarbeit aus.'},
  {k:'berichtigt',t:'Fehler berichtigt',q:A.summe(f,a=>a.gut),e:'Aufgaben, die einmal falsch waren und danach richtig gelöst wurden.'},
  {k:'begruenden',t:'Fälle lösen und begründen',q:A.summe(bg,a=>a.erste),e:'Aufgaben mit Fall, Rechnung oder Begründung, beim ersten Versuch richtig.'},
  {k:'sorgfalt',t:'In Ruhe gearbeitet',q:A.summe(alle,e=>!e.z&&!e.geraten),g:[95,85],e:'Antworten, die nicht auffällig schnell kamen und nicht als geraten gemeldet wurden.'}
 ].map(w=>({...w,note:A.note(w.q,...(w.g||[]))}));
 const tag={}; saetze.filter(s=>s.art!=='offen').forEach(s=>{for(const g in s.x.tags)if(LP.tags[g]&&(s.art!=='sitzt'||s.x.tags[g]>2))tag[g]=(tag[g]||0)+s.x.tags[g];}); const verw=Object.entries(tag).sort((a,b)=>b[1]-a[1])[0];
 const ms=alle.filter(e=>e.d>0&&e.d<900).map(e=>e.d).sort((a,b)=>a-b);
 return {l,alle,saetze,werte,verw:verw&&verw[1]>=2?{g:verw[0],n:verw[1]}:null,tempo:ms.length>=5?ms[Math.floor(ms.length/2)]:0,schwer:saetze.filter(s=>s.art==='unsicher').sort((a,b)=>b.offen-a.offen||a.erste.r/(a.erste.n||1)-b.erste.r/(b.erste.n||1)),gut:saetze.filter(s=>s.art==='sitzt')}; };
// Ein Rat, höchstens zwei Sätze. Reihenfolge: gar nicht geübt, zu schnell, hängt an einer Verwechslung, zu langsam im Plan
A.rat=(p,s)=>{ const w=k=>p.werte.find(x=>x.k===k); if(!p.saetze.some(x=>x.x.n))return 'Hat noch nicht angefangen. Frag nach, ob die Anmeldung klappt.';
 if(w('sorgfalt').note==='schwach')return 'Sprich zuerst das Tempo an: Viele Antworten kommen schneller, als man die Aufgabe lesen kann.';
 const hat=p.verw&&p.schwer.find(q=>q.x.tags?.[p.verw.g]); if(hat)return `Sprecht kurz über die Verwechslung „${LP.tags[p.verw.g].n}“. Merksatz zu ${hat.c}: ${LP.kann[hat.c].merke}`;
 if(p.schwer.length)return `Lass dir ${p.schwer[0].c} einmal mündlich erklären: ${LP.kann[p.schwer[0].c].merke}`;
 if(w('behalten').note==='schwach')return 'Vieles klappt sofort, aber später fehlt es. Das Prüfungstraining hilft hier am meisten.';
 if(s.art==='hinter')return 'Inhaltlich läuft es, nur die Zeit wird knapp. Übung zu Hause oder der Kernweg helfen.';
 return 'Läuft gut. Profi-Aufgaben oder ein großer Fall passen als Nächstes.'; };
})();

// Verbindung zum Server. Erst auf dem Gerät speichern, dann abgleichen.
(function(){
const N=LP.kern, P='lp3.'; const A=LP.netz={};
A.ruf = async (aktion,daten={},zeit=30000) => { if(!LP.API) throw {fehler:'Der Server ist noch nicht verbunden.',code:'netz'}; const c=new AbortController(),t=setTimeout(()=>c.abort(),zeit); let r;
 try{ const a=await fetch(LP.API,{method:'POST',credentials:'omit',redirect:'follow',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({aktion,...daten}),signal:c.signal}); r=await a.json(); }
 catch(e){ throw {fehler:'Keine Verbindung. Prüfe dein Internet und versuche es noch einmal.',code:'netz'}; } finally{clearTimeout(t);} if(!r.ok){ if(LP.app&&/^KI-Fehler/.test(r.fehler||''))r.fehler='Die KI antwortet gerade nicht.'; throw r; } return r; };
// Eigenes Gerät: localStorage. Fremdes Gerät: nur bis das Fenster zugeht.
const kurz=()=>{try{return sessionStorage.getItem(P+'kurz')==='1'}catch(e){return false}}; const lager=()=>kurz()?sessionStorage:localStorage; const mem={};
A.lies=(k,s)=>{try{const v=lager().getItem(P+k);return v===null?s:JSON.parse(v);}catch(e){return k in mem?mem[k]:s;}};
A.merke=(k,v)=>{mem[k]=v;try{lager().setItem(P+k,JSON.stringify(v));}catch(e){}};
A.vergiss=()=>{ for(const l of ['localStorage','sessionStorage']) try{const s=window[l];Object.keys(s).filter(k=>k.startsWith(P)&&k!==P+'opt').forEach(k=>s.removeItem(k));}catch(e){} };
A.modus=an=>{try{an?sessionStorage.setItem(P+'kurz','1'):sessionStorage.removeItem(P+'kurz');}catch(e){}};
let laeuft=null,t=null,warte=0,bis=0; A.status='ok';
A.sync=()=>laeuft||(laeuft=(async()=>{ const d=LP.app.d; if(!d.token||d.probe) return;
 try{ for(let v=0;v<3;v++){ const q=A.lies('q',[]).slice(0,120), b=q.length?q[0].t+'-'+q.length:'', neu=A.lies('neu',false), ts=d.st.ts, rev=d.rev;
   const r=await A.ruf('sync',{token:d.token,rev,stand:neu?d.st:null,b,ev:q}); if(q.length)A.merke('q',A.lies('q',[]).slice(q.length));
   const fremd=r.stand!==undefined; if(fremd){ if(r.stand)d.st=N.vereine(d.st,r.stand); else if(Object.keys(d.st.k||{}).length)A.merke('neu',true); } else if(neu&&d.st.ts===ts)A.merke('neu',false);
   d.rev=r.rev; d.cfg=r.cfg; d.lk=r.lk; d.check=r.check; const e=N.eingriff(d.st,r.lk); if(e){A.merke('neu',true);LP.ui.toast('Deine Lehrkraft hat etwas in deiner Kann-Liste geändert.');}
   A.merke('stand',d.st);A.merke('rev',d.rev);A.merke('cfg',d.cfg); A.status='ok';warte=0; LP.app.nachSync&&LP.app.nachSync(e||fremd);
   if(!A.lies('neu',false)&&!A.lies('q',[]).length)break; } }
 catch(x){ if(x.code==='login')LP.app.neuAnmelden(x.fehler); else {A.status='offline';warte=Math.min(8,(warte||.5)*2);} LP.app.nachSync&&LP.app.nachSync(0); } })().finally(()=>{laeuft=null;bis=0;A.plane();}));
A.plane=()=>{clearTimeout(t);t=setTimeout(()=>document.visibilityState==='visible'?A.sync():A.plane(),(45+Math.random()*20)*1000*Math.max(1,warte));};
// Nach einer Antwort wird gebündelt gesendet, nicht nach jeder einzelnen. So bleibt der Server auch schnell, wenn die ganze Klasse gleichzeitig übt. Beim Verlassen der Seite geht der Rest sofort raus.
const lokal=/^(127\.|localhost)/.test(location.hostname);
A.bald=()=>{ const n=Date.now(); if(bis>n)return; const w=lokal?300:20000+Math.random()*15000; bis=n+w; clearTimeout(t); t=setTimeout(A.sync,w); };
// Anmelden und Klassen-Check: Ist gerade zu viel los, wird es von selbst noch zweimal versucht.
A.mitGeduld=async(...x)=>{ for(let v=0;;v++){ try{return await A.ruf(...x);}catch(e){ if(e.code!=='voll'||v>1)throw e; await new Promise(r=>setTimeout(r,1500+Math.random()*3000)); } } };
A.weg=()=>{ const d=LP.app.d; if(!d.token||d.probe||!A.lies('neu',false)||!LP.API)return; try{fetch(LP.API,{method:'POST',credentials:'omit',keepalive:true,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({aktion:'sync',token:d.token,rev:d.rev,stand:d.st,b:'',ev:[]})}).catch(()=>{});}catch(e){} };
document.addEventListener('visibilitychange',()=>{ if(!LP.app||!LP.app.d||!LP.app.d.token)return; document.visibilityState==='visible'?A.sync():A.weg(); });
})();

// Lernsituation als durchgehender Mailwechsel (s.zug, Inhalt in inhalt/18_ladekabel.js). Eine Mail kommt an, man antwortet, und die Antwort führt zur nächsten Mail.
// Fehlt etwas, fragt die Person einmal nach. Danach geht es immer weiter: Die nächste Mail nennt dann die richtige Lösung.
// Stand in st.ls[id]: mf {Zug:{t:[Texte], f:[fehlende Kriterien nach der ersten Mail], e:1 sofort, 2 nach der Rückfrage, 0 offen geblieben, a:[Anhänge]}}, en Entwurf, wl Anhänge des Entwurfs, gl geöffnete Mails.
// v1 v2 ma r e1 pr tx kt rf0 werden mitgeführt, damit Lehrerbereich, Gruppe und KI wie bei den anderen Fällen arbeiten.
// L = Lernsituation aus situation.js, w = Helfer von dort, t = Helfer der Seite
LP.mailfall=(L,w,t)=>{
const {h,md,leeren,toast,fenster}=LP.ui,N=LP.kern,{X,setz,sichern,feld,kurz,worte,wer,post,zeitp}=w,P={}; let frisch=0;
const zug=(s,j)=>s.zug[j]||s.zugz,erg=(s,x,j)=>j<0?1:x.mf?.[zug(s,j).id]?.e??1;
const art=x=>x.e1==='neu'&&N.zahl(x.pr)>210?'hoch':x.e1||'an',je=(v,x)=>v&&typeof v==='object'&&!Array.isArray(v)?v[x.e1]??Object.values(v)[0]:v;
const aw=b=>'AW: '+b.replace(/^((AW|WG): )+/,''); const plus=(d,m)=>d.replace(/(\d+):(\d+)/,(_,a,b)=>{const z=+a*60+ +b+m;return Math.floor(z/60)+':'+String(z%60).padStart(2,'0');});
// Bildschirme: [Name, Schritt, Hilfe]
P.liste=s=>[['Auftrag',0],['Arbeitsform',0],...s.zug.map(T=>[T.n,T.ph,T.id]),['Zusatzaufgabe',5]];
const kr=(s,T)=>(T.krit||[]).map(k=>k.kr!==undefined?{...s.krit[k.kr],...k}:k.wk!==undefined?{...s.wend.a[0].krit[k.wk],...k}:k.tk!==undefined?{...s.trans.a.krit[k.tk],...k}:k); P.krit=kr;
// Absätze, die von der letzten Antwort oder von der Entscheidung abhängen
const absatz=(y,x,e)=>typeof y==='string'?y:y.ok?(e===0?y.nein:y.ok):y[art(x)]??y[x.e1]??Object.values(y)[0];
// Wer bei der Punktetabelle vorn liegt, als Satz
const vorn=(s,x)=>{ const E=N.lsPunkte(s,x.gw||[40,20,20,20]),n=E.filter(e=>e[1]===E[0][1]).map(e=>e[0]); return n.length>1?'Bei dir gibt es einen Gleichstand: '+N.lsUnd(n)+'.':'Bei dir liegt '+n[0]+' vorn.'; };
const einM=(s,x,j)=>{ const T=zug(s,j),e=j<s.zug.length?erg(s,x,j-1):1; return T.ein.filter(m=>!m.nur||m.nur.includes(art(x))).map((m,n)=>m.dok?s.dok.find(d=>d.id===m.dok):{...m,id:T.id+n,von:je(m.von,x),wg:typeof m.wg==='string'?s.dok.find(d=>d.id===m.wg):m.wg,anh:(je(m.anh,x)||[]).map(i=>s.dok.find(d=>d.id===i)),x:m.x.map(y=>absatz(y,x,e).replace('@vorn',()=>vorn(s,x)))}); };
P.ein=einM;
const eigen=(s,x,T,n)=>{ const m=x.mf[T.id],um=T.ein[T.ein.length-1].dat||s.dok[0].dat,wahl=T.wahl?.[x.e1]; return {id:T.id+'g'+n,ich:1,von:'Du',an:je(T.an,x)+(T.kopie?', '+T.kopie:''),dat:plus(um,n?13:6),betr:(n?aw(T.betr):T.betr)+(wahl?': '+wahl:''),roh:1,anh:!n||T.art==='wei'?(n?m.a2:m.a)?.map(i=>s.dok.find(d=>d.id===i)):[],x:[T.gr,...String(m.t[n]).split('\n').filter(Boolean),T.gr&&'Viele Grüße'].filter(Boolean)}; };
const rueck=(s,x,T)=>{ const m=x.mf[T.id],K=kr(s,T),um=T.ein[T.ein.length-1].dat||s.dok[0].dat; let txt,von=je(T.von,x); if(T.art==='wei'){ const fe=m.f.filter(i=>T.muss[i]),zu=m.f.filter(i=>T.stoert[i]),na=N.lsUnd(zu.map(i=>'„'+post(s.dok.find(d=>d.id===i)).betr+'“'));
   txt=[zu.length&&(zu.length>1?'Diese Mails brauche ich jetzt nicht: ':'Eine Mail ist zu viel: ')+na+'.',...zu.slice(0,2).map(i=>T.stoert[i]),fe.length&&(zu.length?'Dafür fehlt mir noch etwas: ':'Da fehlt mir noch etwas: ')+fe.map(i=>T.muss[i]).join(' '),'**'+[zu.length&&(zu.length>1?'Nimm diese Anhänge bitte heraus':'Nimm diesen Anhang bitte heraus'),fe.length&&(zu.length?'häng ':'Häng ')+(fe.length>1?'die fehlenden Mails':'die fehlende Mail')+(zu.length?'':' bitte')+' an'].filter(Boolean).join(', ')+' und schick mir alles noch einmal.**'].filter(Boolean); } else if(T.art==='rec')txt=['Hallo,','bei deiner Rechnung kommen wir auf etwas anderes:',...m.f.map(i=>{const q=s.rech.find(y=>y.id===i),v=x.r?.[i]?.[2],z=N.wert(String(v||''));return T.felder.find(y=>y[0]===i)[1]+': '+(q.f.find(y=>Math.abs(y[0]-z)<.011)?.[1]||T.tip[i]);}),'Schau bitte noch einmal darüber.'];
  else { const F=m.f.map(i=>K[i]).sort((a,b)=>(b.erst||0)-(a.erst||0)),nehm=F.filter(k=>k.von===F[0].von).slice(0,F[0].allein?1:F[0].erst?3:2),gross=y=>y[0].toUpperCase()+y.slice(1); von=F[0].von||von; const fremd=/Vesterholt|AT Autoteile|Leasa|ASI|Klappwerk|Radino|Pendelrad/.test(von); txt=[fremd&&'Guten Tag,',...nehm.map((k,q)=>fremd&&!q?je(k.nach,x):gross(je(k.nach,x).replace(q?/^(danke für Ihre [^.]*|gern[^.]*)\. /i:/^$/,''))),T.bitte].filter(Boolean); }
  const n=von.split(',')[0]; return {id:T.id+'r',von,an:'dich',dat:plus(um,9),betr:aw(T.betr),x:[...txt,n.replace(/^(Frau|Herr) /,'')]}; };
const auslese=(s,x,T)=>T.aus&&{...T.aus,id:T.id+'z',x:T.aus.x.map(y=>absatz(y,x,x.mf?.[T.id]?.e??1))};
// Alles, was bis jetzt im Postfach liegt, in der Reihenfolge des Eingangs. gelesen = wie viele der neuen Mails schon da sind
const verlauf=(s,x,j,gelesen)=>{ const A=[...s.dok].filter(d=>d.r!=='-').sort((a,b)=>zeitp(a)-zeitp(b)); for(let q=0;q<=j;q++){ const T=zug(s,q),m=x.mf?.[T.id],E=einM(s,x,q); A.push(...(q===j&&!m?E.slice(0,gelesen+1):E)); if(m){ A.push(eigen(s,x,T,0)); if(m.f?.length)A.push(rueck(s,x,T)); if(m.t[1]!==undefined)A.push(eigen(s,x,T,1)); if(m.e!==undefined&&T.aus)A.push(auslese(s,x,T)); } } return A; };

// ---------- Prüfen und Senden
// Bittet die Rückfrage um den ganzen Text (ganz an der Mail oder neu am Kriterium), dann steht der alte Text schon im Feld
const ganz=(s,T,m)=>!!T.ganz||!!m&&T.art!=='wei'&&T.art!=='rec'&&!!m.f?.length&&!!kr(s,T)[m.f[0]].neu;
// erst am Kriterium: Das spricht die Rückfrage zuerst an. bitte: letzter Satz jeder Rückfrage
// letzt am Kriterium: Es zählt nur die letzte Mail, zum Beispiel wenn ein Nein zu einem Ja geworden ist
const fehlt=(s,x,T,txt,a,letzte=txt)=>T.art==='wei'?[...Object.keys(T.muss).filter(i=>!a.includes(i)),...a.filter(i=>T.stoert[i])]:kr(s,T).map((k,n)=>k.nicht&&k.nicht===x.e1||N.szPasst(k.letzt?letzte:txt,je(k.rx,x))?-1:n).filter(n=>n>=0);
const preis=txt=>{ const a=[...txt.matchAll(/(\d{3})(?:[.,](\d{1,2}))?\s*(?:€|euro)/gi)].map(m=>+(m[1]+'.'+(m[2]||0))).filter(v=>v>174); return a.length?String(a[0]):''; };
const senden=(s,T,j,txt,extra={})=>{ const x=X(s),alt=x.mf?.[T.id],t2=!!alt,neu={...alt,t:[...(alt?.t||[]),kurz(txt,900)]},o={en:'',...extra.o}; let f;
 if(T.art==='wei'){ f=fehlt(s,x,T,'',x.wl||[]); neu[t2?'a2':'a']=x.wl||[]; } else if(T.art==='rec')f=extra.f; else if(T.art==='gew')f=[]; else { if(T.feld==='ma')o.pr=x.e1==='neu'?preis(neu.t.join(' ')):''; f=fehlt(s,{...x,...o},T,neu.t.join('\n'),[],neu.t[neu.t.length-1]); if(t2&&!T.ganz)f=f.filter(n=>alt.f.includes(n)); }
 if(t2||!f.length)neu.e=f.length?0:t2?2:1; else neu.f=f;
 const alles=ganz(s,T,alt)&&t2&&worte(neu.t[1])>=.6*worte(neu.t[0])?neu.t[1]:neu.t.join('\n'); if(T.feld)o[T.feld]=kurz(alles,T.feld==='ma'?1200:T.feld==='rf0'?300:800);
 if(T.id==='anf'||T.id==='kon'){ const a=T.id==='anf'?s.wend.a[0]:s.trans.a; if(neu.e!==undefined)o.tx={...(x.tx||{}),[a.id]:[neu.e===1?1:neu.e===2?2:0,kurz(alles,500)]}; }
 o.mf={...(x.mf||{}),[T.id]:neu}; if(neu.e!==undefined)o.wl=[];
 // Mit der Mail an die Kundin ist das gemeinsame Ergebnis fertig
 if(T.feld==='ma'&&neu.e!==undefined){ const y={...x,...o}; o.ab=1; o.kt=s.krit.map(q=>q.nicht===y.e1||N.szPasst(q.f==='v'?[y.v1,y.v2].join('\n'):y.ma,q.rx)?1:0); }
 setz(s,o); if(o.ab&&(X(s).gr||[]).length&&!X(s).von)LP.netz.sync(); return neu.e!==undefined; };

// ---------- Bildschirm: Postfach mit der Mail, die gerade dran ist, und dem Antwortfenster
P.zeig=(s,i)=>{ const j=i-2,T=zug(s,j),zusatz=j>=s.zug.length; let l=0,auf=null,raus=frisch; frisch=0; const x0=X(s); if(!x0.mf)setz(s,{mf:{}});
 const liste=h('div.lsliste'),blatt=h('div.lsblatt',{tabindex:'-1'}),z=h('span.mzahl',{role:'status'}),box=h('section.mbox.mfall.lesen',{'aria-label':'Postfach'},h('div.mtitel',{},h('h1',{tabindex:'-1'},'📥 Posteingang'),z,h('span.mkonto',{},s.w.konto)),h('div.lspost',{},liste,blatt));
 t.neu('aufgabe',t.kopf(null,h('div.lswerk',{},h('button.neben',{type:'button',klick:()=>w.hilfeFenster(s,T.id,ki(s,T))},'💡 Hilfe'))),w.leiste(s,i),box);
 const M=()=>X(s).mf?.[T.id],ein=()=>einM(s,X(s),j),dran=()=>{ const m=M(),x=X(s); return m?.e!==undefined?(T.aus?auslese(s,x,T):null):m?rueck(s,x,T):ein()[l]; };
 const schreiben=()=>{ const m=M(); return m?.e===undefined&&(!!m||l===ein().length-1); };
 const oben=()=>{ box.scrollIntoView({block:'start'}); blatt.focus({preventScroll:true}); };
 const zeige=d=>{ auf=d; box.classList.add('lesen'); if(d&&!(X(s).gl||[]).includes(d.id)&&s.dok.some(q=>q.id===d.id))setz(s,{gl:[...(X(s).gl||[]),d.id]}); raus=0; mal(); oben(); };
 const anh=d=>(X(s).wl||[]).includes(d.id),haeng=d=>{ const a=X(s).wl||[]; setz(s,{wl:a.includes(d.id)?a.filter(q=>q!==d.id):[...a,d.id]}); };
 const ungelesen=d=>T.art==='wei'&&s.dok.some(q=>q.id===d.id&&q.r!=='-')&&!(X(s).gl||[]).includes(d.id);
 const mal=()=>{ sichern(); const x=X(s),A=verlauf(s,x,j,l),jetzt=dran()||A[A.length-1],zeigt=auf||jetzt,neu=A.filter(ungelesen).length+(T.art==='wei'||M()?.e!==undefined?0:1); z.textContent=neu?neu+' ungelesen':'alles gelesen'; z.classList.toggle('leer',!neu);
  leeren(liste); let tag=''; const heute=post(jetzt).dat.split(', ').slice(0,2).join(', '); for(const d of [...A].reverse()){ const g=post(d).dat.startsWith(heute)?'Heute':s.w.frueher; if(g!==tag){tag=g;liste.append(h('p.mgr',{},g));} const k=w.kurzdat(d).split(', '),n=ungelesen(d)||d.id===jetzt.id&&schreiben(); liste.append(h('button.lsz',{type:'button','data-d':d.id,kl:n?'neu':'','aria-pressed':String(d.id===zeigt.id),klick:()=>zeige(d.id===jetzt.id?null:d)},w.zeile(d,n,T.art==='wei'&&anh(d)&&h('span.mtags',{},h('span.mr',{},'📎 angehängt'))),h('span.mzeit',{},g==='Heute'?k[1]:k[0]))); }
  leeren(blatt).append(h('button.link.mzur',{type:'button',klick:()=>{box.classList.remove('lesen');box.scrollIntoView({block:'start'});}},'‹ Posteingang'));
  if(raus)blatt.append(h('p.mraus',{role:'status'},'✓ Deine Mail ist raus. ',h('b',{},raus>1?raus+' neue Mails sind da.':'Eine neue Mail ist da.')));
  blatt.append(L.mail(zeigt));
  if(auf){ const D=T.art==='wei'&&M()?.e===undefined&&s.dok.some(q=>q.id===auf.id&&q.r!=='-'); if(D){ const nx=A.filter(ungelesen).pop(); blatt.append(h('div.knopfreihe',{},t.neben(anh(auf)?'📎 Anhang entfernen':'📎 An die Mail anhängen',()=>{haeng(auf);mal();}),nx&&t.neben('Nächste ungelesene Mail',()=>zeige(nx)))); }
   blatt.append(t.haupt(schreiben()?(D?`Zur Weiterleitung (${(x.wl||[]).length})`:'Zurück zu meiner Antwort'):'Zurück zur neuen Mail',()=>zeige(null))); return; }
  if(M()?.e!==undefined)return fertig(blatt); if(!schreiben())return void blatt.append(t.haupt('Nächste neue Mail',()=>{l++;raus=0;mal();oben();})); fenster2(blatt); };
 const los=async(kn,f)=>{ kn.disabled=true; kn.textContent='Wird gesendet …'; await new Promise(r=>setTimeout(r,450)); if(!kn.isConnected)return; f(); };
 const danach=ende=>{ if(ende&&!T.aus){ frisch=einM(s,X(s),j+1).length; return w.gehe(s,i+1); } raus=1; auf=null; mal(); liste.scrollTop=0; oben(); };
 // Nach einer Rückfrage: Was ist jetzt zu tun? Beim Weiterleiten haken sich die Schritte selbst ab
 const offen=(T,m)=>{ const a=X(s).wl||[]; return {zu:m.f.filter(i=>T.stoert[i]&&a.includes(i)),fe:Math.max(0,m.f.filter(i=>T.muss[i]).length-a.filter(i=>!m.a.includes(i)&&!T.stoert[i]).length)}; };
 const naechst=(T,m)=>{ const kopf=h('h2',{},'So geht es weiter'); if(T.art==='wei'){ const o=offen(T,m),z=m.f.filter(i=>T.stoert[i]).length,f=m.f.filter(i=>T.muss[i]).length,li=(ok,x)=>h('li',{kl:ok?'ok':''},ok?'✓ ':'',x);
   return h('section.mweiter',{},kopf,h('ol',{},z>0&&li(!o.zu.length,z>1?'Entferne unten die rot markierten Anhänge.':'Entferne unten den rot markierten Anhang.'),f>0&&li(!o.fe,f>1?`Öffne im Posteingang die ${f} Mails, die noch fehlen, und hänge sie an.`:'Öffne im Posteingang die Mail, die noch fehlt, und hänge sie an.'),li(false,'Tippe auf „Noch einmal senden“.'))); }
  return h('section.mweiter',{},kopf,h('p',{},T.art==='rec'?'Rechne nur die offenen Felder neu und sende die Mail noch einmal. Was schon stimmt, bleibt stehen.':ganz(s,T,m)?'Dein Text von eben steht schon im Feld. Verbessere ihn und sende ihn noch einmal.':'Beantworte unten nur diese Rückfrage. Deine erste Mail ist schon angekommen, du musst sie nicht noch einmal schreiben.')); };
 const fenster2=b=>{ const m=M(),x=X(s),kopf={t:T.art==='wei'?'Weiterleiten':m||T.ein.length&&/^AW/.test(T.betr)?'Antworten':'Neue Mail',z:[['An',je(T.an,x)],T.kopie&&['Kopie',T.kopie],['Betreff',(m?aw(T.betr):T.betr)+(m&&T.wahl?': '+T.wahl[x.e1]:'')]].filter(Boolean),gr:T.gr};
  if(m)b.append(naechst(T,m)); if(m&&T.art!=='wei')b.append(h('details.kl.lsd',{},h('summary',{},'Deine Mail von eben'),L.shot(eigen(s,x,T,0))));
  if(T.art==='wei'){ const D=(x.wl||[]).map(i=>s.dok.find(d=>d.id===i)); b.append(LP.auf.neuemail(kopf,h('div.mntext',{},h('p',{},T.text),D.length?h('ul.manl',{},D.map(d=>h('li',{kl:m&&m.f.includes(d.id)&&T.stoert[d.id]?'zuviel':''},'📎 ',h('span',{},wer(d)+': '+post(d).betr),h('button.link',{type:'button','aria-label':'Entfernen: '+post(d).betr,klick:()=>{haeng(d);mal();}},'Entfernen')))):h('p.klein',{},'Noch hängt nichts an. Öffne die Mails im Posteingang und hänge an, was '+T.an+' braucht.')))); const zu=t.neben('📥 Mails ansehen',()=>{ const nx=verlauf(s,X(s),j,l).filter(ungelesen).pop(); if(matchMedia('(max-width:699px)').matches){box.classList.remove('lesen');box.scrollIntoView({block:'start'});} else if(nx)zeige(nx); else toast('Tippe links auf eine Mail.'); }),kn=t.haupt(m?'Noch einmal senden':'Senden',()=>{ if(!(X(s).wl||[]).length)return toast('Hänge mindestens eine Mail an.'); if(m&&JSON.stringify([...X(s).wl].sort())===JSON.stringify([...m.a].sort()))return toast(offen(T,m).zu.length?'Entferne zuerst den rot markierten Anhang.':'Hänge zuerst die fehlende Mail an.'); los(kn,()=>danach(senden(s,T,j,T.text))); }); b.append(h('div.knopfreihe',{},zu),kn); return; }
  if(T.art==='rec'){ const alt=x.r||{},vor=(x.en||'').split('|'),I=T.felder.map(([id,n],q)=>{ const e=h('input',{type:'text',autocomplete:'off','aria-label':n,placeholder:'mit Einheit'}),gut=m&&!m.f.includes(id); e.value=gut?N.euro(s.rech.find(y=>y.id===id).z*100)+' €':vor[q]||''; e.disabled=!!gut; e.addEventListener('input',()=>{e.classList.remove('f');me.hidden=true;w.spaeter(s,{en:I.map(y=>y.value).join('|')});}); return e; }),me=h('p.antw',{role:'status',hidden:true}),kn=t.haupt('Senden',()=>{ const melde=(e,y)=>{me.hidden=false;me.textContent=y;e.classList.add('f');e.focus();}; for(const e of I){ if(isNaN(N.wert(e.value)))return melde(e,'Trage hier noch eine Zahl oder einen Rechenweg ein, zum Beispiel '+s.w.rech[3]+'.'); if(N.einheit(e.value)!=='€')return melde(e,N.einheit(e.value)?'Diese Einheit passt hier nicht.':'Es fehlt die Einheit: €, %, Stück oder Punkte?'); }
    const r={...alt},f=[]; T.felder.forEach(([id],q)=>{ if(m&&!m.f.includes(id))return; const y=s.rech.find(v=>v.id===id),gut=Math.abs(N.wert(I[q].value)-y.z)<.011,a=alt[id]; r[id]=gut?(a?[1,a[1],a[2]]:[1,0]):[0,(a?.[1]||0)+1,a?.[2]||kurz(I[q].value.trim(),40)]; if(!gut)f.push(id); });
    los(kn,()=>danach(senden(s,T,j,T.felder.map(([,n],q)=>n+': '+N.euro(Math.round(N.wert(I[q].value)*100))+' €').join('\n'),{f,o:{r}}))); });
   b.append(LP.auf.neuemail(kopf,h('div.mntext',{},T.felder.map(([,n],q)=>h('label.mrech',{},n+':',h('span.zahl',{},I[q]),!I[q].disabled&&LP.auf.einh(I[q],['€','%','Stück','Punkte']))))),h('p.klein',{},'Du kannst auch den ganzen Rechenweg eintippen, zum Beispiel '+s.w.rech[3]+'.'),me,kn); return; }
  if(T.art==='gew'){ const W=s.nutz,g=()=>X(s).gw||W.kr.map(()=>0),sum=a=>a.reduce((p,q)=>p+q,0),k=h('div.mntext'),kn=t.haupt('Senden',()=>{ if(sum(g())!==100)return toast('Verteile zuerst alle 100 %.'); const w=g(),E=N.lsPunkte(s,w); los(kn,()=>danach(senden(s,T,j,W.kr.map((n,q)=>`${n}: ${w[q]} %`).join('\n')+'\n'+E.map(([n,p])=>`${n}: ${p.toLocaleString('de-DE',{minimumFractionDigits:1})} Punkte`).join('\n')))); });
   const male=fok=>{ const w=g(),rest=100-sum(w); leeren(k).append(...W.kr.map((n,q)=>h('div.gewicht',{},h('b',{},n),h('div.gwk',{},[[-10,'−','weniger'],[10,'+','mehr']].map(([d,z,y],v)=>[v===1&&h('span.gwz',{},w[q]+' %'),h('button.neben',{type:'button','data-g':q+z,'aria-label':n+': '+y,disabled:d<0?w[q]<=0:rest<=0,klick:()=>{ const a=[...g()]; a[q]+=d; setz(s,{gw:a}); male(q+z); }},z)])))),h('p.gwrest',{role:'status'},rest?`Noch ${rest} % zu verteilen.`:'✓ Alle 100 % sind verteilt.')); if(!rest)k.append(h('div.punkte',{},N.lsPunkte(s,w).map(([n,p])=>h('div',{},h('span',{},n),h('span.vb',{'aria-hidden':'true'},h('i',{stil:{width:p*10+'%'}})),h('b',{},p.toLocaleString('de-DE',{minimumFractionDigits:1}))))));
    if(fok){ const e=k.querySelector(`[data-g="${fok}"]`); (e?.disabled?k.querySelector('.gwk button:not([disabled])'):e)?.focus({preventScroll:true}); } }; male();
   b.append(LP.auf.neuemail(kopf,k),h('details.kl.lsd',{},h('summary',{},'📎 Woher kommen die Punkte?'),h('div.tabrahmen',{},h('table',{},h('thead',{},h('tr',{},['',...W.kr].map(y=>h('th',{},y)))),h('tbody',{},W.a.map(a=>h('tr',{},h('th',{},a[0]),a[2].map(p=>h('td',{},p))))))),h('ul',{},W.g.map(y=>h('li',{},md(y))))),kn); return; }
  if(m&&ganz(s,T,m)&&!x.en)setz(s,{en:m.t[0]}); const f=feld(s,'en','Deine Mail',{rows:m?4:T.rows||5,max:900,start:je(T.start,x),zeile:T.id==='ant',ph:'Schreibe hier deine Mail.',fen:kopf}); if(t.opt().einfach)f.ui.querySelector('details')?.setAttribute('open','');
  if(T.wahl&&!m){ const wz=h('div.mnz.mnwahl',{},h('span',{},'Betreff'),h('div.segm',{role:'group','aria-label':'Meine Empfehlung'},Object.entries(T.wahl).map(([k,n])=>h('button',{type:'button','data-o':k,'aria-pressed':String(X(s).e1===k),klick:e=>{setz(s,{e1:k});[...e.currentTarget.parentNode.children].forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.o===k)));}},n)))); const zl=f.ui.querySelectorAll('.mnz'); zl[zl.length-1].replaceWith(wz); wz.firstChild.textContent='Ich empfehle'; }
  const kn=t.haupt('Senden',()=>{ f.stopp(); sichern(); const txt=(X(s).en||'').trim(); if(T.wahl&&!X(s).e1)return toast('Wähle zuerst aus, was du empfiehlst.'); if(worte(txt)<(m?2:4))return toast('Schreibe mindestens einen ganzen Satz.'); if(m&&ganz(s,T,m)&&txt===m.t[0].trim())return toast('Verbessere zuerst deinen Text.'); los(kn,()=>danach(senden(s,T,j,txt))); }); b.append(f.ui,kn); };
 // Nach der letzten Mail: Rückblick auf das Ergebnis
 const fertig=b=>{ if(zusatz){ b.append(t.haupt('Weiter',()=>w.gehe(s,w.ende(s)))); return; } b.append(abschluss(s)); };
 if(j===s.zug.length-1&&x0.rf0&&!M())setz(s,{mf:{...X(s).mf,[T.id]:{t:[x0.rf0],e:1}}});
 mal(); };
const abschluss=s=>{ const x=X(s),b=Math.max(0,s.bsp.findIndex(q=>q.fuer.includes(x.e1))),B=q=>h('details.kl.lsd',{},h('summary',{},q.t),L.produkt({v1:q.v1,v2:q.v2,v3:q.v3,ma:q.m},s)),G=L.gruppe;
 return h('div.mende',{},h('h2',{},'Fall gelöst'),h('p',{},'Vergleiche deine Mails mit den Beispielen. Alle drei Entscheidungen sind möglich, wichtig ist die Begründung.'),h('details.kl.lsd',{open:!!x.von&&!x.e},h('summary',{},x.von?'Euer Ergebnis':'Dein Vermerk und deine Mail'),L.produkt(x,s)),B(s.bsp[b]),B(s.bsp[1-b]),G&&G.zeile(s),t.haupt(x.e?'Fertig':'Lernsituation abschließen',()=>{ if(!X(s).e){ setz(s,{e:N.tag()}); if((X(s).gr||[]).length&&!X(s).von)LP.netz.sync(); toast('Geschafft. Du hast einen ganzen Fall von Anfang bis Ende gelöst.'); } t.start(); }),
  h('p.mitte',{},t.link('Noch Zeit? Eine private Mail wartet auf dich.',()=>{ if(X(s).mf?.kon){ const {kon,...r}=X(s).mf; setz(s,{mf:r}); } frisch=0; w.gehe(s,w.ende(s)+1); })),
  !x.von&&h('p.mitte',{},t.link('Den Fall noch einmal von vorn spielen',async()=>{ if(await fenster('Noch einmal von vorn?',h('p',{},'Deine bisherigen Mails werden dabei gelöscht.'),[['Abbrechen',0],['Von vorn anfangen',1,'haupt']])){ setz(s,{mf:{},en:'',wl:[],gl:[],rf0:'',v1:'',v2:'',ma:'',r:{},gw:undefined,e1:undefined,pr:''}); w.gehe(s,2); } }))); };
// KI-Rückmeldung zum Entwurf, nur im Hilfefenster und nur, wenn die Klasse sie benutzen darf
const ki=(s,T)=>{ const id={ver:'-V',emp:'-V',ant:'-M',anf:'-W1'}[T.id]; if(!id||!LP.app.d.cfg?.ki||!LP.app.d.token)return ''; const aus=h('div',{role:'status'}); return h('div',{},t.neben('🤖 KI liest deinen Entwurf',async e=>{ sichern(); const x=X(s),txt=[...(x.mf?.[T.id]?.t||[]),x.en].filter(Boolean).join('\n'); if(worte(txt)<8)return toast('Schreibe zuerst einen ganzen Satz.'); const kn=e.currentTarget; kn.disabled=true; leeren(aus).append(h('p.klein',{},'Dein Text wird gelesen …')); try{ const r=await LP.netz.ruf('ki',{token:LP.app.d.token,i:s.id+id,text:kurz(T.id==='emp'?[x.v1,txt].join('\n'):txt,900),runde:1},60000); leeren(aus).append(h('p.kibox',{},r.rueckmeldung,r.nachfrage?' '+r.nachfrage:'')); }catch(q){ leeren(aus).append(h('p.klein',{},'Die KI kann diesen Text gerade nicht lesen.')); } kn.disabled=false; }),h('p.klein',{},'Dein Text geht dafür ohne Kennung an die KI. Schreibe keine echten Namen.'),aus); };
return P; };

// Lernsituation: ein Auftrag nach der vollständigen Handlung. Inhalte in inhalt/12 bis 15, die Texte der Bildschirme stehen dort unter w. t = dieselben Helfer wie in lernweg.js.
// Stand in st.ls[id]: s aktueller Bildschirm (v 2 = Fassung mit einer Aufgabe je Bildschirm), m Arbeitsform, o Zuordnung der Unterlagen, n Nachfragen (die ersten drei zählen als geplant),
// pl Antworten auf „Was klärst du zuerst?“, z Zeitstrahl {Vorgang:[gewählt, Versuche, Begründung]}, u Urteil, r Rechnung {id:[richtig, Fehlversuche, erste falsche Eingabe]}, gw Gewichte der Punktetabelle, e1 Entscheidung, pr Preis,
// v1 v2 v3 Vermerk, ma Mail, sk Selbsteinschätzung, t1.. Texte aus Wendung und Transfer mit Ergebnis, rf Rückblick, h geöffnete Hilfen je Schritt, e Tag fertig, sp verschoben, zp Sekunden je Schritt
LP.situation = t => {
const {h,md,leeren,toast,fenster}=LP.ui,N=LP.kern; const L={}; const st=()=>LP.app.d.st;
const X=s=>N.lsVon(st(),s.id); const kurz=(x,n)=>String(x||'').slice(0,n);
const GEMEINSAM=['v1','v2','v3','ma','e1','pr','zi','tx']; // wer hier ein übernommenes Ergebnis ändert, behält die eigene Fassung
// Arbeitszeit je Schritt für die Übersicht der Lehrkraft. Längere Pausen zählen höchstens drei Minuten.
let stoppuhr=null; const dauer=s=>{ const jetzt=Date.now(),x=X(s),neu=stoppuhr?.[0]===s.id?Math.min(180,Math.round((jetzt-stoppuhr[1])/1000)):-1; if(neu===0)return {}; stoppuhr=[s.id,jetzt]; if(neu<0||x.e)return {}; const zp=[...(x.zp||[0,0,0,0,0,0])]; zp[F(s)[L.schritt(s,x)][1]]+=neu; return {zp}; };
const setz=(s,x)=>{ const k=st(),zp=dauer(s); (k.ls||={})[s.id]=Object.assign({},k.ls[s.id],zp,x,k.ls[s.id]?.von&&Object.keys(x).some(q=>GEMEINSAM.includes(q))?{ei:1}:{},{ts:Date.now()}); t.merke(); };
// Texte beim Tippen sichern, aber nicht bei jedem Zeichen
let uhr=0,offen=null; const spaeter=(s,x)=>{ offen=[s,Object.assign(offen?.[0]===s?offen[1]:{},x)]; clearTimeout(uhr); uhr=setTimeout(sichern,1200); }; const sichern=()=>{ clearTimeout(uhr); if(offen){const [s,x]=offen;offen=null;setz(s,x);} };
addEventListener('pagehide',sichern);
const feld=(s,key,name,o={})=>{ const ta=h('textarea',{rows:o.rows||4,maxlength:o.max||500,'aria-label':name,placeholder:o.ph||'',on:{input:e=>{o.lies?o.lies(e.target.value):spaeter(s,{[key]:e.target.value});}}}); ta.value=o.wert??X(s)[key]??''; const sp=LP.sprache.zu(ta); return {ta,ui:h('div.lsfeld',{},o.fen?LP.auf.neuemail(o.fen,ta):ta,sp.feld,h('div.knopfreihe',{},sp.knopf),(o.start||[]).length>0&&h('details.kl.lsd',{},h('summary',{},'✏️ Satzanfänge'),h('div.knopfreihe',{},(o.start||[]).map(x=>h('button.baustein',{type:'button',klick:()=>{ ta.value=(ta.value.trim()?ta.value.replace(/\s*$/,o.zeile?'\n':' '):'')+x.replace(/\s*…\.?$/,' '); ta.dispatchEvent(new Event('input',{bubbles:true})); ta.focus(); }},x))))),stopp:()=>LP.sprache.stopp()}; };

// ---------- Unterlagen
L.dok=d=>{ const art=d.art; if(art==='prospekt')return h('article.dok.prospekt',{},h('p.pk',{},d.x[0]),h('p.pt',{},d.x[1]),h('p.pp',{},d.x[2]),h('p.pf',{},d.x[3])); if(art==='liste')return h('article.dok',{},h('p.dkopf',{},h('b',{},d.titel||'Lagerliste'),h('span',{},d.dat)),h('table',{},h('thead',{},h('tr',{},d.tab[0].map(x=>h('th',{},x)))),h('tbody',{},d.tab.slice(1).map(z=>h('tr',{},z.map(x=>h('td',{},x)))))));
 if(art==='bewertung')return h('article.dok.bewert',{},h('p.dkopf',{},h('b',{},d.wer),h('span',{},h('span.sterne',{role:'img','aria-label':d.st+' von 5 Sternen'},'★'.repeat(d.st),h('i',{},'★'.repeat(5-d.st))))),d.x.map(p=>h('p',{},md(p))),d.kom&&h('div.kommentar',{},h('b',{},d.kom[0]),h('p',{},d.kom[1])));
 if(art==='papier')return h('article.dok.papier',{},h('p.dkopf',{},h('b',{},d.titel)),d.x.map(p=>h('p',{},md(p))),d.hand&&h('p.hand',{},d.hand));
 if(art==='halle')return h('article.dok',{},h('p.dkopf',{},h('b',{},'Halle 3')),h('div.halle',{},d.platz.map(([i,w,z])=>h('div.platz',{},h('span.pi',{'aria-hidden':'true'},i),h('b',{},w),h('span.schild',{},z)))));
 if(art==='mail')return L.mail(d); return h('article.dok',{kl:art},h('div.dkopf',{},h('b',{},'Telefonnotiz'),h('span',{},d.dat+' · aufgenommen von '+d.von)),d.x.map(p=>h('p',{},md(p)))); };
// Jede Unterlage kommt als Nachricht ins Postfach. Prospekt, Notiz und Liste hängen an einer kurzen Begleitmail.
const post=d=>d.post||d,wer=d=>post(d).von.split(',')[0];
const bild=n=>{ const w=n.replace(/^(Frau|Herr) /,'').split(' '); return h('span.mbild',{'aria-hidden':'true','data-f':N.hash(n)%5},(w[0][0]+(w[1]?.[0]||'')).toUpperCase()); };
L.mail=d=>{ const m=post(d); return h('article.mail',{},h('h3.mbetr',{},m.betr),h('div.mkopf',{},bild(wer(d)),h('div',{},h('b',{},m.von),h('span',{},'An: '+m.an)),h('span.mdat',{},m.dat)),m.x.map(p=>h('p',{},m.roh?p:md(p))),m.wg&&(m.wg.post?h('details.mwg',{},h('summary',{},'📎 '+m.wg.post.an2),L.dok(m.wg)):h('div.mwg',{},h('p.klein',{},'Weitergeleitete Nachricht'),L.shot(m.wg))),m.anh?.map(a=>h('details.mwg',{},h('summary',{},'📎 '+(a.post?a.post.an2:'Mail: '+a.betr)),a.post?L.dok(a):L.shot(a))),d.post&&h('div.manh',{},h('p.klein',{},'📎 '+m.an2),L.dok(d))); };
// Dieselbe Mail noch einmal in der Frage, wie ein Bildschirmfoto. Bei Anhängen reicht der Anhang, die Begleitmail bleibt weg.
L.shot=d=>{ const e=L.mail(d.post?{...post(d),x:[]}:d); if(d.post)e.append(L.dok(d)); e.classList.add('mshot'); return e; };
const dokV=(s,i)=>s.dok.find(d=>d.id===i),aw=b=>'AW: '+b.replace(/^(AW|WG): /,'');
const klapp=(d,auf)=>h('details.kl.lsd.mkl',{open:!!auf},h('summary',{},'📧 '+wer(d)+': '+post(d).betr),L.shot(d));
// Ein Absatz des Falls ist Text oder eine Mail
L.absatz=y=>typeof y==='string'?h('p',{},md(y)):L.shot(y);
// Neueste Nachricht oben, wie in einem echten Postfach
const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const zeitp=d=>{ const [,t,m,st,mi]=post(d).dat.match(/(\d+)\. ([^\s,]+), (\d+):(\d+)/)||[0,0,'Januar',0,0]; return ((d.jahr||0)*372+MON.indexOf(m)*31+ +t)*1440+st*60+ +mi; };
const kurzdat=d=>post(d).dat.replace(/^\S+ /,'').replace(' Uhr','');
const zeile=(d,neu,info)=>{ const m=post(d); return [h('span.mpkt',{'aria-hidden':'true'},neu?'●':''),bild(wer(d)),h('span.mtxt',{},h('span.mvon',{},h('span',{},d.ich?'↩ An '+d.an.split(',')[0].replace(/^Herr /,'Herrn '):wer(d)),(d.post||d.anh?.length>0)&&h('span',{'aria-hidden':'true'},'📎')),h('span.mbz',{},m.betr),h('span.mvor',{'aria-hidden':'true'},(m.x.length>1?m.x.slice(1):m.x).join(' ').replace(/\*\*/g,'')),info)]; };
const antwort=f=>h('div.lsantw',{},h('p.klein',{},f.i+' '+f.n+' antwortet:'),h('p.blase',{},'„'+f.a+'“'));
const postkorb=s=>{ const x=X(s); fenster('Postfach',[h('p.klein',{},'Alle Mails zum Nachlesen.'),[...s.dok].sort((a,b)=>zeitp(b)-zeitp(a)).map(d=>h('details.kl.lsd',{},h('summary',{},h('b',{},wer(d)),': '+post(d).betr+(d.post?' 📎 ':' '),h('small',{},kurzdat(d))),L.mail(d))),(x.n||[]).map(i=>s.fra.find(f=>f.id===i)).map(f=>h('details.kl.lsd',{},h('summary',{},f.i+' Nachfrage: '+f.n),h('p',{},f.q),antwort(f)))],[['Zurück zur Aufgabe',1,'haupt']]); };
// Gestufte Hilfen: Frage, Hinweis, Teil der Lösung. Gezählt wird nur für die Übersicht der Lehrkraft.
const NAMEN=['Denkanstoß','Hinweis','Starthilfe'];
const hilfe=(s,wo)=>{ const da=()=>(X(s).h||{})[wo]||0,l=h('div',{role:'status'}),k=h('button.neben',{type:'button',klick:()=>{ setz(s,{h:{...(X(s).h||{}),[wo]:da()+1}}); mal(); }}); const mal=()=>{ leeren(l); s.hilf[wo].slice(0,da()).forEach((x,i)=>l.append(h('p.lshilfe',{},h('b',{},NAMEN[i]+': '),x))); k.hidden=da()>=3; k.textContent='💡 '+(da()?'Noch eine Hilfe':'Ich brauche eine Hilfe')+` (${da()} von 3)`; }; mal(); return h('div.lshilfen',{},l,k); };

// ---------- Bildschirme: immer nur eine Aufgabe, ein kurzer Auftrag und ein Hauptknopf. Gezeigt werden die sechs Schritte, nicht die einzelnen Bildschirme.
// [Name, Schritt, Hilfe]. Die Punktetabelle gibt es nur, wenn der Fall eine hat (s.nutz). Die Zusatzaufgabe steht hinter dem Ende und ist nur von dort aus zu erreichen.
const S=[['Auftrag',0],['Arbeitsform',0],['Postfach',1,'post'],['Nachfragen',1,'frag'],['Erster Schritt',1],['Prüfen',2,'recht'],['Rechnen',3,'rech'],['Punktetabelle',3,'nutz'],['Entscheidung',3,'wahl'],['Vermerk: Ergebnis',4,'prod'],['Vermerk: Empfehlung',4,'prod'],['Nachricht',4,'prod'],['Wendung',5],['Rückblick',5],['Zusatzaufgabe',5]];
const F=L.schirme=s=>s.zug?MF.liste(s).map((e,j)=>[...e,j<2?SCHR[j]:MF.zeig]).map(e=>e.length===3?[e[0],e[1],undefined,e[2]]:e):S.map((e,j)=>[e[0],e[1],e[2],SCHR[j]]).filter(e=>e[2]!=='nutz'||s.nutz);
const ende=L.ende=s=>F(s).length-2; L.FORM=1;
// Stände aus der ersten Fassung mit zwölf Schritten (ohne v) landen an der passenden Stelle
const ALT=[0,2,3,4,5,6,7,8,8,11,11,12];
L.schritt=(s,x)=>s.zug?Math.min(x.v===3?x.s||0:x.e||x.von?ende(s):x.m?2:0,ende(s)+1):Math.min(x.v===2?x.s||0:ALT[x.s||0]??0,ende(s)+1);
L.phase=(s,x)=>s.w.ph[F(s)[L.schritt(s,x)][1]];
const ihr=s=>['z','g'].includes(X(s).m);
const hilfeFenster=(s,wo,mehr)=>{ sichern(); const l=[...new Set(s.k.map(LP.inputVon))].filter(Boolean),k=s.k.filter(c=>!LP.inputVon(c)); fenster('Hilfe',[wo&&s.hilf[wo]&&hilfe(s,wo),mehr,h('details.kl.lsd',{open:!wo},h('summary',{},'📖 Im Input nachschlagen'),h('ul.tipps',{},k.map(c=>h('li',{},h('b',{},c+' '+LP.kann[c].t),h('span',{},LP.kann[c].kurz)))),l.map(i=>h('details.kl.lsd',{},h('summary',{},i.k.join(', ')+' '+i.t),LP.input.voll(i))))],[['Zurück zur Aufgabe',1,'haupt']]); };
const leiste=(s,i)=>{ const PH=s.w.ph,E=ende(s),ph=F(s)[i][1],in_=F(s).slice(0,E+1).map((y,j)=>[y[1],j]).filter(([y])=>y===ph).map(([,j])=>j); return h('div.lsort',{},h('div.lsbalken',{'aria-hidden':'true'},PH.map((_,j)=>h('span',{},h('i',{stil:{width:(j<ph?100:j>ph?0:100*(i>E?1:(in_.indexOf(i)+1)/in_.length))+'%'}})))),h('p',{},h('b',{},`Schritt ${ph+1} von ${PH.length}: ${PH[ph]}`),h('span',{},'🎯 Ziel: '+s.w.ziel))); };
const seite=(s,i,titel,auftrag,...k)=>{ t.neu('aufgabe',t.kopf(null,h('div.lswerk',{},i>2&&h('button.neben',{type:'button',klick:()=>postkorb(s)},'📥 Mails'),h('button.neben',{type:'button',klick:()=>hilfeFenster(s,F(s)[i][2])},'💡 Hilfe'))),leiste(s,i),h('h1.kleiner',{tabindex:'-1'},titel),auftrag&&h('p.gross.lstun',{},auftrag),...k,i>0&&h('p.mitte',{},t.link('‹ Zurück',()=>gehe(s,i-1)))); };
const gehe=(s,i)=>{ sichern(); LP.sprache.stopp(); t.anlauf(); const v=s.zug?3:2; if(X(s).s!==i||X(s).v!==v)setz(s,{s:i,v}); F(s)[i][3](s,i); };
const weiter=(s,i,name='Weiter')=>t.haupt(name,()=>gehe(s,i+1));
const knoepfe=(namen,wert,f,label)=>{ const b=h('div.segm',{role:'group','aria-label':label}); const mal=()=>[...b.children].forEach((c,j)=>c.setAttribute('aria-pressed',String(namen[j][0]===wert()))); namen.forEach(([w,n])=>b.append(h('button',{type:'button',klick:()=>{f(w);mal();}},n))); mal(); return b; };
const vergleich=(titel,...k)=>h('div.lsvgl',{role:'status'},h('h3',{},titel),...k);
const zumWeiter=e=>e.scrollIntoView({block:'nearest'});
const worte=x=>String(x||'').trim().split(/\s+/).filter(Boolean).length;

const SCHR=[
// Auftrag
(s,i)=>seite(s,i,s.t,s.film?'':s.rolle,s.film?[LP.ui.film(s.film),h('section.karte',{},h('h2',{},'Dein Auftrag '+s.w.bis.replace('B','b')),h('ul',{},s.prod.map(x=>h('li',{},x))))]:L.dok(s.dok[0]),weiter(s,i,'Auftrag annehmen')),
// Arbeitsform und Gruppe
(s,i)=>{ const x=X(s),b=h('div'),gr=h('div'); if(G)G.fehler=''; const mal=()=>{ LP.ui.an(leeren(gr),[G&&G.felder(s)]); leeren(b); if(X(s).m)b.append(t.haupt('Postfach öffnen',()=>{ if(G?.fehler&&!X(s).von&&ihr(s))return toast(G.fehler); gehe(s,i+1); })); };
 seite(s,i,'Wie arbeitest du?','Zu zweit oder in der Gruppe reicht ein Gerät.',G&&G.hinweis(s),h('section.karte',{},!x.von&&knoepfe([['a','Allein'],['z','Zu zweit'],['g','In der Gruppe']],()=>X(s).m,m=>{ if(G)G.fehler=''; setz(s,{m,gr:m==='a'?[]:(X(s).gr||[]).slice(0,m==='z'?1:3)}); mal(); },'Arbeitsform'),gr),b,LP.app.d.probe&&h('p.klein',{},'Du bist nicht angemeldet. Dein Stand bleibt nur auf diesem Gerät.')); mal(); },
// Postfach
(s,i)=>{ const P=[...s.dok].sort((a,b)=>zeitp(b)-zeitp(a)),D=P.filter(d=>d.r!=='-'),o=()=>X(s).o||{},neu=d=>D.includes(d)&&o()[d.id]===undefined; let auf=D.find(neu)||D[0];
 const zahl=h('span.mzahl',{role:'status'}),liste=h('div.lsliste'),blatt=h('div.lsblatt',{tabindex:'-1'}),unten=h('div'),box=h('section.mbox',{'aria-label':'Postfach'},h('div.mtitel',{},h('span',{},'📥 Posteingang'),zahl,h('span.mkonto',{},s.w.konto)),h('div.lspost',{},liste,blatt));
 const setze=(d,w)=>{ const a=o()[d.id],alt=a===undefined?'':a; let n; if(w==='')n=a===''?undefined:''; else { n=alt.includes(w)?alt.replace(w,''):['r','e'].filter(q=>alt.includes(q)||q===w).join(''); if(!n)n=undefined; } const k={...o()}; if(n===undefined)delete k[d.id]; else k[d.id]=n; setz(s,{o:k}); };
 const marken=w=>w===undefined?null:h('span.mtags',{},(w===''?[['x','Gehört nicht zum Fall']]:s.w.ber.filter(([q])=>w.includes(q))).map(([q,n])=>h('span',{kl:'m'+q},n)));
 // Auf dem Handy ist entweder die Liste oder die Nachricht zu sehen
 const lies=d=>{ auf=d; box.classList.add('lesen'); mal(); if(matchMedia('(max-width:699px)').matches){box.scrollIntoView({block:'start'});blatt.focus({preventScroll:true});} };
 const zurueck=()=>{ box.classList.remove('lesen'); box.scrollIntoView({block:'start'}); };
 // Gelesen ist eine Nachricht erst, wenn feststeht, wofür sie hilft
 const mal=()=>{ const r=D.filter(neu).length,fok=liste.contains(document.activeElement)&&document.activeElement.dataset.d; zahl.textContent=r?r+' ungelesen':'alles gelesen'; zahl.classList.toggle('leer',!r); leeren(liste); let tag=''; const heute=s.dok[0].dat.split(', ').slice(0,2).join(', ');
  P.forEach(d=>{ const g=post(d).dat.startsWith(heute)?'Heute':s.w.frueher; if(g!==tag){tag=g;liste.append(h('p.mgr',{},g));} const n=neu(d),dat=kurzdat(d).split(', '); liste.append(h('button.lsz',{type:'button','data-d':d.id,kl:n?'neu':'','aria-pressed':String(d===auf),klick:()=>lies(d)},h('span.nurvor',{},n?'Ungelesen. ':'Gelesen. '),zeile(d,n,marken(o()[d.id])),h('span.mzeit',{},g==='Heute'?dat[1]:dat[0]))); });
  if(fok)liste.querySelector(`[data-d="${fok}"]`)?.focus({preventScroll:true});
  const w=o()[auf.id],nx=D.find(d=>d!==auf&&neu(d)); leeren(blatt).append(h('button.link.mzur',{type:'button',klick:zurueck},'‹ Posteingang'),L.mail(auf));
  if(D.includes(auf))blatt.append(h('div.mfuss',{},h('p',{},h('b',{},'Wobei hilft dir diese Mail? '),'Du kannst auch beide Fragen antippen.'),h('div.segm.mwahl',{role:'group','aria-label':'Wobei hilft dir diese Mail?'},[...s.w.ber.map(([q,,n])=>[q,n]),['','Hat nichts mit dem Fall zu tun']].map(([q,n])=>h('button',{type:'button','aria-pressed':String(w!==undefined&&(q===''?w==='':w.includes(q))),klick:()=>{setze(auf,q);mal();}},n))),w!==undefined&&nx?t.neben('Nächste ungelesene Mail',()=>lies(nx)):''));
  else blatt.append(h('p.klein',{},'Das ist dein Auftrag. Ihn musst du nicht zuordnen.'));
  if(D.every(d=>!neu(d)))schluss(); else leeren(unten); };
 // Alles zugeordnet: höchstens zwei Hinweise, dann weiter
 const schluss=()=>{ const anders=D.filter(d=>s.ord[d.id]&&o()[d.id]!==d.r).slice(0,2); LP.ui.an(leeren(unten),[anders.length>0&&vergleich('Schau noch einmal hin',h('ul',{},anders.map(d=>h('li',{},h('b',{},post(d).betr+': '),s.ord[d.id])))),weiter(s,i)]); };
 seite(s,i,'Was steht in den Mails?',(ihr(s)?'Lest die Mails gemeinsam und besprecht, was zu tun ist. ':'Lies die Mails. ')+'Tippe bei jeder an, wobei sie dir hilft.',box,unten); mal(); },
// Nachfragen
(s,i)=>{ const n=()=>X(s).n||[],b=h('div.korb'),z=h('p',{role:'status'}); const mal=()=>{ const r=3-Math.min(3,n().length); z.textContent=r?`Noch ${r===1?'eine Nachfrage':r+' Nachfragen'} möglich.`:'Alle drei Nachfragen sind gestellt.'; leeren(b); s.fra.forEach(f=>{ const da=n().includes(f.id); if(!da&&!r)return; b.append(h('div.kz',{},h('p',{},h('b',{},f.i+' '+f.n+': '),f.q),da?antwort(f):t.neben('Fragen',()=>{ if(n().length>=3)return; setz(s,{n:[...n(),f.id]}); mal(); }))); }); if(!r)b.append(weiter(s,i)); };
 seite(s,i,'Wen fragst du?',s.w.bis+' schaffst du drei Nachfragen. '+(ihr(s)?'Einigt euch, was ihr unbedingt wissen müsst.':'Was musst du unbedingt wissen?'),z,b); mal(); },
// Planen: womit anfangen?
(s,i)=>{ const Z=s.zuerst,o=h('div.opts'),m=h('div',{role:'status'}); const zeig=j=>{ [...o.children].forEach(c=>{const n=+c.dataset.j;c.classList.toggle('f',n===j&&j>0);if(j===0){c.disabled=true;if(!n)c.classList.add('r');}}); LP.ui.an(leeren(m),[h('p',{},Z.e[j]),j===0&&weiter(s,i)]); zumWeiter(m); }; N.misch(Z.o.map((_,j)=>j),N.rng(5)).forEach(j=>o.append(h('button.opt',{type:'button','data-j':j,klick:()=>{setz(s,{pl:[...(X(s).pl||[]),j].slice(0,6)});zeig(j);}},Z.o[j])));
 seite(s,i,'Was '+(ihr(s)?'klärt ihr':'klärst du')+' zuerst?',ihr(s)?'Besprecht, was ihr wissen müsst, bevor alles andere Sinn ergibt.':'Was musst du wissen, bevor alles andere Sinn ergibt?',o,m); if((X(s).pl||[]).includes(0))zeig(0); },
// Rechtslage: ein Vorgang nach dem anderen, zum Schluss das Fazit
(s,i)=>{ const z=()=>X(s).z||{},b=h('div'); const da=v=>{const e=z()[v.id];return !!e&&(e[0]===v.a||e[1]>=2)&&(!v.warum||!!e[3]);}; let nr=s.zeit.findIndex(v=>!da(v)); if(nr<0)nr=s.zeit.length;
 let post2=false; const nx=()=>t.haupt('Weiter',()=>{nr++;post2=false;mal();b.scrollIntoView({block:'start'});});
 const mal=()=>{ leeren(b); const v=s.zeit[nr]; if(!v)return fazit(); const e=z()[v.id]||[null,0,'',0,0],ok=e[0]===v.a,aus=ok||e[1]>=2,k=h('section.karte',{},h('p.ober',{},`${nr+1} von ${s.zeit.length} · ${v.d}`)); b.append(k); if(v.warum&&aus&&(e[3]||post2))return rueckfrage(v,e,k); k.append(h('h2.frage',{},v.t),L.shot(dokV(s,v.bez))); bisher();
  if(v.brauch&&!(X(s).n||[]).includes(v.brauch)){ const f=s.fra.find(q=>q.id===v.brauch); k.append(h('p',{},v.fehlt),t.haupt(f.n+' fragen',()=>{setz(s,{n:[...(X(s).n||[]),f.id]});mal();})); return; }
  if(v.brauch)k.append(antwort(s.fra.find(q=>q.id===v.brauch)));
  if(!aus){ k.append(h('p',{},s.w.lage[1]),h('div.opts',{},v.wahl.map(a=>h('button.opt',{type:'button',kl:e[1]>0&&e[0]===a?'f':'',disabled:e[1]>0&&e[0]===a,klick:()=>{ const gut=a===v.a; setz(s,{z:{...z(),[v.id]:[a,e[1]+(gut?0:1),e[2],e[3],(e[4]||0)+(gut?0:1)]}}); mal(); }},(e[1]>0&&e[0]===a?'✗ ':'')+s.arten[a]))),e[1]>0&&h('p.antw',{role:'status'},'Noch nicht. '+v.tipp[e[0]])); return; }
  k.append(!ok&&h('p',{},'Du hast gewählt: '+s.arten[e[0]]),h('p',{role:'status'},h('b',{},(ok?'✓ ':'Richtig ist: ')+s.arten[v.a].replace(/\.?$/,'. ')),v.e));
  k.append(v.warum?t.haupt('📨 Neue Mail öffnen',()=>{post2=true;mal();b.scrollIntoView({block:'start'});}):nx()); };
 // Statt „Begründe kurz“ kommt eine Mail aus dem Haus, und die Begründung ist die Antwort darauf
 const rueckfrage=(v,e,k)=>{ const m=v.mail,an=wer(m); if(e[3]){ k.append(h('h2.frage',{},'Deine Antwort ist raus'),L.shot({von:'Du',an,dat:'gerade eben',betr:aw(m.betr),roh:1,x:[m.gr,e[2],'Viele Grüße']}),vergleich('So könnte die Antwort lauten',h('p',{},v.muster)),nx()); return; }
  let w=e[2]||''; const f=feld(s,'',v.warum,{rows:4,max:400,wert:w,lies:q=>{w=q;},ph:'Antworte in ein oder zwei Sätzen.',fen:{an,betr:aw(m.betr),gr:m.gr}}); k.append(h('h2.frage',{},'Du hast eine neue Mail. Antworte kurz.'),L.shot(m.wg?{...m,wg:dokV(s,m.wg)}:m),f.ui,t.haupt('Senden',()=>{ if(worte(w)<5)return toast('Schreibe mindestens einen ganzen Satz.'); f.stopp(); const c=z()[v.id]; setz(s,{z:{...z(),[v.id]:[c[0],c[1],kurz(w.trim(),400),1,c[4]]}}); mal(); b.scrollIntoView({block:'start'}); })); };
 const bisher=()=>{ if(nr)b.append(h('details.kl.lsd',{},h('summary',{},'Bisher geklärt'),h('ul',{},s.zeit.slice(0,nr).map(v=>h('li',{},h('b',{},v.d+': '),v.t+' → '+s.arten[v.a]))))); };
 const fazit=()=>{ const U=s.urteil,m=h('div',{role:'status'}),o=h('div.opts'); const zeig=w=>{ [...o.children].forEach(c=>{c.disabled=true;const j=+c.dataset.j;if(j===0)c.classList.add('r');else if(j===w)c.classList.add('f');}); LP.ui.an(leeren(m),[h('p',{},U.e[w]),w>0&&h('p',{},'Richtig ist: '+U.o[0]),weiter(s,i)]); zumWeiter(m); }; N.misch([0,1,2],N.rng(7)).forEach(j=>o.append(h('button.opt',{type:'button','data-j':j,klick:()=>{setz(s,{u:X(s).u??j});zeig(j);}},U.o[j]))); b.append(h('section.karte',{},h('p.ober',{},'Fazit'),h('h2.frage',{},U.q),o,m)); bisher(); if(X(s).u!==undefined)zeig(X(s).u); };
 seite(s,i,s.w.lage[0],ihr(s)?'Besprecht jeden Punkt, bevor ihr antippt.':'Sieh dir einen Punkt nach dem anderen an.',b); mal(); },
// Rechnen: eine Zahl nach der anderen
(s,i)=>{ const rr=()=>X(s).r||{},b=h('div'),da=q=>{const e=rr()[q.id];return !!e&&(e[0]===1||e[1]>=2);}; let nr=s.rech.findIndex(q=>!da(q)); if(nr<0)nr=s.rech.length-1;
 const mal=()=>{ leeren(b); const q=s.rech[nr],e=rr()[q.id]||[0,0],ok=e[0]===1,zeig=e[1]>=2&&!ok,letzte=nr===s.rech.length-1; const inp=h('input',{type:'text',inputmode:'text',autocomplete:'off','aria-label':q.q,placeholder:'mit Einheit',disabled:ok||zeig}),m=h('p',{role:'status'}); if(ok||zeig)inp.value=N.euro(q.z*100)+' €'; inp.classList.add(ok?'r':zeig?'ff':'n');
  // Fehlt nur die Einheit, kostet das keinen Versuch
  const los=()=>{ const v=N.wert(inp.value); if(isNaN(v)){m.textContent='Gib eine Zahl oder einen Rechenweg ein, zum Beispiel '+s.w.rech[3]+'.';return;} const gut=Math.abs(v-q.z)<.011,ein=N.einheit(inp.value); if(ein!=='€'){inp.classList.add('f');m.textContent=(gut?'Die Zahl stimmt. ':'')+(ein?`Die Einheit „${ein}“ passt hier nicht.`:'Es fehlt die Einheit: €, %, Stück oder Punkte?');return;}
   const n=[gut?1:0,e[1]+(gut?0:1),e[2]||(gut?'':kurz(inp.value.trim(),40))]; if(!n[2])n.pop(); setz(s,{r:{...rr(),[q.id]:n}}); if(gut||n[1]>=2)return mal(); e[1]=n[1]; e[2]=n[2]; m.textContent=(q.f.find(y=>Math.abs(y[0]-v)<.011)?.[1]||'Das stimmt noch nicht. '+s.w.rech[2])+' Du hast noch einen Versuch.'; }; inp.addEventListener('input',()=>inp.classList.remove('f')); inp.addEventListener('keydown',ev=>{if(ev.key==='Enter')los();});
  b.append(h('section.karte',{},h('p.ober',{},`Rechnung ${nr+1} von ${s.rech.length}`),h('h2.frage',{},q.q),h('div.zahl',{},inp,!(ok||zeig)&&LP.auf.einh(inp,['€','%','Stück','Punkte'])),m,ok||zeig?[h('p',{},(ok?'✓ ':'So geht es: ')+q.w),letzte?weiter(s,i):t.haupt('Weiter',()=>{nr++;mal();})]:t.haupt('Prüfen',los)),...(ok||zeig?[]:q.bez.map(i=>klapp(dokV(s,i),true)))); };
 seite(s,i,s.w.rech[0],s.w.rech[1]+' Du kannst auch den ganzen Rechenweg eintippen.',b); mal(); },
// Punktetabelle: Gewichte verteilen, die Seite rechnet die Summen aus
(s,i)=>{ const T=s.nutz,b=h('div'),g=()=>X(s).gw||T.kr.map(()=>0),sum=a=>a.reduce((x,y)=>x+y,0); const mal=fok=>{ leeren(b); const w=g(),rest=100-sum(w); b.append(h('section.karte',{},T.kr.map((k,j)=>h('div.gewicht',{},h('b',{},k),h('div.gwk',{},[[-10,'−','weniger'],[10,'+','mehr']].map(([d,z,n],q)=>[q===1&&h('span.gwz',{},w[j]+' %'),h('button.neben',{type:'button','data-g':j+z,'aria-label':k+': '+n,disabled:d<0?w[j]<=0:rest<=0,klick:()=>{ const a=[...g()]; a[j]+=d; setz(s,{gw:a}); mal(j+z); }},z)])))),h('p.gwrest',{role:'status'},rest?`Noch ${rest} % zu verteilen.`:'✓ Alle 100 % sind verteilt.')));
  if(!rest){ const E=N.lsPunkte(s,w),max=E[0][1],vorn=E.filter(e=>e[1]===max).map(e=>e[0]); b.append(h('section.karte',{},h('h2',{},vorn.length>1?'Gleichstand: '+N.lsUnd(vorn):vorn[0]+' liegt vorn'),h('div.punkte',{},E.map(([n,p])=>h('div',{},h('span',{},n),h('span.vb',{'aria-hidden':'true'},h('i',{stil:{width:p*10+'%'}})),h('b',{},p.toLocaleString('de-DE',{minimumFractionDigits:1}))))),h('p.klein',{},'10 Punkte sind das Beste. Ändere ein Gewicht und schau, was passiert.')),weiter(s,i)); }
  b.append(h('details.kl.lsd',{},h('summary',{},'Woher kommen die Punkte?'),h('div.tabrahmen',{},h('table',{},h('thead',{},h('tr',{},['',...T.kr].map(x=>h('th',{},x)))),h('tbody',{},T.a.map(a=>h('tr',{},h('th',{},a[0]),a[2].map(p=>h('td',{},p))))))),h('ul',{},T.g.map(x=>h('li',{},md(x))))));
  if(fok){ const k=b.querySelector(`[data-g="${fok}"]`); (k?.disabled?b.querySelector('.gwk button:not([disabled])'):k)?.focus({preventScroll:true}); } };
 seite(s,i,'Was ist wie wichtig?',(ihr(s)?'Einigt euch':'Überlege')+', was für den Betrieb am wichtigsten ist. '+(ihr(s)?'Verteilt':'Verteile')+' 100 %.',b); mal(); },
// Entscheidung
(s,i)=>{ const m=h('div'); const mal=()=>{ leeren(m); const x=X(s),o=s.opt.find(q=>q.id===x.e1); if(!o)return; m.append(h('p',{role:'status'},h('b',{},'Folge: '),o.e)); if(o.preis){ const P=o.preis,aus=h('p',{role:'status'}),inp=h('input',{type:'text',inputmode:'text',autocomplete:'off','aria-label':'Dein Preis je Stück',placeholder:P.ph}); inp.value=x.pr?L.preis(x):''; const rech=()=>{ const v=N.zahl(inp.value); spaeter(s,{pr:isNaN(v)?'':String(v)}); aus.textContent=isNaN(v)||v<=0?'':`${P.txt}: ${N.euro(Math.round((P.mal*v-P.minus)*100))} €`; }; inp.addEventListener('input',rech); m.append(h('label.feld',{},P.q,h('span.zahl',{},inp)),aus); rech(); }
   m.append(t.haupt('So entscheide ich',()=>{ sichern(); if(o.preis&&!(N.zahl(X(s).pr)>0))return toast('Trage noch deinen Preis ein.'); if(o.preis&&N.einheit(m.querySelector('input').value)!=='€')return toast('Es fehlt die Einheit: €'); gehe(s,i+1); })); };
 seite(s,i,s.w.wahl||'Was tun wir?',ihr(s)?'Alle drei Wege sind erlaubt. Sammelt Gründe und einigt euch auf einen.':'Alle drei Wege sind erlaubt. Wähle den, den du am besten begründen kannst.',h('div.opts',{},s.opt.map(o=>h('button.opt',{type:'button','data-o':o.id,'aria-pressed':String(X(s).e1===o.id),klick:e=>{ sichern(); setz(s,{e1:o.id}); [...e.currentTarget.parentNode.children].forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.o===o.id))); mal(); zumWeiter(m); }},o.i+' '+o.t))),m); mal(); },
// Schreiben: ein Text je Bildschirm
(s,i)=>schreib(s,i,'v1'),
(s,i)=>schreib(s,i,'v2'),
(s,i)=>schreib(s,i,'ma'),
// Wendung
(s,i)=>aufgaben(s,i,s.w.wend,s.wend.s||s.wend.f,s.wend.a.filter(a=>!a.frei),'',i+1),
// Rückblick
(s,i)=>{ const x=X(s),f=feld(s,'rf0',s.refl[0],{rows:3,max:300}),j=Math.max(0,s.bsp.findIndex(q=>q.fuer.includes(x.e1))),B=q=>h('details.kl.lsd',{},h('summary',{},q.t),L.produkt({v1:q.v1,v2:q.v2,v3:q.v3,ma:q.m},s));
 seite(s,i,s.refl[0],'Schreibe einen Satz. Die Beispiele helfen dir beim Vergleichen.',f.ui,h('details.kl.lsd',{open:!!x.von&&!x.e},h('summary',{},x.von?'Euer Ergebnis':'Dein Ergebnis'),L.produkt(x,s)),B(s.bsp[j]),B(s.bsp[1-j]),G&&G.zeile(s),t.haupt(x.e?'Fertig':'Lernsituation abschließen',()=>{ f.stopp(); sichern(); const neu=!X(s).e; if(neu&&!worte(X(s).rf0))return toast('Schreib noch kurz, was du mitnimmst.'); if(neu){ setz(s,{e:N.tag()}); if((X(s).gr||[]).length&&!X(s).von)LP.netz.sync(); toast('Geschafft. Du hast einen ganzen Fall von Anfang bis Ende gelöst.'); } t.start(); }),h('p.mitte',{},t.link('Noch Zeit? Zusatzaufgabe: '+s.w.zus,()=>gehe(s,i+1)))); },
// Zusatzaufgabe für Schnelle
(s,i)=>aufgaben(s,i,s.w.zus,s.trans.s||s.trans.f,[s.trans.a],s.trans.nach,ende(s))
];
// Die drei Texte. Der Name ist zugleich die Beschriftung des Felds.
const TEXT={v1:[6,500,k=>k.w==='v1'],v2:[7,500,k=>k.w==='v2'],ma:[10,900,k=>k.f==='m']};
// Erst schreiben, dann auf demselben Bildschirm abhaken. Danach zeigt die Seite einmal, wo sie nichts findet.
const schreib=(s,i,k)=>{ const [titel,auftrag]=s.w[k],[rows,max,passt]=TEXT[k],f=feld(s,k,titel,{rows,max,start:s.start[k==='ma'?'m':k],zeile:k==='ma',fen:fenster2(s,k)}),o=s.opt.find(q=>q.id===X(s).e1),K=s.krit.map((q,j)=>[q,j]).filter(([q])=>passt(q)),sk=()=>X(s).sk||{},p=h('div'),m=h('div',{role:'status'}),ki=h('div',{role:'status'}); let stufe=0;
 const text=()=>X(s)[k]||'',gut=q=>q.nicht===X(s).e1||N.szPasst(text(),q.rx);
 const pruef=()=>{ stufe=1; knopf.textContent=k==='ma'?s.w.ab:'Weiter'; LP.ui.an(leeren(p),[h('section.karte',{},h('h2',{},'Steht das drin?'),h('p',{},(ihr(s)?'Lest den Text laut vor und hakt ab. Was fehlt, ergänzt ihr oben.':'Lies deinen Text noch einmal und hake ab. Was fehlt, ergänzt du oben.')),K.map(([q,j])=>h('label.haken',{},h('input',{type:'checkbox',checked:sk()[j]===2,on:{change:e=>setz(s,{sk:{...sk(),[j]:e.target.checked?2:0}})}}),q.t)),
   k!=='v1'&&LP.app.d.cfg?.ki&&LP.app.d.token&&[t.neben('🤖 KI-Rückmeldung holen',async e=>{ sichern(); const kn=e.currentTarget; kn.disabled=true; leeren(ki).append(h('p.klein',{},'Dein Text wird gelesen …')); try{ const r=await LP.netz.ruf('ki',{token:LP.app.d.token,i:s.id+(k==='ma'?'-M':'-V'),text:kurz(k==='v2'?[X(s).v1,X(s).v2].join('\n'):text(),900),runde:1},60000); leeren(ki).append(h('p.kibox',{},r.rueckmeldung,r.nachfrage?' '+r.nachfrage:'')); }catch(q){ leeren(ki).append(h('p.klein',{},'Die KI kann diesen Text gerade nicht lesen. Nutze die Liste oder lass jemanden gegenlesen.')); } kn.disabled=false; }),h('p.klein',{},'Dein Text geht dafür ohne Kennung an die KI. Schreibe keine echten Namen.'),ki])]); p.scrollIntoView({block:'nearest'}); };
 const knopf=t.haupt('Fertig geschrieben',()=>{ f.stopp(); sichern(); if(worte(text())<8)return toast('Schreibe mindestens einen ganzen Satz.'); if(!stufe)return pruef(); setz(s,{sk:{...sk(),...Object.fromEntries(K.map(([,j])=>[j,sk()[j]===2?2:0]))}}); const a=K.filter(([q,j])=>sk()[j]!==2||!gut(q)); if(a.length&&stufe<2){ stufe=2; knopf.textContent='Trotzdem weiter'; leeren(m).append(h('div.rueck.halb',{},h('h3',{},'Schau hier noch einmal hin'),h('ul',{},a.map(([q])=>h('li',{},q.t))),h('p.klein',{},'Das ist nicht abgehakt, oder die Seite findet dazu nichts im Text. Sie sucht nur nach Stichworten und kann sich irren.'))); return zumWeiter(m); }
  if(k==='ma'){ const y=X(s),v=[y.v1,y.v2,y.v3].filter(Boolean).join('\n'); setz(s,{ab:1,kt:s.krit.map(q=>q.nicht===y.e1||N.szPasst(q.f==='v'?v:y.ma||'',q.rx)?1:0)}); if((y.gr||[]).length&&!y.von)LP.netz.sync(); } gehe(s,i+1); });
 seite(s,i,titel,auftrag,k!=='v1'&&o&&h('p.klein',{},h('b',{},ihr(s)?'Eure Entscheidung: ':'Deine Entscheidung: '),o.t+(o.preis&&X(s).pr?` (${L.preis(X(s))})`:'')),f.ui,klapp(dokV(s,brief(s,k).d)),notizen(s),p,m,knopf); };
// Wohin der Text geht. d '@' = Antwort auf das Angebot, für das man sich entschieden hat.
const brief=(s,k)=>{ const b=s.w.post[k]; return b.d==='@'?{...b,d:X(s).e1||s.opt[0].id}:b; };
const fenster2=(s,k)=>{ const b=brief(s,k),d=dokV(s,b.d); return b.an||b.z?b:{...b,an:wer(d),betr:aw(post(d).betr)}; };
// Eigene Notizen aus den Schritten davor, damit beim Schreiben nichts neu gesucht werden muss
const notizen=s=>{ const x=X(s); return h('details.kl.lsd',{},h('summary',{},'📝 Das weißt du schon'),h('ul',{},s.zeit.map(v=>h('li',{},h('b',{},v.d+': '),v.t+' → '+s.arten[v.a])),s.rech.map(q=>h('li',{},q.w)),s.nutz&&x.gw&&h('li',{},h('b',{},'Punktetabelle: '),N.lsPunkte(s,x.gw).map(([n,p])=>n+' '+p.toLocaleString('de-DE')).join(', ')),(x.n||[]).map(i=>s.fra.find(f=>f.id===i)).map(f=>h('li',{},h('b',{},f.n+': '),f.a)))); };
// Frühere Stände enthalten den Preis ohne Einheit
L.preis=x=>N.euro(Math.round(N.zahl(x.pr)*100))+' €';
L.produkt=(x,s)=>h('div.lsprod',{},h('article.dok',{},h('div.dkopf',{},h('b',{},'Vermerk')),[x.v1,x.v2,x.v3].filter(Boolean).map(y=>h('p',{},y))),h('article.dok',{},h('div.dkopf',{},h('b',{},s.w.mail)),String(x.ma||'').split('\n').filter(Boolean).map(y=>h('p',{},y))));
// Offene Aufgaben aus aufgaben.js, mit Rückmeldung und Musterlösung. Bearbeitetes bleibt stehen.
const aufgaben=(s,i,titel,fall,A,nach,ziel)=>{ const b=h('div'); const alt=()=>X(s).tx||{}; const zeig=n=>{ if(n>=A.length){ if(nach)b.append(h('p.merke',{},'💡 '+nach)); b.append(t.haupt('Weiter',()=>gehe(s,ziel))); return; } const it=A[n],e=alt()[it.id]; if(e){ b.append(h('section.karte',{},h('h2',{},it.q),e[1]&&h('p.lszit',{},'„'+e[1]+'“'),h('details.muster',{},h('summary',{},'Musterlösung'),h('p',{},it.muster)))); return zeig(n+1); }
  const f=h('div.karte.aufg'); b.append(f); LP.auf.zeige(it,f,{einfach:t.opt().einfach,ki:LP.app.d.cfg?.ki&&LP.app.d.token?(q,text,r)=>LP.netz.ruf('ki',{token:LP.app.d.token,i:q.id,text,runde:r}):null}).then(r=>{ setz(s,{tx:{...alt(),[it.id]:[r.erg==='ok'?1:r.erg==='halb'?2:0,kurz(r.text||(r.auswahl?'(Sätze ausgewählt)':''),500)]}}); if(!f.isConnected)return; if(r.fb)f.append(h('p',{},r.fb)); if(r.auswahl)f.append(h('details.muster',{open:true},h('summary',{},'Musterlösung'),h('p',{},it.muster))); zeig(n+1); }); };
 seite(s,i,titel,'',h('section.karte.neuk',{},fall.map(L.absatz)),b); zeig(0); };

// ---------- Einstieg von außen
L.oeffne=s=>{ const x=X(s); stoppuhr=[s.id,Date.now()]; gehe(s,x.e?ende(s):x.m?L.schritt(s,x):0); };
// Angebot im Lernweg: Die Situation passt jetzt, aber sie braucht Zeit. Deshalb entscheidet, wer davor sitzt.
L.angebot=s=>{ const e=G?.offen(s.id)[0]; if(e)return G.frage(e); t.anlauf(); t.neu('aufgabe',t.kopf(null,h('span.zaehler',{},'Lernsituation')),h('section.karte.neuk',{},h('p.ober',{},'Lernsituation · '+s.k.length+' Kann-Sätze in einem Fall'),h('h1.kleiner',{tabindex:'-1'},s.t),h('p.gross',{},s.kurz),h('p',{},'Das schreibst du: '+s.w.ziel+'.'),h('p.klein',{},`Etwa ${s.min} Minuten, am besten zu zweit. Du kannst jederzeit unterbrechen.`),LP.app.zeitHinweis(s.min)),t.haupt('Fall übernehmen',()=>L.oeffne(s)),h('p.mitte',{},t.link('Später machen, erst mit dem Lernweg weiter',()=>{ setz(s,{sp:[N.tag(),(X(s).sp?.[1]||0)+1]}); t.weiter(); }))); };
const lage=s=>{ const x=X(s); return x.e?'✓ abgeschlossen am '+LP.ui.datum(x.e):x.m?`angefangen, bei „${L.phase(s,x)}“`:`ein großer Fall zu ${s.k.length} Kann-Sätzen, etwa ${s.min} Minuten`; };
L.zeile=s=>h('button.kzeile.lszeile',{type:'button',klick:()=>L.oeffne(s)},h('span.code',{'aria-hidden':'true'},'📂'),h('span.kt',{},'Lernsituation: '+s.t,h('small',{},lage(s)+(N.kernweg(st())&&!X(s).m?', freiwillig':''))));
// Zeile auf der Startseite: nur für einen begonnenen Fall. Das Angebot selbst steht auf dem Hauptknopf.
L.karte=()=>{ const s=(LP.lsit||[]).find(q=>X(q).m&&!X(q).e); const ein=G?G.zeilen():[]; return (s||ein.length>0)&&h('div.liste.lskarte',{},ein,s&&L.zeile(s)); };
// Im Lehrerbereich gibt es keine Gruppeneingabe
const G=L.gruppe=LP.gruppe&&LP.gruppe(L,{X,setz,gehe,sichern},t);
// Fälle, die ganz als Mailwechsel laufen (mailfall.js)
const MF=L.mailfall=LP.mailfall(L,{X,setz,gehe,sichern,spaeter,feld,kurz,worte,wer,post,zeitp,kurzdat,zeile,leiste,hilfeFenster,ende},t);
return L; };

// Lernsituation im Lehrerbereich: Planung, Unterlagen groß, Stand der Klasse, Erwartungshorizont. H = Helfer aus lehrer.js
LP.lernsicht = H => {
const {h,md,datum,toast}=LP.ui,N=LP.kern,{seite,haupt,neben,nm}=H,LS=LP.situation({merke(){}}),V={};
const zaehl=a=>a.reduce((x,y)=>x+y,0),hilfen=x=>zaehl(Object.values(x.h||{})),optT=(s,x)=>s.opt.find(o=>o.id===x.e1)?.t||'';
const stand=(s,x)=>x.e?'✓ fertig am '+datum(x.e):'bei „'+LS.phase(s,x)+'“';
const minuten=x=>Math.round(zaehl(x.zp||[])/60);
const FORM={a:'allein',z:'zu zweit',g:'in der Gruppe'};
const leute=s=>H.D().klasse.map(p=>[p,N.lsVon(p.stand,s.id)]).filter(([,x])=>x.m);
// Gruppen: wer eingegeben hat, wer eingetragen ist und was diese Personen selbst dazu sagen
const gruppen=s=>leute(s).filter(([,x])=>!x.von&&(x.gr||[]).length).map(([p,x])=>({p,x,mit:x.gr.map(k=>{ const q=H.D().klasse.find(y=>y.kennung===k),y=q?N.lsVon(q.stand,s.id):{}; return {k,q,y,a:q?N.lsAntwort(y,p.kennung):'fehlt'}; })}));
const SAGT={ja:'✓ war dabei',nein:'✗ sagt: Ich war nicht dabei','':'noch nicht bestätigt',fehlt:'Diese Kennung gibt es in der Klasse nicht'};
// Auf einen Blick: was gelungen ist, wo es gehakt hat und wer wo stehen geblieben ist
const kurzblick=(s,xs)=>{ const b=N.lsBlick(s,xs),g=b.gut.find(m=>m.von>2),k=b.hakt.find(m=>m.von>2),p=m=>m.t.replace(/\.$/,'')+` (${m.ja} von ${m.von}). `; return (g||k)&&h('p.klein',{},g&&[h('b.lsgut',{},'Gut geklappt: '),p(g)],k&&[h('b.lshakt',{},'Gehakt: '),p(k)]); }; // erst ab drei Ergebnissen
const mitte=a=>{ const b=[...a].sort((x,y)=>x-y); return b[Math.floor(b.length/2)]; };
const quote=m=>h('div.lsq',{},h('span',{},m.t),h('span.vb',{'aria-hidden':'true'},h('i',{stil:{width:100*m.ja/m.von+'%'}})),h('b',{},`${m.ja} von ${m.von}`));
V.blick=(s,l)=>{ const xs=l.map(([,x])=>x),b=N.lsBlick(s,xs); if(!b.alle.length)return ''; const zeiten=xs.filter(x=>x.e&&x.zp).map(minuten),offen={},hl={}; xs.filter(x=>!x.e).forEach(x=>{const p=LS.phase(s,x);offen[p]=(offen[p]||0)+1;}); xs.forEach(x=>Object.entries(x.h||{}).forEach(([k,n])=>{hl[k]=(hl[k]||0)+n;})); const top=Object.entries(hl).sort((x,y)=>y[1]-x[1])[0],fertig=xs.filter(x=>x.e).length;
 return h('section.karte.lsblick',{},h('h2',{},'Auf einen Blick'),h('p',{},`${xs.length} ${xs.length===1?'Bearbeitung':'Bearbeitungen'}, ${fertig} fertig.`+(zeiten.length?` Arbeitszeit im Mittel ${mitte(zeiten)} Minuten, geplant sind ${s.min}.`:'')+(xs.length<4?' Das sind noch wenige Ergebnisse, sie können Zufall sein.':'')),
  h('div.spalten',{},h('div',{},h('h3.lsgut',{},'✓ Gut geklappt'),b.gut.length?b.gut.slice(0,4).map(quote):h('p',{},'Noch ist nichts bei fast allen gelungen.')),
   h('div',{},h('h3.lshakt',{},'⚠ Hier hat es gehakt'),b.hakt.length?b.hakt.slice(0,4).map(m=>h('details.lsd',{},h('summary',{},quote(m)),h('p',{},h('b',{},'Für die nächste Stunde: '),m.tipp))):h('p',{},'Kein Schritt war für viele zu schwer.'))),
  h('ul.klein',{},Object.keys(offen).length>0&&h('li',{},'Noch nicht fertig: '+Object.entries(offen).map(([p,n])=>`${n} bei „${p}“`).join(', ')+'.'),top&&h('li',{},`Die meisten Hilfen wurden bei „${LS.schirme(s).find(e=>e[2]===top[0])?.[0]||top[0]}“ geöffnet (${top[1]}×).`)),
  h('details.lsd',{},h('summary',{},'Alle Schritte im Vergleich'),s.w.ph.map((p,j)=>{ const m=b.alle.filter(q=>q.ph===j); return m.length>0&&[h('h3',{},`${j+1} ${p}`),m.map(quote)]; }))); };
// Der Weg einer Person oder Gruppe, Schritt für Schritt, zum Nachvollziehen
const falschO=(s,x)=>s.dok.filter(d=>d.r!=='-'&&x.o?.[d.id]!==undefined&&x.o[d.id]!==d.r),ber=(s,w)=>w===''?'nichts mit dem Fall':[...w].map(q=>s.w.ber.find(b=>b[0]===q)[1]).join(' und ');
// Mailwechsel (s.zug): je Mail, ob sie sofort vollständig war, und was geschrieben wurde
const ERG=['✗ Auch nach der Rückfrage fehlte etwas. ','✓ sofort vollständig. ','Nach einer Rückfrage vollständig. '];
const wegMail=(s,x)=>h('details',{},h('summary',{},'Weg Schritt für Schritt'),s.w.ph.map((p,j)=>{ const l=s.zug.filter(T=>T.ph===j&&x.mf?.[T.id]); return l.length>0&&[h('h3',{},`${j+1} ${p}`,x.zp?.[j]>29&&h('span.klein',{},` · ${Math.round(x.zp[j]/60)||1} Min.`)),h('ul',{},l.map(T=>{ const m=x.mf[T.id],a=m.a2||m.a; return h('li',{},h('b',{},T.n+': '),m.e===undefined?'Rückfrage noch offen. ':ERG[m.e],a?'Angehängt: '+a.map(i=>s.dok.find(d=>d.id===i)).map(d=>'„'+(d.post||d).betr+'“').join(', ')+'.':m.t.map(y=>h('div.lszit',{},'„'+y+'“'))); }))]; }),h('p.klein',{},'Die Seite prüft die Mails nur nach Stichworten. Im Zweifel zählt, was du liest.'));
const wegVon=(s,x)=>{ if(s.zug)return wegMail(s,x);  const kopf=j=>h('h3',{},`${j+1} ${s.w.ph[j]}`,x.zp?.[j]>29&&h('span.klein',{},` · ${Math.round(x.zp[j]/60)||1} Min.`)),fo=falschO(s,x),wahl=s.opt.find(o=>o.id===x.e1); return h('details',{},h('summary',{},'Weg Schritt für Schritt'),
 kopf(1),h('ul',{},x.o&&h('li',{},fo.length?['Mails anders zugeordnet: ',fo.map(d=>`„${(d.post||d).betr}“ zu ${ber(s,x.o[d.id])} (gemeint: ${ber(s,d.r)})`).join('; ')+'.']:'Mails wie gedacht zugeordnet.'),(x.n||[]).length>0&&h('li',{},'Gefragt, in dieser Reihenfolge: '+x.n.map(i=>s.fra.find(f=>f.id===i)?.n).filter(Boolean).join(', ')+'.'),x.pl?.length>0&&h('li',{},'Zuerst klären: '+x.pl.map(j=>'„'+s.zuerst.o[j]+'“').join(', dann ')+'.')),
 x.z&&[kopf(2),h('ul',{},s.zeit.filter(v=>x.z[v.id]).map(v=>{ const e=x.z[v.id],n=e[4]??e[1]; return h('li',{},h('b',{},(v.n||v.d)+': '),n?(n>1?'Lösung nach zwei Fehlern gezeigt. ':'im zweiten Versuch richtig. '):'✓ sofort richtig. ',e[2]&&['Begründung: „'+e[2]+'“']); }),x.u!==undefined&&h('li',{},h('b',{},'Fazit: '),(x.u===0?'✓ ':'✗ ')+s.urteil.o[x.u]))],
 (x.r||x.gw||wahl)&&[kopf(3),h('ul',{},s.rech.filter(q=>x.r?.[q.id]).map((q,j)=>{ const e=x.r[q.id]; return h('li',{},h('b',{},`Rechnung ${j+1}: `),e[0]?(e[1]?'im zweiten Versuch richtig':'✓ sofort richtig'):'Lösung gezeigt',e[2]?`, zuerst eingegeben: ${e[2]}`:'','. '); }),s.nutz&&x.gw&&h('li',{},h('b',{},'Gewichte: '),s.nutz.kr.map((k,j)=>`${k} ${x.gw[j]} %`).join(', ')+'. '+(zaehl(x.gw)===100?'Vorn: '+N.lsPunkte(s,x.gw)[0][0]+'.':'')),wahl&&h('li',{},h('b',{},'Entscheidung: '),wahl.t+(wahl.preis&&x.pr?` (${LS.preis(x)})`:'')+'.'))],
 x.kt&&[kopf(4),h('ul',{},s.krit.map((q,j)=>h('li',{},(x.kt[j]?'✓ ':'✗ ')+q.t,!!x.kt[j]!==(x.sk?.[j]===2)&&h('span.klein',{},x.kt[j]?' (selbst nicht abgehakt)':' (selbst abgehakt, die Seite findet es nicht)'))))],
 h('p.klein',{},'Die Kriterien prüft die Seite nur nach Stichworten. Im Zweifel zählt, was du liest.')); };
const bilanz=(s,x)=>{ const m=N.lsMess(s).map(q=>[q,q.f(x)]).filter(([,w])=>w!==undefined),no=m.filter(([,w])=>!w).map(([q])=>q.k); return m.length>0&&h('p.lsbil',{},h('b',{},`${m.length-no.length} von ${m.length} Schritten auf Anhieb geschafft. `),no.length?'Gehakt: '+no.slice(0,4).join(', ')+(no.length>4?` und ${no.length-4} weitere`:'')+'.':'Nichts hat gehakt.'); };
V.karte=()=>(LP.lsit||[]).map(s=>{ const l=leute(s),e=l.filter(([,x])=>x.e).length,offen=gruppen(s).flatMap(g=>g.mit).filter(q=>q.a!=='ja').length; return h('section.karte.neuk',{},h('p.ober',{},'Lernsituation mit vollständiger Handlung'),h('h2',{},s.t),h('p',{},s.kurz+` Die Lernenden bearbeiten ${s.k.length} Kann-Sätze in einem Fall (${s.k.join(', ')}) und schreiben am Ende: ${s.w.ziel}.`),h('p.klein',{},`Etwa ${s.min} Minuten · ${l.length} von ${H.D().klasse.length} haben angefangen, fertig: ${e}`+(offen?` · ${offen} ${offen>1?'Gruppeneinträge':'Gruppeneintrag'} noch nicht bestätigt`:'')),kurzblick(s,l.map(([,x])=>x).filter(x=>!x.von)),haupt('Planung, Unterlagen und Ergebnisse',()=>V.zeig(s))); });
V.zeig=s=>{ const alle=leute(s),gs=gruppen(s),l=alle.filter(([,x])=>!x.von),einzeln=alle.filter(([p,x])=>x.von&&!gs.some(g=>g.mit.some(q=>q.k===p.kennung&&q.y.von===g.p.kennung))),R=s.lehr; const link=location.href.split('#')[0].replace(/lehrer\.html.*$/,'')+'#lernsituation-'+s.id;
 seite('szenarien',h('button.link',{type:'button',klick:H.zurueck},'‹ Alle Lernszenarien'),h('h1',{},'Lernsituation: '+s.t),h('p',{},s.rolle+' '+s.kurz),
 h('div.knopfreihe',{},haupt('Unterlagen auf dem Prowise zeigen',()=>V.gross(s,0)),neben('Direkten Link kopieren',()=>navigator.clipboard.writeText(link).then(()=>toast('Kopiert.'),()=>toast('Kopieren hat nicht geklappt.')))),h('p.klein',{},'Der direkte Link öffnet den Fall sofort, auch ohne Konto. Ohne Konto bleibt der Stand nur auf dem Gerät. Im Lernweg wird die Situation am Ende von „'+LP.kapitel[s.kap].n+'“ angeboten. Wer nicht möchte, verschiebt sie.'),
 V.blick(s,l),
 h('section.karte',{},h('h2',{},'Stand der '+H.D().cfg.name),!alle.length?h('p',{},'Noch hat niemand angefangen.'):[h('h3',{},'So haben sie entschieden'),gs.length>0&&h('p.klein',{},'Jede Gruppe zählt einmal.'),h('div.stimmen',{},s.opt.map(o=>{const n=l.filter(([,x])=>x.e1===o.id).length,g=l.filter(([,x])=>x.e1).length;return h('div.stimme',{},h('span',{},o.i+' '+o.t),h('span.vb',{'aria-hidden':'true'},h('i',{stil:{width:(g?100*n/g:0)+'%'}})),h('b',{},n));})),
  h('ul.zl',{},[...l,...einzeln].map(([p,x])=>h('li',{},V.person(s,x,name(p.kennung),gs.find(g=>g.p===p)))))]),
 h('div.spalten',{},h('section.karte',{},h('h2',{},'Planung'),h('p',{},h('b',{},'Kompetenz: '),R.komp),h('p',{},h('b',{},'Handlungsprodukt: '),s.prod.join('; ')+'.'),h('p',{},h('b',{},'Anbindung: '),R.zu),h('table.lsphasen',{},h('thead',{},h('tr',{},['Schritt','Zeit','Was geschieht'].map(x=>h('th',{},x)))),h('tbody',{},R.phasen.map(z=>h('tr',{},z.map((x,j)=>h(j?'td':'th',{},x))))))),
  h('section.karte',{},h('h2',{},'So kannst du sie einsetzen'),h('ul',{},R.tipps.map(x=>h('li',{},x))),h('p',{},h('b',{},'Differenzierung: '),R.diff),h('p.klein',{},R.hinweis),h('h3',{},'Kann-Sätze'),h('ul.klein',{},s.k.map(c=>h('li',{},c+' '+LP.kann[c].t))))),
 h('section.karte',{},h('h2',{},'Erwartungshorizont'),s.zug&&[h('h3',{},'Die Mails der Reihe nach'),h('ol',{},s.zug.map(T=>h('li',{},h('b',{},T.n+' (an '+T.an+'): '),T.muster,T.krit?.length>0&&h('span.klein',{},' Geprüft wird: '+LS.mailfall.krit(s,T).map(k=>k.t).join(' '))))),h('p.klein',{},'Fehlt etwas, fragt die Person einmal nach. Danach nennt die nächste Mail die Lösung.')],h('h3',{},s.w.lage[0]+' (eindeutig)'),h('div.tabrahmen',{},h('table',{},h('tbody',{},s.zeit.map(v=>h('tr',{},h('th',{},v.d),h('td',{},v.t),h('td',{},h('b',{},s.arten[v.a].replace(/\.?$/,'. ')),v.e+(v.muster?' '+v.muster:''))))))),h('p',{},h('b',{},s.urteil.q+' '),s.urteil.o[0]),
  h('h3',{},'Zahlen'),h('ul',{},s.rech.map(q=>h('li',{},q.w))),s.nutz&&[h('h3',{},'Punktetabelle (vorgegeben, die Gewichte sind frei)'),h('ul',{},s.nutz.a.map(a=>h('li',{},h('b',{},a[0]+': '),a[2].map((p,j)=>s.nutz.kr[j]+' '+p).join(', '))),s.nutz.g.map(x=>h('li.klein',{},md(x))))],h('h3',{},'Möglichkeiten (offen, die Begründung zählt)'),h('ul',{},s.opt.map(o=>h('li',{},h('b',{},o.t+': '),o.e))),h('h3',{},'Kriterien: '+s.w.ziel),h('ol',{},s.krit.map(k=>h('li',{},k.t))),s.bsp.map(b=>h('details',{},h('summary',{},b.t),LS.produkt({...b,ma:b.m},s))),
  h('details',{},h('summary',{},'Wendung und Zusatzaufgabe mit Musterlösung'),s.wend.f.map(y=>h('p',{},md(y))),s.wend.a.map(a=>h('p',{},h('b',{},a.q+' '),a.muster)),s.trans.f.map(y=>h('p',{},md(y))),h('p',{},h('b',{},s.trans.a.q+' '),s.trans.a.muster)),
  h('details',{},h('summary',{},'Nachfragen und Antworten'),h('ul',{},s.fra.map(f=>h('li',{},h('b',{},f.n+': '),f.q+' „'+f.a+'“ ('+f.w+')')))),h('details',{},h('summary',{},'Gestufte Hilfen'),Object.values(s.hilf).map(x=>h('ol',{},x.map(y=>h('li',{},y))))))); scrollTo(0,0); };
const name=k=>h('button.name',{type:'button',klick:()=>H.einzel(k)},nm(k));
V.person=(s,x,kopf,g)=>h('div.kt',{},h('div',{},kopf,' ',stand(s,x)),!x.von&&bilanz(s,x),x.von&&h('p.klein',{},'Gemeinsames Ergebnis mit '+N.lsUnd((x.gr||[]).map(nm))+', eingegeben von '+nm(x.von)+(x.ei?', danach selbst geändert':'')+'.',x.bt&&h('span',{},' Eigener Beitrag: „'+x.bt+'“')),
 g&&h('ul.lsteam',{},g.mit.map(q=>h('li',{kl:q.a==='ja'?'ja':q.a?'nein':''},q.q?name(q.k):h('b',{},q.k),' '+SAGT[q.a],q.y.bt&&q.a==='ja'&&h('div.klein',{},'Beitrag: „'+q.y.bt+'“'),q.a==='ja'&&!q.y.von&&h('div.klein',{},'Hat auch eine eigene Lösung.'),q.y.von===g.p.kennung&&s.refl.map((f,j)=>q.y['rf'+j]&&h('div.klein',{},f+' „'+q.y['rf'+j]+'“'))))),
 h('small',{},[FORM[x.m],hilfen(x)?hilfen(x)+' Hilfen':'keine Hilfen',(x.n||[]).length&&'gefragt: '+x.n.map(i=>s.fra.find(f=>f.id===i)?.n).filter(Boolean).join(', '),x.e1&&'Entscheidung: '+optT(s,x)+(x.pr&&s.opt.find(o=>o.id===x.e1)?.preis?` (${LS.preis(x)})`:''),minuten(x)>0&&minuten(x)+' Minuten',x.ab&&x.sk&&`selbst erfüllt: ${Object.values(x.sk).filter(q=>q===2).length} von ${s.krit.length} Kriterien`].filter(Boolean).join(' · ')),(x.v1||x.ma)&&h('details',{},h('summary',{},x.ab?s.w.ziel+' lesen':'Entwurf lesen'),LS.produkt(x,s)),!x.von&&(x.o||x.mf)&&wegVon(s,x),(x.tx||x.rf0)&&h('details',{},h('summary',{},'Wendung und Rückblick'),[...s.wend.a,s.trans.a].filter(a=>x.tx?.[a.id]).map(a=>h('p',{},h('b',{},a.q+' '),['noch falsch','erfüllt','teilweise'][x.tx[a.id][0]]+'. „'+x.tx[a.id][1]+'“')),s.refl.map((q,j)=>x['rf'+j]&&h('p',{},h('b',{},q+' '),'„'+x['rf'+j]+'“')),(x.un||[]).length>0&&h('p',{},'Noch unsicher: '+x.un.join(', '))));
V.einzeln=(stand,k)=>{ const mit=s=>gruppen(s).filter(g=>g.mit.some(q=>q.k===k&&q.a!=='ja')),l=(LP.lsit||[]).filter(s=>N.lsVon(stand,s.id).m||mit(s).length); return l.length>0&&h('section.karte',{},h('h2',{},'Lernsituationen'),l.map(s=>[mit(s).map(g=>h('p.hinweis',{},`Eingetragen von ${nm(g.p.kennung)}: `+SAGT[g.mit.find(q=>q.k===k).a]+'.')),N.lsVon(stand,s.id).m&&V.person(s,N.lsVon(stand,s.id),h('b',{},s.t),gruppen(s).find(g=>g.p.kennung===k))])); };
// Große Ansicht: eine Unterlage nach der anderen, danach die Wendung und die andere Situation
V.gross=(s,i)=>{ const F=[...(s.film?[['Einstiegsvideo',()=>LP.ui.film(s.film)]]:[]),...s.dok.map(d=>[d.t,()=>LS.mail(d)]),...(s.zug||[]).slice(1).flatMap((T,n)=>LS.mailfall.ein(s,{e1:s.opt[0].id},n+1).map(m=>[T.n,()=>LS.mail(m)])),...(s.zug?[]:[['Wendung',()=>[...(s.wend.s||s.wend.f).map(LS.absatz),...s.wend.a.map(a=>h('p',{},h('b',{},a.q)))]]]),['Zusatzaufgabe',()=>[...(s.trans.s||s.trans.f).map(LS.absatz),h('p',{},h('b',{},s.trans.a.q))]]];
 seite('szenarien',h('div.gross3',{},h('p.ober',{},s.t+` · ${i+1} von ${F.length}`),h('h1',{},F[i][0]),F[i][1]()),h('div.knopfreihe.grossk',{},neben('‹ Zur Planung',()=>V.zeig(s)),i>0&&neben('Zurück',()=>V.gross(s,i-1)),i<F.length-1&&neben('Weiter: '+F[i+1][0],()=>V.gross(s,i+1)))); scrollTo(0,0); };
// Erfundene Stände für die Beispielklasse: den ersten Fall haben alle angefangen, die übrigen nur einige
const vor={}; // je Fall die letzte erfundene Zweiergruppe, der noch jemand fehlt
V.demo=(r,tag,k)=>Object.assign({},...(LP.lsit||[]).map((s,i)=>i&&r()>.45?{}:{[s.id]:demo1(s,r,tag,k)}));
const demoMail=(s,r,tag,k)=>{ const n=s.zug.length,e=r()<.6,p=e?n:3+Math.floor(r()*(n-4)),b=s.bsp[r()<.5?0:1],W=s.wend.a[0],x={m:'azzg'[Math.floor(r()*4)],s:Math.min(p+2,LS.ende(s)),v:3,ts:1,h:{ver:Math.floor(r()*4),ant:Math.floor(r()*2)},mf:{}},eig={ver:b.v1,emp:b.v2,ant:b.m};
 s.zug.slice(0,p).forEach((T,j)=>{ const schwer={ver:.4,anf:.5,rec:.55}[T.id]||.8,g=r()<schwer?1:r()<.75?2:0,K=T.krit?.length||0,m=eig[T.id]||T.muster; if(T.art==='wei'){ const a=Object.keys(T.muss); x.mf[T.id]=g===1?{t:[T.text],a,e:1}:{t:[T.text,T.text],f:[a[a.length-1]],a:a.slice(0,-1),a2:a,e:g}; return; }
  if(T.art==='rec'){ const z=q=>N.euro(q.z*100)+' €',R=T.felder.map(([i,nn])=>[i,nn,s.rech.find(q=>q.id===i)]),t=R.map(([,nn,q])=>nn+': '+z(q)).join('\n'),[i0,n0,q0]=R[0],f=N.euro(q0.f[0][0]*100)+' €'; x.r=Object.assign(x.r||{},Object.fromEntries(R.map(([i])=>[i,[1,0]]))); if(g===1)x.mf[T.id]={t:[t],e:1}; else { x.r[i0]=[g?1:0,g?1:2,f]; const falsch=t.replace(n0+': '+z(q0),n0+': '+f); x.mf[T.id]={t:[falsch,g?t:falsch],f:[i0],e:g}; } return; }
  if(T.art==='gew'){ x.gw=r()<.5?[30,20,30,20]:[70,10,10,10]; x.mf[T.id]={t:[s.nutz.kr.map((q,i)=>`${q}: ${x.gw[i]} %`).join('\n')],e:1}; return; }
  if(!K){ x.mf[T.id]={t:[m],e:1}; return; } const kurzt=m.split(/(?<=[^\d][.?!]) /)[0]; x.mf[T.id]=g===1?{t:[m],e:1}:{t:g?[kurzt,m]:[kurzt,'Mehr weiß ich dazu nicht.'],f:[K-1],e:g}; });
 if(x.mf.ver)x.v1=b.v1; if(x.mf.emp)Object.assign(x,{v2:b.v2,e1:b.fuer[0]},b.fuer[0]==='neu'?{pr:'189'}:{}); if(x.mf.ant)Object.assign(x,{ma:b.m,ab:1,kt:s.krit.map(()=>r()<.85?1:0)}); if(x.mf.anf)x.tx={[W.id]:[x.mf.anf.e===1?1:x.mf.anf.e===2?2:0,W.muster]};
 if(e)Object.assign(x,{e:tag,rf0:s.zug[n-1].muster}); const ph=LS.schirme(s)[x.s][1]; x.zp=s.lehr.phasen.map((z,j)=>j<=ph?Math.round(parseInt(z[1])*60*(.7+.7*r())):0); if(x.m==='z'&&x.ab)vor[s.id]=[k,x]; return x; };
const demo1=(s,r,tag,k)=>{ if(vor[s.id]){ const [w,x]=vor[s.id]; delete vor[s.id]; x.gr=[k]; const {rf0,rf1,h:_,zp,...rest}=x; return r()<.7?{...rest,von:w,gr:[w],gt:1,bt:'Ich habe die Nachricht geschrieben und die Zahlen nachgerechnet.',rf0:'Erst genau lesen, dann entscheiden.'}:{nein:[],ts:1}; }
 return demoMail(s,r,tag,k); const E=LS.ende(s),F=LS.schirme(s),e=r()<.6,p=e?E:3+Math.floor(r()*(E-3)),da=n=>p>F.findIndex(q=>q[0]===n),b=s.bsp[r()<.5?0:1],q=w=>r()<w,x={m:'azzg'[Math.floor(r()*4)],s:p,v:2,ts:1,h:{recht:Math.floor(r()*4),prod:Math.floor(r()*2)}},br=s.zeit.filter(v=>v.brauch).map(v=>v.brauch),andere=s.fra.map(f=>f.id).filter(i=>!br.includes(i));
 x.o=Object.fromEntries(s.dok.filter(d=>d.r!=='-').map(d=>[d.id,q(.78)?d.r:'e'])); x.n=(q(.6)?[...br,...andere]:andere).slice(0,3);
 if(da('Erster Schritt'))x.pl=q(.8)?[0]:[1,0];
 if(da('Prüfen')){ x.n=[...new Set([...x.n,...br])]; x.z=Object.fromEntries(s.zeit.map(v=>{const f=q(v.warum?.5:v.brauch?.3:.12)?1:0;return [v.id,[v.a,f,v.warum?v.muster.split('. ')[0]+'.':'',1,f]];})); x.u=q(.85)?0:1; }
 if(da('Rechnen'))x.r=Object.fromEntries(s.rech.map((y,j)=>[y.id,q(j?.55:.75)?[1,0]:[1,1,String(y.f[0][0]).replace('.',',')+' €']]));
 if(s.nutz&&da('Punktetabelle'))x.gw=q(.5)?[30,20,30,20]:[70,10,10,10];
 if(da('Entscheidung')){ x.e1=b.fuer[0]; if(s.opt.find(o=>o.id===x.e1).preis)x.pr='189'; }
 if(da('Vermerk: Ergebnis'))x.v1=b.v1; if(da('Vermerk: Empfehlung'))x.v2=b.v2;
 if(da('Nachricht')){ Object.assign(x,{v3:b.v3,ma:b.m,ab:1}); x.kt=s.krit.map((_,j)=>q(j===4?.5:.85)?1:0); x.sk=Object.fromEntries(s.krit.map((_,j)=>[j,q(.75)?2:0])); }
 if(e)Object.assign(x,{e:tag,rf0:'Erst genau lesen, dann entscheiden.',tx:Object.fromEntries(s.wend.a.filter(a=>!a.frei).map(a=>[a.id,[q(.55)?1:2,a.muster]]))});
 x.zp=s.lehr.phasen.map((z,j)=>j<=F[p][1]?Math.round(parseInt(z[1])*60*(.7+.7*r())):0);
 if(x.m==='z'&&x.ab)vor[s.id]=[k,x]; return x; };
return V; };

// Lehrerbereich: eine Person im Einzelnen. H = Helfer aus lehrer.js
LP.schueler = H => {
const {h,md,datum,leeren,$}=LP.ui,N=LP.kern,A=LP.aw,{neben,nm,ruf}=H,V={};
const ZEI={gut:'▲',mittel:'●',schwach:'▼','':'–'},WORT={gut:'gut',mittel:'mittel',schwach:'niedrig','':'zu wenig Antworten'};
const TYP={wahl:'Auswahl',multi:'Mehrfachauswahl',korb:'Zuordnen',paare:'Zuordnen',reihe:'Reihenfolge',luecke:'Lückentext',duell:'Behauptung prüfen',fehler:'Fehler finden',text:'Eigener Text',baum:'Entscheidungsbaum',sim:'Werkzeug',zahl:'Rechnen',kalk:'Kalkulation',tisch:'Angebote vergleichen',schema:'Schema',merk:'Aus dem Kopf'};
const WO={wdh:'kurze Wiederholung',pruef:'Prüfungstraining',klasse:'Klassen-Check',profi:'Profi-Aufgabe',misch:'Mischrunde'};
const frage=it=>it.t==='duell'?`Jesko behauptet: „${it.tim}“`:(it.f?it.f+' ':'')+(it.q||'');
const dauer=s=>s<90?s+' s':Math.round(s/60)+' min';
const zeichen=e=>h('i.ant',{kl:e.r===1?'r':e.r===2?'h':'f',title:(e.r===1?'richtig':e.r===2?(e.geraten?'geraten':'fast richtig'):'falsch')+(e.z?', sehr schnell':'')},e.r===1?'✓':e.r===2?'≈':'✗');
const wert=w=>h('div.wert',{kl:w.note||'leer'},h('span',{},w.t),h('b',{},w.q.n?w.q.n>=5?Math.round(100*w.q.r/w.q.n)+' %':`${w.q.r} von ${w.q.n}`:'–'),h('small',{},h('i',{'aria-hidden':'true'},ZEI[w.note]+' '),WORT[w.note]+(w.q.n>=5?` · ${w.q.r} von ${w.q.n}`:'')));
// Eine Aufgabe mit allen Versuchen
const aufgabe=a=>{ const it=a.it,l=a.v[a.v.length-1],f=[...a.v].reverse().find(e=>e.r===0),tx=[...a.v].reverse().find(e=>e.x),g=[...new Set(a.v.filter(e=>e.r===0&&e.g).map(e=>e.g))].filter(g=>LP.tags[g]);
 return h('li.aufgz',{},h('span.ants',{role:'img','aria-label':a.v.map(e=>e.r===1?'richtig':e.r===2?'fast':'falsch').join(', ')},a.v.slice(-6).map(zeichen)),h('div',{},h('p',{},frage(it)),f?.a&&h('p.klein',{},h('b',{},'Falsche Antwort: '),f.a),g.length>0&&h('p.klein',{},h('b',{},'Verwechslung: '),g.map(x=>LP.tags[x].n).join('; ')),
  tx&&h('p.klein',{},h('b',{},'Geschrieben: '),'„'+tx.x+'“'+(tx.w?' (selbst als richtig eingeschätzt)':'')),tx&&it.muster&&h('details.kl',{},h('summary',{},'Musterlösung'),h('p.klein',{},it.muster)),
  h('small',{},[['','leicht','mittel','Profi'][it.s],TYP[it.t]||'',WO[Object.keys(WO).find(k=>String(l.m).startsWith(k))],l.d&&'zuletzt '+dauer(l.d),datum(N.tag(new Date(l.t)))].filter(Boolean).join(' · ')))); };
const satzZeile=(s,q)=>{ const x=q.x,U=A.URTEIL[q.art],v=q.l.flatMap(a=>a.v).sort((a,b)=>a.t-b.t),grund=[q.erste.n>0&&(q.l.length?`${q.erste.r} von ${q.erste.n} Aufgaben auf Anhieb richtig`:`${x.r} von ${x.n} Antworten richtig`),q.offen>0&&(q.offen===1?'1 Fehler noch offen':q.offen+' Fehler noch offen'),...q.u.text,x.hk&&'von dir abgehakt',x.pf&&'🏆 Profi-Aufgabe gelöst'].filter(Boolean);
 return h('details.satzz',{kl:q.art,'data-c':q.c},h('summary',{},h('span.urt',{kl:q.art,'aria-hidden':'true'},U[0]),h('span.kt',{},h('b',{},q.c+' '),LP.kann[q.c].t,h('small',{},h('b',{},U[1]),grund.length?' · '+grund.join(' · '):'')),h('span.ants',{'aria-hidden':'true'},v.slice(-8).map(zeichen))),
  q.l.length?h('ul.aufgl',{},[...q.l].sort((a,b)=>a.gut-b.gut||a.erste-b.erste).map(aufgabe)):h('p.klein',{},x.n?'Zu diesen Antworten sind keine Einzelheiten gespeichert.':'Noch nichts bearbeitet.'),
  h('p',{},h('button.neben',{type:'button',klick:()=>H.eingriff(s,q.c,()=>V.zeig(s.kennung))},'Abhaken oder Wiederholung verlangen'))); };
let filter='alle';
const saetzeKarte=(s,p)=>{ const box=h('div'),da=p.saetze.filter(q=>q.art!=='offen'),un=da.filter(q=>q.art==='unsicher'||q.offen>0); if(filter==='unsicher'&&!un.length)filter='alle';
 const mal=()=>{ leeren(box); const l=filter==='unsicher'?un:da; LP.ui.an(box,[LP.kapitel.slice(0,7).map(k=>{ const m=l.filter(q=>k.k.includes(q.c)),o=p.saetze.filter(q=>k.k.includes(q.c)&&q.art==='offen'); if(!m.length&&(filter==='unsicher'||!o.length))return null;
   return h('section.kapb',{},h('h3',{},k.n,h('small',{},` ${k.k.filter(c=>N.fertig(N.von(s.stand,c))).length} von ${k.k.length} geschafft`)),m.map(q=>satzZeile(s,q)),filter==='alle'&&o.length>0&&h('p.klein.offenz',{},'Noch nicht bearbeitet: ',o.map(q=>h('button.cod',{type:'button',title:LP.kann[q.c].t+(N.frei(s.stand,q.c)?' (auf dem Kernweg freiwillig)':''),klick:()=>H.eingriff(s,q.c,()=>V.zeig(s.kennung))},q.c+(N.frei(s.stand,q.c)?' (freiwillig)':''))))); })]); };
 mal(); return h('section.karte.saetzek',{},h('div.kzeil',{},h('h2',{},'Aufgaben nach Kann-Satz'),un.length>0&&h('div.segm',{},[['alle',`Alle bearbeiteten (${da.length})`],['unsicher',`Nur mit Lücken (${un.length})`]].map(([v,t])=>h('button',{type:'button','aria-pressed':String(filter===v),klick:e=>{filter=v;e.currentTarget.parentNode.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===e.currentTarget)));mal();}},t)))),h('p.klein',{},'Tippe einen Kann-Satz an, dann siehst du jede Aufgabe. Zeichen: ✓ richtig, ≈ fast oder geraten, ✗ falsch, das neueste steht rechts.'),da.length?box:h('p',{},'Noch keine Aufgaben bearbeitet.')); };
const namenListe=(l,n=4)=>l.slice(0,n).map(q=>q.c).join(', ')+(l.length>n?` und ${l.length-n} weitere`:'');
const kopfSatz=(s,z)=>[z.art==='neu'?'Hat noch nicht geübt.':z.art==='fertig'?'Hat alles geschafft.':`${z.ist} von ${N.codes.length} Kann-Sätzen geschafft`+(z.bei?`, übt gerade ${z.bei}.`:'.'),z.zurueck>=35?` Etwa ${z.zurueck} Minuten Übung hinter dem Plan.`:z.art!=='neu'&&z.art!=='fertig'?' Liegt im Zeitplan.':''].join('');
const kurz=(s,p,z)=>h('section.karte.kurzk',{},h('h2',{},'Kurz gesagt'),h('dl',{},[['Kann gut',p.gut.length?namenListe(p.gut,8):'Noch nichts sicher erkennbar.'],['Braucht noch Übung',p.schwer.length?p.schwer.slice(0,3).map(q=>h('p',{},h('b',{},q.c+' '),LP.kann[q.c].t)).concat(p.schwer.length>3?h('p.klein',{},`und ${p.schwer.length-3} weitere`):[]):z.art==='neu'?'Noch nichts bearbeitet.':'Gerade nichts Auffälliges.'],['Mein Vorschlag',A.rat(p,z)]].map(([a,b])=>[h('dt',{},a),h('dd',{},b)])));
const mehr=(t,klein,inhalt,o={})=>h('details.karte.mehrk',o,h('summary',{},h('b',{},t),h('small',{},klein)),inhalt);
const input=s=>h('ul.zl',{},LP.inputs.filter(i=>s.stand.inp?.[i.id]).map(i=>{const x=s.stand.inp[i.id];return h('li',{},h('span.kt',{},h('b',{},i.k.join(', ')+' '+i.t),h('small',{},x.ab?'übersprungen mit „Das kann ich schon“':`${Math.max(1,Math.round(x.s/60))} von etwa ${i.min} Minuten`)));}));
const faelle=s=>h('ul.zl',{},LP.szen.filter(z=>N.szVon(s.stand,z.id).v1!==undefined).map(z=>{const x=N.szVon(s.stand,z.id);return h('li',{},h('span.kt',{},h('b',{},z.t),h('small',{},x.e?`gelöst am ${datum(x.e)}, ${x.m==='k'?'mit der KI ('+(LP.launen[x.l]?.[1]||'')+')':x.m==='a'?'allein mit der Seite':x.m==='g'?'zu dritt':'zu zweit'}. Entscheidung ${x.v2===0?'richtig':'noch falsch'} (vorher ${x.v1===0?'richtig':'falsch'}).`:'abgestimmt, noch nicht gelöst'),(x.g||[]).filter(Boolean).length>0&&h('p.klein',{},'Im Gespräch: '+x.g.filter(Boolean).map(y=>'„'+y+'“').join(' ')),x.m==='k'&&x.kz&&h('p.klein',{},`Ziele im KI-Gespräch: ${x.kz.filter(Boolean).length} von ${x.kz.length} erreicht.`+(x.kf?' Rückmeldung der KI: '+x.kf:'')),x.t&&h('p',{},'„'+x.t+'“')));}));
const merk=s=>h('ul.zl',{},Object.entries(s.stand.er||{}).filter(([,e])=>e.w).map(([c,e])=>h('li',{},h('span.kt',{},h('b',{},'Merksatz '+c),h('p',{},'„'+e.w+'“')))));
// Mischrunde am Kapitelende und Lernzettel (Selbsteinschätzung, kein Nachweis)
const misch=st=>Object.entries(st.mr||{}).filter(([,m])=>m&&(m.e||m.n)).map(([k,m])=>`${LP.kapitel[k]?.n||'Kapitel '+k}: ${m.r||0} von ${m.n||0} richtig`+(m.e?` (${datum(m.e)})`:', noch nicht beendet'));
const zettel=st=>{ const l=Object.entries(st.ln||{}).filter(([c,x])=>LP.kann[c]&&x),w=l.filter(([,x])=>x.g===1).map(x=>x[0]),n=l.filter(([,x])=>x.g===0).map(x=>x[0]); return l.length?h('p',{},h('b',{},'Lernzettel (Selbsteinschätzung): '),[w.length&&'wusste ich: '+w.join(', '),n.length&&'noch nicht: '+n.join(', ')].filter(Boolean).join('; ')+'.'):null; };
const mal=(s,er,geladen)=>{ const st=s.stand,z=H.stand(s),p=A.person(st,er),fz=LP.szen.filter(y=>N.szVon(st,y.id).e).length,iz=Object.keys(st.inp||{}).length,mz=Object.values(st.er||{}).filter(e=>e.w).length,fehlt=st.n-p.alle.length,ps=st.ps||[],mi=misch(st),ls=H.lsit(st,s.kennung),kw=N.kernweg(st);
 return [kurz(s,p,z),h('div.werte',{},p.werte.map(wert)),h('details.kl.wasist',{},h('summary',{},'Was bedeuten diese Werte?'),h('ul',{},p.werte.map(w=>h('li',{},h('b',{},w.t+': '),w.e+` Gut ab ${w.g?.[0]||80} %, mittel ab ${w.g?.[1]||60} %.`))),h('p.klein',{},'„Sitzt“ heißt: erarbeitet, mindestens drei von vier Aufgaben auf Anhieb richtig und kein Fehler mehr offen. Die Grenzen sind meine Einschätzung und keine Noten.'),p.tempo>0&&h('p.klein',{},`Übliche Zeit je Aufgabe: ${dauer(p.tempo)}.`)),
  !geladen?h('p.klein',{},'Einzelne Antworten werden geladen …'):fehlt>Math.max(3,st.n*.05)&&p.alle.length>0&&h('p.klein',{},`Grundlage sind die letzten ${p.alle.length} von ${st.n} Antworten.`),
  saetzeKarte(s,p),
  h('section.karte',{'data-w':'tage'},H.tage(s,er)),
  mehr('Mischrunden, Prüfungstraining und Profi-Aufgaben',[H.weg(s),N.profiStand(st).hat.length+' von '+N.profiStand(st).alle.length+' Profi-Abzeichen',mi.length?mi.length+(mi.length===1?' Mischrunde':' Mischrunden'):'',ps.length?`${ps.length}× Prüfungstraining`:''].filter(Boolean).join(' · '),[h('p',{},h('b',{},'Weg: '),H.weg(s)+(kw?(x=>`, seit ${datum(st.weg.seit)}, ${x.ist} von ${x.von} geschafft`+(x.offen.length?', freiwillig und offen: '+x.offen.join(', '):''))(H.kernStand(s)):'')+'.'),mi.length>0&&h('p',{},h('b',{},'Mischrunden: '),mi.join('; ')+'.'),zettel(st),h('p',{},h('b',{},'🏆 Profi-Abzeichen: '),N.profiStand(st).hat.join(', ')||'noch keins'),h('p',{},h('b',{},'Prüfungstraining: '),ps.length?ps.slice(-6).map(y=>`${datum(N.tag(new Date(y.ts)))} ${y.r} von ${y.n}`).join(', '):'noch nicht gemacht')]),
  mehr('Lernsituationen und Lernszenarien',[ls.n?ls.n+(ls.n===1?' Lernsituation':' Lernsituationen'):'',fz?fz+' Szenarien gelöst':''].filter(Boolean).join(' · ')||'noch nichts bearbeitet',[ls.el,faelle(s)],{'data-w':'ls'}),
  mehr('Input und Merksätze',`${iz} von ${LP.inputs.length} Input-Teilen, ${mz} eigene Merksätze`,[iz?input(s):h('p',{},'Noch kein Input gelesen.'),merk(s)]),
  mehr('Konto','PIN und Löschen',H.konto(s))]; };
V.zeig=async (k,auf)=>{ const ss=H.liste(),j=ss.findIndex(x=>x.kennung===k),s=ss[j]; if(!s)return H.zurueck(); const offen=new Set([...document.querySelectorAll('.satzz[open]')].map(x=>x.dataset.c)),hier=$('.schuel')?.dataset.k===k,y=scrollY; const z=H.stand(s),box=h('div.schuel',{'data-k':k}); if(!hier)filter='alle';
 const geh=(q,t)=>q&&h('button.neben',{type:'button',klick:()=>V.zeig(q.kennung)},t);
 H.seite('einzel',h('div.blaett',{},h('button.link',{type:'button',klick:H.zurueck},'‹ Alle Lernenden'),h('span',{},geh(ss[j-1],'‹ Vorige Person'),geh(ss[j+1],'Nächste Person ›'))),h('h1',{},nm(k)),h('p.stz',{},H.marke(z),' ',kopfSatz(s,z),' ',H.letzter(s)&&`Zuletzt geübt: ${H.letzter(s)}.`),box);
 const fuell=(er,g)=>{ LP.ui.an(leeren(box),mal(s,er,g)); if(hier)box.querySelectorAll('.satzz').forEach(x=>{x.open=offen.has(x.dataset.c);}); }; fuell(s.er||[],!!s.er); scrollTo(0,hier?y:0); if(auf==='ls'){const x=box.querySelector('[data-w=ls]');x.open=true;x.scrollIntoView({block:'center'});}
 try{ const r=await ruf('lDetail',{kennung:k}); if($('.schuel')!==box)return; s.er=r.ereignisse; const auf=new Set([...box.querySelectorAll('details[open]')].map(x=>x.dataset.c||x.querySelector('summary')?.textContent)),yy=scrollY; LP.ui.an(leeren(box),mal(s,r.ereignisse,true)); box.querySelectorAll('details').forEach(x=>{if(auf.has(x.dataset.c||x.querySelector('summary')?.textContent)||hier&&offen.has(x.dataset.c))x.open=true;}); scrollTo(0,yy); }
 catch(e){ const x=box.querySelector('.saetzek'); if(x)x.before(h('p.hinweis',{},'Die einzelnen Antworten konnten nicht geladen werden. Du siehst hier nur die Zusammenfassung.')); } };
return V; };

// Lehreransicht. Namen bleiben im Browser dieser Lehrkraft und gehen nie an den Server.
(function(){
const {h,leeren,$,toast,fenster,datum}=LP.ui,N=LP.kern,Z=LP.netz,A=LP.aw; const L={};
const lies=(k,s)=>{try{return JSON.parse(localStorage.getItem('lp3L.'+k))??s}catch(e){return s}},merke=(k,v)=>{try{localStorage.setItem('lp3L.'+k,JSON.stringify(v))}catch(e){}};
let tok='';try{tok=sessionStorage.getItem('lp3L.token')||''}catch(e){} let D=null,ort='uebersicht',demo=false,geladen=0,chk=null; let kid=lies('klasse',''); const namen=()=>demo?demoNamen:lies('namen.'+D?.cfg.id,null)||(D?.cfg.id==='1'?lies('namen',{}):{}); let demoNamen={},alle=[];
const nm=k=>namen()[k]?`${namen()[k]} (${k})`:k; const IK={offen:'',arbeit:'…',wackelt:'!',fertig:'✓',sicher:'★'};
const haupt=(t,f)=>h('button.haupt.kl2',{type:'button',klick:f},t),neben=(t,f,kl)=>h('button.neben',{type:'button',klick:f,kl},t);
const ruf=async(a,x={})=>{ if(demo)return demoRuf(a,x); try{return await Z.ruf(a,{token:tok,klasse:kid,...x});}catch(e){ if(e.code==='login'){setTok('');anmeldung(e.fehler);} else toast(e.fehler||'Das hat nicht geklappt.'); throw e; } };
const setTok=t=>{tok=t;try{t?sessionStorage.setItem('lp3L.token',t):sessionStorage.removeItem('lp3L.token')}catch(e){}};
const seite=(n,...k)=>{ ort=n; const b=leeren($('#inhalt')); LP.ui.an(b,k); $('#kopf').hidden=n==='anmeldung'; reiter(n); };
// Drei Bereiche oben, darunter die Reiter des gewählten Bereichs
const BER={klasse:[['uebersicht','Überblick'],['klasse','Kann-Liste'],['tage','Tag für Tag'],['foerdern','Lücken und Paare']],unterricht:[['check','Klassen-Check'],['szenarien','Lernsituationen und Fälle'],['inputs','Input']],steuerung:[]};
const reiter=n=>{ const zu={einzel:'klasse',gross:'unterricht'}[n],b=zu||Object.keys(BER).find(k=>k===n&&!BER[k].length||BER[k].some(x=>x[0]===n)); document.querySelectorAll('#kopf nav button').forEach(x=>x.setAttribute('aria-current',x.dataset.b===b?'page':'false')); const u=leeren($('#reiter')); (BER[b]||[]).forEach(([o,t])=>u.append(h('button',{type:'button','data-o':o,'aria-current':o===n?'page':'false',klick:()=>{SE[o]();scrollTo(0,0);}},t))); u.hidden=n==='anmeldung'||!u.children.length; };

// ---------- Anmeldung
const anmeldung=(hin)=>{ const setup=new URLSearchParams(location.hash.slice(1)).get('setup')||''; let neu=!!setup; const box=h('div.anmeld'); const mal=()=>{ leeren(box); const m=h('p.fehler',{role:'alert'},hin||''),a=h('input',{type:'password',autocomplete:neu?'new-password':'current-password',required:true,minlength:neu?4:1}),b=h('input',{type:'password',autocomplete:'new-password'}),c=h('input',{type:'text',value:setup,autocomplete:'off'}),k=h('button.haupt',{type:'submit'},neu?'Zugang einrichten':'Anmelden');
 box.append(h('div.held',{},h('p.ober',{},'Lehrkraft'),h('h1',{},'Lernpfad LF 3')),h('div.karte',{},h('form',{on:{submit:async e=>{e.preventDefault(); if(neu&&a.value!==b.value){m.textContent='Die Passwörter sind verschieden.';return;} k.disabled=true;m.textContent='Einen Moment …'; try{const r=await Z.ruf(neu?'lSetup':'lAnmelden',neu?{setup:c.value.trim(),pw:a.value}:{pw:a.value,geraet:lies('geraet','')}); merke('geraet',r.geraet); setTok(r.token); if(neu)history.replaceState(null,'',location.pathname); await laden(); uebersicht();}catch(x){m.textContent=x.fehler||'Das hat nicht geklappt.';k.disabled=false;}}}},
  neu&&h('label.feld',{},'Einrichtungscode',c),h('label.feld',{},neu?'Neues Passwort (mindestens 4 Zeichen)':'Dein Lehrkraft-Passwort',a),!neu&&h('p.klein',{},'Einen Benutzernamen brauchst du nicht. Die Klassencodes sind nur für die Lernenden. Deine Klasse wählst du nach der Anmeldung.'),neu&&h('label.feld',{},'Passwort wiederholen',b),m,k),h('p.mitte',{},h('button.link',{type:'button',klick:()=>{neu=!neu;hin='';mal();}},neu?'Ich habe schon ein Passwort':'Zum ersten Mal hier? Zugang einrichten'))),h('p.mitte',{},h('button.link',{type:'button',klick:demoStart},'Mit einer erfundenen Klasse ausprobieren'))); }; mal(); seite('anmeldung',box); };
const laden=async()=>{ const fuer=kid,r=await ruf('lAlles'); if(fuer===kid)uebernimm(r); };
const uebernimm=r=>{ r.klasse.forEach(s=>{s.stand=Object.assign(N.neu(),s.stand||{});N.eingriff(s.stand,s.lk);}); D=r; kid=r.cfg.id; N.setzeCfg(r.cfg); if(!demo){merke('klasse',kid);alle=r.klassen||[];} klassenwahl(); geladen=Date.now(); $('#frisch').textContent=(demo?'Erfundene Klasse · ':'')+'Stand '+new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}); };

// Klasse wechseln: Auswahl oben, gilt für alle Bereiche
// Nach der Anmeldung stehen alle echten Klassen und die Beispielklasse in derselben Auswahl
const klassenwahl=()=>{ const w=leeren($('#kwahl')); if(tok&&alle.length)[...alle.map(k=>[k.id,`${k.name} (${k.n})`]),['demo','Beispielklasse (erfunden)']].forEach(([id,t])=>w.append(h('option',{value:id,selected:id===kid},t))); w.hidden=!w.children.length; };
const wechsle=async id=>{ const alt=kid; kid=id; demo=id==='demo'; clearTimeout(tick); chk=null; wahlK.clear(); fArt=''; try{ await laden(); (SE[ort]||uebersicht)(); scrollTo(0,0); }catch(e){ if(kid===id){kid=alt;demo=alt==='demo';} if(D)klassenwahl(); } };

// ---------- Auswertung
const fertigZ=s=>N.codes.filter(c=>N.fertig(N.von(s.stand,c))).length, letzter=s=>s.stand.tage[s.stand.tage.length-1]||'';
const auf=(s,c)=>N.auffaellig(N.von(s.stand,c)),aufZ=s=>N.codes.filter(c=>auf(s,c).text.length);
const haenger=()=>{ const a=[]; D.klasse.forEach(s=>N.codes.forEach(c=>{const x=N.von(s.stand,c),u=N.auffaellig(x); if(u.text.length||N.haengt(x))a.push({s,c,x,u,t:x.seit?x.tg.filter(t=>t>=x.seit).length:0});})); return a.sort((a,b)=>b.x.hi-a.x.hi||b.u.text.length-a.u.text.length||b.t-a.t||b.x.lo-a.x.lo); };
const kippt=()=>{ const t={}; D.klasse.forEach(s=>N.codes.forEach(c=>{const x=N.von(s.stand,c); for(const g in x.tags)if(!N.fertig(x)||x.tags[g]>=2){(t[g]||={wer:new Set(),n:0,k:{}}).wer.add(s.kennung);t[g].n+=x.tags[g];t[g].k[c]=(t[g].k[c]||0)+1;}})); return Object.entries(t).map(([g,x])=>({g,...x,z:x.wer.size})).sort((a,b)=>b.z-a.z||b.n-a.n); };
const paare=()=>{ const last={},aus=[]; const gesehen=new Set(); haenger().forEach(e=>{ if(gesehen.has(e.s.kennung)||aus.length>=8)return; const k=D.klasse.filter(p=>p!==e.s&&N.fertig(N.von(p.stand,e.c))&&!gesehen.has(p.kennung)).sort((a,b)=>(N.von(b.stand,e.c).s==='sicher')-(N.von(a.stand,e.c).s==='sicher')||(last[a.kennung]||0)-(last[b.kennung]||0))[0]; if(k){last[k.kennung]=1;gesehen.add(e.s.kennung);gesehen.add(k.kennung);aus.push([k,e]);} }); return aus; };

// ---------- Wege: Wer ist auf dem Kernweg, was bleibt dadurch offen?
const weg=s=>N.WEGE[N.kernweg(s.stand)?'kern':'voll'],kernStand=s=>{ const k=N.codes.filter(c=>!N.frei(s.stand,c)),da=c=>N.fertig(N.von(s.stand,c)); return {ist:k.filter(da).length,von:k.length,offen:N.freiListe().filter(c=>!da(c))}; };
const wegKarte=()=>{ const cfg={...D.cfg,klasse:D.cfg.name},k=D.klasse.filter(s=>N.kernweg(s.stand)),v=D.klasse.filter(s=>N.rueckstand(s.stand,cfg)),fl=N.freiListe(); return h('section.karte',{'data-w':'wege'},h('h2',{},'Voller Weg und Kernweg'),!fl.length?h('p',{},'Der Kernweg ist ausgeschaltet, weil keine Kann-Sätze freiwillig sind.'):[h('p',{},`${D.klasse.length-k.length} auf dem vollen Weg, ${k.length} auf dem Kernweg. Die Lernenden wählen selbst.`),
 k.length>0&&h('ul.zl',{},k.map(s=>{const x=kernStand(s);return h('li',{},h('span.kt',{},h('button.name',{type:'button',klick:()=>einzel(s.kennung)},nm(s.kennung)),h('small',{},`Kernweg seit ${datum(s.stand.weg.seit)}: ${x.ist} von ${x.von} geschafft. `+(x.offen.length?'Freiwillig und noch offen: '+x.offen.join(', '):'Auch alles Freiwillige ist erarbeitet.'))));})),
 v.length>0&&[h('h3',{},'Hinter dem Plan, aber auf dem vollen Weg'),h('p.klein',{},'Ihnen schlägt die Seite den Kernweg vor. Nach zwei Absagen fragt sie nicht mehr.'),h('p',{},v.map((s,i)=>[i?', ':'',h('button.name',{type:'button',klick:()=>einzel(s.kennung)},nm(s.kennung))]))],
 h('p.klein',{},'Auf dem Kernweg freiwillig: '+fl.join(', ')+' und die Lernszenarien. Ändern kannst du das unter „Einstellungen“.')]); };
// ---------- Was wurde an welchem Tag gearbeitet?
const anz=(n,e,m)=>n+' '+(n===1?e:m),aufg=w=>w.n===null?'geübt':anz(w.n,'Aufgabe','Aufgaben'),saetze=w=>w.k.length?anz(w.k.length,'Kann-Satz','Kann-Sätze'):'';
const tageDa=()=>[...new Set(D.klasse.flatMap(s=>s.stand.tage))].filter(x=>x<N.tag()).sort().reverse();
const tageSeite=()=>{ if(!D.klasse.length)return uebersicht(); const t=N.tag(),a=D.klasse.map(s=>({s,w:N.tagwerk(s.stand,t)})),da=a.filter(x=>x.w.n!==0).sort((x,y)=>(y.w.n||0)-(x.w.n||0)||y.w.k.length-x.w.k.length),weg=a.filter(x=>x.w.n===0),tage=tageDa().slice(0,8);
 seite('tage',h('h1',{},'Wer hat wann gearbeitet?'),h('section.karte.breit',{'data-w':'heute'},h('h2',{},'Heute gearbeitet'),da.length?h('div.tagl',{},da.map(({s,w})=>h('div',{},h('button.name',{type:'button',klick:()=>einzel(s.kennung)},nm(s.kennung)),h('span',{},h('b',{},aufg(w)),w.n>0&&h('small',{},` ${w.r} richtig`)),h('small',{},w.k.length?saetze(w)+' erledigt: '+w.k.join(', '):'geübt: '+w.da.join(', '))))):h('p',{},'Heute hat noch niemand geübt.'),da.length>0&&weg.length>0&&h('p.klein',{},'Heute noch nicht: ',weg.map(({s},i)=>[i?', ':'',h('button.name',{type:'button',klick:()=>einzel(s.kennung)},nm(s.kennung))]))),
  tage.length>0&&h('section.karte.breit',{},h('h2',{},'Tage im Vergleich'),h('p.klein',{},'Erste Zahl: Aufgaben. Zweite Zahl: erledigte Kann-Sätze.'),h('div.gitter',{},h('table.tagt',{},h('thead',{},h('tr',{},h('th',{scope:'col'},'Person'),h('th',{scope:'col'},'Heute'),tage.map(x=>h('th',{scope:'col'},datum(x))))),h('tbody',{},nachName().map(s=>h('tr',{},h('th',{scope:'row'},h('button.name',{type:'button',klick:()=>einzel(s.kennung)},nm(s.kennung))),[t,...tage].map(x=>{const w=N.tagwerk(s.stand,x);return h('td',{title:w.n===0?'nicht geübt':aufg(w)+', '+(saetze(w)||'kein Kann-Satz')+' erledigt'},w.n===0?'–':(w.n===null?'geübt':w.n)+' / '+w.k.length);})))))))); };
// Tage vor der Zählung werden aus den gespeicherten Antworten ergänzt
const tageKarte=(s,er)=>{ const e={}; (er||[]).forEach(x=>{const t=N.tag(new Date(x.t));(e[t]||=[0,0])[0]++;if(x.r===1)e[t][1]++;}); if((er||[]).length>=400)delete e[Object.keys(e).sort()[0]]; const z=s.stand.tage.slice().sort().reverse().map(t=>{const w=N.tagwerk(s.stand,t),v=e[t];return v&&v[0]>(w.n||0)?{...w,t,n:v[0],r:v[1]}:{...w,t};}); const tab=l=>h('table.tagt',{},h('thead',{},h('tr',{},['Tag','Aufgaben','richtig','Kann-Sätze erledigt'].map(x=>h('th',{scope:'col'},x)))),h('tbody',{},l.map(w=>h('tr',{},h('th',{scope:'row'},w.t===N.tag()?'Heute':datum(w.t)),h('td',{},w.n===null?'geübt':w.n),h('td',{},w.n?w.r:'–'),h('td',{},w.k.length?h('span',{},h('b',{},w.k.length),h('small',{},' '+w.k.join(', '))):'0')))));
 return [h('h2',{},'Tag für Tag'),z.length?tab(z.slice(0,7)):h('p',{},'Hat noch nicht geübt.'),z.length>7&&h('details',{},h('summary',{},'Ältere Tage'),tab(z.slice(7)))]; };
// ---------- Übersicht
// Eine Zeile je Person. Zuerst stehen die, die Hilfe brauchen.
const cfgK=()=>({...D.cfg,klasse:D.cfg.name}),standVon=s=>A.stand(s.stand,cfgK()),REIH={hilfe:0,hinter:1,neu:2,plan:3,fertig:4};
const nachName=()=>D.klasse.slice().sort((x,y)=>nm(x.kennung).localeCompare(nm(y.kennung),'de'));
const MZ={hilfe:'!',hinter:'◔',plan:'✓',fertig:'★',neu:'○'},marke=z=>h('span.marke',{kl:z.art},h('i',{'aria-hidden':'true'},MZ[z.art]),' ',A.ARTEN[z.art]);
let fArt='',uSort='hilfe';
const uebListe=()=>{ const l=nachName().map(s=>({s,z:standVon(s)})); return uSort==='name'?l:uSort==='ist'?l.sort((a,b)=>b.z.ist-a.z.ist):uSort==='zeit'?l.sort((a,b)=>letzter(a.s).localeCompare(letzter(b.s))):l.sort((a,b)=>REIH[a.z.art]-REIH[b.z.art]||(a.z.art==='hilfe'?b.z.grund.length-a.z.grund.length:b.z.zurueck-a.z.zurueck)); };
const wannZ=t=>{ const d=N.diff(t,N.tag()); return d===0?'heute':d===1?'gestern':datum(t); };
// Ein Strich je Kann-Satz, nach Kapiteln gruppiert
const streif=s=>h('span.streif',{'aria-hidden':'true'},LP.kapitel.slice(0,7).map(k=>h('span',{stil:{flex:k.k.length}},k.k.map(c=>{const x=N.von(s.stand,c),u=N.auffaellig(x);return h('i',{kl:u.falsch&&!N.fertig(x)||x.hi?'auff':x.s==='wackelt'?'wackelt':N.fertig(x)?'fertig':x.n?'arbeit':'',title:c+': '+N.STATUS[x.s]});}))));
const uebersicht=()=>{ if(!D.klasse.length)return seite('uebersicht',h('h1',{},D.cfg.name+': noch keine Konten'),h('div.karte',{},h('p',{},'Gib deiner Klasse den Link und den Klassencode. Sobald sich jemand anmeldet, erscheint er hier.'),zugang()));
 const n=D.klasse.length,t=N.tag(),bis=N.diff(t,D.cfg.ka),su=N.stundenBis(D.cfg.ka,D.cfg.name),tw=D.klasse.map(s=>N.tagwerk(s.stand,t)),aktiv=tw.filter(w=>w.n!==0).length,alle=uebListe(),zahl=a=>alle.filter(x=>x.z.art===a).length; if(fArt&&!zahl(fArt))fArt=''; const l=alle.filter(x=>!fArt||x.z.art===fArt),k=kippt()[0],ls=N.letzteStunde(t,D.cfg.name);
 seite('uebersicht',h('h1',{},`${D.cfg.name}: `+(bis>1&&su?`Noch ${N.hStd(su)} bis zur Klassenarbeit`:bis>0?'Klassenarbeit am '+datum(D.cfg.ka):'Überblick')),
 h('p.tagz',{},h('b',{},'Heute: '),aktiv?`${aktiv} von ${n} haben geübt, ${anz(tw.reduce((s,w)=>s+(w.n||0),0),'Aufgabe','Aufgaben')}, ${anz(tw.reduce((s,w)=>s+w.k.length,0),'Kann-Satz','Kann-Sätze')} geschafft.`:'Es hat noch niemand geübt.'),
 h('div.fwahl',{role:'group','aria-label':'Nach Stand filtern'},[['','Alle',n],...Object.keys(REIH).map(a=>[a,A.ARTEN[a],zahl(a)])].filter(x=>x[2]>0).map(([a,x,z])=>h('button',{type:'button',kl:a||'alle','aria-pressed':String(fArt===a),klick:()=>{fArt=a;uebersicht();}},h('b',{},z),' '+(z>1&&{hilfe:'brauchen dich'}[a]||x))),
  h('select',{'aria-label':'Sortierung',on:{change:e=>{uSort=e.target.value;uebersicht();}}},[['hilfe','Wer braucht mich zuerst'],['name','Nach Name'],['ist','Am weitesten zuerst'],['zeit','Am längsten nicht geübt']].map(([v,x])=>h('option',{value:v,selected:v===uSort},x)))),
 h('div.ueb',{role:'table','aria-label':'Stand je Person'},h('div.uz.ukopf',{role:'row'},['Person','Stand','Fortschritt','Richtig','Zuletzt geübt'].map(x=>h('span',{role:'columnheader'},x))),l.map(({s,z})=>{ const q=A.quote(s.stand),lt=letzter(s),g=z.grund[0]; return h('div.uz',{role:'row','data-k':s.kennung,klick:e=>{if(!e.target.closest('button'))einzel(s.kennung);}},
   h('span.up',{role:'cell'},h('button.name',{type:'button',klick:()=>einzel(s.kennung)},namen()[s.kennung]||s.kennung),h('small',{},[namen()[s.kennung]&&s.kennung,N.kernweg(s.stand)&&'Kernweg'].filter(Boolean).join(' · '))),
   h('span.us',{role:'cell'},marke(z),h('small',{},g?[g.c&&h('b',{},g.c+' '),g.t+(z.grund.length>1?` und ${z.grund.length-1} weitere`:'')]:z.zurueck>=35?`etwa ${z.zurueck} Minuten zurück`:'')),
   h('span.uf',{role:'cell'},streif(s),h('small',{},h('b',{},`${z.ist} von ${N.codes.length}`),z.bei&&z.art!=='neu'?' · übt '+z.bei:'')),
   h('span.uq',{role:'cell'},q===null?'–':q+' %'),
   h('span.ut',{role:'cell',kl:lt&&lt<ls||!lt?'lang':''},lt?wannZ(lt):'noch nie')); })),
 h('div.leg.ul',{},[['fertig','geschafft'],['arbeit','in Arbeit'],['wackelt','wackelt'],['auff','braucht Hilfe'],['','offen']].map(([a,x])=>h('span',{},h('span.streif',{},h('span',{},h('i',{kl:a}))),x))),
 k&&h('p.hinweis.tipz',{},h('b',{},'Für die nächste Stunde: '),`${k.z} von ${n} verwechseln „${LP.tags[k.g].n}“. `,h('button.link',{type:'button',klick:()=>{foerdern();scrollTo(0,0);}},'Impuls und Förderpaare ansehen')),
 !demo&&!Object.keys(namen()).length&&h('p.klein',{},'Tipp: Unter „Einstellungen“ kannst du Namen zu den Kennungen eintragen. Sie bleiben nur in diesem Browser.')); };
const foerdern=()=>{ if(!D.klasse.length)return uebersicht(); const n=D.klasse.length,k=kippt(),pa=paare(),bis=N.diff(N.tag(),D.cfg.ka);
 seite('foerdern',h('h1',{},'Lücken und Paare'),h('div.spalten',{},h('section.karte',{},h('h2',{},'Wo kippt der Kurs?'),k.length?[h('p.klein',{},'Häufigste Verwechslungen, die noch offen sind. Tippe eine an, dann siehst du einen Impuls für fünf Minuten.'),k.slice(0,5).map(x=>h('details.frageb',{},h('summary',{},h('span.fb',{},h('b',{},LP.tags[x.g].n),h('span.vb',{'aria-hidden':'true'},h('i',{stil:{width:100*x.z/n+'%'}})),h('span',{},`${x.z} von ${n}`))),h('p.klein',{},'Betrifft: '+Object.keys(x.k).join(', ')),h('p',{},h('b',{},'5-Minuten-Impuls: '),LP.tags[x.g].i),h('p.klein',{},[...x.wer].map(nm).join(', '))))]:h('p',{},'Noch keine Muster erkennbar.')),
 h('section.karte',{},h('h2',{},'Förderpaare'),pa.length?h('ul.zl',{},pa.map(([p,e])=>h('li',{},h('span.kt',{},h('b',{},nm(p.kennung)),' erklärt ',h('b',{},nm(e.s.kennung)),h('small',{},`${e.c}: ${LP.kann[e.c].t}`))))):h('p',{},'Paare erscheinen, sobald jemand festhängt und jemand anderes den Kann-Satz schon kann.')),
 wegKarte(),h('section.karte',{},h('h2',{},'Tempo bis zur Klassenarbeit'),h('p',{},tempo(n,bis))))); };
const tempo=(n,bis)=>{ const su=N.stundenBis(D.cfg.ka,D.cfg.name),sk=N.stundenVorKa(D.cfg.ka,D.cfg.name),eng=D.klasse.filter(s=>N.neuOffen(s.stand)/Math.max(1,su)>3).length; return bis<=0?'Der Termin ist erreicht.':(su?`Bis zum ${datum(D.cfg.ka)} ${su===1?'ist':'sind'} es noch ${N.hStd(su)}${sk?`, dazu ${sk} am Tag der Klassenarbeit`:''}. `:'Vor dem Tag der Klassenarbeit ist kein Unterricht mehr. ')+(eng?`${eng} von ${n} müssten mehr als drei neue Kann-Sätze pro Unterrichtsstunde schaffen. Für sie lohnen sich Übungszeit zu Hause oder der Kernweg. Bei allen auf dem Kernweg zählen hier nur die Kern-Kann-Sätze.`:'Alle können es mit höchstens drei neuen Kann-Sätzen pro Unterrichtsstunde schaffen.'); };

// ---------- Matrix
let fKap=-1,fSort='name'; const klasse=()=>{ const cs=fKap<0?N.codes:LP.kapitel[fKap].k,n=D.klasse.length; const ss=D.klasse.slice().sort((a,b)=>fSort==='name'?nm(a.kennung).localeCompare(nm(b.kennung),'de'):fSort==='auf'?aufZ(b).length-aufZ(a).length||nm(a.kennung).localeCompare(nm(b.kennung),'de'):fertigZ(a)-fertigZ(b));
 seite('klasse',h('h1',{},'Kann-Liste der '+D.cfg.name),h('div.filter',{},h('select',{'aria-label':'Kapitel',on:{change:e=>{fKap=+e.target.value;klasse();}}},h('option',{value:-1,selected:fKap<0},'Alle Kapitel'),LP.kapitel.slice(0,7).map((k,i)=>h('option',{value:i,selected:i===fKap},k.n))),h('select',{'aria-label':'Sortierung',on:{change:e=>{fSort=e.target.value;klasse();}}},h('option',{value:'name',selected:fSort==='name'},'nach Name'),h('option',{value:'wenig',selected:fSort==='wenig'},'wenig Fortschritt zuerst'),h('option',{value:'auf',selected:fSort==='auf'},'Auffälligkeiten zuerst')),neben('Tabelle herunterladen (CSV)',csv),neben('Drucken',()=>print())),
 (l=>h('p.aufk',{kl:l.length?'da':''},l.length?[h('b',{},`Auffällig bei ${l.length} von ${n}: `),l.map(([s,z],i)=>[i?', ':'',h('button.name',{type:'button',klick:()=>einzel(s.kennung)},nm(s.kennung)),' ('+z.slice(0,5).join(', ')+(z.length>5?` und ${z.length-5} weitere`:'')+')'])]:'Gerade keine Auffälligkeiten.'))(D.klasse.map(s=>[s,aufZ(s)]).filter(x=>x[1].length)),
 h('details.kl.legd',{},h('summary',{},'Was bedeuten die Zeichen?'),h('div.leg',{},h('span',{},h('i.z.auff',{'aria-hidden':'true',stil:{'font-style':'normal'}},'✗3'),'wiederholt falsch, mit Anzahl'),h('span',{},h('i.z.aufs',{'aria-hidden':'true',stil:{'font-style':'normal'}},'⚡3'),'sehr schnell geantwortet, mit Anzahl'),h('span',{},h('i.z.auff',{'aria-hidden':'true',stil:{'font-style':'normal'}},h('span.eng',{},'✗⚡')),'beides')),
 h('div.leg',{},['offen','arbeit','wackelt','fertig','sicher'].map(s=>h('span',{},h('i.z',{kl:s,'aria-hidden':'true',stil:{'font-style':'normal'}},IK[s]),N.STATUS[s])),h('span',{},h('i.z.haengt',{'aria-hidden':'true'}),'hängt fest'),h('span',{},h('i.z.frei',{'aria-hidden':'true'}),'offen, auf dem Kernweg freiwillig'),h('span',{},h('i.z.fertig.pf',{'aria-hidden':'true',stil:{'font-style':'normal'}},'✓'),'mit Profi-Abzeichen')),h('p.klein',{},'Tippe ein Feld an, dann siehst du die Einzelheiten und kannst es abhaken oder eine Wiederholung verlangen. Die Tabelle aktualisiert sich jede Minute. Antworten kommen nach etwa einer halben Minute an.')),
 h('div.gitter',{},h('table',{},h('thead',{},h('tr',{},h('th',{scope:'col'},'Person'),cs.map(c=>h('th',{scope:'col',title:LP.kann[c].t},c,h('span.mini',{},n?Math.round(100*D.klasse.filter(s=>N.fertig(N.von(s.stand,c))).length/n)+' %':''))))),h('tbody',{},ss.map(s=>h('tr',{},h('th',{scope:'row'},h('button.name',{type:'button',klick:()=>einzel(s.kennung)},nm(s.kennung)),' ',h('span.klein',{},fertigZ(s)+'/'+N.codes.length+(N.kernweg(s.stand)?' · Kernweg':'')),aufZ(s).length>0&&h('span.aufm',{title:'Auffällig: '+aufZ(s).join(', ')},'! '+aufZ(s).length)),cs.map(c=>zelle(s,c)))))))); };
const zelle=(s,c)=>{ const x=N.von(s.stand,c),u=N.auffaellig(x),hg=N.haengt(x),fw=N.frei(s.stand,c)&&!N.fertig(x),t=`${nm(s.kennung)}, ${c}: ${N.STATUS[x.s]}${x.pf?', Profi-Aufgabe gelöst':''}${u.text.map(z=>', auffällig: '+z).join('')}${hg?', hängt fest':''}${fw?', auf dem Kernweg freiwillig':''}${x.hk?', von dir abgehakt':''}${x.n?`, ${x.r} von ${x.n} richtig`:''}`; return h('td',{},h('button.z',{type:'button',kl:x.s+(u.falsch?' auff':u.schnell?' aufs':hg?' haengt':'')+(fw?' frei':'')+(x.pf?' pf':''),title:t,'aria-label':t,klick:()=>eingriff(s,c,()=>ort==='klasse'?klasseHalten():einzel(s.kennung))},u.falsch&&u.schnell?h('span.eng',{},'✗⚡'):u.falsch?'✗'+u.falsch:u.schnell?'⚡'+u.schnell:IK[x.s])); };
const klasseHalten=()=>{const g=$('.gitter'),p=g&&[g.scrollLeft,g.scrollTop,scrollY];klasse();if(p){const q=$('.gitter');q.scrollLeft=p[0];q.scrollTop=p[1];scrollTo(0,p[2]);}};
const eingriff=async(s,c,danach)=>{ const x=N.von(s.stand,c); const g=Object.keys(x.tags); const a=await fenster(`${nm(s.kennung)}: ${c}`,[h('p',{},'Ich kann '+LP.kann[c].t+'.'),h('p',{},`Status: ${N.STATUS[x.s]}${x.hk?' (von dir abgehakt)':''}. ${x.n} Aufgaben, ${x.r} richtig.`),N.auffaellig(x).text.length>0&&h('p.hinweis.aufr',{},h('b',{},'Auffällig: '),N.auffaellig(x).text.join(', ')+'.'),x.tg.length>0&&h('p.klein',{},'Geübt am: '+x.tg.map(datum).join(', ')),g.length>0&&h('p.klein',{},'Verwechslungen: '+g.map(t=>LP.tags[t].n+' ('+x.tags[t]+'×)').join('; '))],[['Schließen'],(x.n||x.hk)&&['Wiederholung verlangen','wdh'],['Abhaken','haken','haupt']].filter(Boolean)); if(!a)return; try{const r=await ruf('lEingriff',{kennung:s.kennung,k:c,a}); s.lk=r.lk[s.kennung]; N.eingriff(s.stand,s.lk); toast(a==='haken'?`${c} ist abgehakt.`:`${c} steht bei der Person wieder als Wiederholung an.`); danach();}catch(e){} };
const csv=()=>{ const q=v=>{v=String(v);if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';}; const z=[['Kennung','Name','Weg','Zuletzt geübt','Erarbeitet','Hängt fest bei','Auffällig bei',...N.codes]]; D.klasse.forEach(s=>z.push([s.kennung,namen()[s.kennung]||'',weg(s),letzter(s),fertigZ(s),N.codes.filter(c=>N.haengt(N.von(s.stand,c))).join(' '),aufZ(s).map(c=>c+' ('+auf(s,c).text.join(', ')+')').join('; '),...N.codes.map(c=>N.STATUS[N.von(s.stand,c).s]+(N.frei(s.stand,c)&&!N.fertig(N.von(s.stand,c))?' (freiwillig)':''))])); const a=h('a',{href:URL.createObjectURL(new Blob(['\ufeff'+z.map(r=>r.map(q).join(';')).join('\r\n')],{type:'text/csv'})),download:'lernpfad-lf3-'+D.cfg.name.replace(/[^\wäöüÄÖÜß-]+/g,'-')+'-'+N.tag()+'.csv'}); a.click(); };

// ---------- Einzelne Person
const konto=s=>{ const k=s.kennung; return h('div.knopfreihe',{},neben('Neue PIN geben',async()=>{ if(!await fenster('Neue PIN',h('p',{},'Die alte PIN gilt dann nicht mehr. Die Person wird auf allen Geräten abgemeldet.'),[['Abbrechen'],['Neue PIN erzeugen',1,'haupt']]))return; try{const r=await ruf('lPin',{kennung:k});fenster('Neue PIN für '+nm(k),[h('p',{},h('code',{},r.pin)),h('p',{},'Gib sie persönlich weiter. In den Einstellungen lässt sie sich ändern.')]);}catch(e){} }),neben('Konto löschen',async()=>{ if(await fenster('Konto löschen',h('p',{},`Alle Daten von ${nm(k)} werden endgültig gelöscht.`),[['Abbrechen',0,'haupt'],['Endgültig löschen',1]]))try{await ruf('lLoeschen',{kennung:k});await laden();uebersicht();}catch(e){} },'gefahr')); };
const lsitVon=(st,k)=>({el:SI.einzeln(st,k),n:(LP.lsit||[]).filter(s=>N.lsVon(st,s.id).m).length});
const SU=LP.schueler({seite,neben,nm,ruf,eingriff:(...x)=>eingriff(...x),stand:standVon,marke,weg,kernStand,tage:tageKarte,konto,lsit:lsitVon,letzter:s=>letzter(s)&&wannZ(letzter(s)),liste:()=>uebListe().filter(x=>!fArt||x.z.art===fArt||x.s.kennung===offenK).map(x=>x.s),zurueck:()=>uebersicht()});
let offenK=''; const einzel=(k,auf)=>{ offenK=k; return SU.zeig(k,auf); };

// ---------- Klassen-Check
let wahlK=new Set(),proS=1; const check=async()=>{ if(!chk&&D.cfg.check?.bis>Date.now())chk={...D.cfg.check,an:true,a:[]}; if(chk&&chk.an)return checkLive(); const alt=h('div'); const vor=c=>D.klasse.filter(s=>N.fertig(N.von(s.stand,c))).length; const knopf=h('span'); const mal=()=>leeren(knopf).append(`${wahlK.size*proS} Fragen, etwa ${Math.max(1,Math.round(wahlK.size*proS*.7))} Minuten`);
 seite('check',h('h1',{},'Klassen-Check mit der '+D.cfg.name),h('p',{},'Alle beantworten gleichzeitig dieselben Fragen auf ihrem Gerät. Du siehst sofort, was sitzt und welche Verwechslung häufig ist. Ohne Noten.'),alt,h('div.filter',{},neben('Größte Lücken wählen',()=>{const m={};D.klasse.forEach(s=>N.codes.forEach(c=>{const x=N.von(s.stand,c);if(x.n&&!N.fertig(x))m[c]=(m[c]||0)+1;}));wahlK=new Set(Object.keys(m).sort((a,b)=>m[b]-m[a]).slice(0,5));check();}),neben('Auswahl leeren',()=>{wahlK.clear();check();}),h('select',{'aria-label':'Fragen je Kann-Satz',on:{change:e=>{proS=+e.target.value;mal();}}},h('option',{value:1,selected:proS===1},'1 Frage je Kann-Satz'),h('option',{value:2,selected:proS===2},'2 Fragen je Kann-Satz'))),
 LP.kapitel.slice(0,7).map(k=>h('section.ckap',{},h('h3',{},k.n),h('div.wahlk',{},k.k.map(c=>h('button',{type:'button',title:LP.kann[c].t+` (${vor(c)} haben ihn erarbeitet)`,'aria-pressed':String(wahlK.has(c)),klick:e=>{wahlK.has(c)?wahlK.delete(c):wahlK.size<10?wahlK.add(c):toast('Höchstens 10 Kann-Sätze auf einmal.');e.currentTarget.setAttribute('aria-pressed',wahlK.has(c));mal();}},c))))),h('p',{},knopf),haupt('Check starten',async()=>{ if(!wahlK.size)return toast('Wähle mindestens einen Kann-Satz.'); try{const r=await ruf('lCheckStart',{items:N.klassenItems([...wahlK],Date.now()%1e9,proS)});chk={...r.check,an:true,a:[]};D.cfg.check=r.check;ckMerken(r.check);checkLive();}catch(e){} })); mal(); frueher(alt); };
// Frühere Checks: Der Server nennt alle aus dem Blatt „Checks“. Kennt er die Aktion noch nicht, gilt die Liste dieses Browsers.
const ckMerken=c=>{ if(!demo)merke('checks.'+kid,[{id:c.id,start:c.start||Date.now(),items:c.items},...lies('checks.'+kid,[]).filter(x=>x.id!==c.id)].slice(0,40)); };
const wann=t=>new Date(t).toLocaleString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+' Uhr';
const frueher=async box=>{ const fuer=kid; leeren(box).append(h('p.klein',{},'Frühere Checks werden geladen …')); let nur=false,l=[]; try{l=(await (demo?demoRuf('lChecks',{}):Z.ruf('lChecks',{token:tok,klasse:kid}))).checks;}catch(e){nur=true;} if(fuer!==kid)return;
 const m={}; if(!demo)lies('checks.'+kid,[]).forEach(c=>m[c.id]=c); l.forEach(c=>m[c.id]=c); const a=Object.values(m).filter(c=>c.items.length).sort((x,y)=>y.start-x.start); if(!a.length)return void leeren(box);
 const zeile=c=>h('li',{},h('span.kt',{},h('b',{},wann(c.start)),h('small',{},[...new Set(c.items.map(i=>N.item(i)?.k).filter(Boolean))].join(', ')+' · '+anz(c.items.length,'Frage','Fragen')+(c.n===undefined?'':c.n?` · ${anz(c.n,'Person','Personen')} · ${c.z?Math.round(100*c.r/c.z):0} % richtig`:' · niemand hat mitgemacht'))),neben('Ergebnis ansehen',async()=>{try{const r=await ruf('lCheckStand',{id:c.id});if(ort!=='check'||fuer!==kid)return;chk={id:c.id,start:c.start,items:c.items,a:r.antworten,an:false,alt:true};checkLive();scrollTo(0,0);}catch(e){}}));
 leeren(box).append(h('section.karte',{'data-w':'frueher'},h('h2',{},'Frühere Klassen-Checks'),h('ul.zl',{},a.slice(0,3).map(zeile)),a.length>3&&h('details',{},h('summary',{},`Alle weiteren (${a.length-3})`),h('ul.zl',{},a.slice(3).map(zeile))),nur&&h('p.klein',{},'Hier stehen nur Checks, die du in diesem Browser gestartet hast.'))); };
// Ergebnis pro Person: eine Zeile je Person, eine Spalte je Frage
const ckPersonen=()=>{ const da=D.klasse.filter(s=>chk.a.some(a=>a.k===s.kennung)).sort((a,b)=>nm(a.kennung).localeCompare(nm(b.kennung),'de')),weg=D.klasse.filter(s=>!da.includes(s)); const feld=(s,id)=>{ const a=chk.a.find(x=>x.k===s.kennung&&x.i===id),it=N.item(id); if(!a)return h('td',{},h('span.z.offen',{title:'keine Antwort'},'–')); const e=a.r===1?'richtig':a.r===2?'fast richtig':'noch nicht richtig'; return h('td',{},h('button.z',{type:'button',kl:a.r===1?'fertig':a.r===2?'arbeit':'wackelt','aria-label':`${nm(s.kennung)}, ${it.k}: ${e}`,title:e,klick:()=>fenster(`${nm(s.kennung)}: ${it.k}`,[h('p',{},it.t==='duell'?`Jesko: „${it.tim}“`:(it.f?it.f+' ':'')+(it.q||'')),h('p',{},h('b',{},'Antwort: '),a.x||'nicht gespeichert',` (${e})`),a.g&&LP.tags[a.g]&&h('p.klein',{},'Verwechslung: '+LP.tags[a.g].n)],[['Schließen',0,'haupt']])},a.r===1?'✓':a.r===2?'◐':'✗')); };
 return [da.length?h('div.gitter',{},h('table',{},h('thead',{},h('tr',{},h('th',{scope:'col'},'Person'),chk.items.map((id,i)=>h('th',{scope:'col',title:LP.kann[N.item(id).k].t},`${i+1}.`,h('span.mini',{},N.item(id).k))),h('th',{scope:'col'},'richtig'))),h('tbody',{},da.map(s=>h('tr',{},h('th',{scope:'row'},h('button.name',{type:'button',klick:()=>einzel(s.kennung)},nm(s.kennung))),chk.items.map(id=>feld(s,id)),h('td.cks',{},`${chk.a.filter(a=>a.k===s.kennung&&a.r===1).length} von ${chk.items.length}`)))))):h('p',{},'Noch keine Antworten.'),da.length>0&&weg.length>0&&h('p.klein',{},'Nicht mitgemacht: '+weg.map(s=>nm(s.kennung)).join(', '))]; };
let tick=null; const checkLive=()=>{ clearTimeout(tick); const zeig=()=>{ const n=new Set(chk.a.map(a=>a.k)).size; const offen=new Set([...document.querySelectorAll('.frageb[open]')].map(x=>x.dataset.i)),po=document.querySelector('.ckp')?.open??!!chk.alt; seite('check',h('h1',{},chk.an?'Klassen-Check läuft':chk.alt?'Klassen-Check vom '+wann(chk.start):'Ergebnis des Klassen-Checks'),h('p',{},h('span.gz',{},n),` von ${D.klasse.length} ${chk.an?'machen mit':'haben mitgemacht'}. `,chk.an&&'Auf der Startseite erscheint bei allen der Knopf „Mitmachen“, das dauert bis zu 25 Sekunden.'),h('section.karte',{},chk.items.map((id,i)=>{ const it=N.item(id),a=chk.a.filter(x=>x.i===id),r=a.filter(x=>x.r===1).length,p=a.length?Math.round(100*r/a.length):0,g={}; a.filter(x=>!x.r&&x.g).forEach(x=>g[x.g]=(g[x.g]||0)+1); const top=Object.keys(g).sort((x,y)=>g[y]-g[x])[0]; const aw={};a.forEach(x=>x.x&&(aw[x.x]=(aw[x.x]||0)+1)); return h('details.frageb',{'data-i':id,open:offen.has(id)},h('summary',{},h('b',{},`${i+1}. ${it.k}: `),it.t==='duell'?`Jesko: „${it.tim}“`:(it.q),h('div.stapel',{role:'img','aria-label':`${r} richtig, ${a.length-r} nicht richtig`},a.length>0&&[h('i',{stil:{width:p+'%'}}),h('i.nf',{stil:{width:100-p+'%'}})]),h('span.klein',{},a.length?`${r} richtig (blau), ${a.length-r} noch nicht (gelb)`:'noch keine Antworten')),it.f&&h('p',{},it.f),h('ul',{},Object.entries(aw).sort((x,y)=>y[1]-x[1]).slice(0,6).map(([t,z])=>h('li',{},`${z}× ${t}`))),h('p',{},h('b',{},'Lösung: '),it.o?it.o[0]:it.g?(it.st?'Stimmt. ':'Stimmt nicht. ')+it.g[0]:it.seg?it.seg[it.x]:'',' ',it.e),top&&p<70&&h('p.hinweis',{},h('b',{},'Impuls: '),LP.tags[top].i)); })),h('details.karte.ckp',{open:po},h('summary',{},h('b',{},'Ergebnis pro Person')),h('p.klein',{},'Nur für dich gedacht: Blende das nicht am Display ein. Tippe ein Feld an, um die Antwort zu sehen.'),ckPersonen()),chk.an?neben('Check beenden',async()=>{try{await ruf('lCheckStopp');chk.an=false;D.cfg.check=null;zeig();}catch(e){}}):h('div.knopfreihe',{},haupt(chk.alt?'Zurück zu allen Checks':'Neuer Check',()=>{chk=null;check();}))); };
 const hol=async()=>{ if(ort!=='check'||!chk||!chk.an)return; try{const r=await ruf('lCheckStand',{id:chk.id});if(ort!=='check'||!chk)return;chk.a=r.antworten;if(!r.check||r.check.id!==chk.id||r.check.bis<Date.now()){chk.an=false;D.cfg.check=null;}zeig();}catch(e){} if(chk&&chk.an)tick=setTimeout(hol,4000); }; zeig(); hol(); };

// ---------- Input: alle 14 Teile ansehen und groß zeigen
const inputs=()=>seite('inputs',h('h1',{},'Input-Teile'),h('p',{},'Jeder Teil kommt im Lernweg einmal vor der ersten passenden Station. Danach können ihn die Lernenden bei jeder Aufgabe wieder öffnen. Was ihr im Unterricht schon behandelt habt, wird nicht aufgezwungen, bleibt aber zum Nachlesen da.'),
 h('ul.zl',{},LP.inputs.map(i=>{ const x=D.klasse.map(p=>p.stand.inp?.[i.id]).filter(Boolean),ab=x.filter(y=>y.ab).length,warm=i.k.every(c=>N.WARM.has(c)); return h('li',{},h('span.kt',{},h('b',{},i.k.join(', ')+' '),i.t,h('small',{},`etwa ${i.min} Minuten · ${warm?'schon im Unterricht behandelt':`${x.length-ab} von ${D.klasse.length} gelesen`+(ab?`, ${ab} übersprungen`:'')}`)),neben('Ansehen und groß zeigen',()=>inputGross(i))); })));
const inputGross=i=>{ seite('inputs',h('div.gross3.inputg',{},h('button.link',{type:'button',klick:inputs},'‹ Alle Input-Teile'),h('div.info',{},LP.input.voll(i,{gross:1})))); scrollTo(0,0); };
// ---------- Lernszenarien: Abstimmung vorher und nachher, Begründungen, Einsatz im Unterricht
const BU='ABCD'; const stimmen=(s,f)=>{ const z=s.v.map(()=>0); D.klasse.forEach(p=>{const v=N.szVon(p.stand,s.id)[f]; if(z[v]!==undefined)z[v]++;}); return z; };
const stimmBild=(s,f,zeigR)=>{ const z=stimmen(s,f),n=z.reduce((a,b)=>a+b,0); return h('div.stimmen',{},N.szFolge(s).map((i,j)=>h('div.stimme',{kl:zeigR&&i===0?'ja':''},h('span',{},h('b',{},BU[j]+' '),s.v[i],zeigR&&i===0?' ✓':''),h('span.vb',{'aria-hidden':'true'},h('i',{stil:{width:(n?100*z[i]/n:0)+'%'}})),h('b',{},z[i])))); };
const SI=LP.lernsicht({seite,haupt,neben,nm,D:()=>D,einzel:k=>einzel(k,'ls'),zurueck:()=>szenarien()});
const szenarien=()=>seite('szenarien',h('h1',{},'Lernsituationen und Lernszenarien der '+D.cfg.name),SI.karte(),h('h2',{},'Lernszenarien'),h('p',{},'Neun Fälle, nah an euren Unterrichtsmaterialien. Sie kommen im Lernweg von selbst: zuerst der Fall mit einer spontanen Abstimmung, nach den passenden Stationen das Gespräch mit verteilten Rollen. Danach schreiben die Lernenden ihr Ergebnis und entscheiden noch einmal.'),h('p.klein',{},'Wer schon fertig ist, spielt mit jemandem, der noch an den Stationen sitzt: Rolle B braucht kein Vorwissen. Wer allein oder zu Hause arbeitet, spricht mit der Seite. In fünf Fällen (🤖) kann eine KI die Gegenseite spielen, wenn du das unter „Einstellungen“ einschaltest. „Der Stapel am Montagmorgen“ kommt nicht mehr von selbst, weil die Lernsituation dieselben Kann-Sätze enthält. Im Kapitel bleibt er als freiwillige Übung. Du willst einen Fall mit allen zugleich starten? Zeige ihn auf dem Prowise. Die Klasse öffnet ihn im passenden Kapitel.'),
 LP.szen.map(s=>{ const xs=D.klasse.map(p=>[p,N.szVon(p.stand,s.id)]),v=xs.filter(([,x])=>x.v1!==undefined).length,f=xs.filter(([,x])=>x.e); const zus=f.filter(([,x])=>x.m!=='a').length,alle=s.sch,feh=alle.map((it,i)=>[xs.filter(([,x])=>x.r?.[i]===0).length,i]).sort((a,b)=>b[0]-a[0])[0],tx=xs.filter(([,x])=>x.t);
  return h('details.karte.frageb2',{'data-s':s.id},h('summary',{},h('b',{},s.t+(s.ki?' 🤖':'')),h('small',{},` ${LP.kapitel[s.kap].n} · ${s.k.join(', ')} · etwa ${s.min} Minuten · ${v} abgestimmt, ${f.length} gelöst${f.length?`, davon ${zus} mit anderen oder der KI`:''}`)),h('p.klein',{},'Passt zu: '+s.zu),LP.ui.film(s.film),s.sit.map(y=>h('p',{},LP.ui.md(y))),h('p',{},h('b',{},s.frage)),
   h('div.spalten',{},h('div',{},h('h3',{},'Bauchgefühl'),stimmBild(s,'v1',true)),h('div',{},h('h3',{},'Nach dem Gespräch'),stimmBild(s,'v2',true))),feh[0]>0&&h('p.hinweis',{},h('b',{},`Häufigster Stolperstein (${feh[0]}×): `),alle[feh[1]].k+': '+(alle[feh[1]].q||'„'+alle[feh[1]].tim+'“')),
   h('p',{},h('b',{},'Lösung: '),s.loes),h('p',{},h('b',{},'So kannst du ihn einsetzen: '),s.l),h('details',{},h('summary',{},'Rollen, Einwände und Wendung'),rollen(s),s.ein.map((e,i)=>h('div',{},h('p',{},h('b',{},`Runde ${i+1}: `),'„'+e.t+'“'),h('p.klein',{},'Mögliche Antwort: '+e.b))),h('p',{},h('b',{},'Wendung: '),s.wend[0]+' '+s.wend[1]),h('p.klein',{},'Überlegung: '+s.wend[2])),s.ki&&h('details',{},h('summary',{},'🤖 KI-Gespräch: Auftrag und Ziele'),h('p',{},h('b',{},s.ki.n+': '),s.ki.a),h('ul',{},[...s.ki.z,'Bleib höflich und sachlich.'].map(z=>h('li',{},z))),h('p.klein',{},'Erster Satz je Laune: '+Object.entries(LP.launen).map(([l,x])=>x[1]+' „'+s.ki.s[l]+'“').join(' · '))),h('details',{},h('summary',{},'Freiwillige Fragen zum Fall und Musterantwort'),h('ol',{},s.sch.map(it=>h('li',{},h('b',{},it.k+': '),it.f?[LP.ui.md(it.f),' ']:'',it.q||'Jesko: „'+it.tim+'“ ',h('p.klein',{},'Lösung: '+szLoes(it)+' '+it.e))),h('li',{},h('b',{},s.text.k+': '),s.text.q,h('p.klein',{},'Muster: '+s.text.muster)))),tx.length>0&&h('details',{},h('summary',{},'Ergebnisse der Klasse ('+tx.length+')'),h('ul.zl',{},tx.map(([p,x])=>h('li',{},h('span.kt',{},h('button.name',{type:'button',klick:()=>einzel(p.kennung)},nm(p.kennung)),h('p',{},'„'+x.t+'“')))))),
   haupt('Auf dem Prowise zeigen',()=>gross(s))); }));
const rollen=s=>h('ul.rollen',{},[['A',s.ro.a],['B',s.ro.b],['C',['Beobachtung',s.ro.c]]].map(([b,r])=>h('li',{},h('b',{},b+' · '+r[0]+': '),r[1])));
const S0=x=>Array.isArray(x)?x[0]:x,szLoes=it=>it.t==='wahl'?it.o[0]:it.t==='multi'?it.o.filter(x=>!Array.isArray(x)).join('; ')+'.':it.t==='korb'?it.x.map(x=>x[0]+' = '+it.b[x[1]]).join('; ')+'.':it.t==='paare'?it.p.map(p=>p.join(' = ')).join('; ')+'.':it.t==='reihe'?it.r.join(', dann ')+'.':it.t==='zahl'?N.euro(Math.round(it.z*100))+' '+it.einheit+'.':it.t==='duell'?(it.st?'Stimmt. ':'Stimmt nicht. ')+S0(it.g[0]):'';
// Große Ansicht für die Klasse: Fall, Frage, Abstimmung und Lösung nacheinander aufdecken
let grossS=null,zg={}; const gross=(s,o)=>{ if(s!==grossS||!o)zg={}; grossS=s; Object.assign(zg,o||{}); const n=D.klasse.filter(p=>N.szVon(p.stand,s.id).v1!==undefined).length;
 seite('gross',h('div.gross3',{},h('p.ober',{},'Lernszenario · '+LP.kapitel[s.kap].n),h('h1',{},s.t),!Object.values(zg).some(Boolean)&&LP.ui.film(s.film),s.sit.map(y=>h('p',{},LP.ui.md(y))),h('h2',{},s.frage),zg.vor?[h('h3',{},'Bauchgefühl ('+n+' Stimmen)'),stimmBild(s,'v1',zg.loes)]:h('ol.abc',{type:'A'},N.szFolge(s).map(i=>h('li',{},s.v[i]))),zg.rol&&[h('h3',{},'Rollen'),rollen(s)],zg.rd&&[h('h3',{},'Runde '+zg.rd+' von '+s.ein.length+': B sagt'),h('p.blase',{},'„'+s.ein[zg.rd-1].t+'“')],zg.we&&[h('h3',{},'Wendung'),h('p',{},s.wend[0]),h('p',{},h('b',{},s.wend[1]))],zg.nach&&[h('h3',{},'Nach dem Gespräch'),stimmBild(s,'v2',zg.loes)],zg.loes&&[h('p',{},h('b',{},'Lösung: '),s.loes),h('p.merke',{},'💡 ',s.merke)]),
 h('div.knopfreihe.grossk',{},neben('‹ Alle Fälle',szenarien),neben(zg.vor?'Abstimmung ausblenden':'Abstimmung zeigen',()=>gross(s,{vor:!zg.vor})),neben(zg.rol?'Rollen ausblenden':'Rollen zeigen',()=>gross(s,{rol:!zg.rol})),neben(!zg.rd?'Gespräch: Runde 1':zg.rd<s.ein.length?'Gespräch: Runde '+(zg.rd+1):'Gespräch beenden',()=>gross(s,{rd:((zg.rd||0)+1)%(s.ein.length+1),rol:false})),neben(zg.we?'Wendung ausblenden':'Wendung zeigen',()=>gross(s,{we:!zg.we})),neben(zg.nach?'Zweite Abstimmung ausblenden':'Zweite Abstimmung zeigen',()=>gross(s,{nach:!zg.nach})),neben(zg.loes?'Lösung ausblenden':'Lösung zeigen',()=>gross(s,{loes:!zg.loes})),neben('Stimmen neu laden',async()=>{try{await laden();gross(s,{});}catch(e){}}),h('span.klein',{},n+' von '+D.klasse.length+' haben abgestimmt'))); if(!o)scrollTo(0,0); };

// ---------- Steuerung
const LINK='https://roshanmutaliph.github.io/denkhappen-lf3/lernpfad/'; const zugang=()=>h('div',{},h('p',{},'Link: ',h('a',{href:LINK},LINK)),h('p',{},'Klassencode: ',h('code',{},D.cfg.code)),h('img.qr',{src:'qr.svg',alt:'QR-Code zum Lernpfad'}),h('p',{},neben('Einladung kopieren',()=>navigator.clipboard.writeText(`Lernpfad LF 3 für die ${D.cfg.name}: ${LINK}\nBeim ersten Mal „Neu hier“ wählen. Klassencode: ${D.cfg.code}\nNimm deine Kennung und denk dir eine PIN mit 6 Ziffern aus.`).then(()=>toast('Kopiert.'),()=>toast('Kopieren hat nicht geklappt.')))));
const setz=async(c,t)=>{try{const r=await ruf('lCfg',{cfg:c});D.cfg=r.cfg;N.setzeCfg(r.cfg);toast(t||'Gespeichert.');return true;}catch(e){return false;}};
// Welche Karten offen sind, bleibt beim Neuzeichnen erhalten
const stOffen=new Set(),kl=(t,stand,...x)=>h('details.karte.mehrk',{open:stOffen.has(t),on:{toggle:e=>{e.currentTarget.open?stOffen.add(t):stOffen.delete(t);}}},h('summary',{},h('b',{},t),h('small',{},stand)),x);
const steuerung=()=>{ const c=D.cfg; const nt=h('textarea',{rows:6,placeholder:'07AB; Vorname Nachname','aria-label':'Namen zu Kennungen'}); nt.value=Object.entries(namen()).map(([k,v])=>k+'; '+v).join('\n'); const key=h('input',{type:'password',autocomplete:'off',placeholder:c.ki.key?'Schlüssel ist hinterlegt':'sk-ant-…'}),kib=h('div',{role:'status'});
 const kz=(i)=>{ const v=c.kap[i]||'',art=/^\d/.test(v)?'datum':v||'auto'; const dt=h('input',{type:'date',value:art==='datum'?v:'','aria-label':'Datum für '+LP.kapitel[i].n,hidden:art!=='datum',on:{change:e=>e.target.value&&setz({kap:{...D.cfg.kap,[i]:e.target.value}})}}); return h('div.zk',{},h('span',{},LP.kapitel[i].n),h('select',{'aria-label':'Freigabe '+LP.kapitel[i].n,on:{change:e=>{const w=e.target.value;dt.hidden=w!=='datum';if(w==='datum')return dt.focus();const k={...D.cfg.kap};w==='auto'?delete k[i]:k[i]=w;setz({kap:k});}}},[['auto','nach und nach'],['auf','jetzt offen'],['zu','geschlossen'],['datum','ab Datum']].map(([w,t])=>h('option',{value:w,selected:w===art},t))),dt); };
 seite('steuerung',h('h1',{},'Einstellungen für die '+c.name),h('div.steu',{},kl('Zugang für die Klasse','Code '+c.code+(c.reg?', neue Konten möglich':', neue Konten gesperrt'),zugang(),h('label',{},h('input',{type:'checkbox',checked:c.reg,on:{change:e=>setz({reg:e.target.checked},e.target.checked?'Neue Konten sind möglich.':'Neue Konten sind gesperrt.')}}),' Neue Konten erlauben'),h('p.klein',{},'Schalte das aus, sobald alle angemeldet sind.'),neben('Klassencode ändern',async()=>{const i=h('input',{type:'text',maxlength:20,value:c.code});if(await fenster('Klassencode ändern',[h('p',{},'Der alte Code gilt dann nicht mehr. Wer schon ein Konto hat, merkt davon nichts.'),h('label.feld',{},'Neuer Klassencode',i)],[['Abbrechen'],['Speichern',1,'haupt']])&&await setz({code:i.value}))steuerung();})),
 kl('Klassenarbeit und Tempo','am '+datum(c.ka)+', behandelt bis '+(c.warm||'A13'),h('label',{},'Termin',h('input',{type:'date',value:c.ka,on:{change:e=>e.target.value&&setz({ka:e.target.value})}})),h('label',{},'Mindestziel pro Tag (neue Kann-Sätze)',h('select',{on:{change:e=>setz({min:+e.target.value})}},[1,2,3,4].map(n=>h('option',{value:n,selected:n===c.min},n)))),h('p.klein',{},'Reicht das bis zum Termin nicht, erhöht die Seite das Ziel an Unterrichtstagen von selbst auf bis zu 10. Unterricht: '+Object.entries(N.stunden(c.name)).map(([i,n])=>['','Montag','Dienstag','Mittwoch','Donnerstag','Freitag'][i]+' '+n+' Stunden').join(', ')+'.'),h('label',{},'Im Unterricht schon behandelt bis',h('select',{on:{change:e=>setz({warm:e.target.value})}},N.folge.slice(12).map(k=>h('option',{value:k,selected:k===(c.warm||'A13')},k)))),h('p.klein',{},'Alles bis hierhin wird nur kurz wiederholt: eine richtige Aufgabe je Kann-Satz genügt. Alles danach wird gründlich geübt.'),h('h3',{},'Kapitel freigeben'),h('p.klein',{},'„Nach und nach“ heißt: Es öffnet sich, wenn das Kapitel davor geschafft ist. Kapitel mit kurzer Wiederholung sind gleich offen.'),[1,2,3,4,5,6,7].map(kz)),
 kl('Kernweg: Was ist freiwillig?',[...N.FREI].join(', ')||'kein Kernweg',h('p.klein',{},'Tippe an, was auf dem Kernweg freiwillig sein soll. Die Lernenden sehen die Liste, den Grund für den Vorschlag und den Hinweis, dass auch diese Kann-Sätze in der Klassenarbeit vorkommen können. Den Weg wählt jede Person selbst.'),h('div.wahlk',{'data-w':'frei'},N.codes.filter(k=>!N.WARM.has(k)).map(k=>h('button',{type:'button',title:LP.kann[k].t,'aria-label':k+' '+LP.kann[k].t,'aria-pressed':String(N.FREI.has(k)),klick:async e=>{const b=e.currentTarget,f=new Set(N.FREI);f.has(k)?f.delete(k):f.add(k);b.disabled=true;if(await setz({frei:N.codes.filter(c=>f.has(c))},f.has(k)?k+' ist auf dem Kernweg freiwillig.':k+' gehört jetzt zum Kernweg.'))b.setAttribute('aria-pressed',String(N.FREI.has(k)));b.disabled=false;}},k))),h('p.klein',{},'Lernszenarien sind auf dem Kernweg immer freiwillig. Ist nichts ausgewählt, gibt es keinen Kernweg.'),neben('Vorschlag wiederherstellen',async()=>{if(await setz({frei:N.FREI_STD}))steuerung();})),
 kl('Namen (nur in diesem Browser)',Object.keys(namen()).length+' Namen eingetragen',h('p.klein',{},'Eine Zeile je Person: Kennung; Name. Die Namen werden nicht an den Server geschickt.'),nt,neben('Namen merken',()=>{const o={};let f=0;nt.value.split('\n').forEach(z=>{const m=z.trim().match(/^([0-9]{2}[A-Za-zÄÖÜäöü]{2})\s*[;,\t ]\s*(.+)$/);if(m)o[m[1].toUpperCase()]=m[2].trim();else if(z.trim())f++;});if(demo)demoNamen=o;else merke('namen.'+D.cfg.id,o);toast(f?`${f} Zeilen waren nicht lesbar.`:'Gemerkt.');})),
 kl('KI-Rückmeldung (freiwillig, gilt für alle Klassen)',c.ki.an?'eingeschaltet':c.ki.key?'ausgeschaltet, Schlüssel ist hinterlegt':'ausgeschaltet',h('p.klein',{},'Ohne KI prüft die Seite Freitexte mit festen Regeln. Mit KI gibt Claude eine genauere Rückmeldung. Gesendet wird nur der Text, ohne Kennung. Höchstens 25 Rückmeldungen pro Person und 400 insgesamt am Tag. Der Verbrauch wird über dein Konto in der Claude Console abgerechnet. Kläre vorher mit der Schule, ob das erlaubt ist.'),h('label',{},'API-Schlüssel aus der Claude Console',key),h('div.knopfreihe',{},neben('Schlüssel speichern',async()=>{try{const r=await ruf('lKey',{key:key.value});D.cfg=r.cfg;toast(key.value?'Schlüssel gespeichert.':'Schlüssel gelöscht.');steuerung();}catch(e){}}),c.ki.key&&neben('Testen',async()=>{leeren(kib).append('Die KI antwortet …');try{const r=await ruf('lKiTest');leeren(kib).append(h('p.kibox',{},'✓ Verbindung steht. Beispiel: '+r.probe.rueckmeldung));}catch(e){leeren(kib).append(h('p.fehler',{},e.fehler||'Der Test hat nicht geklappt.'));}})),kib,...[['modell','Modell für Mails und offene Antworten',c.ki.modell],['gmodell','Modell für KI-Gespräche',c.ki.gmodell||'claude-sonnet-5-6']].map(([f,l,w])=>h('label',{},l,h('select',{on:{change:e=>setz({ki:{[f]:e.target.value}})}},[['claude-opus-5-6','Claude Opus 5.6 (am genauesten)'],['claude-sonnet-5-6','Claude Sonnet 5.6'],['claude-haiku-5-5','Claude Haiku 5.5 (am günstigsten)']].map(([v,t])=>h('option',{value:v,selected:v===w},t))))),h('label',{},h('input',{type:'checkbox',checked:c.ki.an,on:{change:e=>{if(e.target.checked&&!D.cfg.ki.key){e.target.checked=false;return toast('Hinterlege zuerst einen Schlüssel.');}setz({ki:{an:e.target.checked}});}}}),' KI einschalten'),h('label',{},h('input',{type:'checkbox',checked:c.ki.ges!==false,on:{change:e=>setz({ki:{ges:e.target.checked}})}}),' KI-Gespräche in fünf Lernszenarien erlauben (nur wenn die KI eingeschaltet ist)'),h('p.klein',{},'Die KI spielt zum Beispiel einen Kunden. Je Gespräch schreiben die Lernenden höchstens 8 Antworten. Am Tag sind es höchstens 40 Anfragen pro Person und 1.200 insgesamt.')),
 kl('Klassen',c.name+' ist gewählt',h('p.klein',{},'Jede Klasse hat einen eigenen Klassencode, Termin und eigene Kapitelfreigaben. Oben auf der Seite wechselst du die Klasse.'),h('ul.zl',{},(D.klassen||[]).map(k=>h('li',{},h('span.kt',{},h('b',{},k.name),h('small',{},k.n===1?'1 Konto':k.n+' Konten')),k.id===c.id?h('span.klein',{},'gerade gewählt'):neben('Öffnen',()=>wechsle(k.id))))),h('div.knopfreihe',{},neben('Neue Klasse',async()=>{const i=h('input',{type:'text',maxlength:20});if(await fenster('Neue Klasse',h('label.feld',{},'Name, zum Beispiel AKT26C',i),[['Abbrechen'],['Anlegen',1,'haupt']]))try{const r=await ruf('lKlasseNeu',{name:i.value});await wechsle(r.id);toast('Die Klasse ist angelegt. Prüfe Termin und Kapitel.');}catch(e){}}),neben('Umbenennen',async()=>{const i=h('input',{type:'text',maxlength:20,value:c.name});if(await fenster('Klasse umbenennen',h('label.feld',{},'Neuer Name',i),[['Abbrechen'],['Speichern',1,'haupt']])&&await setz({name:i.value})){await laden();steuerung();}}),(D.klassen||[]).length>1&&!D.klasse.length&&neben('Klasse löschen',async()=>{if(await fenster('Klasse löschen',h('p',{},c.name+' hat keine Konten und wird gelöscht.'),[['Abbrechen',0,'haupt'],['Löschen',1]]))try{await ruf('lKlasseWeg');await wechsle('');}catch(e){}},'gefahr'))),
 kl('Passwort und Daten','Passwort ändern, CSV, Konten löschen',h('div.knopfreihe',{},neben('Passwort ändern',async()=>{const a=h('input',{type:'password',autocomplete:'current-password'}),b=h('input',{type:'password',autocomplete:'new-password'});if(await fenster('Passwort ändern',[h('label.feld',{},'Altes Passwort',a),h('label.feld',{},'Neues Passwort (mindestens 4 Zeichen)',b)],[['Abbrechen'],['Ändern',1,'haupt']]))try{const r=await ruf('lPasswort',{alt:a.value,pw:b.value});merke('geraet',r.geraet);setTok(r.token);toast('Das Passwort ist geändert.');}catch(e){}}),neben('Kann-Liste als CSV',csv),neben('Alle Konten der '+c.name+' löschen',async()=>{const i=h('input',{type:'text'});if(await fenster('Alles löschen',[h('p',{},'Alle Konten, Lernstände und Antworten der '+c.name+' werden endgültig gelöscht. Tippe zur Sicherheit: ALLES LÖSCHEN'),i],[['Abbrechen',0,'haupt'],['Endgültig löschen',1]])){if(i.value.trim()!=='ALLES LÖSCHEN')return toast('Nichts gelöscht. Der Text war nicht richtig.');try{await ruf('lLoeschen',{alle:'ALLES LÖSCHEN'});await laden();uebersicht();}catch(e){}}},'gefahr')),h('p.klein',{},'Einzelne Antworten werden nach 120 Tagen gelöscht. Lösche am Ende des Lernfelds alle Konten.')))); };

// ---------- Erfundene Klasse zum Ausprobieren
const demoStart=async()=>{ demo=true; kid='demo'; await laden(); uebersicht(); };
const demoKlasse=()=>{ const r=N.rng(29),V=['Arvo','Birk','Cosima','Dorin','Edda','Fjell','Gesa','Hjalmar','Ilvy','Jorunn','Kasimir','Liva','Marit','Nanouk','Oskari','Pelle','Rurik','Svenja']; return V.map((v,i)=>{ const k=String(i+1).padStart(2,'0')+v.slice(0,2).toUpperCase(); demoNamen[k]=v; let st=N.neu(); const er=[],r2=N.rng(500+i),kann=.45+r()*.5,fleiss=.3+r()*.7; for(let t=9;t>=0;t--){ if(r()>fleiss)continue; if(t<6&&kann<.62&&!st.weg)st.weg={a:'kern',seit:N.tag(new Date(Date.now()-t*864e5)),ts:1}; const j=new Date(Date.now()-t*864e5),d=N.tag(j); let c,n=0; while(n++<12+fleiss*25){ const p=N.plan(st,{},d); c=p.muss[0]||p.stationen[0]; if(!c)break; const it=N.naechste(st,c,{},r); let sch; const ok=r()<kann-(it.s-1)*.08; const tg=[...N.tagsVon(it)]; N.buche(st,it,ok?'ok':'nein',{tag:tg[Math.floor(r()*r()*tg.length)],sicher:r()<.4,schnell:sch=i%8===4&&r()<.38},j); { const a={t:+j-9e6+n*7e4,i:it.id,r:ok?1:0,m:p.muss.length?'wdh':'loop',d:sch?2:Math.round(12+r2()*50*it.s)}; if(sch)a.z=1; if(!ok){ const w=(it.t==='wahl'?it.o:it.t==='duell'?it.g:[]).slice(1).filter(Array.isArray),x=w[Math.floor(r2()*w.length)]; if(x)a.a=String(x[0]); a.g=x?.[1]||tg[0]||''; } if(it.t==='text')a.x=ok?it.muster:'Weil das im Vertrag so steht und der Kunde damit einverstanden ist.'; er.push(a); } if(p.muss.length)N.whPlus(st,40,d); } } st.sz={}; st.mr={}; for(let m=1;m<7;m++)if(N.mxOffen(st,m)&&r2()<.7)st.mr[m]={e:N.tag(),n:4,r:2+Math.floor(r2()*2.99),ts:1}; st.ln={}; N.codes.filter(c=>N.fertig(N.von(st,c))).slice(0,6).forEach(c=>{st.ln[c]={g:r2()<.7?1:0,d:N.tag(),ts:1};}); LP.szen.forEach((s,j)=>{ if(r()>fleiss*(1-j*.09))return; const x={v1:Math.floor(r()*r()*3+.5)%3,ts:st.ts}; if(r()<kann)Object.assign(x,{v2:r()<kann+.2?0:1,e:st.tage[st.tage.length-1]||N.tag(),...(s=>s.ki&&r()<.5?{m:'k',l:'nkm'[Math.floor(r()*3)],kz:[1,r()<.7?1:0,r()<.7?1:0,1],kf:'Das Wichtigste hast du richtig erklärt. Du bist ruhig geblieben.'}:{m:'ppga'[Math.floor(r()*4)]})(s),p:4,r:s.sch.map(()=>r()<kann+.1?1:0),t:r()<.5?s.text.muster:''}); st.sz[s.id]=x; }); if(r()<fleiss*.7)st.ls=SI.demo(r,st.tage[st.tage.length-1]||N.tag(),k); return {kennung:k,zuletzt:st.ts,lk:{},ev:er,stand:st}; }); };
let demoD=null; const demoCks=()=>{ if(demoD.cks)return; const r=N.rng(7),items=N.klassenItems(['A14','A20','B1'],7,1),a=[]; demoD.klasse.slice(0,16).forEach(s=>items.forEach(i=>{const it=N.item(i),ok=r()<.65,o=(it.o||it.g||[]).filter(Array.isArray),w=o[Math.floor(r()*o.length)];a.push({k:s.kennung,i,r:ok?1:0,g:ok?'':(w?.[1]||it.tag||''),x:ok?(it.o||it.g||[''])[0]:(w?.[0]||'')});})); demoD.cks=[{id:'demo0',start:Date.now()-3*864e5,items,a}]; }; const demoRuf=async(a,x)=>{ demoD||={cfg:{id:'demo',name:'Beispielklasse',code:'LF3-BEISP',reg:true,ka:'2027-01-20',min:2,kap:{},check:null,ki:{an:false,key:false,modell:'claude-opus-5-6'}},klasse:demoKlasse()}; const C=demoD.cfg; switch(a){ case 'lAlles':return {cfg:C,klasse:demoD.klasse.map(s=>({...s}))}; case 'lEingriff':{const s=demoD.klasse.find(s=>s.kennung===x.kennung);s.lk={...s.lk,[x.k]:{a:x.a,ts:Date.now()}};return {lk:{[x.kennung]:s.lk}};} case 'lCfg':Object.assign(C,x.cfg.ki?{}:x.cfg);return {cfg:C}; case 'lDetail':return {ereignisse:demoD.klasse.find(s=>s.kennung===x.kennung)?.ev||[],checks:[]}; case 'lChecks':demoCks();return {checks:demoD.cks.map(({a,...c})=>({...c,n:new Set(a.map(y=>y.k)).size,z:a.length,r:a.filter(y=>y.r===1).length}))}; case 'lCheckStart':demoCks();C.check={id:'demo'+demoD.cks.length,items:x.items,seed:1,start:Date.now(),bis:Date.now()+9e6};demoD.a=[];demoD.cks.unshift({id:C.check.id,start:C.check.start,items:x.items,a:demoD.a});return {check:C.check}; case 'lCheckStopp':C.check=null;return {}; case 'lCheckStand':{const cf=demoD.cks?.find(y=>y.id===x.id);if(cf&&C.check?.id!==x.id)return {check:C.check,antworten:cf.a.slice()};demoD.klasse.forEach(s=>{const i=demoD.a.filter(y=>y.k===s.kennung).length;if(i<C.check?.items.length&&Math.random()<.6){const it=N.item(C.check.items[i]),ok=Math.random()<.6,o=(it.o||it.g||[]).filter(Array.isArray),w=o[Math.floor(Math.random()*o.length)];demoD.a.push({k:s.kennung,i:it.id,r:ok?1:0,g:ok?'':(w?.[1]||it.tag||''),x:ok?(it.o||it.g||[''])[0]:(w?.[0]||'')});}});return {check:C.check,antworten:demoD.a.slice()};} default:toast('Im Beispiel geht das nicht.');throw {fehler:'Beispiel'}; } };

// Die Kann-Liste der Klasse hält sich selbst aktuell, solange sie offen ist
setInterval(async()=>{ if(ort!=='klasse'||!D||demo||document.visibilityState!=='visible'||document.querySelector('dialog[open]')||Date.now()-geladen<55000||document.activeElement?.tagName==='SELECT')return; geladen=Date.now(); try{const fuer=kid,r=await Z.ruf('lAlles',{token:tok,klasse:kid});if(ort!=='klasse'||fuer!==kid||document.querySelector('dialog[open]'))return;uebernimm(r);klasseHalten();}catch(e){} },15000);
$('#kwahl').addEventListener('change',e=>wechsle(e.target.value)); const SE={uebersicht,klasse,tage:tageSeite,foerdern,einzel:()=>einzel(offenK),check,inputs,szenarien,steuerung,gross:()=>gross(grossS,{})}; document.querySelectorAll('#kopf nav button').forEach(b=>b.addEventListener('click',()=>{ if(D){SE[b.dataset.o]();scrollTo(0,0);} })); $('#neuladen').addEventListener('click',async()=>{try{await laden();if(SE[ort]&&ort!=='steuerung'&&!(ort==='check'))SE[ort]();toast('Aktualisiert.');}catch(e){}}); $('#ab').addEventListener('click',()=>{setTok('');D=null;demo=false;kid=lies('klasse','');demoD=null;demoNamen={};alle=[];anmeldung();});
setInterval(async()=>{ if(!D||demo||document.visibilityState!=='visible'||document.querySelector('dialog')||!['uebersicht','klasse','tage'].includes(ort)||Date.now()-geladen<55e3)return; try{const o=ort;await laden();if(ort===o)o==='klasse'?klasseHalten():SE[o]();}catch(e){} },15000);
if(tok)laden().then(()=>location.hash==='#beispiel'?wechsle('demo'):uebersicht()).catch(()=>{ if(!D&&tok)anmeldung('Keine Verbindung. Versuche es noch einmal.'); });else if(location.hash==='#beispiel')demoStart(); else anmeldung();
})();
