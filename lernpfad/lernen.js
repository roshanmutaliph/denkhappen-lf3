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

// Mikrowelten: rechnen den rechtlichen oder kaufmännischen Zustand aus den Schaltern aus.
(function(){
const {h,md,leeren}=LP.ui, N=LP.kern; const S=LP.sims={};
const wahl=(name,opts,wert,f)=>h('fieldset.schalter',{},h('legend',{},name),h('div.segm',{},opts.map(([v,t])=>h('button',{type:'button','aria-pressed':String(v===wert),klick:()=>f(v)},t))));
const zeile=(l,w,kl)=>h('div.zst',{kl},h('span',{},l),h('b',{},w));

// ---- Vertragswerkstatt
S.vertrag={titel:'Vertragswerkstatt',start:()=>({a:'bind',b:'gleich',c:'nichts',l:'nein',z:'nein'}),
 rechne:s=>{ let v=false,durch='',best='–'; const bind=s.a==='bind';
  if(s.b==='keine'){best='keine Bestellung';}
  else if(bind&&s.b==='gleich'){best='Annahme';v=true;durch='die Bestellung (Annahme)';}
  else {best='Antrag'; if(s.c==='best'){v=true;durch='die Auftragsbestätigung (Annahme)';} else if(s.l==='ja'){v=true;durch='die Lieferung (Annahme durch Handeln)';}}
  const gel=v&&s.l==='ja'; return {best,v,durch,gel,eig:gel?'Käufer':'Verkäufer',bes:gel?'Käufer':'Verkäufer',bez:v&&s.z==='ja'}; },
 bau:(box,s,neu)=>{ const r=S.vertrag.rechne(s); box.append(
  wahl('1. Der Verkäufer schickt …',[['bind','verbindliches Angebot'],['frei','Angebot „ohne Obligo“'],['werb','Prospekt an alle']],s.a,v=>neu({a:v})),
  wahl('2. Der Käufer bestellt …',[['gleich','unverändert und pünktlich'],['anders','mit anderem Preis'],['keine','gar nicht']],s.b,v=>neu({b:v})),
  wahl('3. Der Verkäufer …',[['nichts','sagt nichts'],['best','schickt Auftragsbestätigung']],s.c,v=>neu({c:v})),
  wahl('4. Lieferung (ohne Eigentumsvorbehalt)',[['nein','noch nicht'],['ja','ist erfolgt']],s.l,v=>neu({l:v})),
  wahl('5. Zahlung',[['nein','noch nicht'],['ja','ist erfolgt']],s.z,v=>neu({z:v})),
  h('div.zustand',{'aria-live':'polite'},zeile('Bestellung ist …',r.best),zeile('Kaufvertrag',r.v?'besteht':'besteht nicht',r.v?'gut':'offen'),r.v&&h('p.klein',{},'Entstanden durch '+r.durch+'.'),
   zeile('Eigentümer der Ware',r.v||s.l==='nein'?r.eig:'Verkäufer'),zeile('Kaufpreis',r.bez?'bezahlt':r.v?'noch offen':'keine Pflicht'),
   !r.v&&s.l==='ja'&&h('p.klein',{},'Ohne Bestellung wurde Ware geschickt. Dadurch entsteht kein Kaufvertrag.'))); },
 ziele:{v_vertrag_kein_eigentum:{ok:s=>{const r=S.vertrag.rechne(s);return r.v&&r.eig==='Verkäufer';},w:'Warum ist der Käufer hier noch nicht Eigentümer?',o:['Es fehlen Einigung und Übergabe der Ware.',['Er hat den Vertrag nicht unterschrieben.','FORMIMM'],['Der Kaufvertrag ist noch schwebend unwirksam.','SCHWEB']]},
  v_bestellung_antrag:{ok:s=>{const r=S.vertrag.rechne(s);return r.v&&r.best==='Antrag';},w:'Wodurch ist der Vertrag hier zustande gekommen?',o:['Durch Bestätigung oder Lieferung des Verkäufers',['Durch die Bestellung des Käufers','BESTELL'],['Durch die Bezahlung der Rechnung','KV_LIEF']]}}};

// ---- Eigentums-Tracker
S.eigentum={titel:'Eigentums-Tracker',start:()=>({ev:'einfach',w:'lager',z:'nein',x:'nein'}),
 rechne:s=>{ const offen=s.z==='nein', alles=!offen&&s.x==='nein'; let sich=[],eig,bes,grund='';
  const nochLief=s.ev==='ohne'?false:s.ev==='erweitert'?!alles:offen;
  if(s.w==='lager'){bes='Händler';eig=nochLief?'Lieferer':'Händler'; if(nochLief)sich.push('Eigentum an der Ware'); grund=s.ev==='ohne'?'Ohne Vorbehalt geht das Eigentum mit der Übergabe über.':nochLief?(offen?'Diese Rechnung ist noch offen.':'Diese Rechnung ist bezahlt, aber eine andere noch nicht.'):'Die Bedingung ist erfüllt: Es ist bezahlt.';}
  if(s.w==='verkauft'){bes='Endkunde';eig='Endkunde'; if(s.ev==='verl'&&offen)sich.push('Forderung gegen den Endkunden'); grund='Der Händler hat die Ware verkauft und übergeben. Jetzt gehört sie dem Endkunden.';}
  if(s.w==='verarbeitet'){bes='Händler';eig=s.ev==='verl'&&offen?'Lieferer und Händler (neue Sache)':'Händler (neue Sache)'; if(s.ev==='verl'&&offen)sich.push('Miteigentum an der neuen Sache'); grund='Aus der Ware ist eine neue Sache geworden.';}
  return {eig,bes,sich,grund,offen}; },
 bau:(box,s,neu)=>{ const r=S.eigentum.rechne(s); const p=(n,i)=>h('div.wer',{kl:(r.bes===n?'hat ':'')+(r.eig.includes(n)?'gehoert':'')},h('span.ico',{'aria-hidden':'true'},i),h('b',{},n),h('small',{},[r.bes===n&&'Besitzer',r.eig.includes(n)&&(r.eig.includes('und')?'Miteigentümer':'Eigentümer')].filter(Boolean).join(' und ')||'–'));
  box.append(wahl('Vereinbart ist …',[['ohne','kein Eigentumsvorbehalt'],['einfach','einfacher'],['verl','verlängerter'],['erweitert','erweiterter']],s.ev,v=>neu({ev:v})),
  wahl('Die Ware …',[['lager','liegt beim Händler im Lager'],['verkauft','ist auf Rechnung weiterverkauft'],['verarbeitet','ist verarbeitet']],s.w,v=>neu({w:v})),
  wahl('Rechnung für diese Ware',[['nein','offen'],['ja','bezahlt']],s.z,v=>neu({z:v})),
  wahl('Andere Rechnungen beim selben Lieferer',[['nein','keine offen'],['ja','noch eine offen']],s.x,v=>neu({x:v})),
  h('div.kette',{},p('Lieferer','🏭'),h('span',{'aria-hidden':'true'},'→'),p('Händler','🏪'),h('span',{'aria-hidden':'true'},'→'),p('Endkunde','🙂')),
  h('div.zustand',{'aria-live':'polite'},h('p',{},r.grund),zeile('Sicherheit des Lieferers',r.sich.length?r.sich.join(', '):(r.offen||s.x==='ja')?'keine':'nicht nötig',r.sich.length?'gut':'offen'))); },
 ziele:{e_einfach_erlischt:{ok:s=>s.ev==='einfach'&&s.w!=='lager'&&s.z==='nein',w:'Warum hat der Lieferer hier keine Sicherheit mehr?',o:['Die Ware gehört jetzt einem anderen oder ist verarbeitet.',['Er hat die Rechnung zu spät geschrieben.','EVART'],['Der Händler hat alle Rechnungen bezahlt.','EVART']]},
  e_forderung:{ok:s=>s.ev==='verl'&&s.w==='verkauft'&&s.z==='nein',w:'Welche Sicherheit hat der Lieferer jetzt?',o:['Die Forderung gegen den Endkunden',['Das Eigentum an der verkauften Ware','EVFORD'],['Den Besitz an der verkauften Ware','EVFORD']]},
  e_erweitert:{ok:s=>s.ev==='erweitert'&&s.w==='lager'&&s.z==='ja'&&s.x==='ja',w:'Warum gehört die bezahlte Ware noch dem Lieferer?',o:['Weil noch eine andere Rechnung offen ist',['Weil die Ware noch nicht verkauft ist','EVART'],['Weil Firmen nie Eigentümer werden','EVART']]}}};

// ---- Angebots-Labor
const AA={menge:10,preis:4200,rabatt:5,skonto:2,bk:0,bkArt:'frei'},AB={preis:3900,rabatt:8,skonto:2,bk:9000,bkArt:'pauschal'};
S.angebot={titel:'Angebots-Labor',start:()=>({m:10,f:90}),
 rechne:s=>{const a=N.rechne({...AA,menge:s.m}),b=N.rechne({...AB,menge:s.m,bk:s.f*100});return {a,b,sieger:a.bp<b.bp?'A':a.bp>b.bp?'B':'='};},
 bau:(box,s,neu)=>{ const r=S.angebot.rechne(s),mx=Math.max(r.a.stk,r.b.stk); const regler=(n,k,min,max,st,e)=>h('label.regler',{},h('span',{},n,h('b',{},' '+s[k]+' '+e)),h('input',{type:'range',min,max,step:st,value:s[k],'data-k':k,on:{input:ev=>neu({[k]:+ev.target.value},ev.target)}}));
  const bal=(n,x,t)=>h('div.vgl',{kl:r.sieger===n?'sieg':''},h('b',{},'Angebot '+n),h('small',{},t),h('div.vb',{},h('i',{stil:{width:x.stk/mx*100+'%'}})),h('span',{},N.euro(x.stk)+' € je Stück'),r.sieger===n&&h('em',{},'✓ günstiger'));
  box.append(regler('Bestellmenge','m',5,80,1,'Stück'),regler('Fracht von Angebot B (pauschal)','f',0,150,10,'€'),h('div',{'aria-live':'polite'},bal('A',r.a,'42,00 €, 5 % Rabatt, 2 % Skonto, frei Haus'),bal('B',r.b,`39,00 €, 8 % Rabatt, 2 % Skonto, ${s.f} € Fracht je Lieferung`))); },
 ziele:{a_kippt:{ok:s=>s.f>=60&&S.angebot.rechne(s).sieger==='B',w:'Warum wird Angebot B bei großer Menge günstiger?',o:['Die pauschale Fracht verteilt sich auf mehr Stück.',['Die Fracht wird bei B je Stück berechnet.','BEZUG'],['Der Rabatt von B steigt mit jedem Stück.','RABATT']]}}};

// ---- Bestellmengen-Labor: Rabattgrenze und Mindermengenaufschlag
const BM={preis:4000,rabatt:10,ab:30,mind:15,auf:5,skonto:0,bk:4500,bkArt:'pauschal'};
S.menge={titel:'Bestellmengen-Labor',start:()=>({m:27}),
 rechne:m=>{ const rs=m>=BM.ab?BM.rabatt:m<BM.mind?-BM.auf:0,ware=m*BM.preis*(100-rs)/100; return {rs,ware,ges:ware+BM.bk,stk:Math.round((ware+BM.bk)/m)}; },
 bau:(box,s,neu)=>{ const R=S.menge.rechne,r=R(s.m),X=m=>44+(m-5)*(580/45),Y=g=>250-(g/220000)*220; let d=''; for(let m=5;m<=50;m++)d+=(m===5||m===BM.mind||m===BM.ab?'M':'L')+X(m).toFixed(1)+' '+Y(R(m).ges).toFixed(1);
  const g=(x,t)=>`<line x1="${X(x)}" y1="20" x2="${X(x)}" y2="250" class="mg"/><text x="${X(x)+6}" y="34">${t}</text>`;
  const bild=h('div.mbild',{role:'img','aria-label':`Gesamtpreis bei ${s.m} Stück: ${N.euro(r.ges)} Euro`}); bild.innerHTML=`<svg viewBox="0 0 640 285"><line x1="44" y1="250" x2="630" y2="250" class="ma"/>${g(15,'ab 15: kein Aufschlag')}${g(30,'ab 30: 10 % Rabatt')}<path d="${d}" class="ml"/><circle cx="${X(s.m)}" cy="${Y(r.ges)}" r="8" class="mp"/>${[5,15,30,50].map(m=>`<text x="${X(m)}" y="272" text-anchor="middle">${m}</text>`).join('')}<text x="44" y="14">Gesamtpreis</text><text x="630" y="244" text-anchor="end">Stück</text></svg>`;
  box.append(h('p.klein',{},'40,00 € je Stück. Ab 30 Stück 10 % Rabatt. Mindestabnahme 15 Stück, darunter 5 % Mindermengenaufschlag. Fracht 45,00 € pauschal.'),h('label.regler',{},h('span',{},'Bestellmenge',h('b',{},' '+s.m+' Stück')),h('input',{type:'range',min:5,max:50,step:1,value:s.m,'data-k':'m',on:{input:ev=>neu({m:+ev.target.value},ev.target)}})),bild,
  h('div.zustand',{'aria-live':'polite'},zeile('Es gilt',r.rs>0?'10 % Rabatt':r.rs<0?'5 % Aufschlag':'der normale Preis',r.rs>0?'gut':''),zeile('Zusammen mit Fracht',N.euro(Math.round(r.ges))+' €'),zeile('Je Stück',N.euro(r.stk)+' €'))); },
 ziele:{m_grenze:{ok:s=>s.m===30,w:'Warum sind 30 Stück billiger als 28?',o:['Ab 30 Stück gilt der Rabatt für alle Stücke.',['Der Rabatt gilt nur für die letzten zwei Stücke.','RABATT','Dann wären 30 Stück teurer als 28. Der Rabatt gilt für die ganze Bestellung.'],['Bei 30 Stück fällt die Fracht weg.','BEZUG','Die Fracht bleibt bei 45 €.']]}}};

// ---- Scoring-Labor
const KR=['Preis','Qualität','Lieferzeit'],PT={A:[9,5,4],B:[5,9,7],C:[6,6,9]};
S.scoring={titel:'Scoring-Labor',start:()=>({g:[70,20,10]}),
 rechne:s=>{const p={};for(const l in PT)p[l]=Math.round(PT[l].reduce((x,v,i)=>x+v*s.g[i],0))/100;const m=Math.max(...Object.values(p));return {p,sieger:Object.keys(p).filter(l=>p[l]===m).join(' und ')};},
 bau:(box,s,neu)=>{ const r=S.scoring.rechne(s); const setz=(i,v)=>{ const g=s.g.slice(),rest=100-v,a=[0,1,2].filter(j=>j!==i),su=g[a[0]]+g[a[1]]; g[i]=v; g[a[0]]=su?Math.round(rest*g[a[0]]/su/5)*5:Math.round(rest/10)*5; g[a[1]]=rest-g[a[0]]; return g; };
  box.append(...KR.map((k,i)=>h('label.regler',{},h('span',{},'Gewicht '+k,h('b',{},' '+s.g[i]+' %')),h('input',{type:'range',min:0,max:100,step:5,value:s.g[i],'data-k':'g'+i,on:{input:ev=>neu({g:setz(i,+ev.target.value)},ev.target)}}))),
  h('p.klein',{},'Zusammen immer 100 %. Die Punkte in der Tabelle bleiben gleich.'),
  h('div.tabrahmen',{},h('table',{},h('thead',{},h('tr',{},h('th',{},'Lieferer'),KR.map(k=>h('th',{},k)),h('th',{},'Summe'))),h('tbody',{'aria-live':'polite'},Object.keys(PT).map(l=>h('tr',{kl:r.sieger.includes(l)?'sieg':''},h('th',{},l),PT[l].map(v=>h('td',{},v)),h('td',{},h('b',{},r.p[l].toFixed(2).replace('.',',')),r.sieger.includes(l)&&' ✓'))))))); },
 ziele:{s_kippt:{ok:s=>!S.scoring.rechne(s).sieger.includes('A'),w:'Was hast du damit gezeigt?',o:['Das Ergebnis hängt davon ab, wie man gewichtet.',['Lieferer A hat plötzlich schlechtere Punkte.','SCORE'],['Der Preis darf nie das höchste Gewicht haben.','SUBJ']]}}};

// Zeichnet eine Mikrowelt; hält den Fokus auf dem Regler
S.zeige=(name,box,beiAenderung)=>{ const d=S[name]; let s=d.start(); const mal=fokus=>{ const k=fokus?.dataset?.k, a=document.activeElement, i=a&&box.contains(a)&&a.tagName==='BUTTON'?[...box.querySelectorAll('button')].indexOf(a):-1; leeren(box); d.bau(box,s,(neu,el)=>{s={...s,...neu};if(el&&el.type==='range'&&d.live){d.live();}mal(el);beiAenderung&&beiAenderung(s);}); if(k)box.querySelector(`[data-k="${k}"]`)?.focus(); else if(i>=0)box.querySelectorAll('button')[i]?.focus(); }; mal(); return {stand:()=>s}; };

// ---- Entscheidungsbaum
S.baum={gueltig:[
 {q:'Ist eine Person geschäftsunfähig oder bewusstlos?',h:'Unter 7 Jahren, volltrunken, krankhaft gestört',ja:'nichtig'},
 {q:'Ist die Erklärung nicht ernst gemeint?',h:'Scheingeschäft oder Scherz',ja:'nichtig'},
 {q:'Fehlt eine vorgeschriebene Form, oder ist der Inhalt verboten oder sittenwidrig?',h:'Notar oder Unterschrift fehlt, Verbot, Wucher',ja:'nichtig'},
 {q:'Gab es einen Irrtum, eine Täuschung oder eine Drohung?',h:'Vertippt, falsch verstanden, belogen, bedroht. Motivirrtum zählt nicht.',ja:'anfechtbar',nein:'wirksam'}]};
})();

// Antworten einsprechen. Zwei Wege, damit es auf jedem Gerät geht:
// 1. Spracherkennung des Browsers (Mac, Windows, Android, Chromebook), Text erscheint live im Feld.
// 2. Diktat des Geräts über Tastatur oder Menü. Das nutzt die Seite auf iPhone und iPad immer (dort bleibt die Erkennung des Browsers
//    nach dem ersten Mal oft stumm, WebKit-Fehler 321436) und sonst als Ersatz, etwa in Firefox oder wenn das Schulnetz den Sprachdienst sperrt.
// Bewusst ohne SpeechRecognition.available()/install(): Fehlt der Dienst im Browser, kann der Aufruf den ganzen Tab abstürzen lassen (im Test passiert).
(function(){
const {h,leeren}=LP.ui; const S=LP.sprache={};
const ua=navigator.userAgent; const G=S.geraet=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)?'ios':/Android/.test(ua)?'android':/CrOS/.test(ua)?'chromebook':/Mac/.test(ua)?'mac':/Win/.test(ua)?'windows':'andere';
const safari=/Safari\//.test(ua)&&!/Chrom(e|ium)\/|Android/.test(ua);
const DIKTAT={ios:'Tippe in das Feld und dann auf das Mikrofon auf der Bildschirmtastatur (unten rechts). Fehlt es: Einstellungen → Allgemein → Tastatur → „Diktierfunktion aktivieren“. Mit angeschlossener Tastatur drückst du die Mikrofon-Taste.',
 mac:'Klicke in das Feld und wähle oben im Menü „Bearbeiten“ → „Diktat starten“ oder drücke die Mikrofon-Taste (F5). Beim ersten Mal fragt der Mac, ob du die Diktierfunktion einschalten willst.',
 windows:'Klicke in das Feld und drücke die Windows-Taste und H. Dann öffnet sich die Spracheingabe.',
 android:'Tippe in das Feld und dann auf das Mikrofon oben auf der Tastatur.',
 chromebook:'Klicke in das Feld und drücke die Such-Taste und D. Die Diktierfunktion schaltest du in den Einstellungen unter „Bedienungshilfen“ ein.',
 andere:'Nutze die Diktierfunktion deines Geräts oder schreibe die Antwort.'};
const ERLAUBEN={mac:'Erlaube das Mikrofon in der Adresszeile links neben der Adresse. Hilft das nicht: Systemeinstellungen → Datenschutz & Sicherheit → Mikrofon → deinen Browser einschalten und den Browser neu starten.',
 windows:'Erlaube das Mikrofon in der Adresszeile links neben der Adresse. Hilft das nicht: Einstellungen → Datenschutz und Sicherheit → Mikrofon → Zugriff einschalten.'};
const erlauben=()=>safari?'Erlaube das Mikrofon im Menü Safari → Einstellungen → Websites → Mikrofon.':ERLAUBEN[G]||'Erlaube das Mikrofon in der Adresszeile links neben der Adresse.';
// Safari liefert den ganzen Satz manchmal doppelt
S.einfach=t=>{ const w=t.trim().split(/\s+/),n=w.length; return n>=4&&n%2===0&&w.slice(0,n/2).join(' ').toLowerCase()===w.slice(n/2).join(' ').toLowerCase()?w.slice(0,n/2).join(' '):t.trim(); };
let aktiv=null; S.stopp=()=>aktiv&&aktiv(); 
/* Liefert {knopf,feld}: Knopf und Statuszeile zu einem Textfeld */
S.zu=ta=>{ const SR=window.SpeechRecognition||window.webkitSpeechRecognition; const feld=h('div.sprach',{role:'status'}); let an=false,s=null,basis='',fertig='',lauf='',stumm=0,neustart=0,wache=0,warte=0;
 const sag=(...k)=>LP.ui.an(leeren(feld),k);
 const diktat=(grund,mehr)=>{ sag(h('p.klein',{},grund&&h('b',{},grund+' '),mehr),h('p.klein',{},h('b',{},'So diktierst du mit deinem Gerät: '),DIKTAT[G])); };
 const zeig=()=>{ ta.value=[basis,fertig,lauf].map(x=>x.trim()).filter(Boolean).join(' ').slice(0,ta.maxLength>0?ta.maxLength:1e4); ta.scrollTop=ta.scrollHeight; ta.dispatchEvent(new Event('input',{bubbles:true})); };
 const uebernimm=()=>{ if(lauf){fertig=(fertig+' '+S.einfach(lauf)).trim();lauf='';zeig();} };
 const zuhoeren=()=>sag(h('p.klein',{},h('b',{},'🔴 Ich höre zu. '),'Sprich einfach los. Der Text erscheint im Feld. Sag keine Namen.'));
 const aus=(text)=>{ if(!an)return; an=false; aktiv=null; clearTimeout(wache);clearTimeout(warte); uebernimm(); ta.readOnly=false; knopf.classList.remove('an'); knopf.textContent='🎤 Weiter sprechen'; knopf.setAttribute('aria-pressed','false'); const alt=s;s=null; try{alt&&alt.stop();}catch(e){} if(text!==undefined)text&&text(); else sag(ta.value.trim()&&h('p.klein',{},'Lies den Text kurz durch und verbessere, was falsch verstanden wurde. Dann tippe auf „Prüfen“.')); };
 const hoer=()=>{ const r=s=new SR(); r.lang='de-DE'; r.interimResults=true; r.maxAlternatives=1; r.continuous=G!=='android'; let gehoert=false,ende=''; const meins=()=>an&&s===r; const t0=Date.now();
  r.onstart=()=>{ if(!meins())return; clearTimeout(warte); zuhoeren(); clearTimeout(wache); wache=setTimeout(()=>meins()&&!gehoert&&sag(h('p.klein',{},h('b',{},'Ich höre noch nichts. '),'Sprich lauter oder prüfe, ob das richtige Mikrofon eingestellt ist.'),h('p.klein',{},h('b',{},'Klappt es nicht? '),DIKTAT[G])),9000); };
  r.onresult=e=>{ if(!meins())return; if(!gehoert){gehoert=true;stumm=0;neustart=0;clearTimeout(wache);zuhoeren();} lauf=[...e.results].map(x=>x[0].transcript.trim()).filter(Boolean).join(' '); zeig(); };
  r.onerror=e=>{ if(meins())ende=e.error||'unbekannt'; };
  r.onend=()=>{ if(!meins())return; uebernimm(); clearTimeout(wache);
   if(ende==='not-allowed')return aus(()=>diktat('Das Mikrofon ist gesperrt.',erlauben()));
   if(ende==='audio-capture')return aus(()=>diktat('Ich finde kein Mikrofon.','Schließe eins an oder wähle es in den Einstellungen deines Geräts aus.'));
   if(ende==='service-not-allowed'||ende==='language-not-supported')return aus(()=>diktat('Die Spracherkennung ist in diesem Browser ausgeschaltet.',safari?'Schalte sie ein: Systemeinstellungen → Tastatur → Diktat.':''));
   if(ende==='network')return aus(()=>diktat('Der Sprachdienst des Browsers ist nicht erreichbar.','Vielleicht sperrt ihn das Netz oder der Browser.'));
   if(!gehoert&&++stumm>=3)return aus(()=>diktat('Ich habe nichts gehört.','Prüfe dein Mikrofon und versuche es noch einmal.'));
   if(document.visibilityState!=='visible')return aus();
   // Der Browser beendet das Zuhören nach Pausen von selbst. Bis zum Tipp auf „Fertig“ geht es weiter.
   if(Date.now()-t0<400&&++neustart>=3)return aus(()=>diktat('Die Spracherkennung startet hier nicht.',''));
   setTimeout(()=>{ if(meins())hoer(); },G==='android'?250:150); };
  try{r.start();}catch(e){aus(()=>diktat('Die Spracherkennung startet hier nicht.',''));} };
 const knopf=h('button.neben',{type:'button','aria-pressed':'false',klick:()=>{ if(an)return aus(); if(ta.disabled)return; LP.ui.stumm();
  if(G==='ios'||!SR){ ta.focus(); return diktat('',''); }
  an=true; aktiv=()=>aus(()=>leeren(feld)); basis=ta.value;fertig='';lauf='';stumm=0;neustart=0; ta.readOnly=true; knopf.classList.add('an'); knopf.textContent='⏹ Fertig gesprochen'; knopf.setAttribute('aria-pressed','true'); sag(h('p.klein',{},'Das Mikrofon startet …'));
  warte=setTimeout(()=>an&&sag(h('p.klein',{},h('b',{},'Fragt dein Browser nach dem Mikrofon? '),'Tippe auf „Zulassen“.')),1800); hoer(); }},'🎤 Sprechen');
 return {knopf,feld}; };
const alt=LP.ui.stumm; LP.ui.stumm=()=>{S.stopp();alt();};
})();

// Zeichnet eine Aufgabe und liefert das Ergebnis: {erg:'ok'|'halb'|'nein', tag, fb, text, ms}
(function(){
const {h,md,leeren}=LP.ui,N=LP.kern,S=LP.sims; const A=LP.auf={};
// Mailfenster zum Schreiben: Kopf mit Empfänger und Betreff, darunter das Textfeld. gr = feste Anrede, dann steht auch der Gruß schon da.
A.neuemail=(m,ta)=>{ ta.classList.add('mnta'); return h('div.mneu',{role:'group','aria-label':m.t||'Neue Mail'},h('div.mntitel',{},h('span',{'aria-hidden':'true'},'✉️ '),m.t||'Antworten'),(m.z||[['An',m.an],['Betreff',m.betr]]).map(([a,b])=>h('p.mnz',{},h('span',{},a),h('b',{},b))),m.gr&&h('p.mngr',{},m.gr),ta,m.gr&&h('p.mngr.unten',{},'Viele Grüße')); };
const txt=x=>Array.isArray(x)?x[0]:x, grund=x=>Array.isArray(x)?{tag:x[1]||'',fb:x[2]||''}:{};
A.vorlese = it => { const o=(it.o||it.g||it.b||it.seg||[]).map(txt); return [it.f,it.t==='duell'?'Azubi Jesko sagt: '+it.tim+' Hat er recht?':it.q,it.t==='wahl'||it.t==='multi'?'Antworten: '+o.join('. ')+'.':''].filter(Boolean).join(' '); };
// Rechenfeld: nimmt eine Zahl oder einen Rechenweg wie 540-10% € und zeigt beim Tippen das Ergebnis. Die Einheit gehört immer dazu.
// Die kleinen Knöpfe erscheinen nur am aktiven Feld, weil € und % auf dem Handy schwer zu finden sind.
const EINH=['€','%','Stück'],WELCHE='€, % oder Stück';
const einhKnoepfe=(i,l=EINH)=>h('span.einh',{role:'group','aria-label':'Einheit einfügen'},l.map(e=>h('button',{type:'button',tabindex:'-1',on:{pointerdown:x=>x.preventDefault(),mousedown:x=>x.preventDefault()},klick:x=>{x.preventDefault();if(i.disabled)return;i.value=i.value.replace(/\s*(€|EURO?|Stück|Stk\.?|Punkte?|Pkt\.?)\s*$/i,'').replace(N.istTerm(i.value.replace(/%\s*$/,''))?/$^/:/\s*%\s*$/,'').trimEnd()+' '+e;i.dispatchEvent(new Event('input'));i.focus({preventScroll:true});}},e)));
A.einh=einhKnoepfe;
const rechenfeld=(name)=>{ const i=h('input',{type:'text',inputmode:'text',autocomplete:'off',autocapitalize:'off',spellcheck:'false','aria-label':name+', mit Einheit',placeholder:'mit Einheit'}),a=h('small.term',{'aria-live':'polite'}),e=h('small.efehl',{role:'status'}); i.addEventListener('input',()=>{const v=N.term(i.value);a.textContent=isNaN(N.zahl(i.value))&&!isNaN(v)?'= '+N.euro(Math.round(v*100))+(N.einheit(i.value)==='€'?' €':''):'';e.textContent='';if(!i.disabled)i.classList.remove('f');}); i.addEventListener('focus',()=>{document.querySelectorAll('.kr.akt').forEach(x=>x.classList.remove('akt'));i.closest('.kr')?.classList.add('akt');}); return [i,a,einhKnoepfe(i),e]; };
// Beim Verlassen sofort rot, der Text etwas später: Sonst rutscht der Knopf „Prüfen“ unter dem Finger weg
const ohneEinheit=(i,e)=>i.addEventListener('change',()=>{if(!i.value.trim()||N.einheit(i.value))return;i.classList.add('f');setTimeout(()=>{if(!i.disabled&&i.value.trim()&&!N.einheit(i.value)&&!e.textContent)e.textContent='Es fehlt die Einheit.';},350);});
// '' = passt; sonst Text dazu, was an der Einheit fehlt. zahlOk: true/false, undefined = nichts verraten
const einhFehler=(wert,soll,zahlOk,welche=WELCHE)=>{ const e=N.einheit(wert); if(e===soll)return ''; const z=zahlOk===true?'Die Zahl stimmt. ':''; return e?z+(zahlOk===undefined?'Prüfe die Einheit.':`Die Einheit „${e}“ passt hier nicht.`):z+`Es fehlt die Einheit: ${welche}?`; };
const knopf=(t,f,kl)=>h('button.haupt',{type:'button',kl,klick:f},t);
const auswahl=(opts,f,name)=>{ const b=h('div.opts',{role:'group','aria-label':name||'Antworten'}); opts.forEach(o=>b.append(h('button.opt',{type:'button',klick:e=>f(o,e.currentTarget,b)},md(txt(o))))); return b; };
const sperre=b=>b.querySelectorAll('button,input,textarea,select').forEach(x=>x.disabled=true);
const markiere=(b,el,ok,richtig)=>{ el.classList.add(ok?'r':'f'); el.append(h('span.zeichen',{},ok?' ✓':' ✗')); if(!ok)[...b.children].forEach(x=>{if(x.dataset.r||x.textContent===richtig){x.classList.add('r');x.append(h('span.zeichen',{},' ✓'));}}); };

/* o: {einfach:bool (Auswählen statt Schreiben), seed, still:bool (keine Rückmeldung, Prüfungsmodus), ki:fn} */
A.zeige = (it,box,o={}) => new Promise(fertig=>{
 const t0=Date.now(); let zu=false; const ende=(erg,x={})=>{ if(zu)return; zu=true; const ms=Date.now()-t0; const lang=((it.f||'')+(it.q||'')+(it.tim||'')).length; fertig({erg,ms,schnell:!o.klasse&&ms<Math.min(3500,900+lang*9)&&!/^(kalk|tisch)$/.test(it.t),...x}); };
 const r=o.seed?N.rng(o.seed):Math.random; const mix=a=>N.misch(a,r); const bau=(...k)=>LP.ui.an(box,k);
 leeren(box); if(it.f)bau(h('p.fall',{},md(it.f))); if(it.t!=='duell')bau(h('h2.frage',{tabindex:'-1'},it.q));

 const T={
 wahl(){ const b=auswahl(mix(it.o),(x,el)=>{ const ok=x===it.o[0]; sperre(b); if(!o.still)markiere(b,el,ok,it.o[0]); else el.classList.add('an'); ende(ok?'ok':'nein',{...grund(x),antwort:txt(x)}); }); bau(b); },
 multi(){ const an=new Set(); const b=h('div.opts',{role:'group'}); mix(it.o).forEach(x=>{const e=h('button.opt.haken',{type:'button','aria-pressed':'false',klick:()=>{an.has(x)?an.delete(x):an.add(x);e.setAttribute('aria-pressed',an.has(x));k.disabled=an.size!==it.r;}},md(txt(x)));e._x=x;b.append(e);});
  const k=knopf('Prüfen',()=>{ sperre(b);k.remove(); const falsch=[...an].filter(Array.isArray); if(!o.still)[...b.children].forEach(e=>{const ri=!Array.isArray(e._x);if(an.has(e._x)||ri){e.classList.add(ri?'r':'f');e.append(h('span.zeichen',{},ri?(an.has(e._x)?' ✓':' ✓ fehlte'):' ✗'));}});
   ende(!falsch.length?'ok':falsch.length===1&&it.r>=3?'halb':'nein',falsch.length?grund(falsch[0]):{}); }); k.disabled=true; bau(h('p.klein',{},`Wähle genau ${it.r}.`),b,k); },
 korb(){ const w=new Map(); const liste=h('div.korb'); const xs=mix(it.x); xs.forEach(x=>{ const z=h('div.kz',{},h('p',{},md(x[0]))),s=h('div.segm',{role:'group','aria-label':x[0]}); it.b.forEach((n,i)=>s.append(h('button',{type:'button','aria-pressed':'false',klick:e=>{w.set(x,i);[...s.children].forEach((c,j)=>c.setAttribute('aria-pressed',j===i));k.disabled=w.size<xs.length;}},n))); z.append(s); z._x=x; liste.append(z); });
  const k=knopf('Prüfen',()=>{ sperre(liste);k.remove(); const f=xs.filter(x=>w.get(x)!==x[1]); if(!o.still)[...liste.children].forEach(z=>{const ok=w.get(z._x)===z._x[1];z.classList.add(ok?'r':'f');z.append(h('small',{},ok?'✓ richtig':'✗ richtig ist: '+it.b[z._x[1]]));}); ende(!f.length?'ok':f.length===1&&xs.length>=4?'halb':'nein',{tag:f.length>1?it.tag||N.hauptTag(it.k):''}); }); k.disabled=true; bau(liste,k); },
 paare(){ const re=mix(it.p.map(p=>p[1])),w={}; const liste=h('div.korb'); const L=mix(it.p); L.forEach(p=>{ const s=h('select',{'aria-label':p[0],on:{change:e=>{w[p[0]]=e.target.value;k.disabled=Object.values(w).filter(Boolean).length<L.length;}}},h('option',{value:''},'bitte wählen'),re.map(x=>h('option',{value:x},x))); const z=h('div.kz',{},h('p',{},h('b',{},p[0])),s); z._p=p; liste.append(z); });
  const k=knopf('Prüfen',()=>{ sperre(liste);k.remove(); const f=L.filter(p=>w[p[0]]!==p[1]); if(!o.still)[...liste.children].forEach(z=>{const ok=w[z._p[0]]===z._p[1];z.classList.add(ok?'r':'f');z.append(h('small',{},ok?'✓ richtig':'✗ richtig ist: '+z._p[1]));}); ende(f.length?'nein':'ok',{tag:f.length?it.tag||N.hauptTag(it.k):''}); }); k.disabled=true; bau(liste,k); },
 reihe(){ let a=mix(it.r); for(let v=0;v<9&&a.join()===it.r.join();v++)a=mix(it.r); const gew=[]; const oben=h('ol.folge'),unten=h('div.opts'); const mal=()=>{ leeren(oben);leeren(unten); gew.forEach((x,i)=>oben.append(h('li',{},h('button',{type:'button',title:'Zurücklegen',klick:()=>{gew.splice(i,1);mal();}},x)))); a.filter(x=>!gew.includes(x)).forEach(x=>unten.append(h('button.opt',{type:'button',klick:()=>{gew.push(x);mal();}},x))); k.disabled=gew.length<a.length; };
  const k=knopf('Prüfen',()=>{ sperre(oben);k.remove(); const fa=gew.filter((x,i)=>x!==it.r[i]).length; if(!o.still)[...oben.children].forEach((e,i)=>e.classList.add(gew[i]===it.r[i]?'r':'f')); if(fa&&!o.still)bau(h('p.klein',{},'Richtig ist: '+it.r.join(' → '))); ende(!fa?'ok':fa===2&&a.length>=5?'halb':'nein',{tag:fa?it.tag||N.hauptTag(it.k):''}); }); bau(h('p.klein',{},'Tippe die Schritte in der richtigen Reihenfolge an. Noch einmal tippen legt sie zurück.'),oben,unten,k); mal(); },
 luecke(){ const teile=it.lt.split(/(\{[^}]+\})/),soll=teile.filter(x=>x[0]==='{').map(x=>x.slice(1,-1)),ist=soll.map(()=>null); let akt=0; const worte=mix([...soll,...(it.abl||[])]); const p=h('p.lt'),b=h('div.worte'); const mal=()=>{ leeren(p);leeren(b); let i=0; teile.forEach(x=>{ if(x[0]!=='{'){p.append(x);return;} const j=i++; p.append(h('button.lk',{type:'button','aria-label':'Lücke '+(j+1),kl:j===akt?'akt':'',klick:()=>{ist[j]=null;akt=j;mal();}},ist[j]||'____')); }); worte.filter(w=>!ist.includes(w)).forEach(w=>b.append(h('button.opt',{type:'button',klick:()=>{ if(akt<0||akt>=ist.length||ist[akt])akt=ist.indexOf(null); if(akt<0)return; ist[akt]=w; akt=ist.indexOf(null); mal(); }},w))); k.disabled=ist.includes(null); };
  const k=knopf('Prüfen',()=>{ sperre(p);leeren(b);k.remove(); const f=ist.filter((w,i)=>w!==soll[i]).length; if(!o.still){[...p.querySelectorAll('.lk')].forEach((e,i)=>e.classList.add(ist[i]===soll[i]?'r':'f'));if(f)bau(h('p.klein',{},'Richtig: '+soll.join(', ')));} ende(f?'nein':'ok',{tag:f?it.tag||N.hauptTag(it.k):''}); }); bau(p,b,k); mal(); },
 duell(){ bau(h('div.tim',{},h('span.kopf',{'aria-hidden':'true'},'🧑‍🔧'),h('div',{},h('small',{},'Azubi Jesko behauptet:'),h('p.blase',{tabindex:'-1'},'„'+it.tim+'“')))); const u=h('div.zwei'); bau(h('h2.frage',{tabindex:'-1'},'Hat Jesko recht?'),u);
  const urteil=v=>{ const ok1=v===it.st; sperre(u); [...u.children][v?0:1].classList.add(o.still?'an':ok1?'r':'f'); if(!ok1&&!o.still){ bau(h('p.klein',{},it.st?'Jesko hat hier recht. Welcher Grund stimmt?':'Jesko liegt hier falsch. Welcher Grund stimmt?')); } else bau(h('p.klein',{},'Und warum? Wähle den passenden Grund.'));
   const b=auswahl(mix(it.g),(x,el)=>{ const ok=x===it.g[0]; sperre(b); if(!o.still)markiere(b,el,ok,it.g[0]); else el.classList.add('an'); const g=ok?{}:grund(x); ende(ok1&&ok?'ok':'nein',{tag:g.tag||N.hauptTag(it.k),fb:g.fb||'',antwort:(v?'stimmt: ':'stimmt nicht: ')+txt(x)}); }); bau(b); };
  u.append(h('button.opt',{type:'button',klick:()=>urteil(true)},'👍 Ja, stimmt'),h('button.opt',{type:'button',klick:()=>urteil(false)},'👎 Nein, stimmt nicht')); },
 fehler(){ const b=h('div.opts'); it.seg.forEach((s,i)=>b.append(h('button.opt.satz',{type:'button',klick:e=>{ const ok=i===it.x; sperre(b); if(o.still)e.currentTarget.classList.add('an'); else{ e.currentTarget.classList.add(ok?'r':'f'); if(!ok)b.children[it.x].classList.add('r'); } ende(ok?'ok':'nein',{tag:ok?'':it.tag,antwort:s}); }},h('span.nr',{},i+1),s))); bau(b); },
 zahl(){ const i=h('input',{type:'text',inputmode:'text',autocomplete:'off',placeholder:'Zahl mit Einheit','aria-label':'Ergebnis mit Einheit'}); const m=h('p.klein',{role:'status'}); i.addEventListener('input',()=>{if(!i.disabled)i.classList.remove('f');}); const los=()=>{ const p=N.pruefZahl(it,i.value); if(p.leer){m.textContent='Gib bitte eine Zahl mit Einheit ein.';return;}
   const ef=einhFehler(i.value,it.einheit,o.still?undefined:!!p.ok,'€, %, Stück oder Punkte'); if(ef&&(p.ok||!N.einheit(i.value))&&!(o.still&&N.einheit(i.value))){i.classList.add('f');m.textContent=ef;return;} if(ef)p.ok=false; i.disabled=true;k.remove(); if(!o.still)i.classList.add(p.ok?'r':'f'); ende(p.ok?'ok':'nein',{tag:p.tag,fb:p.fb,antwort:i.value}); }; const k=knopf('Prüfen',los); i.addEventListener('keydown',e=>e.key==='Enter'&&los()); bau(h('div.zahl',{},i,einhKnoepfe(i,['€','%','Stück','Punkte'])),m,k); },
 kalk(){ const a=N.kalkAufgabe(it.gen,o.seed||Math.floor(Math.random()*1e9)),z=N.kalkZeilen[it.gen],F=[]; A.kalkA=a; a.ang.forEach((x,n)=>{ const t=h('div.kalk',{},a.ang.length>1&&h('h3',{},'Angebot '+x.name),h('ul',{},N.kalkText(x).map(l=>h('li',{},l)))),f={}; const s=N.rechne(x); if(!z.includes('lep'))t.append(h('div.kr',{},h('span',{},'Listeneinkaufspreis'),h('b',{},N.euro(s.lep)+' €'))); if(/^(staffel|falle)$/.test(it.gen)){ const [si,,sk,sf]=rechenfeld('Rabatt oder Aufschlag, der hier gilt'); t._satz=[si,sf]; t.append(h('label.kr',{},h('span',{},'Rabatt oder Aufschlag, der hier gilt'),h('span.ef',{},si),sk,sf)); ohneEinheit(si,sf); }
   z.forEach(k=>{ const [ei,term,ek,ef]=rechenfeld(N.ZEILE[k]+(x.name?' Angebot '+x.name:'')); f[k]=ei; ei._e=ef; ohneEinheit(ei,ef); t.append(h('label.kr',{},h('span',{},N.ZEILE[k],it.gen==='leicht'&&({lep:h('small',{},'Menge × Preis'),rab:h('small',{},'vom Listeneinkaufspreis'),sko:h('small',{},'vom Zieleinkaufspreis')})[k]),h('span.ef',{},term,f[k]),ek,ef)); }); F.push([x,f,t]); bau(t); });
  let best=null; const wahlB=a.ang.length>1&&h('div.zwei',{role:'group','aria-label':'Günstigeres Angebot'},a.ang.map((x,i)=>h('button.opt',{type:'button','aria-pressed':'false',klick:e=>{best=i;[...wahlB.children].forEach((c,j)=>c.setAttribute('aria-pressed',j===i));}},'Angebot '+x.name+' ist günstiger'))); const m=h('p.klein',{role:'status'}); let versuch=0;
  const k=knopf('Prüfen',()=>{ const erg=F.map(([x,f])=>N.kalkPruef(x,Object.fromEntries(Object.entries(f).map(([k,i])=>[k,i.value])))); const S=F.map(([,,t])=>t._satz).filter(Boolean)[0],sv=S?N.zahl(S[0].value):0; if(erg.some(e=>e.leer)||isNaN(sv)||(wahlB&&best===null)){m.textContent=wahlB&&best===null&&!erg.some(e=>e.leer)?'Entscheide noch, welches Angebot günstiger ist.':'Fülle bitte alle Felder aus. Schreib die Einheit dazu, zum Beispiel 882,00 €.';return;}
   // Erst die Einheiten: Das kostet keinen Versuch, das Feld wird aber rot
   let ohne=0; F.forEach(([,f],n)=>erg[n].zeilen.forEach(q=>{const t=einhFehler(f[q.k].value,'€',o.still?undefined:q.ok);f[q.k]._e.textContent=t;if(t){ohne++;f[q.k].classList.remove('r','ff');f[q.k].classList.add('f');}})); const satzOk=!S||Math.abs(sv)===Math.abs(erg[0].s.rs); if(S){const t=einhFehler(S[0].value,'%',o.still?undefined:satzOk);S[1].textContent=t;if(t){ohne++;S[0].classList.add('f');}}
   if(ohne){m.textContent=ohne===1?'Bei einem Feld stimmt die Einheit noch nicht. Es ist rot markiert.':`Bei ${ohne} Feldern stimmt die Einheit noch nicht. Sie sind rot markiert.`;return;}
   const ok=erg.every(e=>e.ok)&&satzOk&&(!wahlB||best===a.besser),x0=a.ang[0]; const er=!satzOk?{k:'satz',tag:'RABATT',fb:x0.ab?`Den Rabatt gibt es erst ab ${x0.ab} Stück. Bestellt sind ${x0.menge}.`:x0.mind?`Bestellt sind ${x0.menge} Stück. Vergleiche das mit der Mindestabnahme.`:'Schau in der Staffel nach, welche Stufe für deine Menge gilt.'}:erg.map(e=>e.erster).find(Boolean); versuch++; const malS=()=>{if(S){S[0].classList.remove('r','f');S[0].classList.add(satzOk?'r':'f');}};
   if(!ok&&versuch===1&&!o.still&&er){ malS(); F.forEach(([,f],n)=>erg[n].zeilen.forEach(q=>{f[q.k].classList.remove('r','f','ff');f[q.k].classList.add(q.ok?'r':q.folge?'ff':'f');})); m.textContent='Prüfe die rot markierte Zeile „'+(N.ZEILE[er.k]||'Rabatt oder Aufschlag, der hier gilt').replace(/^[−=+] /,'')+'“. Tipp: '+er.fb+' Du hast noch einen Versuch.'; T._1=er; return; }
   box.querySelectorAll('input,button').forEach(x=>x.disabled=true); k.remove(); m.textContent=''; if(!o.still)malS(); if(!o.still&&!satzOk)S[0].closest('label').append(h('small.loes',{},`Richtig: ${Math.abs(erg[0].s.rs)} %`)); if(!o.still)F.forEach(([,f,t],n)=>{erg[n].zeilen.forEach(q=>{f[q.k].classList.remove('r','f','ff');f[q.k].classList.add(q.ok?'r':q.folge?'ff':'f');if(!q.ok)f[q.k].closest('label').append(h('small.loes',{},(q.folge?'Folgefehler, richtig weitergerechnet. ':'')+'Richtig: '+N.euro(q.soll)+' €'));});});
   if(!o.still&&wahlB){wahlB.children[best].classList.add(best===a.besser?'r':'f');bau(h('p.klein',{},`Bezugspreis A: ${N.euro(erg[0].s.bp)} €, B: ${N.euro(erg[1].s.bp)} €. Angebot ${a.ang[a.besser].name} ist günstiger.`));}
   const e1=T._1||er; ende(ok?(versuch===1?'ok':'halb'):'nein',{tag:ok&&versuch===1?'':e1?.tag||'RECHNEN',fb:ok&&versuch>1?'Im zweiten Versuch richtig. Rechne gleich noch eine Aufgabe, dann sitzt es.':er?.fb||(wahlB&&best!==a.besser?'Entscheidend ist der niedrigere Bezugspreis.':'')}); }); if(wahlB)bau(wahlB); bau(h('p.klein',{},'Runde jeden Schritt auf zwei Nachkommastellen. Schreib immer die Einheit dazu, also € oder %. Fehlt sie oder passt sie nicht, wird das Feld rot. Du kannst auch den Rechenweg eintippen, zum Beispiel 540-10% €. Das Feld rechnet ihn aus.'),m,k); },
 // Rechentisch: vier Angebote nebeneinander, jede Zeile wird sofort geprüft
 tisch(){ const KEY='lp3.tisch'; let alt=null; try{alt=JSON.parse(sessionStorage.getItem(KEY));}catch(e){} const seed=o.seed||alt?.seed||Math.floor(Math.random()*1e9),a=N.tischAufgabe(seed),z=['zep','bep','bk','bp']; A.tisch=a; const stand=alt?.seed===seed?alt:{seed,w:{},f:0,g:0};
  const merke=()=>{try{sessionStorage.setItem(KEY,JSON.stringify(stand));}catch(e){}},tags={}; const HILFE={zep:'Preis minus Rabatt oder plus Aufschlag. Prüfe zuerst die Menge.',bep:'Zieleinkaufspreis minus Skonto.',bk:'Alles auf 1 Stück umrechnen: Pauschale geteilt durch Menge, Prozent vom Zieleinkaufspreis.',bp:'Bareinkaufspreis plus Bezugskosten.'};
  const rang=h('div.rang',{'aria-live':'polite'}),unten=h('div'),spalten=h('div.tisch'); const S0=a.ang.map(N.rechne),mx=Math.max(...a.bp);
  const fertigN=n=>z.every(k=>stand.w[n+k]!==undefined);
  const malRang=()=>{ leeren(rang); const da=a.ang.map((x,n)=>n).filter(fertigN); if(!da.length)return; const best=Math.min(...da.map(n=>a.bp[n])); rang.append(h('h3',{},da.length<4?`Zwischenstand: ${da.length} von 4 Angeboten`:'Alle vier Bezugspreise je Stück')); da.sort((x,y)=>a.bp[x]-a.bp[y]).forEach(n=>rang.append(h('div.vgl',{},h('b',{},a.ang[n].name),h('div.vb',{},h('i',{stil:{width:a.bp[n]/mx*100+'%'}})),h('span',{},N.euro(a.bp[n])+' €'+(a.bp[n]>best?`, ${N.euro(a.bp[n]-best)} € mehr`:''))))); if(da.length===4)schluss(); };
  a.ang.forEach((x,n)=>{ const s=S0[n],k0=h('section.angebot',{'aria-label':'Angebot '+x.name},h('div.ankopf',{},h('b',{},x.name),h('ul',{},N.kalkText(x).slice(1).map(l=>h('li',{},l)))),h('div.kr',{},h('span',{},'Listeneinkaufspreis'),h('b',{},N.euro(s.lep)+' €')));
   z.forEach(k=>{ const [i,term,ek]=rechenfeld(N.ZEILE[k]+' '+x.name),tipp=h('small.tipp',{role:'status'}),zl=h('label.kr',{},h('span',{},N.ZEILE[k]),h('span.ef',{},term,i),ek,tipp); let falsch=0,letzte='';
    const gut=(gezeigt)=>{ stand.w[n+k]=gezeigt?2:1; merke(); i.value=N.euro(s[k])+' €'; i.disabled=true; term.textContent=''; i.classList.remove('f'); i.classList.add(gezeigt?'ff':'r'); leeren(tipp); if(gezeigt)tipp.append('So geht es: '+HILFE[k]); zl.classList.remove('jetzt'); weiter(); malRang(); };
    const pruef=()=>{ if(i.disabled||!i.value.trim()||i.value===letzte)return; letzte=i.value; const ein={}; ein[k]=i.value; for(const q of z)if(stand.w[n+q]!==undefined)ein[q]=N.euro(s[q]); const e=N.kalkPruef(x,ein).zeilen.find(y=>y.k===k); if(e.leer){leeren(tipp).append('Das ist keine Zahl und kein Rechenweg.');return;}
     const ef=einhFehler(i.value,'€',!!e.ok); if(ef){i.classList.add('f');leeren(tipp).append(ef);return;}
     if(e.ok)return gut(false); falsch++; stand.f++; merke(); if(e.tag)tags[e.tag]=(tags[e.tag]||0)+1; i.classList.add('f'); LP.ui.an(leeren(tipp),[e.fb||'Prüfe zuerst die Zeile darüber.',falsch>1&&h('button.link',{type:'button',klick:ev=>{ev.preventDefault();stand.g++;gut(true);}},'Zeile zeigen')]); };
    i.addEventListener('change',pruef); i.addEventListener('keydown',e=>{ if(e.key==='Enter'){e.preventDefault();letzte='';pruef();} }); zl._i=i; k0.append(zl); if(stand.w[n+k]!==undefined){i.value=N.euro(s[k])+' €';i.disabled=true;i.classList.add(stand.w[n+k]===2?'ff':'r');} });
   // Immer nur die oberste offene Zeile ist dran
   const weiter=()=>{ const zs=[...k0.querySelectorAll('label.kr')]; let erste=true; zs.forEach(q=>{ if(q._i.disabled)return; q.hidden=!erste; if(erste){q.classList.add('jetzt');if(k0.contains(document.activeElement)||document.activeElement===document.body)q._i.focus({preventScroll:true});} erste=false; }); if(erste)k0.classList.add('fertig'); }; weiter(); spalten.append(k0); });
  const schluss=()=>{ if(unten.firstChild)return; const m=h('p.klein',{role:'status'}); const w=auswahl(a.ang.map(x=>x.name),(x,el)=>{ const richtig=x===a.ang[a.besser].name; sperre(w); markiere(w,el,richtig,a.ang[a.besser].name); try{sessionStorage.removeItem(KEY);}catch(e){}
    LP.ui.an(unten,[probe()]); const g=stand.g,f=stand.f,t=Object.keys(tags).sort((p,q)=>tags[q]-tags[p])[0]||'RECHNEN'; const erg=!richtig||g>4?'nein':g||f>4?'halb':'ok';
    ende(erg,{tag:erg==='ok'?'':richtig?t:'RABATT',fb:!richtig?'Entscheidend ist der niedrigste Bezugspreis, nicht der höchste Rabatt.':erg==='ok'?`${a.ang[a.besser].name} ist mit ${N.euro(a.bp[a.besser])} € je Stück am günstigsten.`:`Du hast alle vier Angebote ausgerechnet. ${f===1?'1 Zeile war':f+' Zeilen waren'} beim ersten Mal falsch${g?', '+(g===1?'eine hast':g+' hast')+' du dir zeigen lassen':''}.`}); },'Günstigstes Angebot'); unten.append(h('h3',{},`Welches Angebot nimmst du für ${a.menge} Stück?`),w,m); };
  // Zum Ausprobieren nach der Lösung: andere Menge, andere Reihenfolge
  const probe=()=>{ const b=h('div'),aus=h('b',{}),mal=m=>{ aus.textContent=` ${m} Stück`; const e=a.ang.map(x=>[x.name,N.rechne({...x,menge:m})]).sort((x,y)=>x[1].bp-y[1].bp),mm=e[3][1].bp; leeren(b); e.forEach(([n,q],i)=>b.append(h('div.vgl',{kl:i?'':'sieg'},h('b',{},n),h('div.vb',{},h('i',{stil:{width:q.bp/mm*100+'%'}})),h('span',{},N.euro(q.bp)+' € je Stück'+(q.rs?q.rs<0?`, mit ${-q.rs} % Aufschlag`:`, mit ${q.rs} % Rabatt`:''))))); }; const r=h('input',{type:'range',min:5,max:60,step:1,value:a.menge,'aria-label':'Bestellmenge',on:{input:e=>mal(+e.target.value)}}); mal(a.menge); return h('details.muster.probe',{},h('summary',{},'🔎 Was wäre bei einer anderen Menge?'),h('p.klein',{},'Schiebe den Regler. Achte darauf, wann Rabatt und Aufschlag umspringen.'),h('label.regler',{},h('span',{},'Bestellmenge',aus),r),b); };
  bau(h('p.fall',{},`Rhein-Mobil braucht ${a.menge} ${a.art}. Skonto wird immer genutzt. Rechne jedes Angebot auf 1 Stück um.`),h('p.klein',{},'Jede Zeile wird sofort geprüft. Du kannst den Rechenweg eintippen, zum Beispiel 540-10% oder 60/20. Runde auf zwei Nachkommastellen.'),spalten,rang,unten); malRang(); },
 // Aus dem Kopf: Begriffe frei eintippen, ohne Auswahl. Danach ein eigenes Beispiel zu einem gelosten Begriff.
 merk(){ const da=new Set(); let tipps=0; const liste=h('ol.merkl'),m=h('p.klein',{role:'status'}),i=h('input',{type:'text',autocomplete:'off',spellcheck:'false','aria-label':'Begriff eintippen',placeholder:'Begriff eintippen, dann Enter'}); const zaehler=h('b',{}),n=it.w.length;
  const mal=()=>{ leeren(liste); it.w.forEach(w=>da.has(w)&&liste.append(h('li',{},h('b',{},w.n),w.p&&h('span',{},' '+w.p)))); for(let j=da.size;j<n;j++)liste.append(h('li.leer',{},'?')); zaehler.textContent=`${da.size} von ${n}`; };
  const rein=()=>{ const x=i.value.trim(); if(!x){m.textContent='Tippe einen Begriff ein.';return;} const t=x.toLowerCase(),tr=it.w.filter(w=>new RegExp(w.rx,'i').test(t)),neu=tr.filter(w=>!da.has(w)); if(neu.length){ neu.forEach(w=>da.add(w)); i.value=''; m.textContent='✓ '+neu.map(w=>w.n).join(' und '); mal(); if(da.size===n)return fertigListe(); } else if(tr.length){ i.value=''; m.textContent='Das hast du schon.'; } else { const f=(it.nicht||[]).find(q=>new RegExp(q[0],'i').test(t)); if(f)fehl.add(f[1]); m.textContent=f?f[2]:'Das erkenne ich nicht. Probiere ein anderes Wort oder hol dir einen Tipp.'; } i.focus(); }; const fehl=new Set();
  const bt=h('button.neben',{type:'button',klick:()=>{ const w=it.w.find(w=>!da.has(w)); if(!w)return; tipps++; m.textContent='💡 '+w.tipp; i.focus(); }},'💡 Tipp'),bk=h('button.link',{type:'button',klick:()=>fertigListe()},'Mir fällt nichts mehr ein');
  const b=h('div',{},h('p',{},'Geschafft: ',zaehler),liste,h('div.mzeile',{},i,h('button.haupt',{type:'button',klick:rein},'Eintragen')),m,h('div.knopfreihe',{},bt,bk)); i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();rein();}});
  const fertigListe=()=>{ const fehlt=it.w.filter(w=>!da.has(w)); leeren(liste); it.w.forEach(w=>liste.append(h('li',{kl:da.has(w)?'':'fehlt'},h('b',{},w.n),w.p&&h('span',{},' '+w.p),!da.has(w)&&!o.still&&h('small',{},' fehlte')))); b.querySelector('.mzeile').remove();b.querySelector('.knopfreihe').remove();m.remove(); if(o.still)leeren(liste);
   const erg=!fehlt.length&&tipps<=1?'ok':fehlt.length<=Math.ceil(n/3)&&tipps<=n/2?'halb':'nein',x={tag:erg==='ok'?'':[...fehl][0]||it.tag,fb:fehlt.length?`${da.size} von ${n} wusstest du. Es fehlten: ${fehlt.map(w=>w.n).join(', ')}.`:tipps>1?`Alle ${n} gefunden, mit ${tipps} Tipps. Beim nächsten Mal schaffst du es mit weniger.`:''}; if(o.still||!it.auf)return ende(erg,x);
   const w=N.misch(it.w)[0],ta=h('textarea',{rows:3,maxlength:400,'aria-label':'Dein Beispiel'}),sp=LP.sprache.zu(ta),q=h('p.klein',{role:'status'}); const zeig=()=>{ LP.sprache.stopp(); const t=ta.value.trim(); ta.readOnly=true; kn.remove(); leeren(sp.feld); q.remove(); LP.ui.an(p,[h('p.bsp',{},h('b',{},'Zum Vergleich: '),w.bsp)]); ende(erg,{...x,text:t?w.n+': '+t:''}); };
   const kn=h('div.knopfreihe',{},h('button.haupt',{type:'button',klick:()=>{ if(ta.value.trim().split(/\s+/).length<4){q.textContent='Schreibe mindestens einen kurzen Satz.';return;} zeig(); }},'Vergleichen'),sp.knopf,h('button.link',{type:'button',klick:zeig},'Mir fällt nichts ein'));
   const p=h('div',{},h('h3',{},it.auf+' ',h('em',{},w.n)),ta,sp.feld,q,kn); bau(p); p.scrollIntoView({block:'nearest'}); };
  bau(b); mal(); },
 // Kalkulationsschema selbst beschriften: Die Zahlen stehen da, die Namen fehlen
 schema(){ const f=it.z.map(([n,rx,wert,vor],j)=>{ const i=h('input',{type:'text',autocomplete:'off',spellcheck:'false','aria-label':'Zeile '+(j+1)}); const l=h('label.kr',{kl:/^=/.test(vor)?'summe':''},h('span.sname',{},h('b',{'aria-hidden':'true'},vor||' '),i),h('b',{},wert)); return {i,l,n,rx}; }); let versuch=0; const m=h('p.klein',{role:'status'});
  const k=knopf('Prüfen',()=>{ if(f.some(x=>!x.i.value.trim())){m.textContent='Fülle jede Zeile aus. Wenn du unsicher bist, rate mit.';return;} versuch++; const falsch=f.filter(x=>!new RegExp(x.rx,'i').test(x.i.value)); if(!o.still)f.forEach(x=>{const ok=!falsch.includes(x);x.i.classList.remove('r','f');x.i.classList.add(ok?'r':'f');if(ok)x.i.disabled=true;});
   if(falsch.length&&versuch===1&&!o.still){m.textContent=`${f.length-falsch.length} von ${f.length} stimmen. Verbessere die roten Zeilen. Du hast noch einen Versuch.`;return;} f.forEach(x=>{x.i.disabled=true;}); k.remove(); m.textContent=''; if(!o.still)falsch.forEach(x=>x.l.append(h('small.loes',{},'Richtig: '+x.n))); ende(!falsch.length?(versuch===1?'ok':'halb'):falsch.length<=1?'halb':'nein',{tag:falsch.length?it.tag:'',fb:!falsch.length&&versuch>1?'Im zweiten Versuch richtig.':''}); });
  bau(h('div.kalk.schema',{},f.map(x=>x.l)),m,k); },
 sim(){ const d=S[it.sim],z=d.ziele[it.ziel],b=h('div.sim'); bau(b); const s=S.zeige(it.sim,b,()=>{m.textContent='';}); const m=h('p.klein',{role:'status'}); let v=0; const k=knopf('Ziel prüfen',()=>{ if(!z.ok(s.stand())){ v++; m.textContent=v<3?'Noch nicht. Ändere einen Schalter und beobachte, was passiert.':'Noch nicht. Lies die Aufgabe noch einmal und ändere immer nur einen Schalter.'; return; } sperre(b);k.remove(); m.textContent='✓ Ziel erreicht. '+z.w; const w=auswahl(mix(z.o),(x,el)=>{ const ok=x===z.o[0]; sperre(w); if(!o.still)markiere(w,el,ok,z.o[0]); ende(ok?(v>4?'halb':'ok'):'nein',{...grund(x),antwort:txt(x)}); }); bau(w); }); bau(m,k); m.before(b); },
 baum(){ const n=S.baum[it.baum]; let i=0,falsch=0; const b=h('div.baum'); bau(b); const schritt=()=>{ const q=n[i],z=h('div.bs',{},h('p',{},h('b',{},(i+1)+'. '+q.q),h('small',{},q.h)),h('div.zwei',{},['ja','nein'].map(a=>h('button.opt',{type:'button',klick:e=>{ const ok=a===it.pfad[i]; const el=e.currentTarget; if(!ok){falsch++;el.classList.add('f');el.disabled=true;z.append(h('p.klein',{role:'status'},'Schau noch einmal in den Fall. Hier passt „'+it.pfad[i]+'“.'));} else el.classList.add('r'); sperre(z); if(!ok)[...z.querySelectorAll('.opt')].find(x=>x!==el).classList.add('r'); const w=it.pfad[i]; if(w==='ja'||i===n.length-1){ urteil(); } else {i++;schritt();} }},a==='ja'?'Ja':'Nein')))); b.append(z); };
  const urteil=()=>{ const r=mix(['nichtig','anfechtbar','wirksam']); const w=auswahl(r,(x,el)=>{ const ok=x===it.erg; sperre(w); markiere(w,el,ok,it.erg); ende(ok&&!falsch?'ok':ok&&falsch===1?'halb':'nein',{tag:it.tag,antwort:x}); }); bau(h('p',{},h('b',{},'Also ist das Rechtsgeschäft …')),w); }; schritt(); },
 text(){ let modus=o.einfach?'wahl':'text'; const f=h('div'); const mal=()=>{ leeren(f); if(modus==='wahl'){ f.append(h('p.klein',{},`Wähle die ${it.altr} Sätze, die in eine gute Antwort gehören.`)); const an=new Set(),b=h('div.opts'); mix(it.alt).forEach(x=>{const e=h('button.opt.haken',{type:'button','aria-pressed':'false',klick:()=>{an.has(x)?an.delete(x):an.add(x);e.setAttribute('aria-pressed',an.has(x));k.disabled=an.size!==it.altr;}},txt(x));e._x=x;b.append(e);}); const k=knopf('Prüfen',()=>{ sperre(f);k.remove(); const fa=[...an].filter(Array.isArray); if(!o.still)[...b.children].forEach(e=>{const ri=!Array.isArray(e._x);if(an.has(e._x)||ri)e.classList.add(ri?'r':'f');}); ende(fa.length?'nein':'ok',{...(fa.length?grund(fa[0]):{}),auswahl:true}); }); k.disabled=true; f.append(b,k,h('button.link',{type:'button',klick:()=>{modus='text';mal();}},'Lieber selbst schreiben')); return; }
   const ta=h('textarea',{rows:5,maxlength:900,'aria-label':'Deine Antwort',placeholder:'Schreibe in ganzen Sätzen. Rechtschreibung wird nicht bewertet.'}); const m=h('div',{role:'status'}); let runde=0,geprueft=null; const k=knopf(it.mail?'Senden':'Prüfen',los);
   const sp=LP.sprache.zu(ta);
   async function los(){ LP.sprache.stopp(); const p=N.pruefText(it,ta.value); if(p.kurz){leeren(m).append(h('p.klein',{},'Schreibe bitte mindestens einen ganzen Satz mit Begründung.'));return;} if(o.still){sperre(f);ende(p.ok?'ok':p.halb?'halb':'nein',{text:ta.value,treffer:p.treffer,tag:it.tag});return;}
    if(ta.value.trim()===geprueft){ LP.ui.toast('Ändere zuerst deine Antwort im Feld.'); ta.focus(); return; }
    runde++; let tr=p.treffer,ki=null; if(o.ki){ k.disabled=true; ta.readOnly=true; leeren(m).append(h('p.klein',{},'Deine Antwort wird gelesen …')); try{ki=await o.ki(it,ta.value,runde);}catch(e){ki=null;} k.disabled=false; ta.readOnly=false; if(ki&&ki.kriterien)tr=ki.kriterien; }
    const n=tr.filter(Boolean).length,ok=n===tr.length; leeren(m).append(h('ul.krit',{},it.krit.map((c,i)=>h('li',{kl:tr[i]?'r':'o'},(tr[i]?'✓ ':'○ ')+c.t))),ki?.rueckmeldung?h('p.kibox',{},h('b',{},'KI-Rückmeldung: '),ki.rueckmeldung):'');
    const abgabe=(erg,x)=>{sperre(f);k.remove();sp.knopf.remove();leeren(sp.feld);satz.remove();m.append(h('details.muster',{open:erg!=='ok'},h('summary',{},'Musterlösung'),h('p',{},it.muster)));ende(erg,{text:ta.value,treffer:tr,tag:erg==='ok'?'':it.tag,ki:!!ki,...x});};
    if(ok)return abgabe('ok'); geprueft=ta.value.trim();
    // Verbessern geht, bis alles stimmt oder die lernende Person selbst die Musterlösung aufdeckt. Nach fünf Prüfungen kommt sie von allein.
    if(runde>=5)return vergleich(tr,n); k.textContent='Verbesserte Antwort prüfen';
    LP.ui.an(m,[h('p',{},h('b',{},'Verbessere deine Antwort oben im Feld. '),ki?.nachfrage||'Ergänze die Punkte mit ○.',' Dann prüfe noch einmal.'),h('div.knopfreihe',{},h('button.neben',{type:'button',klick:()=>{ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length);ta.scrollIntoView({block:'center'});}},'✏️ Antwort verbessern'),runde>1&&h('button.link',{type:'button',klick:()=>vergleich(tr,n)},'Musterlösung zeigen und abschließen'))]); }
   function vergleich(tr,n){ LP.sprache.stopp(); ta.readOnly=true; k.remove();sp.knopf.remove();leeren(sp.feld);satz.remove(); m.querySelector('.knopfreihe')?.previousElementSibling?.remove(); m.querySelector('.knopfreihe')?.remove();
    const wahl=(t,erg,x)=>h('button.opt',{type:'button',klick:()=>{ v.replaceChildren(h('p',{},'Deine Einschätzung: '+t+'.')); sperre(f); ende(erg,{text:ta.value,treffer:tr,...x}); }},t);
    const v=h('div',{},h('p',{},h('b',{},'Vergleiche ehrlich: '),'Stehen die Punkte mit ○ sinngemäß in deiner Antwort? Ändern kannst du sie jetzt nicht mehr.'),h('div.zwei',{},wahl('Ja, nur anders gesagt',n>=tr.length/2?'ok':'halb',{selbst:1}),wahl('Nein, das fehlt noch',n>=tr.length/2?'halb':'nein',{tag:it.tag})));
    m.append(h('details.muster',{open:true},h('summary',{},'Musterlösung'),h('p',{},it.muster)),v); v.scrollIntoView({block:'nearest'}); }
   const satz=h('button.link',{type:'button',klick:()=>{LP.sprache.stopp();modus='wahl';mal();}},'Lieber Sätze auswählen');
   f.append(it.mail?LP.auf.neuemail(it.mail,ta):ta,h('p.klein',{},'Nenne keine echten Namen in deiner Antwort. Beim Sprechen wandelt oft Google, Microsoft oder Apple deine Stimme in Text um.'),sp.feld,m,h('div.knopfreihe',{},k,sp.knopf),satz); }; bau(f); mal(); }
 };
 T[it.t]();
});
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

// Lernweg: Input vor den Aufgaben und Lernszenarien.
// t = Helfer aus app.js: {neu,kopf,haupt,neben,link,film,merke,anlauf,weiter,start,station,info,opt}
LP.lernweg = t => {
const {h,md,leeren,toast}=LP.ui,N=LP.kern; const L={}; const st=()=>LP.app.d.st;
const kurz=(s,n)=>String(s||'').trim().slice(0,n);
const er=(c,x)=>{ const s=st(); (s.er||={})[c]=Object.assign({},s.er[c],x,{ts:Date.now()}); t.merke(); };
const sz=(id,x)=>{ const s=st(); (s.sz||={})[id]=Object.assign({},s.sz[id],x,{ts:Date.now()}); t.merke(); };
const weg=(namen,i)=>h('ol.weg',{'aria-label':'Dein Weg'},namen.map((n,j)=>h('li',{kl:j<i?'fertig':j===i?'jetzt':'','aria-current':j===i?'step':null},n)));
const lies=x=>t.link('🔊 Vorlesen',()=>LP.ui.lies(x));
const zeigNeu=e=>{ e.setAttribute('tabindex','-1'); e.focus({preventScroll:true}); e.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}); };
// Auswahl mit fester Reihenfolge; richtig ist immer die erste Antwort der Liste. zeig = Rückmeldung einfärben
const wahl=(o,r,f,zeig)=>{ const b=h('div.opts',{role:'group','aria-label':'Antworten'}); r.forEach(i=>{ b.append(h('button.opt',{type:'button','data-r':zeig&&i===0?'1':null,klick:e=>{ const el=e.currentTarget; b.querySelectorAll('button').forEach(x=>x.disabled=true); if(zeig){ el.classList.add(i===0?'r':'f'); el.append(h('span.zeichen',{},i===0?' ✓':' ✗')); if(i!==0){const x=b.querySelector('[data-r]');x.classList.add('r');x.append(h('span.zeichen',{},' ✓'));} } else el.classList.add('an'); f(i); }},md(o[i]))); }); return b; };

// ---------- Input: kommt einmal vor der ersten Station seines Blocks. st.inp[id] = {s Sekunden, ab 1 = „kann ich schon“ gewählt, ts}
// In kleinen Schritten: ein Bildschirm, ein Gedanke. Dazwischen eine kurze Frage aus dem Kopf (LP.schritte), sie zählt nicht.
const inputTeile=i=>{ const s=LP.schritte?.[i.id]||[]; let von=0; const aus=s.map(([bis,q,o,e])=>{ const x={von,bis,frage:q?{q,o,e}:null}; von=bis; return x; }); return [...aus,{von,bis:i.b.length,frage:null}]; };
L.input=async(i,nach)=>{ const noch=t.anlauf(),t0=Date.now(),c=i.k[0],S=inputTeile(i); let w=st().er?.[c]?.w||'';
 const fertig=ab=>{ const k=st(); (k.inp||={})[i.id]={s:Math.round(Math.min(3600,(k.inp[i.id]?.s||0)+(Date.now()-t0)/1000)),...(ab?{ab:1}:{}),ts:Date.now()}; if(w.split(/\s+/).length>3)er(c,{w}); t.merke(); };
 const ab=await new Promise(ok=>{
  const kopf=n=>[t.kopf(null,h('span.zaehler',{},`Input ${n+1} von ${S.length}`)),h('div.ischritte',{'aria-hidden':'true'},S.map((_,j)=>h('i',{kl:j<n?'da':j===n?'jetzt':''})))];
  const zeig=n=>{ LP.ui.stumm(); const letzte=n===S.length-1,teil={...i,b:i.b.slice(S[n].von,S[n].bis)}; const ta=letzte&&!t.opt().einfach&&h('textarea',{rows:2,maxlength:240,'aria-label':'Dein Merksatz',placeholder:'Das Wichtigste ist …',on:{input:e=>w=kurz(e.target.value,240)}}); if(ta)ta.value=w;
   t.neu('aufgabe',...kopf(n),n===0&&(nach?h('p.hinweis',{},'Das saß noch nicht ganz. Hier ist der Input dazu. Danach geht es mit den Aufgaben weiter.'):h('p.klein',{},`Neues Thema. ${S.length} kurze Schritte, zusammen etwa ${i.min} Minuten. Danach kommen die Aufgaben.`)),n===0&&!nach&&t.link('Das kann ich schon, direkt zu den Aufgaben',()=>ok(1)),
    h('section.karte.info',{},n===0?LP.input.kopf(i):h('p.ober',{tabindex:'-1'},i.t),t.link('🔊 Vorlesen',()=>LP.ui.lies(LP.input.text(teil))),LP.input.teile(teil),letzte&&i.buch&&h('p.klein',{},'📘 Zum Nachlesen im Arbeitsheft: '+i.buch),ta&&h('details.kl',{},h('summary',{},'✍️ Eigener Merksatz (freiwillig)'),h('p.klein',{},'Du findest ihn später unter „Mein Stand“. Schreibe keine Namen.'),ta)),
    t.haupt(letzte?'Fertig, jetzt zu den Aufgaben':'Weiter',async()=>{ if(!letzte)return S[n].frage?frage(n):zeig(n+1);
     if((Date.now()-t0)/1000<i.min*12&&!nach&&!await LP.ui.fenster('Schon fertig?',h('p',{},`Für diesen Input brauchst du etwa ${i.min} Minuten. Wenn du ihn nur überfliegst, werden die Aufgaben schwer.`),[['Noch einmal von vorn',0,'haupt'],['Ich bin wirklich fertig',1]]))return zeig(0); ok(0); }),
    n>0&&h('p.mitte',{},t.link('‹ Einen Schritt zurück',()=>zeig(n-1)))); };
  const frage=n=>{ const f=S[n].frage,rest=h('div',{'aria-live':'polite'}); t.neu('aufgabe',...kopf(n),h('section.karte.zfrage',{},h('p.ober',{},'Kurz gefragt · zählt nicht'),h('h2',{tabindex:'-1'},f.q),wahl(f.o,LP.kern.misch(f.o.map((_,j)=>j)),j=>{ LP.ui.leeren(rest); LP.ui.an(rest,[h('p',{},h('b',{},j===0?'Genau. ':'Noch nicht. '),f.e),t.haupt('Weiter',()=>zeig(n+1))]); },true),rest),h('p.mitte',{},t.link('‹ Noch einmal nachlesen',()=>zeig(n)))); };
  zeig(0); });
 if(!noch())return false; LP.ui.stumm(); fertig(ab); return true; };

// ---------- Lernszenarien: erst entscheiden, später im Gespräch lösen (zu zweit, zu dritt oder allein mit der Seite)
const PH=['Fall','Gespräch','Wendung','Ergebnis','Vergleich'];
const inputs=s=>h('p.mitte',{},[...new Set(s.k.map(LP.inputVon))].filter(Boolean).map(i=>h('button.link',{type:'button',klick:()=>LP.input.fenster(i)},'📖 Input: '+i.t)));
const fallBox=(s,auf)=>[h('details.karte.kl.fallbox',{open:!!auf},h('summary',{},s.film?'📄 Den Fall noch einmal ansehen oder lesen':'📄 Den Fall noch einmal lesen'),LP.ui.film(s.film),h('p',{},s.rolle),s.sit.map(x=>h('p',{},md(x)))),inputs(s)];
const kopfS=(s,extra)=>t.kopf(null,h('span.zaehler',{},extra||'Lernszenario'));
const X=s=>N.szVon(st(),s.id);
const seite=(s,ph,...k)=>new Promise(ok=>t.neu('aufgabe',kopfS(s),weg(PH,ph),...k.map(f=>typeof f==='function'?f(ok):f)));
const spaeter=(s,zaehlt=1)=>{ const p=X(s).sp; sz(s.id,{sp:[N.tag(),(p?.[1]||0)+zaehlt]}); };
const imUnterricht=()=>N.istStunde(N.tag(),LP.app.d.cfg.klasse)&&new Date().getHours()<14;
const beispiel=(titel,text)=>h('details.kl.bspantw',{},h('summary',{},titel),h('p',{},text));

L.szene=async(s,art)=>{ const noch=t.anlauf(); let x=X(s);
 // 1. Fall und spontane Entscheidung
 if(x.v1===undefined){ const v=await seite(s,0,ok=>[h('section.karte.szene',{},h('p.ober',{},'Lernszenario · '+LP.kapitel[s.kap].n),h('h1',{tabindex:'-1',kl:'kleiner'},s.t),h('p.klein',{},s.rolle),LP.ui.film(s.film),s.film&&h('h3',{},'Der Fall zum Nachlesen'),s.sit.map(y=>h(s.film?'p':'p.gross',{},md(y))),h('h2.frage',{},s.frage),h('p.klein',{},'Entscheide spontan, ohne nachzuschlagen. Es wird nicht bewertet.'),wahl(s.v,N.szFolge(s),ok),lies([s.t+'.',s.rolle,...s.sit,s.frage].join(' '))),art&&h('p.mitte',{},t.link('Später machen',()=>{spaeter(s);t.weiter();}))]); if(!noch())return; sz(s.id,{v1:v}); x=X(s);
  if(art!=='loesen'){ await seite(s,0,ok=>[h('section.karte',{},h('p.ober',{},s.t),h('h2',{tabindex:'-1'},'Deine erste Meinung'),h('p.blase',{},'„'+s.v[v]+'“'),h('h3',{},'👥 Eine Minute Austausch'),h('p',{},'Frag jemanden neben dir: Wie siehst du das? Nennt beide einen Grund. Seid ihr verschiedener Meinung, versucht euch zu überzeugen.'),h('p.klein',{},'Du bist gerade allein? Dann überlege, was jemand mit der anderen Meinung sagen würde.'),h('h3',{},'Das müsst ihr klären, um sicher zu entscheiden:'),h('ul',{},s.wissen.map(w=>h('li',{},w))),h('p.klein',{},'Dafür kommt jetzt der Input. Danach übst du an den Stationen, und am Ende löst du den Fall im Gespräch.')),t.haupt(art==='start'?'Weiter zum Input':'Weiter',ok)]); if(!noch())return; return art==='start'?t.weiter():t.start(); } }
 const noch1=art==='nochmal';if(x.e&&!noch1)return L.schluss(s);
 // Aus dem Kapitel geöffnet, aber die Stationen fehlen noch: selbst entscheiden
 if(!art&&!x.m&&!s.k.every(c=>N.fertig(N.von(st(),c)))){ const los=await seite(s,0,ok=>[h('section.karte',{},h('p.ober',{},'Lernszenario'),h('h1',{tabindex:'-1',kl:'kleiner'},s.t),h('p',{},'Leichter geht es, wenn du zuerst diese Kann-Sätze erarbeitest: '+s.k.filter(c=>!N.fertig(N.von(st(),c))).join(', ')+'. Danach kommt der Fall von selbst.')),t.haupt('Erst die Stationen',()=>ok(0)),h('p.mitte',{},t.link('Trotzdem jetzt lösen',()=>ok(1)))]); if(!noch())return; if(!los)return t.start(); }
 // 2. Mit wem?
 if(!x.m||noch1){ const jetzt=imUnterricht(),gegen=s.ro.b[0],ki=kiDa(s); const m=await seite(s,1,ok=>[h('section.karte',{},h('p.ober',{},'Lernszenario · etwa '+s.min+' Minuten'),h('h1',{tabindex:'-1',kl:'kleiner'},s.t),h('p',{},'Jetzt löst du den Fall im Gespräch. Deine erste Meinung war:'),h('p.blase',{},'„'+s.v[x.v1]+'“'),!noch1&&LP.app.zeitHinweis(s.min),h('h2.frage',{},'Mit wem arbeitest du?'),
   h('div.opts',{},[ki&&['k','🤖 Mit der KI','Die KI spielt: '+s.ki.n+'. Du wählst, wie die Person gelaunt ist, und schreibst frei.'],['p','👥 Zu zweit',jetzt?'Frag jemanden neben dir. Vorwissen braucht nur eine Person. Ein Gerät reicht.':'Auch am Telefon möglich. Vorwissen braucht nur eine Person.'],['g','👥👤 Zu dritt','Eine Person beobachtet und gibt Rückmeldung.'],!ki&&['a','💬 Allein','Die Seite spielt die Gegenseite: '+gegen+'. Du antwortest.']].filter(Boolean).map(([w,a,b])=>h('button.opt.wer',{type:'button',klick:()=>ok(w)},h('b',{},a),h('small',{},b))))),fallBox(s),
   h('p.mitte',{},t.link('Ich habe diesen Fall schon mit jemandem gespielt',()=>ok('s'))),ki&&h('p.mitte',{},t.link('Allein und ohne KI',()=>ok('a'))),art&&!noch1&&h('p.mitte',{},t.link(jetzt?'Gerade hat niemand Zeit, später machen':'Lieber in der nächsten Stunde mit jemandem',()=>ok('')))]); if(!noch())return;
  if(!m){ spaeter(s,jetzt?1:0); return t.weiter(); } sz(s.id,m==='s'?{m:'p',p:3}:{m,p:0}); x=X(s); }
 if(x.m==='k'&&!kiDa(s)&&(x.p||0)<2){ sz(s.id,{m:'a'}); x=X(s); }
 const allein=x.m==='a'||x.m==='k',p=()=>X(s).p||0;
 // Zahlen, die das Gespräch braucht
 if(p()<1){ for(let n=0;n<(s.vor||[]).length;n++){ const it=s.sch[s.vor[n]]; await aufgabe(s,it,1,'Vorbereitung '+(n+1)+' von '+s.vor.length,allein?'':'Rechnet jeder für sich und vergleicht erst dann.'); if(!noch())return; }
  sz(s.id,{p:1}); }
 // 3. Gespräch
 if(p()<2){ if(X(s).m==='k'&&!await mitKI(s,noch)&&noch())sz(s.id,{m:'a'}); if(!noch())return; if(X(s).m==='k'); else if(allein)await allein3(s,noch); else await zusammen(s,x.m==='g',noch); if(!noch())return; sz(s.id,{p:2}); }
 // 4. Wendung
 if(p()<3){ await wendung(s,allein); if(!noch())return; sz(s.id,{p:3}); }
 // 5. Ergebnis in eigenen Worten
 if(p()<4){ const e=await aufgabe(s,s.text,3,allein?'Dein Ergebnis':'Euer Ergebnis',allein?'':'Einigt euch auf eine Antwort. Eine Person schreibt.'); if(!noch())return; sz(s.id,{p:4,tr:e.erg==='ok'?1:e.erg==='halb'?2:0,...(e.text?{t:kurz(e.text,500)}:{})}); }
 // 6. Noch einmal entscheiden
 const v2=await seite(s,4,ok=>h('section.karte',{},h('p.ober',{},s.t),h('h2.frage',{tabindex:'-1'},s.frage),h('p',{},'Wie entscheidest du jetzt?'),wahl(s.v,N.szFolge(s),ok))); if(!noch())return; sz(s.id,{v2,e:N.tag()}); L.schluss(s); };

// Eine Aufgabe im Szenario stellen und Rückmeldung zeigen
const aufgabe=async(s,it,ph,titel,hinweis)=>{ const letzte=it===s.text,feld=h('div.karte.aufg'); t.neu('aufgabe',kopfS(s,titel),weg(PH,ph),fallBox(s),hinweis&&h('p.hinweis',{},'👥 '+hinweis),h('div.werkz',{},h('span.stufe',{},titel),h('button.link',{type:'button',klick:()=>LP.ui.lies(LP.auf.vorlese(it))},'🔊 Vorlesen')),feld);
 const ich=LP.app.lernweg._n=(LP.app.lernweg._n||0)+1; const e=await LP.auf.zeige(it,feld,{einfach:t.opt().einfach}); if(ich!==LP.app.lernweg._n||!feld.isConnected)return e;
 await new Promise(ok=>{ const b=h('div.rueck',{kl:e.erg,role:'status',tabindex:'-1'}); LP.ui.an(b,[h('h3',{},letzte?(e.erg==='ok'?'Gut begründet':'Danke für deine Antwort'):e.erg==='ok'?'Richtig':e.erg==='halb'?'Fast':'Noch nicht richtig'),e.fb&&h('p',{},e.fb),!e.fb&&e.erg==='nein'&&LP.tags[e.tag]&&h('p',{},LP.tags[e.tag].h),it.e&&h('p',{},it.e),t.haupt(letzte?'Zum Vergleich':'Weiter',ok)]); feld.after(b); b.focus({preventScroll:true}); b.scrollIntoView({block:'nearest'}); }); return e; };

// Gespräch zu zweit oder zu dritt: Rollenkarten nacheinander lesen, dann reden. Das Gerät liegt in der Mitte und gibt die Einwände vor.
const rolle=(b,r)=>h('div.rolle',{},h('p.ober',{},'Rolle '+b),h('h2',{tabindex:'-1'},r[0]),h('p.gross',{},r[1]));
const zusammen=async(s,dritt,noch)=>{ const {a,b,c}=s.ro;
 await seite(s,1,ok=>[h('p.hinweis',{},'👥 Rolle A bekommt, wer die Stationen schon geschafft hat.'),h('section.karte',{},rolle('A',a),h('p.klein',{},'Darüber weißt du schon Bescheid: '+s.wissen.join(' '))),fallBox(s),s.info&&h('p.hinweis',{},s.info),t.haupt('Gelesen, Gerät weitergeben',ok)]); if(!noch())return;
 await seite(s,1,ok=>[h('p.hinweis',{},'Lies diese Karte allein. Rolle A schaut kurz weg.'),h('section.karte',{},rolle('B',b),h('p.klein',{},'Du beginnst jede Runde mit einem Satz, den die Seite dir zeigt. Sprich ihn so, wie die Person ihn sagen würde.')),fallBox(s,true),t.haupt(dritt?'Gelesen, Gerät weitergeben':'Gelesen, Gerät in die Mitte',ok)]); if(!noch())return;
 if(dritt){ await seite(s,1,ok=>[h('section.karte',{},rolle('C',['Beobachtung','Du hörst zu und machst dir Stichworte.']),h('h3',{},'Achte darauf:'),h('p',{},c)),t.haupt('Gelesen, Gerät in die Mitte',ok)]); if(!noch())return; }
 for(let n=0;n<s.ein.length;n++){ const e=s.ein[n]; await seite(s,1,ok=>[h('section.karte',{},h('p.ober',{},`Gespräch, Runde ${n+1} von ${s.ein.length}`),h('p.klein',{},'Rolle B sagt:'),h('p.blase.gross',{tabindex:'-1'},'„'+e.t+'“'),h('p',{},h('b',{},'Rolle A antwortet frei. '),'Redet so lange, bis B zufrieden ist.'),h('p.klein',{},'B kann nachhaken: „'+e.h+'“'),beispiel('Ihr kommt nicht weiter? So könnte A antworten',e.b)),s.info&&h('p.hinweis',{},s.info),t.haupt(n<s.ein.length-1?'Nächste Runde':'Gespräch beenden',ok)]); if(!noch())return; }
 if(dritt)await seite(s,1,ok=>[h('section.karte',{},h('p.ober',{},'Rückmeldung'),h('h2',{tabindex:'-1'},'Jetzt spricht Rolle C'),h('p.gross',{},c),h('p',{},'Was war überzeugend? Was hat gefehlt?')),t.haupt('Weiter',ok)]); };

// Gespräch allein: Die Seite bringt die Einwände, prüft die Antwort mit Stichworten und hakt einmal nach
const allein3=async(s,noch)=>{ const {a,b}=s.ro,verlauf=h('div.chat',{role:'log','aria-label':'Gespräch'}),g=[];
 await new Promise(ende=>{ const unten=h('div'); t.neu('aufgabe',kopfS(s),weg(PH,1),fallBox(s),h('section.karte',{},h('p.ober',{},'Gespräch mit: '+b[0]),h('h2',{tabindex:'-1'},a[0]),h('p',{},a[1])),s.info&&h('p.hinweis',{},s.info),verlauf,unten);
  const sagt=(x,ich)=>{ verlauf.append(h('p',{kl:ich?'ich':'du2'},h('small',{},ich?'Du':b[0]),x)); };
  const runde=n=>{ if(n>=s.ein.length){ leeren(unten).append(t.haupt('Gespräch beenden',ende)); return; } const e=s.ein[n]; sagt(e.t); let v=0;
   const ta=h('textarea',{rows:3,maxlength:300,'aria-label':'Deine Antwort',placeholder:'Antworte in ein oder zwei Sätzen.'}),m=h('p.klein',{role:'status'});
   const weiter=(gut)=>{ verlauf.append(gut?h('p.antw.gut',{},'✓ Das klingt überzeugend.'):h('p.antw',{},'Vergleiche deine Antwort mit dem Beispiel.'),beispiel('So könnte eine Antwort klingen',e.b)); if(!gut)verlauf.lastChild.open=true; leeren(unten).append(t.haupt(n<s.ein.length-1?'Weiter im Gespräch':'Zum Ende des Gesprächs',()=>runde(n+1))); unten.scrollIntoView({block:'nearest'}); };
   const los=()=>{ const w=kurz(ta.value,300); if(w.split(/\s+/).length<3){m.textContent='Antworte bitte mit einem ganzen Satz.';return;} m.textContent=''; sagt(w,true); g[n]=kurz(w,200); sz(s.id,{g:g.slice()}); const gut=N.szPasst(w,e.rx); if(gut||v++)return weiter(gut); sagt(e.h); ta.value=''; ta.focus({preventScroll:true}); unten.scrollIntoView({block:'nearest'}); };
   leeren(unten).append(ta,m,h('div.knopfreihe',{},t.haupt('Antworten',los)),h('p.mitte',{},t.link('Ich antworte lieber laut',()=>{sagt('(laut geantwortet)',true);verlauf.append(beispiel('Vergleiche: So könnte eine Antwort klingen',e.b));verlauf.lastChild.open=true;leeren(unten).append(t.haupt(n<s.ein.length-1?'Weiter im Gespräch':'Zum Ende des Gesprächs',()=>runde(n+1)));}))); if(n)unten.scrollIntoView({block:'nearest'}); };
  runde(0); }); };

// Gespräch mit der KI: Laune wählen, frei schreiben, Rückmeldung. Gibt false zurück, wenn es ohne KI weitergehen soll.
const kiDa=s=>!!(s.ki&&LP.app.d.cfg?.ges&&LP.app.d.token);
const zieleL=(k,z)=>h('ul.kiziele',{},[...k.z,'Bleib höflich und sachlich.'].map((x,i)=>h('li',{kl:z[i]?'ja':''},h('span',{'aria-label':z[i]?'erreicht':'noch offen'},z[i]?'✓':'○'),' ',x)));
const mitKI=async(s,noch)=>{ const k=s.ki; for(;;){
 const l=await seite(s,1,ok=>[h('section.karte',{},h('p.ober',{},'Gespräch mit der KI · etwa 5 Minuten'),h('h1',{tabindex:'-1',kl:'kleiner'},k.i+' '+k.n),h('p',{},h('b',{},'Dein Auftrag: '),k.a),h('h2.frage',{},'Wie soll die Person gelaunt sein?'),h('div.opts',{},Object.entries(LP.launen).map(([w,[i,a,b]])=>h('button.opt.wer',{type:'button',klick:()=>ok(w)},h('b',{},i+' '+a),h('small',{},b)))),h('p.klein',{},'Eine KI spielt diese Rolle. Was du schreibst, geht ohne deine Kennung an die KI. Schreibe keine echten Namen und nichts Privates. Auch eine KI macht Fehler: Vergleiche am Ende mit der Lösung.')),fallBox(s),h('p.mitte',{},t.link('Lieber ohne KI',()=>ok('')))]); if(!noch())return true; if(!l)return false;
 const v=[]; let z=[],geschafft=false,hilfe=false; sz(s.id,{l,g:[],kz:[],kf:''});
 const weiter=await new Promise(ende=>{ const ziele=h('div',{},zieleL(k,z)),verlauf=h('div.chat',{role:'log','aria-label':'Gespräch'}),unten=h('div'),stand=h('p.klein',{role:'status'}); const sagt=(x,ich)=>{const p=h('p',{kl:ich?'ich':'du2'},h('small',{},ich?'Du':k.n),x);verlauf.append(p);return p;};
  t.neu('aufgabe',kopfS(s,LP.launen[l][0]+' '+LP.launen[l][1]),weg(PH,1),h('details.karte.kl',{open:true},h('summary',{},'🎯 Dein Auftrag'),h('p',{},k.a),ziele),fallBox(s),verlauf,unten); sagt(k.s[l]);
  const ta=h('textarea',{rows:3,maxlength:300,'aria-label':'Deine Antwort',placeholder:'Schreibe, was du sagen würdest.'}),kn=t.haupt('Senden',()=>los()); const schluss=h('p.mitte',{hidden:true},t.link('Gespräch beenden',()=>ende(true))); let rest=8;
  const zeigStand=()=>{stand.textContent=(z.length&&z.every(Boolean)?'Alle Ziele sind erreicht. Überzeuge die Person jetzt noch zum Schluss. ':'')+`Du hast noch ${rest} ${rest===1?'Antwort':'Antworten'}.`;}; zeigStand();
  const frag=async()=>{ kn.disabled=ta.disabled=true; schluss.hidden=true; const tippt=sagt('schreibt …'); tippt.classList.add('tippt'); unten.scrollIntoView({block:'nearest'}); let r; try{ r=await LP.netz.ruf('gespraech',{token:LP.app.d.token,s:s.id,l,v},60000); }catch(e){ tippt.remove(); if(!noch())return; const b=h('div.rueck.halb',{role:'alert'},h('p',{},(e.fehler||'Die KI antwortet gerade nicht.')+' Deine Antwort ist noch da.')); b.append(h('div.knopfreihe',{},t.neben('Noch einmal senden',()=>{b.remove();frag();}),t.neben('Ohne KI weiter',()=>ende(false)))); unten.before(b); b.scrollIntoView({block:'nearest'}); return; }
   tippt.remove(); if(!noch())return; v.push(r.antwort); sagt(r.antwort); z=r.z; geschafft=r.geschafft; hilfe=r.hilfe; rest=r.rest; leeren(ziele).append(zieleL(k,z)); sz(s.id,{kz:z.map(Number),g:hilfe?[]:v.filter((_,i)=>i%2===0).map(x=>kurz(x,200))});
   if(r.ende){ leeren(unten).append(h('p.mitte',{},'Das Gespräch ist beendet.'),t.haupt(hilfe?'Weiter':'Zur Rückmeldung',()=>ende(true))); } else { kn.disabled=ta.disabled=false; ta.value=''; schluss.hidden=false; zeigStand(); if(matchMedia('(pointer:fine)').matches)ta.focus({preventScroll:true}); } unten.scrollIntoView({block:'nearest'}); };
  const los=()=>{ const w=kurz(ta.value,300); if(!w)return void(stand.textContent='Schreibe zuerst eine Antwort.'); v.push(w); sagt(w,true); frag(); };
  unten.append(ta,stand,kn,schluss); }); if(!noch())return true; if(!weiter)return false;
 if(hilfe){ await seite(s,1,ok=>[h('section.karte',{},h('h2',{tabindex:'-1'},'Du bist nicht allein'),h('p',{},'Sprich mit deiner Lehrkraft oder mit jemandem, dem du vertraust. Die Nummer gegen Kummer erreichst du kostenlos und anonym unter ',h('a',{href:'tel:116111'},'116 111'),'. In einer akuten Gefahr wähle 112.'),h('p.klein',{},'Was du geschrieben hast, wird auf dieser Seite nicht gespeichert.')),t.haupt('Weiter',ok)]); return true; }
 const nochmal=await new Promise(ok=>{ const f=h('div',{role:'status'},h('p.klein',{},'Die Rückmeldung wird geschrieben …')); t.neu('aufgabe',kopfS(s),weg(PH,1),h('section.karte',{},h('p.ober',{},'Rückmeldung · '+LP.launen[l][0]+' '+LP.launen[l][1]),h('h2',{tabindex:'-1'},geschafft?'Geschafft! Du hast überzeugt.':'Noch nicht ganz überzeugt'),zieleL(k,z),f,k.hin&&h('p.hinweis',{},k.hin)),t.haupt('Weiter',()=>ok(false)),h('p.mitte',{},t.link('Noch einmal mit einer anderen Laune',()=>ok(true))));
  LP.netz.ruf('gespraech',{token:LP.app.d.token,s:s.id,l,v,z,fertig:1},60000).then(r=>{ sz(s.id,{kf:kurz(r.fachlich+' '+r.gespraech+' '+r.tipp,600)}); leeren(f).append(h('h3',{},'Fachinhalt'),h('p',{},r.fachlich),h('h3',{},'Gesprächsführung'),h('p',{},r.gespraech),h('p.merke',{},'💡 ',r.tipp)); },()=>{ leeren(f).append(h('p.klein',{},'Eine genauere Rückmeldung ist gerade nicht möglich. Die Ziele oben zeigen dir, was noch fehlt.')); }); }); if(!noch())return true; if(!nochmal)return true; } };

const wendung=(s,allein)=>{ const [f,q,b]=s.wend; return seite(s,2,ok=>{ const m=h('div',{role:'status'}); const k=t.haupt(allein?'Meine Überlegung vergleichen':'Unsere Überlegung vergleichen',()=>{ k.remove(); m.append(h('h3',{},'So kann man es sehen'),h('p',{},b),h('p.klein',{},allein?'Hast du es anders gesehen? Überlege, woran das liegt.':'Habt ihr es anders gesehen? Sprecht kurz darüber, woran das liegt.'),t.haupt('Weiter',ok)); m.scrollIntoView({block:'nearest'}); });
 return [fallBox(s),h('section.karte',{},h('p.ober',{},'Wendung: Der Fall ändert sich'),s.wmail?h('div',{tabindex:'-1'},LP.app.situation.shot(s.wmail)):h('p.gross',{tabindex:'-1'},f),h('h2.frage',{},q),h('p',{},allein?'Nimm dir eine Minute. Sag deine Antwort laut oder schreibe Stichworte auf Papier.':'👥 Tauscht die Rollen: Jetzt antwortet zuerst Rolle B und begründet. Rolle A hakt nach.'),k,m)]; }); };

L.schluss=s=>{ const x=X(s),gl=x.v1===x.v2,offen=s.sch.filter(i=>!(s.vor||[]).includes(s.sch.indexOf(i)));
 t.neu('aufgabe',kopfS(s),weg(PH,5),h('section.karte',{},h('p.ober',{},'Lernszenario gelöst'),h('h1',{tabindex:'-1',kl:'kleiner'},s.t),h('p',{},h('b',{},s.frage)),h('div.vorher',{},h('div',{},h('small',{},'Vorher'),h('p',{},(x.v1===0?'✓ ':'')+s.v[x.v1])),h('div',{},h('small',{},'Jetzt'),h('p',{},(x.v2===0?'✓ ':'')+s.v[x.v2]))),h('p',{},x.v2===0?(gl?'Deine erste Meinung war richtig. Jetzt kannst du sie auch begründen.':'Du hast deine Meinung geändert, weil du jetzt mehr weißt.'):'Schau dir die Lösung noch einmal genau an.'),h('h3',{},'Lösung'),h('p',{},md(s.loes)),h('p.merke',{},'💡 ',s.merke),x.t&&h('details.kl',{},h('summary',{},'Deine Antwort und die Musterlösung'),h('p',{},'„'+x.t+'“'),h('p.klein',{},'Muster: '+s.text.muster))),
 x.tr===0&&h('section.karte',{},h('h2',{},'Das lohnt sich noch einmal'),t.neben(s.text.k+' üben',()=>t.station(s.text.k))),t.haupt('Weiter',t.weiter),h('p.mitte',{},t.link(`Freiwillig: ${offen.length} kurze Fragen zum Fall`,()=>fragen(s,offen))),h('p.mitte',{},t.link('Fall noch einmal spielen, zum Beispiel mit getauschten Rollen',()=>L.szene(s,'nochmal')))); };
const fragen=async(s,offen)=>{ const noch=t.anlauf(),r=[]; for(let n=0;n<offen.length;n++){ const e=await aufgabe(s,offen[n],4,`Frage ${n+1} von ${offen.length}`); if(!noch())return; r[s.sch.indexOf(offen[n])]=e.erg==='ok'?1:e.erg==='halb'?2:0; sz(s.id,{r:Array.from(s.sch,(_,i)=>r[i]??null)}); } L.schluss(s); };
// Zeile im Kapitel, an der Stelle, an der der Fall von selbst kommt
L.zeile=s=>{ const x=X(s); return h('button.kzeile.szzeile',{type:'button',klick:()=>L.szene(s)},h('span.code',{'aria-hidden':'true'},'🎬'),h('span.kt',{},s.t,h('small',{},x.e?'✓ Lernszenario gelöst':x.m?'Lernszenario angefangen':'Lernszenario zu '+s.k.join(', ')+(N.kernweg(st())?', freiwillig':', kommt von selbst')))); };
L.saetze=()=>{ const e=st().er||{}; return N.codes.filter(c=>e[c]?.w).map(c=>[c,e[c].w]); };
return L; };

// Zusammenarbeit in der Lernsituation. Eine Person arbeitet auf ihrem Gerät und trägt die Kennungen der anderen ein (gr).
// Jede eingetragene Person bestätigt im eigenen Konto, erst dann kommt das Ergebnis dorthin. Der Server liest dafür nur, geschrieben wird immer im eigenen Lernstand.
// Stand in st.ls[id]: gr Kennungen der anderen, von wer eingegeben hat (nur bei übernommenen Ergebnissen), gt Zeit der übernommenen Fassung, bt eigener Beitrag,
// be bestätigt trotz eigener Lösung, nein abgelehnte Einträge, ei übernommenes Ergebnis selbst geändert
// L = Lernsituation aus situation.js, w = {X, setz, gehe, sichern} von dort, t = Helfer der Seite
LP.gruppe = (L,w,t) => {
const {h,leeren,toast}=LP.ui,N=LP.kern,{X,setz}=w,G={ein:[]}; const d=()=>LP.app.d,an=()=>!!d().token&&!d().probe;
const MUSTER=/^[0-9]{2}[A-ZÄÖÜ]{2}$/,PAUSE=5*6e4; let zuletzt=0,alt=false,laeuft=null;
const und=N.lsUnd;
const sit=id=>(LP.lsit||[]).find(s=>s.id===id);
const erledigt=e=>{ const x=N.lsVon(d().st,e.id); return x.von===e.von||(x.be||[]).includes(e.von)||(x.m&&!x.von&&(x.gr||[]).includes(e.von)); };
const nein=e=>(N.lsVon(d().st,e.id).nein||[]).includes(e.von);
// Einträge, zu denen diese Person noch nichts gesagt hat
G.offen=id=>G.ein.filter(e=>sit(e.id)&&(!id||e.id===id)&&!erledigt(e)&&!nein(e));

// ---------- Nachsehen, wer mich eingetragen hat. Höchstens alle fünf Minuten, außer auf Knopfdruck.
G.hole=sofort=>{ if(!an()||alt||(!sofort&&Date.now()-zuletzt<PAUSE))return Promise.resolve(false); if(laeuft)return laeuft; zuletzt=Date.now(); const wer=d().kennung;
 return laeuft=(async()=>{ const r=await LP.netz.ruf('gruppe',{token:d().token}); if(d().kennung!==wer)return false; const vor=JSON.stringify(G.offen()); G.ein=r.ein||[];
  for(const e of G.ein){ const x=N.lsVon(d().st,e.id); if(x.von===e.von&&e.ab&&e.ts>(x.gt||0)&&!x.ei)await uebernimm(e,x); } // die Gruppe hat weitergearbeitet
  return JSON.stringify(G.offen())!==vor; })().catch(x=>{ if(/Unbekannte Aktion/.test(x?.fehler||''))alt=true; return false; }).finally(()=>{laeuft=null;}); };
const uebernimm=async(e,mehr)=>{ const r=await LP.netz.ruf('gruppe',{token:d().token,von:e.von,id:e.id}); if(!r.erg)throw {fehler:'Das Ergebnis ist noch nicht abgegeben.'}; const st=d().st,eigen=Object.fromEntries(['rf0','rf1','un','h','e','s','v','bt','nein','be'].filter(k=>mehr[k]!==undefined).map(k=>[k,mehr[k]]));
 (st.ls||={})[e.id]={...r.erg,...eigen,von:e.von,gr:[e.von,...e.gr.filter(k=>k!==d().kennung)],gt:r.ts,ts:Date.now()}; t.merke(); };

// ---------- Eingabe im ersten Schritt
G.felder=s=>{ const x=X(s); if(x.von)return h('p.hinweis',{},`👥 Gemeinsames Ergebnis mit ${und(x.gr)}. Eingegeben hat es ${x.von}.`);
 if(!['z','g'].includes(x.m))return ''; if(!an())return h('p.klein',{},'Mit einem Konto könnt ihr hier eure Kennungen eintragen. Dann bekommen alle das Ergebnis.');
 const viele=x.m==='g',n=viele?3:1,m=h('p.klein',{role:'status'}); let nr=0;
 const felder=Array.from({length:n},(_,j)=>{ const i=h('input',{type:'text',maxlength:4,autocomplete:'off',autocapitalize:'characters',spellcheck:'false',placeholder:'z. B. 07AB','aria-label':viele?`Kennung ${j+1}`:'Kennung der anderen Person',on:{input:()=>lies(),change:()=>lies(true)}}); i.value=(x.gr||[])[j]||''; return i; });
 const lies=ende=>{ const roh=felder.map(i=>i.value.trim().toUpperCase()).filter(Boolean),gut=[...new Set(roh.filter(k=>MUSTER.test(k)&&k!==d().kennung))].slice(0,3); if(JSON.stringify(gut)!==JSON.stringify(X(s).gr||[]))setz(s,{gr:gut});
  const selbst=roh.includes(d().kennung),falsch=roh.find(k=>!MUSTER.test(k)&&(ende||k.length>3)); G.fehler=selbst?'Das ist deine eigene Kennung. Trage die der anderen ein.':roh.some(k=>!MUSTER.test(k))?'Eine Kennung besteht aus zwei Ziffern und zwei Buchstaben, zum Beispiel 07AB.':'';
  m.textContent=selbst||falsch?G.fehler:gut.length?`${und(gut)} ${gut.length>1?'bekommen':'bekommt'} euer Ergebnis, sobald ihr alles abgegeben habt, und ${gut.length>1?'bestätigen':'bestätigt'} es im eigenen Konto.`:'Ohne Kennung steht das Ergebnis nur in deinem Konto. Du kannst sie auch später eintragen.';
  const mein=++nr; if(gut.length&&!G.fehler&&!alt)LP.netz.ruf('gruppe',{token:d().token,kennungen:gut}).then(r=>{ if(mein!==nr||!r.fehlt?.length)return; m.textContent=`${und(r.fehlt)} gibt es in eurer Klasse nicht. Prüft die Kennung.`; }).catch(y=>{ if(/Unbekannte Aktion/.test(y?.fehler||''))alt=true; }); };
 const ui=h('div.lsgr',{},h('h3',{},viele?'Wer ist in deiner Gruppe?':'Mit wem arbeitest du?'),h('p.klein',{},viele?'Trage die Kennungen der anderen ein, höchstens drei.':'Trage die Kennung der anderen Person ein.'),h('div.lsgrf',{},felder),m); lies(); return ui; };
// Vor dem Abgeben und im Rückblick: wer das Ergebnis bekommt
G.zeile=s=>{ const x=X(s); if(!an()||!['z','g'].includes(x.m))return ''; if(x.von)return G.felder(s); return h('p.hinweis',{},(x.gr||[]).length?`👥 Das Ergebnis geht auch an ${und(x.gr)}. `:'👥 Bisher steht das Ergebnis nur in deinem Konto. ',t.link((x.gr||[]).length?'Ändern':'Kennungen eintragen',()=>w.gehe(s,L.FORM))); };

// ---------- Bestätigen im eigenen Konto
G.zeilen=()=>G.offen().map(e=>h('button.kzeile.lszeile',{type:'button',klick:()=>G.frage(e)},h('span.code',{'aria-hidden':'true'},'👥'),h('span.kt',{},`${e.von} hat dich in eine Gruppe eingetragen`,h('small',{},sit(e.id).t+(e.ab?', bitte bestätigen':', wird noch bearbeitet')))));
// Auch ein abgelehnter Eintrag bleibt im ersten Schritt erreichbar, falls es ein Versehen war
G.hinweis=s=>h('div.liste',{},G.ein.filter(e=>e.id===s.id&&!erledigt(e)).map(e=>h('button.kzeile.lszeile',{type:'button',klick:()=>G.frage(e)},h('span.code',{'aria-hidden':'true'},'👥'),h('span.kt',{},`${e.von} hat dich in eine Gruppe eingetragen`,h('small',{},nein(e)?'Du hast gesagt, dass du nicht dabei warst. Antippen, um das zu ändern.':'Antippen, um das zu bestätigen')))));
G.frage=e=>{ const s=sit(e.id),x=X(s),eigen=!!x.ab&&!x.von,andere=e.gr.filter(k=>k!==d().kennung); w.sichern(); t.anlauf(); const ta=h('textarea',{rows:3,maxlength:300,'aria-label':'Dein Beitrag',placeholder:'Ich habe …'}),m=h('p.klein',{role:'status'});
 const ja=t.haupt('Ja, ich war dabei',async()=>{ const bt=ta.value.trim(); if(bt.split(/\s+/).length<4)return toast('Beschreibe deinen Beitrag kurz in einem Satz.'); ja.disabled=true; m.textContent='Das Ergebnis wird geholt …';
  try{ if(eigen){ setz(s,{be:[...new Set([...(x.be||[]),e.von])],bt,nein:(x.nein||[]).filter(k=>k!==e.von)}); toast('Danke, die Zusammenarbeit ist eingetragen.'); return t.start(); }
   await uebernimm(e,{bt,s:L.ende(s),v:2,nein:(x.nein||[]).filter(k=>k!==e.von)}); LP.netz.bald(); toast('Euer Ergebnis ist jetzt auch in deinem Konto.'); w.gehe(s,L.ende(s)); }
  catch(y){ ja.disabled=false; m.textContent=y?.fehler||'Das hat nicht geklappt. Versuche es noch einmal.'; } });
 const neinK=t.neben('Nein, ich war nicht dabei',()=>{ setz(s,{nein:[...new Set([...(x.nein||[]),e.von])]}); toast('Danke. Deine Lehrkraft sieht, dass du nicht dabei warst.'); t.start(); });
 t.neu('aufgabe',t.kopf(null,h('span.zaehler',{},'Lernsituation')),h('section.karte.neuk',{},h('p.ober',{},'Zusammenarbeit bestätigen'),h('h1.kleiner',{tabindex:'-1'},'Warst du dabei?'),h('p.gross',{},`${e.von} hat eingetragen, dass ihr „${s.t}“ zusammen bearbeitet habt${andere.length?`, gemeinsam mit ${und(andere)}`:''}.`),
  !e.ab?h('p',{},'Das Ergebnis ist noch nicht abgegeben. Danach kannst du hier bestätigen und bekommst das Ergebnis.'):eigen?h('p',{},'Du hast schon eine eigene Lösung abgegeben. Sie bleibt, wie sie ist. Du bestätigst nur die Zusammenarbeit.'):h('p',{},'Wenn du bestätigst, stehen Vermerk und alle anderen Ergebnisse auch in deinem Konto. Den Rückblick schreibst du selbst.',x.m?h('b',{},' Was du allein angefangen hast, wird dabei ersetzt.'):'')),
  e.ab?[h('section.karte',{},h('h2.frage',{},'Was hast du selbst beigetragen?'),ta,h('p.klein',{},'Deine Lehrkraft liest das mit.')),ja,m]:t.haupt('Noch einmal nachsehen',async()=>{ await G.hole(true); const neu=G.ein.find(y=>y.von===e.von&&y.id===e.id); if(!neu){toast('Der Eintrag ist nicht mehr da.');return t.start();} if(!neu.ab)toast('Noch nicht abgegeben.'); G.frage(neu); }),
  h('p.mitte',{},neinK),h('p.mitte',{},t.link('Später',t.start))); };
return G; };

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

// Schüleransicht
(function(){
const {h,md,leeren,$,toast,fenster,balken,datum}=LP.ui,N=LP.kern,Z=LP.netz,S=LP.sims; const app=LP.app={};
const d=app.d={token:Z.lies('token',''),kennung:Z.lies('kennung',''),probe:Z.lies('probe',false),st:Object.assign(N.neu(),Z.lies('stand',null)||{}),rev:Z.lies('rev',-1),cfg:Z.lies('cfg',{ka:'2027-01-20',min:2,kap:{}}),lk:{},check:null};
let opt=Object.assign({gross:0,dunkel:null,einfach:false,ton:true},(()=>{try{return JSON.parse(localStorage.getItem('lp3.opt'))||{}}catch(e){return {}}})());
const optMerke=()=>{try{localStorage.setItem('lp3.opt',JSON.stringify(opt));}catch(e){} design();};
const design=()=>{ const r=document.documentElement; r.dataset.gross=opt.gross; if(opt.dunkel===null)delete r.dataset.farbe; else r.dataset.farbe=opt.dunkel?'dunkel':'hell'; };
const IK={offen:'○',arbeit:'…',wackelt:'⚠',fertig:'✓',sicher:'★'};
const inh=()=>$('#inhalt'); let ort='start';
const neu=(name,...k)=>{ ort=name; LP.ui.stumm(); const b=leeren(inh()); LP.ui.an(b,k); document.querySelectorAll('#dock button').forEach(x=>x.setAttribute('aria-current',x.dataset.o===name?'page':'false')); $('#dock').hidden=!(d.token||d.probe)||name==='aufgabe'; scrollTo(0,0); const f=b.querySelector('[tabindex="-1"]'); f&&f.focus({preventScroll:true}); };
const speichern=e=>{ Z.merke('stand',d.st); if(d.probe)return; Z.merke('neu',true); if(e){const q=Z.lies('q',[]);q.push(e);Z.merke('q',q.slice(-600));} Z.bald(); };
const haupt=(t,f,kl)=>h('button.haupt',{type:'button',kl,klick:f},t), neben=(t,f,kl)=>h('button.neben',{type:'button',kl,klick:f},t), link=(t,f)=>h('button.link',{type:'button',klick:f},t);
const chip=x=>h('span.status',{kl:x.s},IK[x.s]+' '+N.STATUS[x.s]);
const nStunde=()=>N.naechsteStunde(N.tag(),d.cfg.klasse), inStunde=()=>{const n=nStunde();return n&&n<=(d.cfg.ka||'2027-01-20')?`In der nächsten Stunde (${datum(n)})`:''};
const zielHeute=p=>N.tagesziel(N.neuOffen(d.st)+p.heute,d.cfg), stdBis=()=>N.stundenBis(d.cfg.ka||'2027-01-20',d.cfg.klasse);
const tageBis=()=>N.diff(N.tag(),d.cfg.ka||'2027-01-20');
const kSatz=c=>'Ich kann '+LP.kann[c].t+'.';

// ---------- Anmeldung
app.anmeldung=(hinweis)=>{ let art='an'; const f=h('div.karte'); const mal=()=>{ leeren(f); const e={}; const feld=(n,l,a,hilf)=>h('label.feld',{},l,e[n]=h('input',{autocomplete:'off',autocapitalize:'characters',spellcheck:'false',...a}),hilf&&h('small',{},hilf)); const m=h('p.fehler',{role:'alert'},hinweis||'');
  const kurz=h('input',{type:'checkbox'}); const los=h('button.haupt',{type:'submit'},art==='an'?'Anmelden':'Konto anlegen');
  const form=h('form',{on:{submit:async ev=>{ ev.preventDefault(); if(art==='neu'&&e.pin.value!==e.pin2.value){m.textContent='Die beiden PINs sind verschieden.';return;} los.disabled=true; m.textContent='Einen Moment …';
    try{ const k=e.kennung.value.trim().toUpperCase(); const r=await Z.mitGeduld(art==='an'?'anmelden':'registrieren',{kennung:k,pin:e.pin.value,code:e.code?.value,kurz:kurz.checked}); if(d.probe||(d.kennung&&d.kennung!==r.kennung)||!d.kennung){Z.vergiss();d.st=N.neu();} Z.modus(kurz.checked); Object.assign(d,{token:r.token,kennung:r.kennung,probe:false,rev:-1}); Z.merke('token',r.token);Z.merke('kennung',r.kennung);Z.merke('stand',d.st); m.textContent='Dein Lernstand wird geladen …'; await Z.sync(); verlauf=[]; app.start(); if(art==='neu')app.erklaerung(); }
    catch(x){ m.textContent=x.fehler||'Das hat nicht geklappt.'; los.disabled=false; } }}},
   art==='neu'&&feld('code','Klassencode',{required:true,maxlength:30,autocapitalize:'characters'},'Den bekommst du von deiner Lehrkraft.'),
   feld('kennung','Deine Kennung',{required:true,maxlength:4,placeholder:'zum Beispiel 07AB',autocomplete:'username'},art==='neu'?'Zwei Ziffern und zwei Buchstaben. Benutze die Kennung, die du von deiner Lehrkraft bekommen hast. Bitte keinen Namen.':''),
   feld('pin',art==='neu'?'Denk dir eine PIN aus (6 Ziffern)':'PIN (6 Ziffern)',{required:true,type:'password',inputmode:'numeric',maxlength:6,pattern:'[0-9]{6}',autocomplete:art==='neu'?'new-password':'current-password'}),
   art==='neu'&&feld('pin2','PIN wiederholen',{required:true,type:'password',inputmode:'numeric',maxlength:6,autocomplete:'new-password'}),
   h('label.haken',{},kurz,' Das ist nicht mein eigenes Gerät'),m,los);
  f.append(h('div.segm.breit',{},[['an','Anmelden'],['neu','Neu hier']].map(([v,t])=>h('button',{type:'button','aria-pressed':String(v===art),klick:()=>{art=v;hinweis='';mal();}},t))),form); if(art==='an')f.append(h('p.klein',{},'PIN vergessen? Deine Lehrkraft kann dir eine neue geben.')); };
 mal(); neu('anmeldung',h('div.held',{},h('p.ober',{},'Automobilkaufleute · Lernfeld 3'),h('h1',{tabindex:'-1'},'Lernpfad LF 3'),h('p',{},'Dein Weg zur Klassenarbeit: Du übst genau das, was du noch nicht kannst.')),f,h('p.mitte',{},link('Erst einmal ohne Anmeldung ausprobieren',()=>{Object.assign(d,{probe:true,token:'',kennung:'Probe',st:N.neu()});Z.merke('probe',true);app.start();})),h('p.mitte.klein',{},link('Welche Daten werden gespeichert?',app.daten)),h('p.mitte.klein',{},h('a',{href:'lehrer.html'},'Für Lehrkräfte: zum Lehrkraftbereich'))); };
app.neuAnmelden=t=>{ d.token=''; Z.merke('token',''); app.anmeldung(t||'Bitte melde dich neu an.'); };
app.erklaerung=()=>fenster('So funktioniert dein Lernpfad',[h('ol.schritte',{},['**Warm-up:** A1 bis '+N.folge[N.WARM.size-1]+' kurz wiederholen.','**Erst der Input:** Vor neuen Kann-Sätzen bekommst du Text, Bild und oft ein Video dazu, in kurzen Schritten mit kleinen Zwischenfragen. Das dauert 3 bis 10 Minuten. Du kannst den Input später bei jeder Aufgabe wieder öffnen.','**Üben:** Drei richtige in Folge, dann ist der Kann-Satz erarbeitet.',N.freiListe().length&&`**Zwei Wege:** Auf dem vollen Weg übst du alles. Auf dem Kernweg sind ${N.freiListe().length} Kann-Sätze und die Lernszenarien freiwillig. Die Kann-Sätze kannst du mit einem Tipp überspringen. Du wählst selbst und kannst jederzeit wechseln.`,'**Lernszenarien** kommen von selbst: erst ein Fall aus dem Autohaus, nach den Stationen löst du ihn im Gespräch, am besten zu zweit. In manchen Fällen kann eine KI die andere Person spielen.','**Mischrunde:** Am Ende jedes Kapitels kommen drei kurze Aufgaben durcheinander und eine Begründung in eigenen Worten.','**Profi-Aufgaben 🏆** sind freiwillig und etwas schwerer. Für jede gelöste bekommst du ein Abzeichen. Ein Fehler kostet dich nichts.','**Fehler sind okay:** Du bekommst eine Erklärung und eine ähnliche Aufgabe. Die falsche Aufgabe kommt etwas später noch einmal, bis sie sitzt.','**In der nächsten Stunde** wiederholst du höchstens 5 Minuten. Was dann noch sitzt, ist gesichert.'].filter(Boolean).map(t=>h('li',{},md(t))))],[['Los geht’s',1,'haupt']]);

// ---------- Lernweg (Erarbeitung und Lernszenarien, siehe lernweg.js)
const helfer={neu:(...a)=>neu(...a),kopf:(...a)=>kopf(...a),haupt,neben,link,station:c=>station(c),weiter:()=>weiter(),start:()=>app.start(),opt:()=>opt,merke:()=>{d.st.ts=Date.now();speichern();},anlauf:()=>{const ich=++lauf;return ()=>ich===lauf&&ort==='aufgabe';}}; const W=app.lernweg=LP.lernweg(helfer),LS=app.situation=LP.situation(helfer);
// ---------- Start
const kurzText=(k,i)=>{ if(i===0)return k.u; const w=k.k.filter(c=>N.WARM.has(c)); return !w.length?k.u:w.length===k.k.length?'Kurze Wiederholung '+w[0]+' bis '+w[w.length-1]:k.u+' ('+w.join(', ')+' nur kurz)'; };
// Zu sehen sind zuerst nur Kapitel, an denen gerade etwas zu tun ist. Geschafftes und Geschlossenes liegt hinter einem Knopf.
let alleKap=false;
app.start=()=>{ davor=null; const weg=i=>{ const k=LP.kapitel[i].k; return !N.kapOffen(d.st,i,d.cfg)||k.length>0&&k.every(c=>N.fertig(N.von(d.st,c))); },versteckt=LP.kapitel.filter((_,i)=>weg(i)).length; LS.gruppe.hole().then(neu=>{ if(neu&&ort==='start')app.start(); }); const p=N.plan(d.st,d.cfg),mx=N.mxPlan(d.st,d.cfg),ls=!mx&&N.lsPlan(d.st,d.cfg),sz=!mx&&N.szPlan(d.st,d.cfg),z=N.zaehle(d.st),t=tageBis(),ziel=zielHeute(p),neuTag=!d.st.n; const warmOffen=[...N.WARM].filter(c=>!N.fertig(N.von(d.st,c)));
 const next=p.muss[0]||p.stationen[0],dr=N.dran(d.st,d.cfg); let titel,text,knopf,mehr=[],los=weiter;
 if(p.muss.length){titel='Kurze Wiederholung';text=`Höchstens 5 Minuten zu Kann-Sätzen, die du schon geübt hast: ${p.muss.join(', ')}. `+(dr?`Danach geht es bei ${dr.c} weiter.`:'Danach bist du für heute fertig.');knopf='Wiederholung starten';if(dr?.vor)los=()=>weiter(dr.c);}
 else if(warmOffen.length&&p.stationen[0]&&N.WARM.has(p.stationen[0])){titel=neuTag?'Starte mit dem Warm-up':'Warm-up fortsetzen';text='Eine Aufgabe je Kann-Satz. Was sitzt, ist sofort erledigt.';knopf=neuTag?'Warm-up starten':'Weiter';}
 else if(mx){titel='Mischrunde: '+LP.kapitel[mx].n;text='Dieses Kapitel hast du geschafft. Jetzt kommen vier Aufgaben durcheinander, etwa 4 Minuten.';knopf='Zur Mischrunde';}
 else if(ls){titel='Lernsituation: '+ls.t;text=`Ein großer Fall zu ${ls.k.length} Kann-Sätzen, die du schon kannst. Etwa ${ls.min} Minuten, am besten zu zweit.`;knopf='Zum Fall';}
 else if(sz&&!(dr?.vor&&sz.s.kap>dr.i)){titel='Lernszenario: '+sz.s.t;text=sz.art==='start'?'Ein neuer Fall aus dem Autohaus. Was sagt dein Bauchgefühl?':'Du weißt jetzt genug, um den Fall im Gespräch zu lösen. Am besten zu zweit.';knopf=sz.art==='start'?'Zum Fall':'Fall im Gespräch lösen';}
 else if(!next&&N.kernweg(d.st)&&!N.neuOffen(d.st)&&freiOffen().length){titel='Kernweg geschafft';text=`Alles vom Kernweg ist erarbeitet. Freiwillig offen: ${freiOffen().join(', ')}. Auch das kann in der Klassenarbeit vorkommen.`;}
 else if(dr){const kp=LP.kapitel[dr.i],x=N.von(d.st,dr.c),da=dr.off.length<kp.k.length||x.n; titel=da?'Hier bist du gerade: '+kp.n:'Neues Kapitel: '+kp.n; text=dr.c+': '+kSatz(dr.c); knopf=da?`In „${kp.n}“ weiterarbeiten`:'Beim aktuellen Stand weitermachen'; if(dr.c!==p.stationen[0])los=()=>weiter(dr.c);
  mehr=[h('p.klein',{},`${kp.k.length-dr.off.length} von ${kp.k.length} Kann-Sätzen in diesem Kapitel sind geschafft.`+(da?` Noch offen: ${dr.off.join(', ')}.`:'')+(dr.frei?' Auf deinem Kernweg sind sie freiwillig, können aber in der Klassenarbeit vorkommen.':'')+(x.hi?` Bei ${dr.c} hast du zuletzt Hilfe gebraucht. Lies vorher noch einmal den Input oder frag nach.`:x.s==='wackelt'?` ${dr.c} saß schon einmal und wackelt gerade.`:''))];
  if(dr.vor)mehr.push(h('p',{},ueberspringen(dr)));}
 else {titel='Für heute ist alles geschafft';text=N.codes.every(c=>N.fertig(N.von(d.st,c)))?'Alle Kann-Sätze sind erarbeitet. Nutze das Prüfungstraining.':(inStunde()||'Beim nächsten Mal')+' geht es mit einer kurzen Wiederholung weiter.';}
 neu('start',h('div.held.knapp',{},h('p.ober',{},(d.probe?'Probemodus, nichts wird gespeichert':'Kennung '+d.kennung+(d.cfg.klasse?' · '+d.cfg.klasse:''))),h('h1',{tabindex:'-1'},t>1?(stdBis()?`Noch ${N.hStd(stdBis())} bis zur Klassenarbeit`:'Bald ist die Klassenarbeit'):t===1?'Morgen ist die Klassenarbeit':t===0?'Heute ist die Klassenarbeit':'Weiter im Lernfeld 3'),balken(N.prozent(d.st),'Gesamtfortschritt'),h('p',{},N.kernweg(d.st)?kernZeile():`${z.fertig+z.sicher} von ${N.codes.length} Kann-Sätzen erarbeitet`,t>1&&' · Termin: '+datum(d.cfg.ka||'2027-01-20'))),
 frageKarte(),
 h('div',{id:'ckb'}),
 h('section.karte.heute',{},h('h2',{},titel),h('p',{},text),ls?app.zeitHinweis(ls.min):sz?.art==='loesen'&&titel.startsWith('Lernszenario')?app.zeitHinweis(sz.s.min):null,h('p.klein',{},`Ziel für heute: ${Math.min(p.heute,ziel)} von ${ziel} Kann-Sätzen neu erarbeitet`+(p.heute>=ziel?' ✓':'')),knopf&&haupt(knopf,()=>los()),mehr,!knopf&&p.frei[0]&&haupt('Freiwillig weiter mit '+p.frei[0],()=>station(p.frei[0])),!p.muss.length&&p.rest>0&&h('p',{},link('Freiwillig: noch 5 Minuten wiederholen',nochmal)),!knopf&&N.kapOffen(d.st,7,d.cfg)&&haupt('Prüfungstraining',pruefStart)),
 (s=>s.bereit.length>0&&(!knopf||p.heute>=ziel)&&h('button.pzeile',{type:'button',klick:profiListe},h('span.pk',{'aria-hidden':'true'},'🏆'),h('span.kt',{},h('b',{},s.bereit.length===1?'1 Profi-Aufgabe wartet auf dich':s.bereit.length+' Profi-Aufgaben warten auf dich'),h('small',{},'Freiwillig · bisher '+profiZahl()))))(N.profiStand(d.st)),
 zeitKarte(),
 LS.karte(),
 t>=0&&t<=7&&N.codes.some(c=>N.von(d.st,c).n>0)&&h('button.pzeile.zz',{type:'button',klick:app.zettel},h('span.pk',{'aria-hidden':'true'},'📝'),h('span.kt',{},h('b',{},'Dein Lernzettel für die Klassenarbeit'),h('small',{},'Alles Geübte kurz, Unsicheres zuerst'))),
 h('h2',{},'Deine Kapitel'),h('div.kaps',{kl:alleKap?'':'kurz'},LP.kapitel.map((k,i)=>{ const o=N.kapOffen(d.st,i,d.cfg),f=k.k.filter(c=>N.fertig(N.von(d.st,c))).length; const zu=d.cfg.kap?.[i]; return h('button.kap',{type:'button',kl:(o?(k.k.length&&f===k.k.length?'ganz':''):'zu')+(weg(i)?' spaeter':''),klick:()=>o?(i===7?pruefStart():kapitel(i)):toast(zu==='zu'?'Dieses Kapitel hat deine Lehrkraft noch geschlossen.':'Schließe zuerst das Kapitel davor ab.'+(/^\d/.test(zu||'')?' Spätestens am '+datum(zu)+' öffnet es sich.':''))},h('span.ki',{'aria-hidden':'true'},o?k.i:'🔒'),h('span.kt',{},h('b',{},k.n),h('small',{},kurzText(k,i)+(n=>n?` · ${n===k.k.length?'alles':n} freiwillig`:'')(k.k.filter(c=>N.frei(d.st,c)).length)),k.k.length>0&&balken(100*f/k.k.length,k.n)),k.k.length>0&&h('span.kz2',{},f+'/'+k.k.length)); }),versteckt>1&&!alleKap&&neben('Alle Kapitel zeigen',()=>{alleKap=true;app.start();})),
 N.freiListe().length>0&&h('p.mitte',{},link(`Dein Weg: ${N.WEGE[N.kernweg(d.st)?'kern':'voll']}. Ansehen oder wechseln`,app.weg)),
 h('p.mitte',{},link('So funktioniert der Lernpfad',app.erklaerung))); checkBanner(); };
// ---------- Zeitplan: klein auf der Startseite, die Tage stehen zum Aufklappen darunter. Zurückliegen wird nie rot, sondern sagt, was hilft
const rund=n=>Math.max(5,Math.round(n/5)*5);
const zeitText=z=>z.fertig?'Du hast alles geschafft und liegst weit vorn.':z.puffer>=0?'Du liegst gut in der Zeit.':z.puffer>-35?'Fast im Plan. Es fehlen dir etwa '+rund(-z.puffer)+' Minuten.':'Etwas Übung zu Hause hilft dir jetzt.';
app.zeitHinweis=min=>{ const z=N.zeit(d.st,d.cfg),a=N.passt(z,min); return a?h('p.zeith',{kl:a},a==='gut'?`🕒 Passt gut: Auch nach diesen ${min} Minuten liegst du noch im Zeitplan.`:a==='eng'?`🕒 Geht noch: Danach fehlen dir etwa ${rund(min-z.puffer)} Minuten. Die kannst du zu Hause aufholen, oder du machst den Fall später.`:'🕒 Besser später: Übe zuerst die Kann-Sätze weiter. Der Fall bleibt für dich da.'):null; };
const zeitKarte=()=>{ const z=N.zeit(d.st,d.cfg); if(!z)return null; const pz=x=>Math.min(100,100*x/z.ges)+'%',heute=N.tag(),kt=x=>datum(x).replace(/\s*\d.*$/,'')+' '+Number(x.slice(8))+'.'; let vor=-99; const sicht=z.marken.filter((m,i)=>{ const p=100*m.pos/z.ges,l=i===z.marken.length-1; if(p<4||(!l&&(p-vor<17||100-p<17)))return false; vor=p; return true; });
 return h('details.zeitk',{kl:z.puffer>=0?'gut':'auf'},h('summary',{},h('span.zst-t',{},h('b',{},'🕒 Zeitplan: '),zeitText(z)),
  h('span.zst-l',{role:'img','aria-label':`Du hast etwa ${Math.round(100*z.ist/z.ges)} Prozent geschafft. Nötig sind jetzt mindestens ${Math.round(100*z.soll/z.ges)} Prozent.`},h('i.zst-f',{stil:{width:pz(z.ist)}}),z.marken.slice(0,-1).filter(m=>m.pos>0).map(m=>h('i.zst-m',{stil:{left:pz(m.pos)}})),h('i.zst-j',{stil:{left:pz(z.soll)}})),
  h('span.zst-d',{'aria-hidden':'true'},sicht.map(m=>h('span',{kl:m===z.marken[z.marken.length-1]?'ende':'',stil:{left:pz(m.pos)}},kt(m.d))))),
  h('p.klein',{},'Der Balken zeigt, was du geschafft hast. Der Strich mit dem Punkt zeigt, wie weit du jetzt mindestens sein solltest. Reicht dein Balken bis dorthin oder weiter, liegst du gut in der Zeit.'),
  h('ul.zst-p',{},z.marken.map(m=>{ const da=z.ist>=m.pos-.5; return h('li',{kl:da?'da':''},h('b',{},(m.d===heute?'Heute':datum(m.d))+': '),m.c?`spätestens bis ${m.c}`:'noch alles offen, du hast Zeit',da&&m.c?' ✓':''); }),h('li',{},h('b',{},datum(d.cfg.ka||'2027-01-20')+': '),'Klassenarbeit')),
  h('p.klein',{},z.puffer>=5&&!z.fertig?`Du hast etwa ${rund(z.puffer)} Minuten Luft, zum Beispiel für einen großen Fall. `:z.puffer<0?`Schon ${Math.min(20,rund(-z.puffer))} Minuten zu Hause bringen dich spürbar weiter. `:'',`Der Plan ist geschätzt: ${N.ZEIT.std} Minuten Übung je Unterrichtsstunde, etwa ${N.ZEIT.neu} Minuten je neuem Kann-Satz und die Zeit für den Input.`+(N.kernweg(d.st)?' Er gilt für deinen Kernweg und rechnet dort mit etwas mehr Zeit je Kann-Satz.':''))); };
const checkBanner=()=>{ const b=$('#ckb'); if(!b)return; leeren(b); const c=d.check; if(c&&c.bis>Date.now()&&!Z.lies('ck',[]).includes(c.id))b.append(h('section.karte.check',{},h('h2',{},'📣 Klassen-Check läuft'),h('p',{},`${c.items.length} kurze Fragen. Alle bekommen dieselben.`),haupt('Mitmachen',()=>klassenCheck(c)))); };
app.nachSync=e=>{ const s=$('#netz'); if(s){s.hidden=d.probe||Z.status==='ok';} if(ort==='start'){ e?app.start():checkBanner(); } };
setInterval(()=>{ if((ort==='start')&&d.token&&!d.probe&&document.visibilityState==='visible'&&LP.API)Z.ruf('puls',{token:d.token}).then(r=>{d.cfg=r.cfg;d.check=r.check;Z.merke('cfg',r.cfg);checkBanner();}).catch(()=>{}); },25000);

const kapitel=i=>{ const k=LP.kapitel[i],muss=N.plan(d.st,d.cfg).muss; neu('kapitel',link('‹ Zurück',app.start),h('h1',{tabindex:'-1'},k.i+' '+k.n),h('p',{},k.u),muss.length>0&&h('p.hinweis',{},`Bevor du hier etwas Neues startest, wiederholst du höchstens 5 Minuten, was du schon geübt hast: ${muss.join(', ')}. Danach geht es direkt mit deiner Station weiter.`),h('div.liste',{},k.k.flatMap(c=>[LP.inputVon(c)?.k[0]===c&&zeileI(LP.inputVon(c)),zeileK(c),...LP.szen.filter(s=>s.kap===i&&k.k.filter(y=>s.k.includes(y)).pop()===c).map(W.zeile),...(LP.lsit||[]).filter(s=>s.kap===i&&s.nach===c).map(LS.zeile)]),i>0&&i<7&&N.mxCodes(d.st,i,true).length>1&&zeileM(i)),k.w&&S[k.w==='baum'?'baum':k.w]&&k.w!=='baum'&&neben('Werkzeug öffnen: '+S[k.w].titel,()=>werkzeug(k.w))); };
const zeileI=i=>h('button.kzeile.inzeile',{type:'button',klick:()=>LP.input.fenster(i)},h('span.code',{'aria-hidden':'true'},'📖'),h('span.kt',{},i.t,h('small',{},`Input für ${i.k.join(', ')}, etwa ${i.min} Minuten`+(d.st.inp?.[i.id]&&!d.st.inp[i.id].ab?' · ✓ gelesen':''))));
const zeileK=c=>{ const x=N.von(d.st,c); return h('button.kzeile',{type:'button',klick:()=>detail(c)},h('span.code',{},c),h('span.kt',{},LP.kann[c].t,h('small',{},chip(x),x.pf>0&&h('span.pab',{title:'Profi-Aufgabe gelöst'},'🏆 Profi'),N.frei(d.st,c)&&h('span.fw',{},'freiwillig'),x.hk?' von der Lehrkraft abgehakt':'',x.tg.length?' · zuletzt '+datum(x.tg[x.tg.length-1]):''))); };

// ---------- Zwei Wege: offen erklärt, frei wählbar, jederzeit umkehrbar. st.weg = {a 'kern'|'voll', seit Tag, nein Tag der letzten Absage, nn Anzahl Absagen, ts}
const freiOffen=()=>N.freiListe().filter(c=>!N.fertig(N.von(d.st,c)));
const kernZeile=()=>{ const k=N.codes.filter(c=>!N.frei(d.st,c)); return `Kernweg: ${k.filter(c=>N.fertig(N.von(d.st,c))).length} von ${k.length} geschafft. Freiwillig offen: ${freiOffen().length}`; };
const setzeWeg=x=>{ d.st.ts=Date.now(); d.st.weg={...(d.st.weg||{}),...x,ts:d.st.ts}; speichern(); };
const waehle=a=>{ setzeWeg({a,seit:N.tag(),nn:0}); app.start(); toast(a==='kern'?'Du bist jetzt auf dem Kernweg. Du kannst jederzeit zurück.':'Du bist jetzt auf dem vollen Weg.'); };
const warum=r=>`Seit du angefangen hast, gab es ${N.hStd(r.std)}. Bis zur Klassenarbeit sind es insgesamt ${r.alle}. Du hast ${r.ist} von ${r.neu} neuen Kann-Sätzen erarbeitet`+(r.warmDa<r.warm?` und ${r.warmDa} von ${r.warm} kurz wiederholt`:'')+'. In diesem Tempo reicht die Zeit im Unterricht wahrscheinlich nicht für alles.';
const frageKarte=()=>{ const r=N.wegFrage(d.st,d.cfg); return r&&h('section.karte.wegk',{},h('h2',{},'Ein Vorschlag: der Kernweg'),h('p',{},warum(r)),h('p',{},'Auf dem Kernweg übst du zuerst das, worauf anderes aufbaut. Du entscheidest.'),h('div.knopfreihe',{},neben('Beide Wege vergleichen',app.weg),neben('Auf dem vollen Weg bleiben',()=>{setzeWeg({nein:N.tag(),nn:(d.st.weg?.nn||0)+1});app.start();}))); };
app.weg=()=>{ N.setzeCfg(d.cfg); const jetzt=N.kernweg(d.st)?'kern':'voll',fl=N.freiListe(),r=N.rueckstand(d.st,d.cfg),neuN=N.codes.length-N.WARM.size; const spalte=(a,...k)=>h('section.karte',{kl:jetzt===a?'gewaehlt':''},h('h2',{},N.WEGE[a]),jetzt===a&&h('p.klein',{},h('b',{},'✓ Hier bist du gerade')),h('ul',{},k.map(t=>h('li',{},t))),jetzt!==a&&haupt(a==='kern'?'Zum Kernweg wechseln':'Zum vollen Weg wechseln',()=>waehle(a)));
 neu('weg',link('‹ Zurück',app.start),h('h1',{tabindex:'-1'},'Zwei Wege zur Klassenarbeit'),r&&h('p.hinweis',{},'Warum dir der Kernweg vorgeschlagen wird: '+warum(r)),
 h('div.zweiwege',{},spalte('voll',`Alle ${neuN} neuen Kann-Sätze`,'Lernszenarien kommen von selbst','Du bereitest dich auf alles vor'),spalte('kern',`Zuerst ${neuN-fl.length} neue Kann-Sätze`,`${fl.length} Kann-Sätze sind freiwillig`,'Lernszenarien sind freiwillig','Alles bleibt sichtbar')),
 h('section.karte',{},h('h2',{},'Was auf dem Kernweg freiwillig ist'),h('ul.tipps',{},fl.map(c=>h('li',{},h('b',{},c+(N.fertig(N.von(d.st,c))?' ✓':'')),h('span',{},LP.kann[c].t)))),h('p.hinweis',{},'Wichtig: Auch diese Kann-Sätze können in der Klassenarbeit vorkommen. Wenn du sie auslässt, gehst du dieses Risiko ein.')),
 h('section.karte',{},h('h2',{},'Gut zu wissen'),h('ul',{},['Du wechselst selbst und so oft du willst. Dein Fortschritt bleibt erhalten.','Freiwillige Kann-Sätze gelten nicht als erarbeitet, solange du sie nicht geübt hast.','Deine Lehrkraft sieht, auf welchem Weg du bist und was noch offen ist. Sie legt auch fest, was freiwillig ist.','Vorgeschlagen wird der Kernweg, wenn du weniger als 60 % von dem geschafft hast, was bis heute nötig wäre. Kurze Wiederholungen zählen dabei weniger als neue Kann-Sätze.'].map(t=>h('li',{},t))))); };

// ---------- Mein Stand
app.stand=()=>{ const z=N.zaehle(d.st),offen=N.codes.length-z.fertig-z.sicher,neuO=N.neuOffen(d.st),su=stdBis(),sk=N.stundenVorKa(d.cfg.ka||'2027-01-20',d.cfg.klasse),t=tageBis(); const ps=d.st.ps||[]; const tag={}; N.codes.forEach(c=>{const x=N.von(d.st,c);if(!N.fertig(x))for(const g in x.tags)tag[g]=(tag[g]||0)+x.tags[g];}); const top=Object.keys(tag).sort((a,b)=>tag[b]-tag[a]).slice(0,3);
 const hier=N.dran(d.st,d.cfg)?.i??-1;
 neu('stand',h('h1',{tabindex:'-1'},'Mein Stand in der Kann-Liste'),h('div.kacheln.drei',{},[['fertig',z.fertig+z.sicher,'✓ erarbeitet'],['arbeit',z.arbeit+z.wackelt,'… in Arbeit'],['offen',z.offen,'○ noch offen']].map(([s,n,t])=>h('div.kachel',{kl:s},h('b',{},n),h('span',{},t)))),
 h('p.klein',{},'★ heißt: auch in einer späteren Stunde gekonnt. ⚠ heißt: wackelt gerade. Tippe ein Kapitel an, dann siehst du die Sätze.'),
 LP.kapitel.slice(0,7).map((k,i)=>h('details.karte.kl.kuebers',{open:i===hier},h('summary',{},h('span.kuk',{},h('span',{},k.i+' '+k.n),h('small',{},k.k.filter(c=>N.fertig(N.von(d.st,c))).length+'/'+k.k.length)),h('span.kus',{},k.k.map(c=>{const x=N.von(d.st,c);return h('span.kuc',{kl:x.s,title:LP.kann[c].t+': '+N.STATUS[x.s]},c+' ',h('span',{'aria-hidden':'true'},IK[x.s]),h('span.nurvor',{},N.STATUS[x.s]));}))),h('div.liste',{},k.k.map(zeileK)))),
 z.offen<N.codes.length&&h('button.pzeile.zz',{type:'button',klick:app.zettel},h('span.pk',{'aria-hidden':'true'},'📝'),h('span.kt',{},h('b',{},'Dein Lernzettel'),h('small',{},'Alles Geübte kurz, Unsicheres zuerst. Auch zum Drucken.'))),
 h('section.karte',{},h('h2',{},'Unterrichtsstunden bis zur Klassenarbeit'),t>=0&&h('p',{},h('b',{},'Noch '+N.hStd(su)),sk?`. Dazu kommen ${sk} Stunden am Tag der Klassenarbeit zum Wiederholen.`:'.'),h('p',{},neuO?`Offen ${neuO===1?'ist noch 1 neuer Kann-Satz':`sind noch ${neuO} neue Kann-Sätze`}${N.kernweg(d.st)?' auf dem Kernweg':''}. `+(su?`Das ${neuO<=su?'ist':'sind'} ${N.proStunde(neuO,su)} pro Unterrichtsstunde. Was du zu Hause schaffst, entlastet dich.`:'Fang mit denen an, bei denen du unsicher bist.'):N.kernweg(d.st)&&freiOffen().length?`Alles vom Kernweg ist erarbeitet. Freiwillig offen: ${freiOffen().join(', ')}.`:offen?'Alles Neue ist erarbeitet. Es fehlen nur noch kurze Wiederholungen.':'Alles erarbeitet. Bleib mit den Wiederholungen dran.'),h('p.klein',{},`Du hast an ${d.st.tage.length} ${d.st.tage.length===1?'Tag':'Tagen'} geübt und ${d.st.n} Aufgaben bearbeitet.`),ps.length>0&&h('p',{},'Prüfungstraining: '+ps.slice(-4).map(p=>Math.round(100*p.r/p.n)+' %').join(', '))),
 top.length>0&&h('section.karte',{},h('h2',{},'Das übst du gerade'),h('ul.tipps',{},top.map(g=>h('li',{},h('b',{},LP.tags[g].n),h('span',{},LP.tags[g].h))))),
 W.saetze().length>0&&h('details.karte.kl',{},h('summary',{},'Meine Merksätze ',h('small',{},W.saetze().length)),h('ul.tipps',{},W.saetze().map(([c,w])=>h('li',{},h('b',{},c+' '+LP.kann[c].t),h('span',{},w))))),
 N.freiListe().length>0&&h('section.karte',{},h('h2',{},'Dein Weg: '+N.WEGE[N.kernweg(d.st)?'kern':'voll']),N.kernweg(d.st)&&h('p',{},kernZeile()+(freiOffen().length?` (${freiOffen().join(', ')}). Auch sie können in der Klassenarbeit vorkommen.`:'.')),neben('Wege ansehen oder wechseln',app.weg)),
 profiTeil(),
 neben('Drucken oder als PDF sichern',()=>{document.querySelectorAll('details').forEach(x=>x.open=true);print();})); };
// Lernzettel: erst selbst erinnern, dann aufdecken. Nur Geübtes, Unsicheres zuerst
// Die Selbsteinschätzung zählt nie als Nachweis: „Noch nicht“ holt den Kann-Satz nur in die nächste Wiederholung vor
const urteil=c=>{ const b=h('div.lnu.nichtdruck'),mal=()=>{ const e=d.st.ln?.[c],heute=e?.d===N.tag()?e.g:-1,kn=(t,g)=>h('button.neben',{type:'button','aria-pressed':String(heute===g),klick:()=>{ N.lnSetz(d.st,c,g); speichern(); mal(); b.querySelector('[aria-pressed=true]')?.focus(); }},t);
 LP.ui.an(leeren(b),[h('p',{},h('b',{},'Hast du es vor dem Aufdecken gewusst?')),h('div.knopfreihe',{},kn('✓ Wusste ich',1),kn('↻ Noch nicht',0)),h('p.klein',{role:'status'},heute===0?(N.fertig(N.von(d.st,c))?'Gut, dass du ehrlich bist. '+c+' kommt in deine nächste Wiederholung.':c+' übst du sowieso noch.'):'')]); }; mal(); return b; };
app.zettel=()=>{ const da=N.codes.filter(c=>N.von(d.st,c).n>0),uns=da.filter(c=>{const x=N.von(d.st,c);return !N.fertig(x)||(x.fi||[]).length>0||d.st.ln?.[c]?.g===0;}),rest=da.filter(c=>!uns.includes(c)); const karte1=c=>{ const k=LP.kann[c],w=d.st.er?.[c]?.w; return h('details.karte.kl.zettelk',{},h('summary',{},h('b',{},c+' '),kSatz(c)),h('p',{},md(k.kurz)),k.punkte&&h('ul',{},k.punkte.map(p=>h('li',{},md(p)))),h('p.merke',{},'💡 ',k.merke),w&&h('p',{},h('b',{},'Dein Merksatz: '),'„'+w+'“'),urteil(c),h('p.nichtdruck',{},link('Dazu eine Aufgabe üben',()=>station(c)))); };
 neu('zettel',link('‹ Zurück',app.stand),h('h1',{tabindex:'-1'},'Dein Lernzettel'),da.length?h('p',{},'Lies den Satz und sag dir die Antwort zuerst selbst, am besten laut. Tippe erst dann darauf, vergleiche und urteile ehrlich.'):h('p',{},'Noch leer. Hier sammelt sich alles, was du geübt hast.'),
 uns.length>0&&[h('h2',{},'Zuerst: noch unsicher'),uns.map(karte1)],LP.kapitel.slice(0,7).map(k=>{ const l=k.k.filter(c=>rest.includes(c)); return l.length>0&&[h('h2',{},k.i+' '+k.n),l.map(karte1)]; }),
 da.length>0&&neben('Drucken oder als PDF sichern',()=>{document.querySelectorAll('details').forEach(x=>x.open=true);print();})); };
const detail=c=>{ const x=N.von(d.st,c),i=LP.kapVon(c),o=N.kapOffen(d.st,i,d.cfg),muss=N.plan(d.st,d.cfg).muss,sperr=x.s==='offen'&&muss.length>0,g=Object.keys(x.tags).sort((a,b)=>x.tags[b]-x.tags[a]);
 neu('detail',link('‹ Zurück',()=>kapitel(i)),h('p.ober',{},'Kann-Satz '+c),h('h1',{tabindex:'-1',kl:'kleiner'},kSatz(c)),h('p',{},chip(x),N.frei(d.st,c)&&h('span.fw',{},'freiwillig')),N.frei(d.st,c)&&!N.fertig(x)&&h('p.klein',{},'Auf deinem Kernweg ist dieser Kann-Satz freiwillig. Er kann trotzdem in der Klassenarbeit vorkommen.'),
 h('section.karte',{},h('h2',{},'Was du hier gemacht hast'),x.n?[h('p',{},`${x.n} Aufgaben, davon ${x.r} richtig. Geübt am: `+x.tg.map(datum).join(', ')+'.'),h('p.nachweis',{},!N.WARM.has(c)&&[h('span',{kl:x.s2?'ja':''},(x.s2?'✓':'○')+' an einem Fall angewendet'),h('span',{kl:x.bg?'ja':''},(x.bg?'✓':'○')+' begründet'),h('span',{kl:x.pf?'ja':''},(x.pf?'✓':'○')+' Profi-Aufgabe')]),x.wd&&N.fertig(x)&&h('p.klein',{},'Nächste Wiederholung: ab '+datum(N.istStunde(x.wd,d.cfg.klasse)?x.wd:N.naechsteStunde(x.wd,d.cfg.klasse)||x.wd)),g.length>0&&h('p',{},'Achte auf: '+g.slice(0,3).map(t=>LP.tags[t].n).join('; '))]:h('p',{},'Noch nichts. Hier ist alles offen.')),
 d.st.er?.[c]?.w&&h('section.karte',{},h('h2',{},'Dein Merksatz'),h('p',{},'„'+d.st.er[c].w+'“')),
 !o&&h('p.hinweis',{},'Das Kapitel ist noch nicht offen. Die Erklärung kannst du schon lesen.'),o&&sperr&&h('p.hinweis',{},`Zuerst wiederholst du höchstens 5 Minuten, was du schon geübt hast: ${muss.join(', ')}. Danach startet ${c}.`),h('div.knopfreihe',{},o&&haupt(sperr?'Erst kurz wiederholen, dann '+c:x.n?'Weiter üben':'Station starten',()=>sperr?weiter(c):station(c)),LP.inputVon(c)?neben(`📖 Input (${LP.inputVon(c).min} Minuten)`,()=>LP.input.fenster(LP.inputVon(c))):neben('Erklärung lesen',async()=>{await karte(c);detail(c);})),o&&N.fertig(x)&&!x.pf&&N.profiVon(c)&&profiKarte(c),o&&x.n>0&&(x.pf||!N.fertig(x))&&N.profiVon(c)&&h('p',{},link(x.pf?'🏆 Profi-Aufgabe noch einmal lösen':'🏆 Profi-Aufgabe schon versuchen',()=>station(c,{profi:true})))); };

// ---------- Erklärkarte
const karte=(c,anders)=>new Promise(ok=>{ const k=LP.kann[c]; const text=[k.kurz,...(anders?[k.anders]:k.punkte||[]),!anders&&k.bsp,'Merke: '+k.merke].filter(Boolean).join(' '); neu('aufgabe',kopf(c),h('section.karte.erkl',{},h('p.ober',{},anders?'Noch einmal anders erklärt':'Erklärung zu '+c),h('h2',{tabindex:'-1'},anders&&k.anders?'Stell es dir so vor':k.kurz),anders&&k.anders?h('p.gross',{},md(k.anders)):[k.punkte&&h('ul',{},k.punkte.map(p=>h('li',{},md(p)))),k.bsp&&h('div.bsp',{},h('b',{},'Beispiel'),h('p',{},md(k.bsp)))],h('p.merke',{},'💡 ',k.merke),h('div.knopfreihe',{},neben('🔊 Vorlesen',()=>LP.ui.lies(text)),LP.input.knopf(c,'📖 Ganzer Input dazu'))),haupt('Verstanden, weiter',ok)); });
// Zurückblättern: Die letzten zehn beantworteten Fragen bleiben zum Ansehen da, mit eigener Antwort und Erklärung. Ändern oder neu werten lässt sich nichts.
let verlauf=[];
const behalte=(c,feld,rueck)=>{ const k=h('div.rueckblick',{},c&&h('p.ober',{},c+' '+LP.kann[c].t),feld.cloneNode(true),rueck?rueck.cloneNode(true):h('p.klein',{},'Deine Antwort ist gespeichert. Ob sie stimmt, siehst du bei der Auswertung.')); k.querySelectorAll('.haupt,.rueck .link,.rueck .neben').forEach(x=>x.remove()); k.querySelectorAll('button,input,textarea,select').forEach(x=>x.disabled=true); k.querySelectorAll('[tabindex]').forEach(x=>x.removeAttribute('tabindex')); verlauf=[...verlauf,k].slice(-10); };
const blick=async()=>{ let i=verlauf.length-1; while(i>=0){ const j=verlauf.length-1-i,w=await fenster(j?`Die Frage davor (${j+1} zurück)`:'Deine letzte Frage',verlauf[i],[i>0&&['‹ Noch eine davor',-1],j>0&&['Eine später ›',1],['Zurück zur Übung',0,'haupt']].filter(Boolean)); if(!w)return; i+=w; } };
const kopf=(c,extra)=>h('div.akopf',{},h('button.zu',{type:'button','aria-label':'Beenden',klick:app.start},'✕'),verlauf.length>0&&h('button.zurueckf',{type:'button','aria-label':'Letzte Frage noch einmal ansehen',title:'Letzte Frage noch einmal ansehen',klick:blick},'‹ Zurück'),c&&h('div.kmini',{},h('b',{},c),' ',LP.kann[c].t),extra);
// Ein ruhiger Satz statt vieler Zeichen: Was fehlt noch, bis der Kann-Satz erarbeitet ist?
const fehltNoch=c=>{ const x=N.von(d.st,c),n=N.noetig(x,c)-x.se; if(N.fertig(x))return 'Freiwillig üben'; if(n>0)return n===1?'Noch 1 richtige Antwort':`Noch ${n} richtige in Folge`; if(N.WARM.has(c)||x.s==='wackelt')return 'Gleich geschafft'; const f=[!x.s2&&'einen Fall lösen',!x.bg&&'begründen',...N.mussOffen(d.st,c).map(i=>i.mn)].filter(Boolean); return f.length?'Fehlt noch: '+f[0]:'Gleich geschafft'; };
const punkte=(c)=>{ const x=N.von(d.st,c),n=N.noetig(x,c); return h('div.serie',{},h('div.spkt',{'aria-hidden':'true'},Array.from({length:n},(_,i)=>h('i',{kl:i<x.se||N.fertig(x)?'an':''}))),h('small',{},fehltNoch(c))); };

// Eine Aufgabe stellen, verbuchen und Rückmeldung zeigen. Liefert {b,erg,tag}
const runde=async(it,o={})=>{ const c=it.k, feld=h('div.karte.aufg'); neu('aufgabe',kopf(o.misch?null:c,o.zaehler&&h('span.zaehler',{},o.zaehler)),h('div.werkz',{},o.modus==='loop'?punkte(c):h('span',{},o.misch||(it.s===3?'🏆 Profi-Aufgabe':'')),h('span.wkn',{},o.modus!=='wdh'&&!o.misch&&LP.input.knopf(c),h('button.link',{type:'button',klick:()=>LP.ui.lies(LP.auf.vorlese(it))},'🔊 Vorlesen'))),o.hinweis&&h('p.klein',{},o.hinweis),feld);
 const e=await LP.auf.zeige(it,feld,{einfach:opt.einfach,ki:d.cfg.ki&&d.token?(i,text,r)=>Z.ruf('ki',{token:d.token,i:i.id,text,runde:r}):null}); const vor=JSON.stringify(d.st); const res=N.buche(d.st,it,e.erg,{sicher:o.sicher,tag:e.tag,schnell:e.schnell,modus:o.modus});
 const ev={t:Date.now(),i:it.id,r:e.erg==='ok'?1:e.erg==='halb'?2:0,m:o.misch?'misch':o.modus,d:Math.round(e.ms/1000)}; if(o.sicher!==undefined)ev.c=o.sicher?1:0; if(e.erg!=='ok'&&(e.tag))ev.g=e.tag; if(e.schnell)ev.z=1; if(e.text)ev.x=e.text; else if(e.erg==='nein'&&e.antwort)ev.a=String(e.antwort).slice(0,160); if(e.selbst)ev.w=1; speichern(ev);
 return new Promise(ok=>{ const x=res.x,art=e.erg==='nein'?N.fehlerArt(x,{tag:e.tag,sicher:o.sicher}):''; const b=h('div.rueck',{kl:e.erg,role:'status',tabindex:'-1'}); const raten=e.erg==='ok'&&!e.schnell&&!e.text&&!/^(kalk|sim|tisch|merk|schema)$/.test(it.t);
  LP.ui.an(b,[h('h3',{},e.schnell&&e.erg==='ok'?'Richtig, aber sehr schnell':e.erg==='ok'?'Richtig':e.erg==='halb'?'Fast':'Noch nicht richtig'),e.schnell&&e.erg==='ok'&&h('p',{},'Das zählt noch nicht. Lies die nächste Aufgabe in Ruhe.'),e.fb&&h('p',{},e.fb),it.e&&!(e.fb&&it.e===e.fb)&&h('p',{},it.e),o.misch&&h('p.mxk',{},'Das gehört zu ',h('b',{},c),': '+LP.kann[c].t+'.'),
   art==='konzept'&&LP.tags[e.tag]&&h('div.tagbox',{},h('b',{},'Hier steckt eine typische Verwechslung: '+LP.tags[e.tag].n),h('p',{},LP.tags[e.tag].h)),art==='fluechtig'&&h('p.klein',{},'Vermutlich ein Flüchtigkeitsfehler, sonst sitzt es bei dir.'),
   e.erg!=='ok'&&h('p',{},LP.input.knopf(c,'📖 Im Input nachlesen')),e.erg==='halb'&&!e.schnell&&o.modus!=='profi'&&h('p.klein',{},'Das zählt weder als Fehler noch als geschafft. Gleich kommt eine neue Chance.'),
   haupt(e.erg==='nein'&&o.modus==='loop'?'Ähnliche Aufgabe versuchen':'Weiter',()=>{behalte(c,feld,b);ok({res,erg:res.erg,tag:e.tag});}),raten&&link('Ich habe geraten',()=>{ d.st=Object.assign(N.neu(),JSON.parse(vor)); const r2=N.buche(d.st,it,'halb',{modus:o.modus}); speichern({t:Date.now(),i:it.id,r:2,m:'geraten'}); behalte(c,feld,b); toast('Danke für die Ehrlichkeit. Du bekommst noch eine Aufgabe dazu.'); ok({res:r2,erg:'halb'}); })]); feld.after(b); b.focus({preventScroll:true}); b.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}); }); };

// ---------- Die Lernschleife für einen Kann-Satz
let lauf=0;
const station=async(c,o={})=>{ const ich=++lauf,noch=()=>ich===lauf&&ort==='aufgabe'; const warm=N.WARM.has(c); let x=N.von(d.st,c); if(x.hi&&x.wd<=N.tag()){x.hi=0;x.lo=0;x.wd='';} let sicher,erste=x.n===0;const frei=N.fertig(x);
 if(o.profi){ const da=x.pf,r=await runde(N.profiVon(c),{modus:'profi'}); if(noch())profiFertig(c,r.erg,da); return; }
 const inp=LP.inputVon(c),lesen=async nach=>{ await W.input(inp,nach); if(ort!=='aufgabe'||lauf>ich+1)return false; lauf=ich; return true; };
 if(erste&&!warm&&inp){ if(!d.st.inp?.[inp.id]&&!await lesen())return; if(d.st.inp[inp.id].ab)sicher=true; }
 let tag='',vor=false;
 for(let n=0;n<14;n++){ x=N.von(d.st,c); if(N.fertig(x)&&!(frei&&n<3))break; const check=x.n===0&&sicher!==undefined; const it=N.naechste(d.st,c,{tag,check:check||(warm&&x.n===0)}); const r=await runde(it,{modus:check?'check':'loop',sicher:check?sicher:undefined}); if(ich!==lauf)return; tag=r.erg==='nein'?r.tag:'';
  if(r.res.art==='hilfe'){ neu('aufgabe',kopf(c),h('section.karte',{},h('h2',{tabindex:'-1'},'Zeit für Hilfe'),h('p',{},'Du hast dich angestrengt, aber dieser Kann-Satz will noch nicht. Das ist normal.'),h('ul',{},h('li',{},'Frag jemanden aus der Klasse, der ihn schon hat.'),h('li',{},'Deine Lehrkraft sieht in ihrer Übersicht, dass du hier Hilfe brauchst.'),h('li',{},(inStunde()||'Beim nächsten Üben')+' legt dir die Seite den Kann-Satz noch einmal vor.')),h('p.merke',{},'💡 ',LP.kann[c].merke)),...(dr=>!dr?[haupt('Zur Startseite',app.start)]:dr.hilfe?[haupt('Zur Startseite',app.start),h('p',{},ueberspringen(dr))]:[haupt('Weiter mit '+dr.c,()=>weiter())])(N.dran(d.st,d.cfg))); return; }
  if(N.fertig(r.res.x)&&r.res.art)return geschafft(c,r.res.art);
  x=r.res.x; if(r.erg==='nein'&&!warm&&(x.fr===2)&&LP.kann[c].anders){await karte(c,true);if(ich!==lauf)return;} else if(!warm&&check&&r.erg!=='ok'&&!vor){vor=true;if(!await lesen(true))return;} else if(r.erg==='nein'&&!vor&&(check||warm)){vor=true;await karte(c);if(ich!==lauf)return;} }
 if(N.fertig(N.von(d.st,c)))geschafft(c,'geuebt'); else app.start(); };
// Profi-Aufgabe: eigene Karte mit der Frage als Vorschau. Freiwillig, ein Fehler kostet nichts
const profiZahl=()=>{ const s=N.profiStand(d.st); return `${s.hat.length} von ${s.alle.length} Profi-Abzeichen`; };
const profiKarte=c=>{ const it=N.profiVon(c); return h('section.profik',{'aria-label':'Profi-Aufgabe'},h('p.ober',{},h('span.pk',{'aria-hidden':'true'},'🏆'),'Profi-Aufgabe zu '+c+' · freiwillig'),it.f&&h('p',{},it.f),h('p.pfrage',{},it.q),h('button.pstart',{type:'button',klick:()=>station(c,{profi:true})},'Profi-Aufgabe versuchen'),h('p.pklein',{},`Etwas schwerer. Ein Fehler kostet dich nichts, ${c} bleibt erarbeitet. Du hast ${profiZahl()}.`)); };
const profiFertig=(c,erg,da)=>{ const ok=erg==='ok',s=N.profiStand(d.st); neu('aufgabe',kopf(c),h('section.profik.pfertig',{},h('div.pgross',{'aria-hidden':'true'},ok?'🏆':'💪'),h('h2',{tabindex:'-1'},ok?(da?'Wieder richtig gelöst':'Profi-Abzeichen für '+c):erg==='halb'?'Fast geschafft':'Noch nicht ganz'),h('p',{},ok?`Das war eine schwere Aufgabe. Du hast jetzt ${profiZahl()}.`:'Das macht nichts. '+(N.fertig(N.von(d.st,c))?`${c} bleibt erarbeitet. `:'')+'Du kannst es jederzeit noch einmal versuchen, auch später unter „Mein Stand“.'),!ok&&h('button.pstart',{type:'button',klick:()=>station(c,{profi:true})},'Noch einmal versuchen')),
 haupt('Weiter im Lernpfad',()=>{const dr=N.dran(d.st,d.cfg);!N.mxPlan(d.st,d.cfg)&&(dr?.hilfe||!dr&&!N.plan(d.st,d.cfg).muss.length)?app.start():weiter();}),h('div.knopfreihe',{},s.bereit.filter(y=>y!==c).length>0&&neben('Weitere Profi-Aufgaben',profiListe),neben('Schluss für jetzt',app.start))); };
const profiTeil=()=>{ const s=N.profiStand(d.st); const knopf=c=>h('button',{type:'button',title:LP.kann[c].t,klick:()=>station(c,{profi:true})},h('b',{},c),' ',LP.kann[c].t); return h('details.profik.pliste',{id:'profi'},h('summary',{},h('span.pk',{'aria-hidden':'true'},'🏆'),'Profi-Aufgaben · freiwillig ',h('small',{},profiZahl())),h('div.pbalken',{role:'img','aria-label':profiZahl()},h('i',{stil:{width:100*s.hat.length/s.alle.length+'%'}})),s.bereit.length?[h('p',{},'Diese kannst du jetzt versuchen. Ein Fehler kostet dich nichts.'),h('div.pwahl',{},s.bereit.slice(0,4).map(knopf)),s.bereit.length>4&&h('details',{},h('summary',{},`${s.bereit.length-4} weitere zeigen`),h('div.pwahl',{},s.bereit.slice(4).map(knopf)))]:h('p',{},s.hat.length===s.alle.length?'Du hast alle geholt. Stark!':'Sobald du einen Kann-Satz erarbeitet hast, kommt seine Profi-Aufgabe hier dazu.')); };
const profiListe=()=>{ app.stand(); const e=$('#profi'); if(e)e.open=true; if(e)e.scrollIntoView({block:'start'}); };
const ueberspringen=dr=>dr.frei?link(`Freiwilliges überspringen (weiter mit ${dr.neu})`,()=>{N.ueberspringe(d.st,dr.neu);speichern();weiter(dr.neu);}):link('Lieber etwas Neues anfangen: '+dr.neu,()=>weiter(dr.neu));
const geschafft=(c,art)=>{ if(N.WARM.has(c)&&art!=='geuebt'){ davor={art:'warm'}; return weiter(); } const p=N.plan(d.st,d.cfg),dr=N.dran(d.st,d.cfg),fr=dr?.frei?dr:null,nx=dr&&!dr.hilfe?dr.c:null,mx=N.mxPlan(d.st,d.cfg),ziel=zielHeute(p),profi=!!N.profiVon(c)&&!N.von(d.st,c).pf; neu('aufgabe',kopf(c),h('section.karte.geschafft',{},h('div.gross2',{'aria-hidden':'true'},art==='gesichert'?'★':'✓'),h('h2',{tabindex:'-1'},art==='gesichert'?'Gesichert':art==='repariert'?'Wieder fest':art==='geuebt'?'Gut geübt':'Kann-Satz erarbeitet'),h('p',{},kSatz(c)),h('p.merke',{},'💡 ',LP.kann[c].merke),h('p.klein',{},art==='erarbeitet'?inStunde()?inStunde()+' fragt die Seite kurz nach. Sitzt er dann noch, ist er gesichert.':'Für die Klassenarbeit reicht das. Du musst ihn nicht noch einmal zeigen.':''),!!N.profiVon(c)&&!profi&&h('p',{},h('span.pab',{},'🏆 Profi-Abzeichen geholt'))),
 profi&&profiKarte(c),
 mx>0&&h('p',{},h('b',{},'Als Nächstes: '),`die Mischrunde zu „${LP.kapitel[mx].n}“`),
 !mx&&!p.muss.length&&istNeu(nx)&&(dr.vor||!N.szPlan(d.st,d.cfg))&&h('p',{},h('b',{},`Als Nächstes ${fr?`in „${LP.kapitel[fr.i].n}“, auf dem Kernweg freiwillig`:'neu'}: ${nx} `),LP.kann[nx].t),
 p.heute===ziel&&art==='erarbeitet'&&h('p.hinweis',{},`🎉 Ziel für heute geschafft: ${ziel} Kann-Sätze heute.`),h('div.knopfreihe',{},(p.muss.length||p.stationen.length||mx>0)&&haupt('Weiter',()=>weiter()),!mx&&fr&&ueberspringen(fr),neben('Schluss für jetzt',app.start))); };
// Erst die kurze Wiederholung (höchstens etwa 5 Minuten), dann Neues. Was übrig bleibt, kommt in der nächsten Stunde zuerst.
const nochmal=()=>{ d.st.wh={d:N.tag(),n:0,s:0}; speichern(); weiter(); };
// Übergang: Wer aus der Wiederholung kommt, sieht deutlich, dass sie fertig ist und was jetzt beginnt. davor = {art 'wdh'|'warm', n Aufgaben, r richtig}
let davor=null;
const istNeu=c=>!!c&&!N.WARM.has(c)&&!N.fertig(N.von(d.st,c))&&N.von(d.st,c).n===0;
const uebergang=(c,sz)=>new Promise(ok=>{ const v=davor,neuT=!sz&&istNeu(c),i=c&&LP.inputVon(c),da=i&&d.st.inp?.[i.id]; davor=null;
 neu('aufgabe',kopf(),h('section.karte.fertigk',{},h('h2',{tabindex:'-1'},v.art==='wdh'?'✓ Wiederholung fertig':'✓ Kurze Wiederholung aus dem Unterricht fertig'),v.art==='wdh'&&h('p',{},`${v.r} von ${v.n} richtig. `+(v.r<v.n?'Was noch nicht saß, kommt später noch einmal dran.':'Alles sitzt noch.'))),
  h('section.karte.neuk',{},h('p.ober',{},sz?'Lernszenario':neuT?'Neue Erarbeitung · '+LP.kapitel[LP.kapVon(c)].n:'Weiter geht es'),h('h2',{},sz?'Jetzt kommt ein Fall: '+sz.s.t:neuT?'Jetzt beginnt ein neues Thema':N.WARM.has(c)?'Jetzt kommt '+c+', nur kurz':'Jetzt übst du weiter an '+c),!sz&&h('p',{},h('b',{},c+' '),LP.kann[c].t),
   neuT&&h('p',{},'Das hast du hier noch nicht geübt. '+(!i?'Du musst dafür noch nichts können.':da?`Den Input „${i.t}“ hast du schon geöffnet. Jetzt kommen die Aufgaben dazu.`:`Zuerst bekommst du den Input „${i.t}“ (etwa ${i.min} Minuten). Danach kommen die Aufgaben dazu.`))),
  haupt(sz?'Zum Fall':neuT?'Neues Thema starten: '+c:'Weiter mit '+c,ok),neben('Schluss für jetzt',app.start)); });
// ziel: die Station, die jemand selbst angetippt hat. Sie startet direkt nach der Wiederholung.
const weiter=async ziel=>{ if(typeof ziel!=='string')ziel=''; const p=N.plan(d.st,d.cfg); if(p.muss.length){ const c=p.muss[0],x=N.von(d.st,c); const ich=++lauf,t0=Date.now(),fertig=N.fertig(x); const r=await runde(N.naechste(d.st,c,{wdh:true}),{modus:'wdh',zaehler:'Kurze Wiederholung',hinweis:x.tg.length?`${c} hast du zuletzt am ${datum(x.tg[x.tg.length-1])} geübt.`:''}); if(ich!==lauf)return; if(fertig&&r.res.art==='wackelt'){await karte(c);if(ich!==lauf)return;} if(davor?.art!=='wdh')davor={art:'wdh',n:0,r:0}; davor.n++; if(r.erg==='ok')davor.r++; N.whPlus(d.st,(Date.now()-t0)/1000); speichern(); return weiter(ziel); }
 const mx=!ziel&&N.mxPlan(d.st,d.cfg); if(mx)return mischAngebot(mx);
 const dr=N.dran(d.st,d.cfg),ls=!ziel&&N.lsPlan(d.st,d.cfg),plan=!ziel&&!ls&&N.szPlan(d.st,d.cfg),sz=plan&&!(dr?.vor&&plan.s.kap>dr.i)?plan:null,c=ziel||(dr&&!dr.hilfe?dr.c:''); // ohne Ziel nie an einem offenen Kapitel vorbei
 if(davor&&!ls&&(sz||c)&&(davor.art==='wdh'||sz||!N.WARM.has(c))){ const ich=++lauf; await uebergang(c,sz); if(ich!==lauf||ort!=='aufgabe')return; }
 if(ls){davor=null;return LS.angebot(ls);}
 if(sz)return W.szene(sz.s,sz.art);
 if(c)return station(c); app.start(); };

// ---------- Mischrunde am Kapitelende. Kommt von selbst, lässt sich zweimal verschieben und steht danach als Zeile im Kapitel
const mischAngebot=i=>{ const v=davor; davor=null; const x=d.st.mr?.[i]||{}; neu('aufgabe',kopf(),v&&h('section.karte.fertigk',{},h('h2',{},v.art==='wdh'?'✓ Wiederholung fertig':'✓ Kurze Wiederholung aus dem Unterricht fertig'),v.art==='wdh'&&h('p',{},`${v.r} von ${v.n} richtig.`)),
 h('section.karte.neuk',{},h('p.ober',{},x.e?'Noch einmal':'Kapitel geschafft'),h('h2',{tabindex:'-1'},`Mischrunde: ${LP.kapitel[i].n}`),h('p',{},'Drei kurze Aufgaben quer durch das Kapitel, dann eine Begründung in eigenen Worten. Etwa 4 Minuten.'),h('p.klein',{},'Welcher Kann-Satz gemeint ist, siehst du erst nach deiner Antwort. So übst du, selbst zu erkennen, worum es geht.'),!x.e&&N.passt(N.zeit(d.st,d.cfg),4)==='spaeter'&&h('p.klein',{},'🕒 Die Zeit bis zur Klassenarbeit ist knapp. Du kannst die Mischrunde auch auf später verschieben.')),
 haupt('Mischrunde starten',()=>mischLauf(i)),h('div.knopfreihe',{},!x.e&&neben('Später',()=>{ d.st.mr=d.st.mr||{}; d.st.mr[i]={...x,sp:[N.tag(),(x.sp?.[1]||0)+1],ts:Date.now()}; d.st.ts=Date.now(); speichern(); N.dran(d.st,d.cfg)?weiter():app.start(); }),neben('Schluss für jetzt',app.start))); };
const mischLauf=async i=>{ const ich=++lauf,its=N.mxItems(d.st,i),erg=[]; for(let n=0;n<its.length;n++){ const it=its[n],text=it.t==='text',t0=Date.now(),r=await runde(it,{modus:text?'profi':'wdh',misch:text?'Zum Schluss: begründen':'Mischrunde',zaehler:`${n+1} von ${its.length}`,hinweis:text?'Antworte kurz und in deinen eigenen Worten. Ein Fehler kostet dich hier nichts.':''}); if(ich!==lauf||ort!=='aufgabe')return; erg.push([it,r.erg]); if(!text)N.whPlus(d.st,(Date.now()-t0)/1000); }
 const alt=d.st.mr?.[i]||{},ok=erg.filter(e=>e[1]==='ok').length,falsch=erg.filter(e=>e[1]==='nein'&&e[0].t!=='text').map(e=>e[0].k); d.st.mr=d.st.mr||{}; d.st.mr[i]={e:alt.e||N.tag(),r:ok,n:its.length,ts:Date.now()}; d.st.ts=Date.now(); speichern(); const p=N.plan(d.st,d.cfg);
 neu('aufgabe',kopf(),h('section.karte.geschafft',{},h('div.gross2',{'aria-hidden':'true'},'🔀'),h('h2',{tabindex:'-1'},'Mischrunde geschafft'),h('p',{},`${ok} von ${its.length} richtig.`),h('ul.mxl',{},erg.map(([it,e])=>h('li',{},(e==='ok'?'✓ ':e==='halb'?'◐ ':'✗ '),h('b',{},it.k),' '+LP.kann[it.k].t))),falsch.length>0&&h('p.klein',{},`${N.lsUnd([...new Set(falsch)])} ${new Set(falsch).size>1?'wackeln':'wackelt'} noch und ${new Set(falsch).size>1?'kommen':'kommt'} ${falsch.every(c=>p.muss.includes(c))?'gleich':'in der nächsten Stunde'} in einer kurzen Wiederholung dran.`)),h('div.knopfreihe',{},(p.muss.length||N.dran(d.st,d.cfg)||N.mxPlan(d.st,d.cfg))&&haupt('Weiter',()=>weiter()),neben('Schluss für jetzt',app.start))); };
const zeileM=i=>{ const x=d.st.mr?.[i]||{},o=N.mxOffen(d.st,i); return h('button.kzeile',{type:'button',klick:()=>o?mischAngebot(i):toast('Die Mischrunde öffnet sich, wenn alle Kann-Sätze dieses Kapitels erarbeitet sind.')},h('span.code',{'aria-hidden':'true'},'🔀'),h('span.kt',{},'Mischrunde: alles durcheinander',h('small',{},x.e?`✓ geschafft, ${x.r} von ${x.n} richtig`:o?'○ noch offen · etwa 4 Minuten':'🔒 am Ende des Kapitels'))); };
// ---------- Prüfungstraining
const pruefStart=()=>{ const it=N.pruefung(d.st),kz=it.length>8; neu('aufgabe',kopf(),h('section.karte',{},h('h2',{tabindex:'-1'},'🎯 Prüfungstraining'),it.length?h('p',{},`${it.length===1?'1 Aufgabe':it.length+' gemischte Aufgaben'}, höchstens 25 Minuten, Rückmeldung erst am Ende. Es kommt nur dran, was du schon geübt hast. Schwächen kommen häufiger dran.`+(kz?' Wenig Zeit? Dann nimm die kurze Runde mit 6 Aufgaben.':'')):h('p',{},'Hier kommt nur dran, was du schon geübt hast. Übe zuerst ein paar Stationen.'),h('p.klein',{},'Das sind Übungsaufgaben und nicht die Aufgaben der Klassenarbeit.'),it.length?[haupt('Starten',()=>pruefLauf(it)),kz&&neben('Kurze Runde: 6 Aufgaben',()=>pruefLauf(N.pruefung(d.st,6)))]:haupt('Zur Startseite',app.start))); };
const pruefLauf=async items=>{ const ich=++lauf,ende=Date.now()+25*60000,erg=[],beginn=Date.now(); const uhr=h('span.zaehler'); const tick=setInterval(()=>{const s=Math.max(0,Math.round((ende-Date.now())/1000));uhr.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;if(ich!==lauf||ort!=='aufgabe')clearInterval(tick);},500);
 for(let i=0;i<items.length&&Date.now()<ende;i++){ const f=h('div.karte.aufg'); neu('aufgabe',kopf(null,uhr),h('p.klein',{},`Aufgabe ${i+1} von ${items.length}`),balken(100*i/items.length),f); const e=await LP.auf.zeige(items[i],f,{still:true,einfach:opt.einfach}); if(ich!==lauf)return; erg.push([items[i],e]); behalte(items[i].k,f); await new Promise(ok=>{f.after(haupt(i<items.length-1?'Nächste Aufgabe':'Auswerten',ok));}); if(ich!==lauf||ort!=='aufgabe')return; }
 clearInterval(tick); erg.forEach(([it,e])=>{N.buche(d.st,it,e.erg,{tag:e.tag,modus:'pruef'});speichern({t:Date.now(),i:it.id,r:e.erg==='ok'?1:e.erg==='halb'?2:0,m:'pruef',g:e.erg==='nein'?e.tag:'',x:e.text||''});}); const r=erg.filter(x=>x[1].erg==='ok').length; d.st.ps=[...(d.st.ps||[]),{ts:Date.now(),r,n:items.length,s:Math.round((Date.now()-beginn)/1000)}].slice(-10); d.st.ts=Date.now(); speichern(); auswertung('Prüfungstraining',erg,items.length); };
const RG={nein:0,halb:1,ok:2}; // was nicht saß, steht oben und ist aufgeklappt
const auswertung=(t,erg,n)=>{ const r=erg.filter(x=>x[1].erg==='ok').length; neu('aufgabe',kopf(),h('section.karte',{},h('h2',{tabindex:'-1'},`${t}: ${r} von ${n} richtig`),h('p',{},erg.some(x=>x[1].erg==='nein')?'Was noch nicht saß, steht jetzt als Wiederholung bereit.':'Stark. Bleib mit den Wiederholungen dran.')),[...erg].sort((a,b)=>RG[a[1].erg]-RG[b[1].erg]).map(([it,e])=>h('details.karte.kl',{open:e.erg==='nein'},h('summary',{},(e.erg==='ok'?'✓ ':e.erg==='halb'?'◐ ':'✗ ')+it.k+': '+(it.q||it.tim)),it.t==='duell'&&h('p',{},'„'+it.tim+'“ '+(it.st?'stimmt. ':'stimmt nicht. ')+it.g[0]),it.t==='wahl'&&h('p',{},h('b',{},'Richtig: '),it.o[0]),e.fb&&h('p',{},e.fb),h('p',{},it.e||it.muster))),haupt('Fertig',app.start)); };
const klassenCheck=async c=>{ const ich=++lauf,erg=[]; for(let i=0;i<c.items.length;i++){ const it=N.item(c.items[i]); if(!it)continue; const f=h('div.karte.aufg'); neu('aufgabe',kopf(null,h('span.zaehler',{},`${i+1}/${c.items.length}`)),h('p.ober',{},'Klassen-Check'),f); const e=await LP.auf.zeige(it,f,{still:true,einfach:true,seed:c.seed+i,klasse:true}); if(ich!==lauf)return; erg.push([it,e]); behalte(null,f); N.buche(d.st,it,e.erg,{tag:e.tag,modus:'klasse'}); speichern({t:Date.now(),i:it.id,r:e.erg==='ok'?1:e.erg==='halb'?2:0,m:'klasse',g:e.erg==='nein'?e.tag:''}); const a={i:it.id,r:e.erg==='ok'?1:0,g:e.erg==='ok'?'':e.tag||'',x:e.antwort||'',d:Math.round(e.ms/1000)}; try{await Z.mitGeduld('checkAntwort',{token:d.token,ck:c.id,a});}catch(x){ if(x.code==='check'){toast(x.fehler);break;} try{await Z.mitGeduld('checkAntwort',{token:d.token,ck:c.id,a});}catch(y){toast('Diese Antwort kam nicht beim Server an.');} } if(ich!==lauf)return; }
 Z.merke('ck',[...Z.lies('ck',[]),c.id].slice(-20)); auswertung('Klassen-Check',erg,c.items.length); };

// ---------- Werkzeuge
app.werkzeuge=()=>neu('werkzeuge',h('h1',{tabindex:'-1'},'Werkzeuge'),h('p',{},'Probiere aus, was passiert, wenn du etwas änderst. Werkzeuge öffnen sich mit ihrem Kapitel.'),h('div.kaps',{},[['vertrag',1,'🤝','Wann entsteht ein Vertrag, wem gehört die Ware?'],['eigentum',5,'🔑','Welcher Eigentumsvorbehalt schützt wann?'],['angebot',6,'📊','Ab welcher Menge kippt der Vergleich?'],['menge',6,'📦','Wann ist mehr bestellen billiger?'],['scoring',6,'⚖️','Wie verändern Gewichte das Ergebnis?']].map(([n,k,i,t])=>{const o=N.kapOffen(d.st,k,d.cfg);return h('button.kap',{type:'button',kl:o?'':'zu',klick:()=>o?werkzeug(n):toast('Öffnet sich mit Kapitel „'+LP.kapitel[k].n+'“.')},h('span.ki',{'aria-hidden':'true'},o?i:'🔒'),h('span.kt',{},h('b',{},S[n].titel),h('small',{},t)));}),h('button.kap',{type:'button',klick:kalkUeben},h('span.ki',{'aria-hidden':'true'},'🧮'),h('span.kt',{},h('b',{},'Kalkulations-Trainer'),h('small',{},'Immer neue Zahlen zum Rechnen')))),
 N.kapOffen(d.st,2,d.cfg)&&h('section.karte',{},h('h2',{},'Prüfschema: Ist das Rechtsgeschäft gültig?'),h('ol',{},S.baum.gueltig.map(q=>h('li',{},h('b',{},q.q),h('br'),h('small',{},q.h+' → ja: '+q.ja)))),h('p.klein',{},'Viermal nein: Das Rechtsgeschäft ist wirksam. Bei 7- bis 17-Jährigen prüfst du zusätzlich die Zustimmung der Eltern.')));
const werkzeug=n=>{ const b=h('div.sim'); neu('werkzeug',link('‹ Werkzeuge',app.werkzeuge),h('h1',{tabindex:'-1'},S[n].titel),h('section.karte',{},b)); S.zeige(n,b); };
const kalkUeben=()=>{ const w=g=>{ const f=h('div.karte.aufg'); neu('werkzeug',link('‹ Werkzeuge',app.werkzeuge),h('h1',{tabindex:'-1'},'Kalkulations-Trainer'),h('div.segm.breit',{},[['leicht','Basis'],['mittel','je Stück'],['staffel','Staffel'],['prozent','Fracht in %'],['falle','Mengenfallen'],['vergleich','Zwei Angebote'],['tisch','Vier Angebote']].map(([v,t])=>h('button',{type:'button','aria-pressed':String(v===g),klick:()=>w(v)},t))),f); LP.auf.zeige({...N.itemsVon('C4').find(i=>i.gen===g||i.t===g)},f,{}).then(e=>{ if(!f.isConnected)return; f.append(h('div.rueck',{kl:e.erg,role:'status'},h('h3',{},e.erg==='ok'?'Richtig':e.erg==='halb'?'Im zweiten Versuch richtig':'Noch nicht richtig'),e.fb&&h('p',{},e.fb),haupt('Neue Zahlen',()=>w(g)))); }); }; w('leicht'); };

// ---------- Einstellungen und Daten
app.mehr=()=>{ const um=(n,t,k)=>h('label.schalt',{},h('span',{},n,h('small',{},t)),h('input',{type:'checkbox',role:'switch',checked:!!opt[k],on:{change:e=>{opt[k]=e.target.checked;optMerke();}}}));
 neu('mehr',h('h1',{tabindex:'-1'},'Einstellungen'),h('section.karte',{},um('Auswählen statt schreiben','Freitext-Aufgaben kommen als Auswahl. Du brauchst weder Mikrofon noch Tastatur.','einfach'),h('label.schalt',{},h('span',{},'Dunkle Farben'),h('input',{type:'checkbox',role:'switch',checked:opt.dunkel??matchMedia('(prefers-color-scheme: dark)').matches,on:{change:e=>{opt.dunkel=e.target.checked;optMerke();}}})),h('div.schalt',{},h('span',{},'Schriftgröße'),h('div.segm',{},[0,1,2].map(g=>h('button',{type:'button','aria-pressed':String(opt.gross===g),klick:()=>{opt.gross=g;optMerke();app.mehr();}},['A','A+','A++'][g]))))),
 h('section.karte',{},h('h2',{},'Konto'),d.probe?[h('p',{},'Du bist im Probemodus.'),haupt('Anmelden',()=>app.anmeldung())]:[h('p',{},'Kennung '+d.kennung),h('div.knopfreihe',{},neben('PIN ändern',pinNeu),neben('Abmelden',abmelden))]),h('section.karte',{},h('h2',{},'Deine Daten'),app.datenText(),!d.probe&&h('div.knopfreihe',{},neben('Meine Daten herunterladen',async()=>{try{const r=await Z.ruf('meineDaten',{token:d.token});const a=h('a',{href:URL.createObjectURL(new Blob([JSON.stringify(r,null,1)],{type:'application/json'})),download:'lernpfad-'+d.kennung+'.json'});a.click();}catch(x){toast(x.fehler);}}),neben('Konto löschen',loeschen)))); };
app.datenText=()=>h('ul.klein',{},['Gespeichert werden deine Kennung, deine Antworten, dein Lernstand und Zeiten. Kein Name, keine E-Mail-Adresse.','Deine Lehrkraft sieht deinen Lernstand und deine Antworten.','Arbeitest du in einer Gruppe, steht deine Kennung auch im Ergebnis der anderen. Du bestätigst selbst, dass du dabei warst.','Die Daten liegen in einer Google-Tabelle deiner Lehrkraft. Einzelne Antworten werden nach 120 Tagen gelöscht.','Die Seite gibt keine Noten. Sie hilft beim Üben.',d.cfg.ki?'Die KI-Rückmeldung ist eingeschaltet: Geschriebene Antworten gehen ohne Kennung an Claude (Firma Anthropic, USA). Das gilt auch für Gespräche mit der KI in den Lernszenarien. Schreibe dort keine Namen und nichts Privates. Mit „Auswählen statt schreiben“ vermeidest du das.':'Die KI-Rückmeldung ist ausgeschaltet. Deine Texte prüft die Seite mit festen Regeln.','Auf fremden Geräten: Haken bei „nicht mein eigenes Gerät“ setzen. Dann wird beim Schließen alles vom Gerät gelöscht.'].map(t=>h('li',{},t)));
app.daten=()=>fenster('Deine Daten',app.datenText());
const abmelden=async()=>{ toast('Dein Stand wird gesichert …'); await Z.sync(); if(Z.lies('neu',false)||Z.lies('q',[]).length){ if(!await fenster('Noch nicht gesichert',h('p',{},'Der Server ist gerade nicht erreichbar. Wenn du dich jetzt abmeldest, gehen die letzten Antworten verloren.'),[['Angemeldet bleiben',false,'haupt'],['Trotzdem abmelden',true]]))return; } Z.vergiss(); Object.assign(d,{token:'',kennung:'',st:N.neu(),rev:-1}); app.anmeldung(); };
const pinNeu=async()=>{ const a=h('input',{type:'password',inputmode:'numeric',maxlength:6,autocomplete:'current-password'}),n=h('input',{type:'password',inputmode:'numeric',maxlength:6,autocomplete:'new-password'}); if(!await fenster('PIN ändern',[h('label.feld',{},'Alte PIN',a),h('label.feld',{},'Neue PIN (6 Ziffern)',n)],[['Abbrechen'],['Ändern',1,'haupt']]))return; try{const r=await Z.ruf('pinAendern',{token:d.token,alt:a.value,neu:n.value});d.token=r.token;Z.merke('token',r.token);toast('Die PIN ist geändert.');}catch(x){toast(x.fehler);} };
const loeschen=async()=>{ const p=h('input',{type:'password',inputmode:'numeric',maxlength:6}); if(!await fenster('Konto löschen',[h('p',{},'Dein ganzer Lernstand wird endgültig gelöscht. Das lässt sich nicht rückgängig machen.'),h('label.feld',{},'Zur Sicherheit deine PIN',p)],[['Abbrechen',0,'haupt'],['Endgültig löschen',1]]))return; try{await Z.ruf('kontoLoeschen',{token:d.token,pin:p.value});Z.vergiss();Object.assign(d,{token:'',kennung:'',st:N.neu(),rev:-1});app.anmeldung('Dein Konto ist gelöscht.');}catch(x){toast(x.fehler);} };

document.querySelectorAll('#dock button').forEach(b=>b.addEventListener('click',()=>{lauf++;app[b.dataset.o]();})); addEventListener('pagehide',Z.weg); design();
app._=()=>({d,weiter,station,detail,kapitel,opt});
// Direkter Link …/lernpfad/#lernsituation-L2 (ohne Zusatz der erste Fall): öffnet den Fall sofort, ohne Konto im Probemodus
const direkt=()=>{ const m=location.hash.match(/^#lernsituation(?:-(\w+))?$/),s=m&&(LP.lsit.find(q=>q.id===m[1])||LP.lsit[0]); if(!s)return false; if(!d.token&&!d.probe){Object.assign(d,{probe:true,kennung:'Probe',st:N.neu()});Z.merke('probe',true);} history.replaceState(null,'',location.pathname); LS.oeffne(s); return true; };
if(d.token){direkt()||app.start();Z.sync();}else if(direkt());else if(d.probe)app.start();else app.anmeldung();
addEventListener('hashchange',direkt);
})();
