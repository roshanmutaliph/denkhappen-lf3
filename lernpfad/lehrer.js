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
 {n:'Ersatzteile',u:'Original, gleichwertig, unterschiedlich',i:'🔧',k:['A27','A28']},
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
N.neuOffen = st => N.codes.filter(c=>!N.WARM.has(c)&&!N.fertig(N.von(st,c))).length;
N.rng = seed => { let a=(seed>>>0)||1; return ()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; };
N.hash = s => { let h=2166136261; for(const c of String(s)){ h^=c.codePointAt(0); h=Math.imul(h,16777619);} return h>>>0; };
N.misch = (arr,r=Math.random) => { const a=arr.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
N.item = id => (N._idx ||= Object.fromEntries(LP.items.map(i=>[i.id,i])))[id];
N.itemsVon = c => (N._von ||= LP.items.reduce((m,i)=>{(m[i.k] ||= []).push(i);return m;},{}))[c]||[];
N.tagsVon = it => { const t=new Set(); if(it.tag)t.add(it.tag); for(const l of [it.o,it.g,it.alt]) (l||[]).forEach(x=>Array.isArray(x)&&x[1]&&t.add(x[1])); (it.diag||[]).forEach(d=>t.add(d[1])); return t; };
N.hauptTag = c => { N._ht ||= {}; if(N._ht[c]) return N._ht[c]; const z={}; N.itemsVon(c).forEach(i=>N.tagsVon(i).forEach(t=>z[t]=(z[t]||0)+1)); return N._ht[c]=Object.keys(z).sort((a,b)=>z[b]-z[a])[0]||''; };
const REG=/^(duell|text|sim|baum|fehler|kalk)$/;
N.begruendet = it => REG.test(it.t);

// ---------- Zahlen
N.zahl = s => { s=String(s??'').replace(/[\s€%]|EUR|Stück|Punkte/gi,'').replace(/[−–]/g,'-'); if(!s) return NaN;
 if(s.includes(',')) s=s.replace(/\./g,'').replace(',','.'); else if(/^-?\d{1,3}(\.\d{3})+$/.test(s)) s=s.replace(/\./g,'');
 return /^-?\d*\.?\d+$|^-?\d+\.$/.test(s)?parseFloat(s):NaN; };
N.euro = c => (c/100).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2});
N.pruefZahl = (it,s) => { const v=N.zahl(s); if(isNaN(v)) return {leer:true};
 if(Math.abs(v-it.z)<=(it.tol??0.011)) return {ok:true};
 const d=(it.diag||[]).find(d=>Math.abs(v-d[0])<=0.011); return {ok:false,tag:d?d[1]:it.tag,fb:d?d[2]:''}; };

// ---------- Bezugskalkulation (alles in Cent)
const ART=[['Scheinwerfer',38,95],['Batterien',52,98],['Ladekabel',88,145],['Dachträger',64,120],['Kindersitze',72,135],['Wagenheber',34,68],['Stoßdämpfer',41,79],['Fußmattensets',14,32],['Starthilfekabel',12,28],['Kompressoren',36,74]];
const w=(r,a)=>a[Math.floor(r()*a.length)];
N.rechne = a => { const st=(a.staffel||[]).filter(s=>a.menge>=s[0]); const rs=a.staffel?(st.length?st[st.length-1][1]:0):a.rabatt;
 const lep=a.menge*a.preis, rab=Math.round(lep*rs/100+1e-7), zep=lep-rab, sko=Math.round(zep*a.skonto/100+1e-7), bep=zep-sko, bk=a.bkArt==='stueck'?a.bk*a.menge:a.bk, bp=bep+bk;
 return {rs,lep,rab,zep,sko,bep,bk,bp,stk:Math.round(bp/a.menge)}; };
N.kalkAufgabe = (gen,seed) => { const r=N.rng(seed); const [art,lo,hi]=w(r,ART); const preis=()=>(lo+Math.floor(r()*(hi-lo)))*100+w(r,[0,0,50,90,20]);
 const basis=()=>({name:'',menge:w(r,[12,15,20,24,25,30,40,45,50,60]),preis:preis(),rabatt:w(r,[4,5,8,10,12,15]),skonto:w(r,[2,3]),bk:w(r,[18,24,35,45,60])*100,bkArt:'pauschal'});
 const a=basis(); a.art=art;
 if(gen==='leicht'){ a.menge=w(r,[10,20,30,40]); a.preis=Math.round(a.preis/500)*500; a.rabatt=w(r,[5,10]); a.skonto=2; }
 if(gen==='mittel'){ a.bkArt='stueck'; a.bk=w(r,[60,80,120,150,45]); }
 if(gen==='staffel'){ const s1=w(r,[10,20]), s2=s1+w(r,[20,30]); a.staffel=[[s1,w(r,[4,5])],[s2,w(r,[8,10])],[s2+50,w(r,[12,15])]]; a.menge=w(r,[s1+w(r,[2,5]),s2,s2+w(r,[4,10]),s2+45]); }
 if(gen==='vergleich'){ for(let v=0;v<200;v++){ const A=basis(),B=basis(); B.menge=A.menge; A.art=B.art=art; A.name='A';B.name='B';
   A.bkArt='stueck'; A.bk=w(r,[50,80,110,140]); B.preis=Math.round(A.preis*(1.03+r()*0.12)/10)*10; B.rabatt=A.rabatt+w(r,[4,6,8]); if(r()<.5){B.bk=0;B.bkArt='frei';}
   const x=N.rechne(A),y=N.rechne(B); const q=Math.abs(x.bp-y.bp)/Math.min(x.bp,y.bp); if(q>.008&&q<.08) return {gen,ang:[A,B],besser:x.bp<y.bp?0:1}; } }
 if(a.menge===80&&a.preis===8200) a.preis=8400;
 return {gen,ang:[a]}; };
N.kalkText = a => { const z=[`${a.menge} ${a.art}`,`Listenpreis ${N.euro(a.preis)} € je Stück`]; z.push(a.staffel?'Mengenrabatt: '+a.staffel.map(s=>`ab ${s[0]} Stück ${s[1]} %`).join(', '):`${a.rabatt} % Rabatt`); z.push(`${a.skonto} % Skonto (wird genutzt)`);
 z.push(a.bkArt==='frei'?'Lieferung frei Haus':a.bkArt==='stueck'?`Bezugskosten ${N.euro(a.bk)} € je Stück`:`Bezugskosten ${N.euro(a.bk)} € pauschal je Lieferung`); return z; };
N.kalkZeilen = {leicht:['lep','rab','zep','sko','bep','bk','bp'],mittel:['lep','rab','zep','sko','bep','bk','bp'],staffel:['lep','zep','bep','bp'],vergleich:['zep','bep','bp']};
N.ZEILE = {lep:'Listeneinkaufspreis',rab:'− Liefererrabatt',zep:'= Zieleinkaufspreis',sko:'− Liefererskonto',bep:'= Bareinkaufspreis',bk:'+ Bezugskosten',bp:'= Bezugspreis'};
// Prüft Zeile für Zeile mit Folgefehlern: Wer oben falsch lag, unten aber richtig weiterrechnet, bekommt das gesagt.
N.kalkPruef = (a,ein) => { const s=N.rechne(a), z={}, aus=[]; const nah=(x,y)=>Math.abs(x-y)<=1; let erster=null;
 const W=k=>z[k]!==undefined?z[k]:null; const cent=k=>{const v=N.zahl(ein[k]);return isNaN(v)?null:Math.round(v*100);};
 for(const k of ['lep','rab','zep','sko','bep','bk','bp']) if(k in ein) z[k]=cent(k);
 const g=(k,f)=>W(k)!==null?W(k):f; // eigener Wert, sonst richtiger Folgewert
 const lep=g('lep',s.lep), rab=g('rab',Math.round(lep*s.rs/100+1e-7)), zep=g('zep',lep-rab), sko=g('sko',Math.round(zep*a.skonto/100+1e-7)), bep=g('bep',zep-sko), bk=g('bk',s.bk);
 const soll={lep:s.lep,rab:Math.round(lep*s.rs/100+1e-7),zep:lep-(('rab' in ein)?rab:Math.round(lep*s.rs/100+1e-7)),sko:Math.round(zep*a.skonto/100+1e-7),bep:zep-(('sko' in ein)?sko:Math.round(zep*a.skonto/100+1e-7)),bk:s.bk,bp:bep+bk};
 const alle=(a.staffel||[]).map(x=>x[1]).filter(p=>p!==s.rs);
 const diag={
  lep:v=>['RECHNEN',nah(v,a.preis)?'Das ist der Preis für ein Stück. Nimm ihn mal die Menge.':'Rechne Menge mal Preis.'],
  rab:v=>alle.some(p=>nah(v,lep*p/100))?['RABATT','Du hast die falsche Rabattstufe genommen. Schau, ab welcher Menge sie gilt.']:['RABATT','Rechne den Rabatt vom Listeneinkaufspreis.'],
  zep:v=>nah(v,lep+rab)?['RABATT','Rabatt wird abgezogen, nicht aufgeschlagen.']:nah(v,rab)?['RABATT','Das ist nur der Rabatt. Ziehe ihn vom Listeneinkaufspreis ab.']:alle.some(p=>nah(v,lep-lep*p/100))?['RABATT','Du hast die falsche Rabattstufe genommen.']:['RECHNEN','Listeneinkaufspreis minus Rabatt.'],
  sko:v=>nah(v,lep*a.skonto/100)?['BASIS','Du hast das Skonto vom Listeneinkaufspreis gerechnet. Nimm den Zieleinkaufspreis.']:['RECHNEN','Skonto in Prozent vom Zieleinkaufspreis.'],
  bep:v=>nah(v,zep-lep*a.skonto/100)?['BASIS','Du hast das Skonto vom Listeneinkaufspreis gerechnet. Nimm den Zieleinkaufspreis.']:nah(v,zep+sko)?['SKONTO','Skonto wird abgezogen, nicht aufgeschlagen.']:nah(v,zep)?['SKONTO','Hier fehlt der Skontoabzug.']:['RECHNEN','Zieleinkaufspreis minus Skonto.'],
  bk:v=>a.bkArt==='stueck'&&nah(v,a.bk)?['BEZUG','Die Bezugskosten gelten je Stück. Nimm sie mal die Menge.']:a.bkArt==='pauschal'&&nah(v,a.bk*a.menge)?['BEZUG','Pauschal heißt: einmal für die ganze Lieferung.']:['BEZUG','Lies noch einmal nach, wie die Bezugskosten angegeben sind.'],
  bp:v=>nah(v,bep-bk)?['BEZUG','Bezugskosten kommen dazu, sie werden nicht abgezogen.']:nah(v,bep)&&bk?['BEZUG','Hier fehlen die Bezugskosten.']:a.bkArt==='stueck'&&nah(v,bep+a.bk)?['BEZUG','Die Bezugskosten gelten je Stück. Nimm sie mal die Menge.']:a.bkArt==='pauschal'&&nah(v,bep+a.bk*a.menge)?['BEZUG','Pauschal heißt: einmal für die ganze Lieferung.']:nah(v,s.stk)?['RECHNEN','Das ist der Preis je Stück. Gefragt ist die ganze Menge.']:['RECHNEN','Bareinkaufspreis plus Bezugskosten.']};
 for(const k in z){ const v=z[k]; if(v===null){aus.push({k,leer:true});continue;}
  if(nah(v,s[k])) aus.push({k,ok:true}); else if(nah(v,soll[k])) aus.push({k,ok:false,folge:true,soll:s[k]});
  else { const [tag,fb]=diag[k](v); if(!erster) erster={k,tag,fb}; aus.push({k,ok:false,tag,fb,soll:s[k]}); } }
 return {zeilen:aus,ok:aus.every(x=>x.ok),leer:aus.some(x=>x.leer),erster,s}; };

// ---------- Freitext: erst Regeln, dann (falls eingeschaltet) KI
N.pruefText = (it,text) => { const t=String(text||'').toLowerCase().replace(/\s+/g,' ').trim(); const worte=t.split(' ').filter(x=>/[a-zäöüß]{2,}/.test(x));
 if(worte.length<6) return {kurz:true};
 if(new Set(worte).size/worte.length<.4||!/[aeiouäöü]/.test(t)) return {kurz:true};
 const treffer=it.krit.map(k=>new RegExp(k.rx,'i').test(t)); const n=treffer.filter(Boolean).length;
 return {treffer,n,von:it.krit.length,ok:n===it.krit.length,halb:n<it.krit.length&&n>=it.krit.length/2}; };

// ---------- Lernstand je Kann-Satz
const IV=[1,3,7,14];
N.neu = () => ({v:1,k:{},ps:[],n:0,tage:[],ts:0});
N.leer = () => ({s:'offen',n:0,r:0,f:0,se:0,fr:0,s2:0,bg:0,kw:0,iv:0,wd:'',seit:'',tg:[],tags:{},lz:[],hi:0,lo:0,sch:0,pf:0,ts:0});
N.von = (st,c) => st.k[c] || N.leer();
N.fertig = x => x.s==='fertig'||x.s==='sicher';
N.ziel = c => N.WARM.has(c)?1:3;
// Wie viele richtige Antworten in Folge fehlen noch?
N.fortschritt = (x,c) => { if(N.fertig(x)) return 1; const z=N.noetig(x,c); const teile=[Math.min(x.se,z)/z]; if(!N.WARM.has(c)){teile.push(x.s2?1:0,x.bg?1:0); return Math.min(.95,teile[0]*.6+teile[1]*.2+teile[2]*.2);} return Math.min(.9,teile[0]); };
N.noetig = (x,c) => N.WARM.has(c)?(x.f?2:1):x.s==='wackelt'?2:x.sch?2:3;

/* Verbucht eine Antwort.
   erg: 'ok' | 'halb' | 'nein'; o:{sicher:true|false|undefined, tag, schnell:bool (geraten?), modus:'check'|'loop'|'wdh'|'pruef'|'klasse'} */
N.buche = (st,it,erg,o={},jetzt=new Date()) => {
 const c=it.k, x=st.k[c]=Object.assign(N.leer(),st.k[c]), d=N.tag(jetzt), warm=N.WARM.has(c); const vorher=x.s;
 x.n++; st.n++; x.ts=st.ts=+jetzt; if(!x.seit) x.seit=d;
 if(!x.tg.includes(d)){x.tg.push(d); if(x.tg.length>12)x.tg.shift();}
 if(!st.tage.includes(d)){st.tage.push(d); if(st.tage.length>60)st.tage.shift();}
 x.lz=[it.id,...x.lz.filter(i=>i!==it.id)].slice(0,6);
 let art='';
 if(o.schnell&&erg==='ok') erg='halb'; // zu schnell für Lesen und Denken: zählt nicht als Beweis
 if(erg==='ok'){
  x.r++; x.fr=0; x.se++; if(it.s>=2)x.s2=1; if(N.begruendet(it))x.bg=1; if(it.s===3)x.pf=1;
  if(x.n===1&&o.sicher===true) x.sch=1;
  if(N.fertig(x)){ if(x.wd&&d>=x.wd){ x.iv=Math.min(x.iv+1,IV.length-1); x.s='sicher'; x.wd=N.plus(d,IV[x.iv]); art='gesichert'; } }
  else { if(x.s==='offen') x.s='arbeit';
   const passt=warm||x.s==='wackelt'||(x.s2&&x.bg);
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
 const punkte=i=>{ let p=-3*neu(i)+r();
  if(i.s===3) p-=N.fertig(x)||o.profi?0:7;
  if(o.tag&&N.tagsVon(i).has(o.tag)) p+=5;
  if(x.fr>=2) p+=i.s===1?6:0;
  else if(x.se===0&&x.n>0) p+=i.s===1?2:1;
  else if(x.se>=1){ if(!x.s2&&i.s===2)p+=4; if(!x.bg&&N.begruendet(i))p+=4; }
  if(o.check) p+=(i.s===2&&/^(wahl|korb|fehler)$/.test(i.t))?8:0;
  if(o.wdh) p+=/^(sim|text|kalk)$/.test(i.t)||i.s===3?-20:i.s>=2?4:0; // die Wiederholung bleibt kurz
  if(o.typ&&i.t===o.typ) p-=3;
  return p; };
 return k.map(i=>[punkte(i),i]).sort((a,b)=>b[0]-a[0])[0]?.[1]; };

// ---------- Kapitel öffnen und Tagesplan
N.kapFertig = (st,i) => LP.kapitel[i].k.every(c=>{const x=N.von(st,c);return N.fertig(x)||x.s==='wackelt'||x.hi;});
N.kapOffen = (st,i,cfg={},d=N.tag()) => { if(i===0) return true; const z=(cfg.kap||{})[i]; if(z==='auf')return true; if(z==='zu')return false; if(z&&/^\d{4}/.test(z)&&d>=z) return true;
 const w=N.warmBis(cfg.warm); if(LP.kapitel[i].k.some(c=>w.has(c))) return true;
 if(i===7) return [1,2,3,4,5,6].every(j=>N.kapFertig(st,j)); return N.kapFertig(st,i-1)&&N.kapOffen(st,i-1,cfg,d); };
N.faellig = (st,d=N.tag()) => N.codes.filter(c=>{const x=st.k[c];return x&&x.wd&&x.wd<=d&&(N.fertig(x)||x.s==='wackelt'||x.hi);})
 .sort((a,b)=>{const p=c=>{const x=st.k[c],w=N.WARM.has(c)?4:0;return x.s==='wackelt'?(x.seit<d?0:2+w):x.hi?0:(x.s==='fertig'?1:3)+w;};return p(a)-p(b)||st.k[a].wd.localeCompare(st.k[b].wd);});
// Kurze Wiederholung: höchstens etwa 5 Minuten am Tag. st.wh = {d Tag, n Aufgaben, s Sekunden}
N.WDH = {n:8,s:270};
N.whFrei = (st,d=N.tag()) => { const w=st.wh?.d===d?st.wh:{n:0,s:0}; return (w.s||0)>=N.WDH.s?0:Math.max(0,N.WDH.n-w.n); };
N.whPlus = (st,sek,d=N.tag()) => { const w=st.wh?.d===d?st.wh:{n:0,s:0}; st.wh={d,n:w.n+1,s:Math.round((w.s||0)+Math.min(90,sek))}; };
N.plan = (st,cfg={},d=N.tag()) => { N.setzeWarm(cfg.warm); const f=N.faellig(st,d).filter(c=>!st.k[c].hi), muss=f.slice(0,N.whFrei(st,d)), stat=[];
 for(let i=0;i<7;i++) if(N.kapOffen(st,i,cfg,d)) for(const c of LP.kapitel[i].k){const x=N.von(st,c); if(!N.fertig(x)&&x.s!=='wackelt'&&!(x.hi&&x.wd>d)) stat.push(c);}
 stat.sort((a,b)=>N.WARM.has(b)-N.WARM.has(a)); // erst die kurzen Wiederholungen
 return {muss,rest:f.length-muss.length,stationen:stat,heute:N.codes.filter(c=>st.k[c]?.fertigAm===d&&!N.WARM.has(c)).length}; };
N.zaehle = st => { const z={offen:0,arbeit:0,wackelt:0,fertig:0,sicher:0}; N.codes.forEach(c=>z[N.von(st,c).s]++); return z; };
N.prozent = st => Math.round(100*N.codes.reduce((s,c)=>s+N.fortschritt(N.von(st,c),c),0)/N.codes.length);
// Hängt fest: an zwei Tagen geübt und nicht geschafft, seit über einer Woche offen, oder drei Fehlversuche ohne Erfolg
N.haengt = (x,d=N.tag()) => (x.s==='arbeit'||x.s==='wackelt')&&(x.hi===1||x.lo>=3||(x.seit&&(x.tg.filter(t=>t>=x.seit).length>=2||N.diff(x.seit,d)>7)));

// ---------- Lehrkraft-Eingriffe übernehmen, Stände zusammenführen
N.eingriff = (st,lk={}) => { let n=0; for(const c in lk){ const e=lk[c], x=st.k[c]=Object.assign(N.leer(),st.k[c]); if(!e||(x.lk||0)>=e.ts) continue; x.lk=e.ts; n++; x.ts=Math.max(x.ts,e.ts); const d=N.tag(new Date(e.ts));
  if(e.a==='haken'){x.s='fertig';x.hi=0;x.lo=0;x.iv=0;x.wd=N.plus(d,3);x.fertigAm=d;x.hk=1;} if(e.a==='wdh'){x.s='wackelt';x.se=0;x.lo=0;x.hi=0;x.seit=d;x.wd=d;x.hk=0;} } return n; };
N.vereine = (a,b) => { const z=N.neu(); for(const c of new Set([...Object.keys(a.k||{}),...Object.keys(b.k||{})])){ const x=a.k?.[c],y=b.k?.[c]; z.k[c]=!x?y:!y?x:(x.ts>=y.ts?x:y); }
 const wa=a.wh,wb=b.wh; if(wa||wb) z.wh=!wa?wb:!wb?wa:wa.d===wb.d?(wa.n>=wb.n?wa:wb):(wa.d>wb.d?wa:wb); z.n=Math.max(a.n||0,b.n||0); z.ts=Math.max(a.ts||0,b.ts||0); z.tage=[...new Set([...(a.tage||[]),...(b.tage||[])])].sort().slice(-60);
 for(const f of ['er','sz']){ const x=a[f]||{},y=b[f]||{}; if(a[f]||b[f]){ z[f]={}; for(const c of new Set([...Object.keys(x),...Object.keys(y)])) z[f][c]=!x[c]?y[c]:!y[c]?x[c]:(x[c].ts>=y[c].ts?x[c]:y[c]); } }
 const p={}; [...(a.ps||[]),...(b.ps||[])].forEach(e=>p[e.ts]=e); z.ps=Object.values(p).sort((x,y)=>x.ts-y.ts).slice(-10); return z; };

// ---------- Lernszenarien: st.sz[id] = {v1,v2 (Abstimmung vorher/nachher), m ('p' zu zweit, 'g' zu dritt, 'a' allein), p (erreichter Schritt), g (Antworten im Gespräch), t (Ergebnis), tr (Bewertung), r (freiwillige Fragen), e (Tag gelöst), sp (verschoben: Tag, Anzahl)}
N.szVon = (st,id) => st.sz?.[id]||{};
N.szFolge = s => N.misch(s.v.map((_,i)=>i),N.rng(N.hash(s.id)));
N.szPasst = (x,re) => new RegExp(re,'i').test(String(x||'').toLowerCase().replace(/\s+/g,' '));
// Kommt von selbst: Fall vor der ersten passenden Station, Gespräch nach der letzten. Was schon im Unterricht war, kommt als Wiederholung,
// wenn sonst nichts Neues mehr offen ist. Am Tag der Klassenarbeit kommt keins mehr.
N.szPlan = (st,cfg={},d=N.tag()) => { const p=N.plan(st,cfg,d),erste=p.stationen[0]; if(p.muss.length||(erste&&N.WARM.has(erste))||(cfg.ka&&d>=cfg.ka)) return null; let alt=null;
 for(const s of LP.szen||[]){ const x=N.szVon(st,s.id),neu=s.k.filter(c=>!N.WARM.has(c)); if(x.e||(x.sp&&(x.sp[0]===d||x.sp[1]>=2))||!N.kapOffen(st,s.kap,cfg,d)) continue;
  if(neu.length*2<=s.k.length){ if(!erste&&!alt&&s.k.every(c=>N.fertig(N.von(st,c)))) alt={s,art:'loesen'}; continue; }
  if(neu.every(c=>N.fertig(N.von(st,c)))) return {s,art:'loesen'};
  if(x.v1===undefined&&neu.includes(erste)&&!neu.some(c=>N.fertig(N.von(st,c)))) return {s,art:'start'}; }
 return alt; };

// ---------- Prüfungstraining: gemischt, gewichtet nach Schwächen, ohne die echten Aufgaben
N.pruefung = (st,n=12,r=Math.random,bereich) => { const cs=(bereich||N.codes.filter(c=>!LP.kapitel[0].k.includes(c)).concat(['A8','A11','A13'])); const nach=cs.map(c=>{const x=N.von(st,c);return [r()+(x.s==='wackelt'?.6:x.s==='sicher'?-.3:x.s==='offen'?-.5:.1),c];}).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
 const aus=[]; const mussC=nach.filter(c=>c==='C4').concat(nach.filter(c=>c!=='C4')); for(const c of mussC){ if(aus.length>=n)break; const k=N.itemsVon(c).filter(i=>i.t!=='sim'&&(i.s>=2||LP.kapitel[0].k.includes(c))&&(i.t!=='text'||aus.filter(y=>y.t==='text').length<2)); if(k.length) aus.push(k[Math.floor(r()*k.length)]); }
 return N.misch(aus,r); };
// Klassen-Check: alle bekommen dieselben Aufgaben
N.klassenItems = (codes,seed,proSatz=1) => { const r=N.rng(seed), aus=[]; for(const c of codes){ let k=N.itemsVon(c).filter(i=>/^(wahl|duell|fehler)$/.test(i.t)); if(!k.length)k=N.itemsVon(c).filter(i=>/^(korb|multi|zahl)$/.test(i.t)); aus.push(...N.misch(k,r).slice(0,proSatz).map(i=>i.id)); } return aus; };
})();

// Verbindung zum Server. Erst auf dem Gerät speichern, dann abgleichen.
(function(){
const N=LP.kern, P='lp3.'; const A=LP.netz={};
A.ruf = async (aktion,daten={},zeit=30000) => { if(!LP.API) throw {fehler:'Der Server ist noch nicht verbunden.',code:'netz'}; const c=new AbortController(),t=setTimeout(()=>c.abort(),zeit); let r;
 try{ const a=await fetch(LP.API,{method:'POST',credentials:'omit',redirect:'follow',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({aktion,...daten}),signal:c.signal}); r=await a.json(); }
 catch(e){ throw {fehler:'Keine Verbindung. Prüfe dein Internet und versuche es noch einmal.',code:'netz'}; } finally{clearTimeout(t);} if(!r.ok) throw r; return r; };
// Eigenes Gerät: localStorage. Fremdes Gerät: nur bis das Fenster zugeht.
const kurz=()=>{try{return sessionStorage.getItem(P+'kurz')==='1'}catch(e){return false}}; const lager=()=>kurz()?sessionStorage:localStorage; const mem={};
A.lies=(k,s)=>{try{const v=lager().getItem(P+k);return v===null?s:JSON.parse(v);}catch(e){return k in mem?mem[k]:s;}};
A.merke=(k,v)=>{mem[k]=v;try{lager().setItem(P+k,JSON.stringify(v));}catch(e){}};
A.vergiss=()=>{ for(const l of ['localStorage','sessionStorage']) try{const s=window[l];Object.keys(s).filter(k=>k.startsWith(P)&&k!==P+'opt').forEach(k=>s.removeItem(k));}catch(e){} };
A.modus=an=>{try{an?sessionStorage.setItem(P+'kurz','1'):sessionStorage.removeItem(P+'kurz');}catch(e){}};
let laeuft=null,t=null,warte=0; A.status='ok';
A.sync=()=>laeuft||(laeuft=(async()=>{ const d=LP.app.d; if(!d.token||d.probe) return;
 try{ for(let v=0;v<3;v++){ const q=A.lies('q',[]).slice(0,120), b=q.length?q[0].t+'-'+q.length:'', neu=A.lies('neu',false), ts=d.st.ts, rev=d.rev;
   const r=await A.ruf('sync',{token:d.token,rev,stand:neu?d.st:null,b,ev:q}); if(q.length)A.merke('q',A.lies('q',[]).slice(q.length));
   const fremd=r.stand!==undefined; if(fremd){ if(r.stand)d.st=N.vereine(d.st,r.stand); } else if(neu&&d.st.ts===ts)A.merke('neu',false);
   d.rev=r.rev; d.cfg=r.cfg; d.lk=r.lk; d.check=r.check; const e=N.eingriff(d.st,r.lk); if(e){A.merke('neu',true);LP.ui.toast('Deine Lehrkraft hat etwas in deiner Kann-Liste geändert.');}
   A.merke('stand',d.st);A.merke('rev',d.rev);A.merke('cfg',d.cfg); A.status='ok';warte=0; LP.app.nachSync&&LP.app.nachSync(e||fremd);
   if(!A.lies('neu',false)&&!A.lies('q',[]).length)break; } }
 catch(x){ if(x.code==='login')LP.app.neuAnmelden(x.fehler); else {A.status='offline';warte=Math.min(8,(warte||.5)*2);} LP.app.nachSync&&LP.app.nachSync(0); } })().finally(()=>{laeuft=null;A.plane();}));
A.plane=()=>{clearTimeout(t);t=setTimeout(()=>document.visibilityState==='visible'?A.sync():A.plane(),(45+Math.random()*20)*1000*Math.max(1,warte));};
A.bald=()=>{clearTimeout(t);t=setTimeout(A.sync,1500+Math.random()*2500);};
A.weg=()=>{ const d=LP.app.d; if(!d.token||d.probe||!A.lies('neu',false)||!LP.API)return; try{fetch(LP.API,{method:'POST',credentials:'omit',keepalive:true,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({aktion:'sync',token:d.token,rev:d.rev,stand:d.st,b:'',ev:[]})}).catch(()=>{});}catch(e){} };
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible'&&LP.app&&LP.app.d.token)A.sync(); });
})();

// Lehreransicht. Namen bleiben im Browser dieser Lehrkraft und gehen nie an den Server.
(function(){
const {h,leeren,$,toast,fenster,datum}=LP.ui,N=LP.kern,Z=LP.netz; const L={};
const lies=(k,s)=>{try{return JSON.parse(localStorage.getItem('lp3L.'+k))??s}catch(e){return s}},merke=(k,v)=>{try{localStorage.setItem('lp3L.'+k,JSON.stringify(v))}catch(e){}};
let tok='';try{tok=sessionStorage.getItem('lp3L.token')||''}catch(e){} let D=null,ort='uebersicht',demo=false,geladen=0,chk=null; let kid=lies('klasse',''); const namen=()=>demo?demoNamen:lies('namen.'+D?.cfg.id,null)||(D?.cfg.id==='1'?lies('namen',{}):{}); let demoNamen={};
const nm=k=>namen()[k]?`${namen()[k]} (${k})`:k; const IK={offen:'',arbeit:'…',wackelt:'!',fertig:'✓',sicher:'★'};
const haupt=(t,f)=>h('button.haupt.kl2',{type:'button',klick:f},t),neben=(t,f,kl)=>h('button.neben',{type:'button',klick:f,kl},t);
const ruf=async(a,x={})=>{ if(demo)return demoRuf(a,x); try{return await Z.ruf(a,{token:tok,klasse:kid,...x});}catch(e){ if(e.code==='login'){setTok('');anmeldung(e.fehler);} else toast(e.fehler||'Das hat nicht geklappt.'); throw e; } };
const setTok=t=>{tok=t;try{t?sessionStorage.setItem('lp3L.token',t):sessionStorage.removeItem('lp3L.token')}catch(e){}};
const seite=(n,...k)=>{ ort=n; const b=leeren($('#inhalt')); LP.ui.an(b,k); $('#kopf').hidden=n==='anmeldung'; document.querySelectorAll('#kopf nav button').forEach(x=>x.setAttribute('aria-current',x.dataset.o===n?'page':'false')); };

// ---------- Anmeldung
const anmeldung=(hin)=>{ const setup=new URLSearchParams(location.hash.slice(1)).get('setup')||''; let neu=!!setup; const box=h('div.anmeld'); const mal=()=>{ leeren(box); const m=h('p.fehler',{role:'alert'},hin||''),a=h('input',{type:'password',autocomplete:neu?'new-password':'current-password',required:true,minlength:neu?4:1}),b=h('input',{type:'password',autocomplete:'new-password'}),c=h('input',{type:'text',value:setup,autocomplete:'off'}),k=h('button.haupt',{type:'submit'},neu?'Zugang einrichten':'Anmelden');
 box.append(h('div.held',{},h('p.ober',{},'Lehrkraft'),h('h1',{},'Lernpfad LF 3')),h('div.karte',{},h('form',{on:{submit:async e=>{e.preventDefault(); if(neu&&a.value!==b.value){m.textContent='Die Passwörter sind verschieden.';return;} k.disabled=true;m.textContent='Einen Moment …'; try{const r=await Z.ruf(neu?'lSetup':'lAnmelden',neu?{setup:c.value.trim(),pw:a.value}:{pw:a.value,geraet:lies('geraet','')}); merke('geraet',r.geraet); setTok(r.token); if(neu)history.replaceState(null,'',location.pathname); await laden(); uebersicht();}catch(x){m.textContent=x.fehler||'Das hat nicht geklappt.';k.disabled=false;}}}},
  neu&&h('label.feld',{},'Einrichtungscode',c),h('label.feld',{},neu?'Neues Passwort (mindestens 4 Zeichen)':'Dein Lehrkraft-Passwort',a),!neu&&h('p.klein',{},'Einen Benutzernamen brauchst du nicht. Die Klassencodes sind nur für die Lernenden. Deine Klasse wählst du nach der Anmeldung.'),neu&&h('label.feld',{},'Passwort wiederholen',b),m,k),h('p.mitte',{},h('button.link',{type:'button',klick:()=>{neu=!neu;hin='';mal();}},neu?'Ich habe schon ein Passwort':'Zum ersten Mal hier? Zugang einrichten'))),h('p.mitte',{},h('button.link',{type:'button',klick:demoStart},'Mit einer erfundenen Klasse ausprobieren'))); }; mal(); seite('anmeldung',box); };
const laden=async()=>{ const fuer=kid,r=await ruf('lAlles'); if(fuer!==kid)return; r.klasse.forEach(s=>{s.stand=Object.assign(N.neu(),s.stand||{});N.eingriff(s.stand,s.lk);}); D=r; kid=r.cfg.id; N.setzeWarm(r.cfg.warm); if(!demo)merke('klasse',kid); klassenwahl(); geladen=Date.now(); $('#frisch').textContent=(demo?'Erfundene Klasse · ':'')+'Stand '+new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}); };

// Klasse wechseln: Auswahl oben, gilt für alle Bereiche
const klassenwahl=()=>{ const w=leeren($('#kwahl')); (D.klassen||[]).forEach(k=>w.append(h('option',{value:k.id,selected:k.id===kid},`${k.name} (${k.n})`))); w.hidden=!(D.klassen||[]).length; };
const wechsle=async id=>{ const alt=kid; kid=id; clearTimeout(tick); chk=null; wahlK.clear(); try{ await laden(); (SE[ort]||uebersicht)(); scrollTo(0,0); }catch(e){ if(kid===id)kid=alt; if(D)klassenwahl(); } };

// ---------- Auswertung
const fertigZ=s=>N.codes.filter(c=>N.fertig(N.von(s.stand,c))).length, letzter=s=>s.stand.tage[s.stand.tage.length-1]||'';
const haenger=()=>{ const a=[]; D.klasse.forEach(s=>N.codes.forEach(c=>{const x=N.von(s.stand,c); if(N.haengt(x))a.push({s,c,x,t:x.seit?x.tg.filter(t=>t>=x.seit).length:0});})); return a.sort((a,b)=>b.x.hi-a.x.hi||b.t-a.t||b.x.lo-a.x.lo); };
const kippt=()=>{ const t={}; D.klasse.forEach(s=>N.codes.forEach(c=>{const x=N.von(s.stand,c); for(const g in x.tags)if(!N.fertig(x)||x.tags[g]>=2){(t[g]||={wer:new Set(),n:0,k:{}}).wer.add(s.kennung);t[g].n+=x.tags[g];t[g].k[c]=(t[g].k[c]||0)+1;}})); return Object.entries(t).map(([g,x])=>({g,...x,z:x.wer.size})).sort((a,b)=>b.z-a.z||b.n-a.n); };
const paare=()=>{ const last={},aus=[]; const gesehen=new Set(); haenger().forEach(e=>{ if(gesehen.has(e.s.kennung)||aus.length>=8)return; const k=D.klasse.filter(p=>p!==e.s&&N.fertig(N.von(p.stand,e.c))&&!gesehen.has(p.kennung)).sort((a,b)=>(N.von(b.stand,e.c).s==='sicher')-(N.von(a.stand,e.c).s==='sicher')||(last[a.kennung]||0)-(last[b.kennung]||0))[0]; if(k){last[k.kennung]=1;gesehen.add(e.s.kennung);gesehen.add(k.kennung);aus.push([k,e]);} }); return aus; };

// ---------- Übersicht
const uebersicht=()=>{ if(!D.klasse.length)return seite('uebersicht',h('h1',{},D.cfg.name+': noch keine Konten'),h('div.karte',{},h('p',{},'Gib deiner Klasse den Link und den Klassencode. Sobald sich jemand anmeldet, erscheint er hier.'),zugang())); const hs=haenger(),k=kippt(),n=D.klasse.length,t=N.tag(),bis=N.diff(t,D.cfg.ka); const aktiv=D.klasse.filter(s=>letzter(s)===t).length,ls=N.letzteStunde(t,D.cfg.name),weg=D.klasse.filter(s=>!letzter(s)||letzter(s)<ls); const mz=D.klasse.map(fertigZ).sort((a,b)=>a-b),med=mz[Math.floor((n-1)/2)];
 seite('uebersicht',h('h1',{},`${D.cfg.name}: `+(bis>1&&N.stundenBis(D.cfg.ka,D.cfg.name)?`Noch ${N.hStd(N.stundenBis(D.cfg.ka,D.cfg.name))} bis zur Klassenarbeit`:bis>0?'Klassenarbeit am '+datum(D.cfg.ka):'Übersicht')),h('div.kacheln',{},[[n,'Konten'],[aktiv,'heute aktiv'],[`${med} / ${N.codes.length}`,'Kann-Sätze erarbeitet (Mitte der Klasse)'],[new Set(hs.map(e=>e.s.kennung)).size,'hängen gerade fest']].map(([a,b])=>h('div.kachel',{},h('b',{},a),h('span',{},b)))),
 h('div.spalten',{},h('section.karte',{},h('h2',{},'Heute eingreifen'),h('p.klein',{},'An zwei Tagen geübt und noch nicht geschafft, länger als eine Woche offen oder mindestens drei Fehlversuche.'),hs.length?h('ul.zl',{},hs.slice(0,10).map(e=>h('li',{},h('span.kt',{},h('button.name',{type:'button',klick:()=>einzel(e.s.kennung)},nm(e.s.kennung)),h('small',{},`${e.c}: ${LP.kann[e.c].t}`)),h('span.klein',{},e.x.hi?'braucht Hilfe':e.t>=2?`an ${e.t} Tagen geübt`:e.x.lo>=3?e.x.lo+' Fehlversuche':'seit '+datum(e.x.seit))))):h('p',{},'Gerade hängt niemand fest.'),hs.length>10&&h('p.klein',{},`Und ${hs.length-10} weitere. Alle siehst du rot umrandet in der Kann-Liste der Klasse.`),weg.length>0&&h('div',{},h('h3',{},'Seit der letzten Stunde nicht geübt'),h('p',{},weg.map((s,i)=>[i?', ':'',h('button.name',{type:'button',klick:()=>einzel(s.kennung)},nm(s.kennung)),letzter(s)?` (${datum(letzter(s))})`:' (noch nie geübt)'])))),
 h('section.karte',{},h('h2',{},'Wo kippt der Kurs?'),k.length?[h('p.klein',{},'Häufigste Verwechslungen, die noch offen sind.'),k.slice(0,5).map(x=>h('details.frageb',{},h('summary',{},h('span.fb',{},h('b',{},LP.tags[x.g].n),h('span.vb',{'aria-hidden':'true'},h('i',{stil:{width:100*x.z/n+'%'}})),h('span',{},`${x.z} von ${n}`))),h('p.klein',{},'Betrifft: '+Object.keys(x.k).join(', ')),h('p',{},h('b',{},'5-Minuten-Impuls: '),LP.tags[x.g].i),h('p.klein',{},[...x.wer].map(nm).join(', '))))]:h('p',{},'Noch keine Muster erkennbar.')),
 h('section.karte',{},h('h2',{},'Förderpaare'),paare().length?h('ul.zl',{},paare().map(([p,e])=>h('li',{},h('span.kt',{},h('b',{},nm(p.kennung)),' erklärt ',h('b',{},nm(e.s.kennung)),h('small',{},`${e.c}: ${LP.kann[e.c].t}`))))):h('p',{},'Paare erscheinen, sobald jemand festhängt und jemand anderes den Kann-Satz schon kann.')),
 h('section.karte',{},h('h2',{},'Tempo bis zur Klassenarbeit'),h('p',{},tempo(n,bis)))),!demo&&!Object.keys(namen()).length&&h('p.hinweis',{},'Tipp: Unter „Steuerung“ kannst du Namen zu den Kennungen eintragen. Sie bleiben nur in diesem Browser.')); };
const tempo=(n,bis)=>{ const su=N.stundenBis(D.cfg.ka,D.cfg.name),sk=N.stundenVorKa(D.cfg.ka,D.cfg.name),eng=D.klasse.filter(s=>N.neuOffen(s.stand)/Math.max(1,su)>3).length; return bis<=0?'Der Termin ist erreicht.':(su?`Bis zum ${datum(D.cfg.ka)} ${su===1?'ist':'sind'} es noch ${N.hStd(su)}${sk?`, dazu ${sk} am Tag der Klassenarbeit`:''}. `:'Vor dem Tag der Klassenarbeit ist kein Unterricht mehr. ')+(eng?`${eng} von ${n} müssten mehr als drei neue Kann-Sätze pro Unterrichtsstunde schaffen. Für sie lohnen sich Übungszeit zu Hause oder eine Auswahl der wichtigsten Kann-Sätze.`:'Alle können es mit höchstens drei neuen Kann-Sätzen pro Unterrichtsstunde schaffen.'); };

// ---------- Matrix
let fKap=-1,fSort='name'; const klasse=()=>{ const cs=fKap<0?N.codes:LP.kapitel[fKap].k,n=D.klasse.length; const ss=D.klasse.slice().sort((a,b)=>fSort==='name'?nm(a.kennung).localeCompare(nm(b.kennung),'de'):fertigZ(a)-fertigZ(b));
 seite('klasse',h('h1',{},'Kann-Liste der '+D.cfg.name),h('div.filter',{},h('select',{'aria-label':'Kapitel',on:{change:e=>{fKap=+e.target.value;klasse();}}},h('option',{value:-1,selected:fKap<0},'Alle Kapitel'),LP.kapitel.slice(0,7).map((k,i)=>h('option',{value:i,selected:i===fKap},k.n))),h('select',{'aria-label':'Sortierung',on:{change:e=>{fSort=e.target.value;klasse();}}},h('option',{value:'name',selected:fSort==='name'},'nach Name'),h('option',{value:'wenig',selected:fSort==='wenig'},'wenig Fortschritt zuerst')),neben('Tabelle herunterladen (CSV)',csv),neben('Drucken',()=>print())),
 h('div.leg',{},['offen','arbeit','wackelt','fertig','sicher'].map(s=>h('span',{},h('i.z',{kl:s,'aria-hidden':'true',stil:{'font-style':'normal'}},IK[s]),N.STATUS[s])),h('span',{},h('i.z.haengt',{'aria-hidden':'true'}),'hängt fest')),h('p.klein',{},'Tippe ein Feld an, um es für diese Person abzuhaken oder eine Wiederholung zu verlangen.'),
 h('div.gitter',{},h('table',{},h('thead',{},h('tr',{},h('th',{scope:'col'},'Person'),cs.map(c=>h('th',{scope:'col',title:LP.kann[c].t},c,h('span.mini',{},n?Math.round(100*D.klasse.filter(s=>N.fertig(N.von(s.stand,c))).length/n)+' %':''))))),h('tbody',{},ss.map(s=>h('tr',{},h('th',{scope:'row'},h('button.name',{type:'button',klick:()=>einzel(s.kennung)},nm(s.kennung)),' ',h('span.klein',{},fertigZ(s)+'/'+N.codes.length)),cs.map(c=>zelle(s,c)))))))); };
const zelle=(s,c)=>{ const x=N.von(s.stand,c),hg=N.haengt(x),t=`${nm(s.kennung)}, ${c}: ${N.STATUS[x.s]}${hg?', hängt fest':''}${x.hk?', von dir abgehakt':''}${x.n?`, ${x.r} von ${x.n} richtig`:''}`; return h('td',{},h('button.z',{type:'button',kl:x.s+(hg?' haengt':''),title:t,'aria-label':t,klick:()=>eingriff(s,c,()=>ort==='klasse'?klasseHalten():einzel(s.kennung))},IK[x.s])); };
const klasseHalten=()=>{const g=$('.gitter'),p=g&&[g.scrollLeft,g.scrollTop,scrollY];klasse();if(p){const q=$('.gitter');q.scrollLeft=p[0];q.scrollTop=p[1];scrollTo(0,p[2]);}};
const eingriff=async(s,c,danach)=>{ const x=N.von(s.stand,c); const g=Object.keys(x.tags); const a=await fenster(`${nm(s.kennung)}: ${c}`,[h('p',{},'Ich kann '+LP.kann[c].t+'.'),h('p',{},`Status: ${N.STATUS[x.s]}${x.hk?' (von dir abgehakt)':''}. ${x.n} Aufgaben, ${x.r} richtig.`),x.tg.length>0&&h('p.klein',{},'Geübt am: '+x.tg.map(datum).join(', ')),g.length>0&&h('p.klein',{},'Verwechslungen: '+g.map(t=>LP.tags[t].n+' ('+x.tags[t]+'×)').join('; '))],[['Schließen'],['Wiederholung verlangen','wdh'],['Abhaken','haken','haupt']]); if(!a)return; try{const r=await ruf('lEingriff',{kennung:s.kennung,k:c,a}); s.lk=r.lk[s.kennung]; N.eingriff(s.stand,s.lk); toast(a==='haken'?`${c} ist abgehakt.`:`${c} steht bei der Person wieder als Wiederholung an.`); danach();}catch(e){} };
const csv=()=>{ const q=v=>{v=String(v);if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';}; const z=[['Kennung','Name','Zuletzt geübt','Erarbeitet','Hängt fest bei',...N.codes]]; D.klasse.forEach(s=>z.push([s.kennung,namen()[s.kennung]||'',letzter(s),fertigZ(s),N.codes.filter(c=>N.haengt(N.von(s.stand,c))).join(' '),...N.codes.map(c=>N.STATUS[N.von(s.stand,c).s])])); const a=h('a',{href:URL.createObjectURL(new Blob(['\ufeff'+z.map(r=>r.map(q).join(';')).join('\r\n')],{type:'text/csv'})),download:'lernpfad-lf3-'+D.cfg.name.replace(/[^\wäöüÄÖÜß-]+/g,'-')+'-'+N.tag()+'.csv'}); a.click(); };

// ---------- Einzelne Person
const einzel=async k=>{ const s=D.klasse.find(x=>x.kennung===k); if(!s)return uebersicht(); const z=N.zaehle(s.stand),box=h('div',{},h('p.klein',{},'Antworten werden geladen …')); scrollTo(0,0);
 seite('einzel',h('button.link',{type:'button',klick:klasse},'‹ Kann-Liste der Klasse'),h('h1',{},nm(k)),h('div.kacheln',{},[[z.sicher,'gesichert'],[z.fertig,'erarbeitet'],[z.arbeit,'in Arbeit'],[z.wackelt,'wackelt'],[z.offen,'noch offen'],[s.stand.tage.length,'Übungstage']].map(([a,b])=>h('div.kachel',{},h('b',{},a),h('span',{},b)))),h('p',{},letzter(s)?'Zuletzt geübt: '+datum(letzter(s)):'Hat noch nicht geübt.',(s.stand.ps||[]).length?' Prüfungstraining: '+s.stand.ps.slice(-4).map(p=>Math.round(100*p.r/p.n)+' %').join(', '):''),
 h('div.spalten',{},h('section.karte',{},h('h2',{},'Kann-Liste'),LP.kapitel.slice(0,7).map((kp,i)=>h('details.kl',{open:i>0},h('summary',{},kp.n+' ',h('small',{},kp.k.filter(c=>N.fertig(N.von(s.stand,c))).length+'/'+kp.k.length)),h('ul.zl',{},kp.k.map(c=>{const x=N.von(s.stand,c);return h('li',{},h('table',{stil:{width:'auto'}},h('tbody',{},h('tr',{},zelle(s,c)))),h('span.kt',{},c+' '+LP.kann[c].t,h('small',{},N.STATUS[x.s]+(x.hk?', von dir abgehakt':'')+(x.tg.length?' · geübt '+x.tg.slice(-4).map(datum).join(', '):''))));}))))),
 h('div',{},h('section.karte',{},h('h2',{},'Lernszenarien und Merksätze'),h('ul.zl',{},LP.szen.filter(z=>N.szVon(s.stand,z.id).v1!==undefined).map(z=>{const x=N.szVon(s.stand,z.id);return h('li',{},h('span.kt',{},h('b',{},z.t),h('small',{},x.e?`gelöst am ${datum(x.e)}, ${x.m==='k'?'mit der KI ('+(LP.launen[x.l]?.[1]||'')+')':x.m==='a'?'allein mit der Seite':x.m==='g'?'zu dritt':'zu zweit'}. Entscheidung ${x.v2===0?'richtig':'noch falsch'} (vorher ${x.v1===0?'richtig':'falsch'}).`:'abgestimmt, noch nicht gelöst'),(x.g||[]).filter(Boolean).length>0&&h('p.klein',{},'Im Gespräch: '+x.g.filter(Boolean).map(y=>'„'+y+'“').join(' ')),x.m==='k'&&x.kz&&h('p.klein',{},`Ziele im KI-Gespräch: ${x.kz.filter(Boolean).length} von ${x.kz.length} erreicht.`+(x.kf?' Rückmeldung der KI: '+x.kf:'')),x.t&&h('p',{},'„'+x.t+'“')));}),Object.entries(s.stand.er||{}).filter(([,e])=>e.w).map(([c,e])=>h('li',{},h('span.kt',{},h('b',{},'Merksatz '+c),h('p',{},'„'+e.w+'“'))))),!Object.keys(s.stand.sz||{}).length&&!Object.keys(s.stand.er||{}).length&&h('p',{},'Noch nichts bearbeitet.')),h('section.karte',{},h('h2',{},'Letzte Antworten'),box),h('section.karte',{},h('h2',{},'Konto'),h('div.knopfreihe',{},neben('Neue PIN geben',async()=>{ if(!await fenster('Neue PIN',h('p',{},'Die alte PIN gilt dann nicht mehr. Die Person wird auf allen Geräten abgemeldet.'),[['Abbrechen'],['Neue PIN erzeugen',1,'haupt']]))return; try{const r=await ruf('lPin',{kennung:k});fenster('Neue PIN für '+nm(k),[h('p',{},h('code',{},r.pin)),h('p',{},'Gib sie persönlich weiter. In den Einstellungen lässt sie sich ändern.')]);}catch(e){} }),neben('Konto löschen',async()=>{ if(await fenster('Konto löschen',h('p',{},`Alle Daten von ${nm(k)} werden endgültig gelöscht.`),[['Abbrechen',0,'haupt'],['Endgültig löschen',1]]))try{await ruf('lLoeschen',{kennung:k});await laden();klasse();}catch(e){} },'gefahr')))))); 
 try{ const r=await ruf('lDetail',{kennung:k}); leeren(box); const txt=r.ereignisse.filter(e=>e.x).reverse().slice(0,12),l=r.ereignisse.slice(-200),ge=l.filter(e=>e.m==='geraten').length,sc=l.filter(e=>e.z).length; LP.ui.an(box,[ge+sc>0&&h('p.klein',{},`Von den letzten ${l.length} Antworten: ${sc} sehr schnell, ${ge} selbst als geraten gemeldet.`),txt.length?txt.map(e=>{const i=N.item(e.i);return h('details.frageb',{},h('summary',{},`${e.r===1?'✓':e.r===2?'◐':'✗'} ${i?i.k:e.i}, ${datum(N.tag(new Date(e.t)))}`,h('br'),h('span',{},'„'+e.x.slice(0,90)+(e.x.length>90?' …':'')+'“')),h('p',{},e.x),i&&[h('p.klein',{},'Aufgabe: '+(i.f?i.f+' ':'')+i.q),h('p.klein',{},'Musterlösung: '+i.muster)],e.w&&h('p.klein',{},'Selbst als sinngemäß richtig eingeschätzt.'));}):h('p',{},'Noch keine geschriebenen Antworten.')]); }catch(e){leeren(box).append(h('p',{},'Die Antworten konnten nicht geladen werden.'));} };

// ---------- Klassen-Check
let wahlK=new Set(),proS=1; const check=async()=>{ if(chk&&chk.an)return checkLive(); const vor=c=>D.klasse.filter(s=>N.fertig(N.von(s.stand,c))).length; const knopf=h('span'); const mal=()=>leeren(knopf).append(`${wahlK.size*proS} Fragen, etwa ${Math.max(1,Math.round(wahlK.size*proS*.7))} Minuten`);
 seite('check',h('h1',{},'Klassen-Check mit der '+D.cfg.name),h('p',{},'Alle beantworten gleichzeitig dieselben Fragen auf ihrem Gerät. Du siehst sofort, was sitzt und welche Verwechslung häufig ist. Ohne Noten.'),h('div.filter',{},neben('Größte Lücken wählen',()=>{const m={};D.klasse.forEach(s=>N.codes.forEach(c=>{const x=N.von(s.stand,c);if(x.n&&!N.fertig(x))m[c]=(m[c]||0)+1;}));wahlK=new Set(Object.keys(m).sort((a,b)=>m[b]-m[a]).slice(0,5));check();}),neben('Auswahl leeren',()=>{wahlK.clear();check();}),h('select',{'aria-label':'Fragen je Kann-Satz',on:{change:e=>{proS=+e.target.value;mal();}}},h('option',{value:1,selected:proS===1},'1 Frage je Kann-Satz'),h('option',{value:2,selected:proS===2},'2 Fragen je Kann-Satz'))),
 LP.kapitel.slice(0,7).map(k=>h('section',{},h('h3',{},k.n),h('div.wahlk',{},k.k.map(c=>h('button',{type:'button',title:LP.kann[c].t+` (${vor(c)} haben ihn erarbeitet)`,'aria-pressed':String(wahlK.has(c)),klick:e=>{wahlK.has(c)?wahlK.delete(c):wahlK.size<10?wahlK.add(c):toast('Höchstens 10 Kann-Sätze auf einmal.');e.currentTarget.setAttribute('aria-pressed',wahlK.has(c));mal();}},c))))),h('p',{},knopf),haupt('Check starten',async()=>{ if(!wahlK.size)return toast('Wähle mindestens einen Kann-Satz.'); try{const r=await ruf('lCheckStart',{items:N.klassenItems([...wahlK],Date.now()%1e9,proS)});chk={...r.check,an:true,a:[]};checkLive();}catch(e){} })); mal(); };
let tick=null; const checkLive=()=>{ clearTimeout(tick); const zeig=()=>{ const n=new Set(chk.a.map(a=>a.k)).size; const offen=new Set([...document.querySelectorAll('.frageb[open]')].map(x=>x.dataset.i)); seite('check',h('h1',{},chk.an?'Klassen-Check läuft':'Ergebnis des Klassen-Checks'),h('p',{},h('span.gz',{},n),` von ${D.klasse.length} machen mit. `,chk.an&&'Auf der Startseite erscheint bei allen der Knopf „Mitmachen“, das dauert bis zu 25 Sekunden.'),h('section.karte',{},chk.items.map((id,i)=>{ const it=N.item(id),a=chk.a.filter(x=>x.i===id),r=a.filter(x=>x.r===1).length,p=a.length?Math.round(100*r/a.length):0,g={}; a.filter(x=>!x.r&&x.g).forEach(x=>g[x.g]=(g[x.g]||0)+1); const top=Object.keys(g).sort((x,y)=>g[y]-g[x])[0]; const aw={};a.forEach(x=>x.x&&(aw[x.x]=(aw[x.x]||0)+1)); return h('details.frageb',{'data-i':id,open:offen.has(id)},h('summary',{},h('b',{},`${i+1}. ${it.k}: `),it.t==='duell'?`Tim: „${it.tim}“`:(it.q),h('div.stapel',{role:'img','aria-label':`${r} richtig, ${a.length-r} nicht richtig`},a.length>0&&[h('i',{stil:{width:p+'%'}}),h('i.nf',{stil:{width:100-p+'%'}})]),h('span.klein',{},a.length?`${r} richtig (blau), ${a.length-r} noch nicht (gelb)`:'noch keine Antworten')),it.f&&h('p',{},it.f),h('ul',{},Object.entries(aw).sort((x,y)=>y[1]-x[1]).slice(0,6).map(([t,z])=>h('li',{},`${z}× ${t}`))),h('p',{},h('b',{},'Lösung: '),it.o?it.o[0]:it.g?(it.st?'Stimmt. ':'Stimmt nicht. ')+it.g[0]:it.seg?it.seg[it.x]:'',' ',it.e),top&&p<70&&h('p.hinweis',{},h('b',{},'Impuls: '),LP.tags[top].i)); })),chk.an?neben('Check beenden',async()=>{try{await ruf('lCheckStopp');chk.an=false;zeig();}catch(e){}}):h('div.knopfreihe',{},haupt('Neuer Check',()=>{chk=null;check();}))); };
 const hol=async()=>{ if(ort!=='check'||!chk||!chk.an)return; try{const r=await ruf('lCheckStand',{id:chk.id});if(ort!=='check'||!chk)return;chk.a=r.antworten;if(!r.check||r.check.id!==chk.id||r.check.bis<Date.now())chk.an=false;zeig();}catch(e){} if(chk&&chk.an)tick=setTimeout(hol,4000); }; zeig(); hol(); };

// ---------- Lernszenarien: Abstimmung vorher und nachher, Begründungen, Einsatz im Unterricht
const BU='ABCD'; const stimmen=(s,f)=>{ const z=s.v.map(()=>0); D.klasse.forEach(p=>{const v=N.szVon(p.stand,s.id)[f]; if(z[v]!==undefined)z[v]++;}); return z; };
const stimmBild=(s,f,zeigR)=>{ const z=stimmen(s,f),n=z.reduce((a,b)=>a+b,0); return h('div.stimmen',{},N.szFolge(s).map((i,j)=>h('div.stimme',{kl:zeigR&&i===0?'ja':''},h('span',{},h('b',{},BU[j]+' '),s.v[i],zeigR&&i===0?' ✓':''),h('span.vb',{'aria-hidden':'true'},h('i',{stil:{width:(n?100*z[i]/n:0)+'%'}})),h('b',{},z[i])))); };
const szenarien=()=>seite('szenarien',h('h1',{},'Lernszenarien der '+D.cfg.name),h('p',{},'Neun Fälle, nah an euren Unterrichtsmaterialien. Sie kommen im Lernweg von selbst: zuerst der Fall mit einer spontanen Abstimmung, nach den passenden Stationen das Gespräch mit verteilten Rollen. Danach schreiben die Lernenden ihr Ergebnis und entscheiden noch einmal.'),h('p.klein',{},'Wer schon fertig ist, spielt mit jemandem, der noch an den Stationen sitzt: Rolle B braucht kein Vorwissen. Wer allein oder zu Hause arbeitet, spricht mit der Seite. In fünf Fällen (🤖) kann eine KI die Gegenseite spielen, wenn du das unter „Steuerung“ einschaltest. Du willst einen Fall mit allen zugleich starten? Zeige ihn auf dem Prowise. Die Klasse öffnet ihn im passenden Kapitel.'),
 LP.szen.map(s=>{ const xs=D.klasse.map(p=>[p,N.szVon(p.stand,s.id)]),v=xs.filter(([,x])=>x.v1!==undefined).length,f=xs.filter(([,x])=>x.e); const zus=f.filter(([,x])=>x.m!=='a').length,alle=s.sch,feh=alle.map((it,i)=>[xs.filter(([,x])=>x.r?.[i]===0).length,i]).sort((a,b)=>b[0]-a[0])[0],tx=xs.filter(([,x])=>x.t);
  return h('details.karte.frageb2',{'data-s':s.id},h('summary',{},h('b',{},s.t+(s.ki?' 🤖':'')),h('small',{},` ${LP.kapitel[s.kap].n} · ${s.k.join(', ')} · etwa ${s.min} Minuten · ${v} abgestimmt, ${f.length} gelöst${f.length?`, davon ${zus} mit anderen oder der KI`:''}`)),h('p.klein',{},'Passt zu: '+s.zu),LP.ui.film(s.film),s.sit.map(y=>h('p',{},LP.ui.md(y))),h('p',{},h('b',{},s.frage)),
   h('div.spalten',{},h('div',{},h('h3',{},'Bauchgefühl'),stimmBild(s,'v1',true)),h('div',{},h('h3',{},'Nach dem Gespräch'),stimmBild(s,'v2',true))),feh[0]>0&&h('p.hinweis',{},h('b',{},`Häufigster Stolperstein (${feh[0]}×): `),alle[feh[1]].k+': '+(alle[feh[1]].q||'„'+alle[feh[1]].tim+'“')),
   h('p',{},h('b',{},'Lösung: '),s.loes),h('p',{},h('b',{},'So kannst du ihn einsetzen: '),s.l),h('details',{},h('summary',{},'Rollen, Einwände und Wendung'),rollen(s),s.ein.map((e,i)=>h('div',{},h('p',{},h('b',{},`Runde ${i+1}: `),'„'+e.t+'“'),h('p.klein',{},'Mögliche Antwort: '+e.b))),h('p',{},h('b',{},'Wendung: '),s.wend[0]+' '+s.wend[1]),h('p.klein',{},'Überlegung: '+s.wend[2])),s.ki&&h('details',{},h('summary',{},'🤖 KI-Gespräch: Auftrag und Ziele'),h('p',{},h('b',{},s.ki.n+': '),s.ki.a),h('ul',{},[...s.ki.z,'Bleib höflich und sachlich.'].map(z=>h('li',{},z))),h('p.klein',{},'Erster Satz je Laune: '+Object.entries(LP.launen).map(([l,x])=>x[1]+' „'+s.ki.s[l]+'“').join(' · '))),h('details',{},h('summary',{},'Freiwillige Fragen zum Fall und Musterantwort'),h('ol',{},s.sch.map(it=>h('li',{},h('b',{},it.k+': '),it.f?[LP.ui.md(it.f),' ']:'',it.q||'Tim: „'+it.tim+'“ ',h('p.klein',{},'Lösung: '+szLoes(it)+' '+it.e))),h('li',{},h('b',{},s.text.k+': '),s.text.q,h('p.klein',{},'Muster: '+s.text.muster)))),tx.length>0&&h('details',{},h('summary',{},'Ergebnisse der Klasse ('+tx.length+')'),h('ul.zl',{},tx.map(([p,x])=>h('li',{},h('span.kt',{},h('button.name',{type:'button',klick:()=>einzel(p.kennung)},nm(p.kennung)),h('p',{},'„'+x.t+'“')))))),
   haupt('Auf dem Prowise zeigen',()=>gross(s))); }));
const rollen=s=>h('ul.rollen',{},[['A',s.ro.a],['B',s.ro.b],['C',['Beobachtung',s.ro.c]]].map(([b,r])=>h('li',{},h('b',{},b+' · '+r[0]+': '),r[1])));
const S0=x=>Array.isArray(x)?x[0]:x,szLoes=it=>it.t==='wahl'?it.o[0]:it.t==='multi'?it.o.filter(x=>!Array.isArray(x)).join('; ')+'.':it.t==='korb'?it.x.map(x=>x[0]+' = '+it.b[x[1]]).join('; ')+'.':it.t==='paare'?it.p.map(p=>p.join(' = ')).join('; ')+'.':it.t==='reihe'?it.r.join(', dann ')+'.':it.t==='zahl'?N.euro(Math.round(it.z*100))+' '+it.einheit+'.':it.t==='duell'?(it.st?'Stimmt. ':'Stimmt nicht. ')+S0(it.g[0]):'';
// Große Ansicht für die Klasse: Fall, Frage, Abstimmung und Lösung nacheinander aufdecken
let grossS=null,zg={}; const gross=(s,o)=>{ if(s!==grossS||!o)zg={}; grossS=s; Object.assign(zg,o||{}); const n=D.klasse.filter(p=>N.szVon(p.stand,s.id).v1!==undefined).length;
 seite('gross',h('div.gross3',{},h('p.ober',{},'Lernszenario · '+LP.kapitel[s.kap].n),h('h1',{},s.t),!Object.values(zg).some(Boolean)&&LP.ui.film(s.film),s.sit.map(y=>h('p',{},LP.ui.md(y))),h('h2',{},s.frage),zg.vor?[h('h3',{},'Bauchgefühl ('+n+' Stimmen)'),stimmBild(s,'v1',zg.loes)]:h('ol.abc',{type:'A'},N.szFolge(s).map(i=>h('li',{},s.v[i]))),zg.rol&&[h('h3',{},'Rollen'),rollen(s)],zg.rd&&[h('h3',{},'Runde '+zg.rd+' von '+s.ein.length+': B sagt'),h('p.blase',{},'„'+s.ein[zg.rd-1].t+'“')],zg.we&&[h('h3',{},'Wendung'),h('p',{},s.wend[0]),h('p',{},h('b',{},s.wend[1]))],zg.nach&&[h('h3',{},'Nach dem Gespräch'),stimmBild(s,'v2',zg.loes)],zg.loes&&[h('p',{},h('b',{},'Lösung: '),s.loes),h('p.merke',{},'💡 ',s.merke)]),
 h('div.knopfreihe.grossk',{},neben('‹ Alle Fälle',szenarien),neben(zg.vor?'Abstimmung ausblenden':'Abstimmung zeigen',()=>gross(s,{vor:!zg.vor})),neben(zg.rol?'Rollen ausblenden':'Rollen zeigen',()=>gross(s,{rol:!zg.rol})),neben(!zg.rd?'Gespräch: Runde 1':zg.rd<s.ein.length?'Gespräch: Runde '+(zg.rd+1):'Gespräch beenden',()=>gross(s,{rd:((zg.rd||0)+1)%(s.ein.length+1),rol:false})),neben(zg.we?'Wendung ausblenden':'Wendung zeigen',()=>gross(s,{we:!zg.we})),neben(zg.nach?'Zweite Abstimmung ausblenden':'Zweite Abstimmung zeigen',()=>gross(s,{nach:!zg.nach})),neben(zg.loes?'Lösung ausblenden':'Lösung zeigen',()=>gross(s,{loes:!zg.loes})),neben('Stimmen neu laden',async()=>{try{await laden();gross(s,{});}catch(e){}}),h('span.klein',{},n+' von '+D.klasse.length+' haben abgestimmt'))); if(!o)scrollTo(0,0); };

// ---------- Steuerung
const LINK='https://roshanmutaliph.github.io/denkhappen-lf3/lernpfad/'; const zugang=()=>h('div',{},h('p',{},'Link: ',h('a',{href:LINK},LINK)),h('p',{},'Klassencode: ',h('code',{},D.cfg.code)),h('img.qr',{src:'qr.svg',alt:'QR-Code zum Lernpfad'}),h('p',{},neben('Einladung kopieren',()=>navigator.clipboard.writeText(`Lernpfad LF 3 für die ${D.cfg.name}: ${LINK}\nBeim ersten Mal „Neu hier“ wählen. Klassencode: ${D.cfg.code}\nNimm deine Kennung und denk dir eine PIN mit 6 Ziffern aus.`).then(()=>toast('Kopiert.'),()=>toast('Kopieren hat nicht geklappt.')))));
const setz=async(c,t)=>{try{const r=await ruf('lCfg',{cfg:c});D.cfg=r.cfg;N.setzeWarm(r.cfg.warm);toast(t||'Gespeichert.');return true;}catch(e){return false;}};
const steuerung=()=>{ const c=D.cfg; const nt=h('textarea',{rows:6,placeholder:'07AB; Vorname Nachname','aria-label':'Namen zu Kennungen'}); nt.value=Object.entries(namen()).map(([k,v])=>k+'; '+v).join('\n'); const key=h('input',{type:'password',autocomplete:'off',placeholder:c.ki.key?'Schlüssel ist hinterlegt':'sk-ant-…'}),kib=h('div',{role:'status'});
 const kz=(i)=>{ const v=c.kap[i]||'',art=/^\d/.test(v)?'datum':v||'auto'; const dt=h('input',{type:'date',value:art==='datum'?v:'','aria-label':'Datum für '+LP.kapitel[i].n,hidden:art!=='datum',on:{change:e=>e.target.value&&setz({kap:{...D.cfg.kap,[i]:e.target.value}})}}); return h('div.zk',{},h('span',{},LP.kapitel[i].n),h('select',{'aria-label':'Freigabe '+LP.kapitel[i].n,on:{change:e=>{const w=e.target.value;dt.hidden=w!=='datum';if(w==='datum')return dt.focus();const k={...D.cfg.kap};w==='auto'?delete k[i]:k[i]=w;setz({kap:k});}}},[['auto','nach und nach'],['auf','jetzt offen'],['zu','geschlossen'],['datum','ab Datum']].map(([w,t])=>h('option',{value:w,selected:w===art},t))),dt); };
 seite('steuerung',h('h1',{},'Steuerung für die '+c.name),h('div.spalten.steu',{},h('section.karte',{},h('h2',{},'Zugang für die Klasse'),zugang(),h('label',{},h('input',{type:'checkbox',checked:c.reg,on:{change:e=>setz({reg:e.target.checked},e.target.checked?'Neue Konten sind möglich.':'Neue Konten sind gesperrt.')}}),' Neue Konten erlauben'),h('p.klein',{},'Schalte das aus, sobald alle angemeldet sind.'),neben('Klassencode ändern',async()=>{const i=h('input',{type:'text',maxlength:20,value:c.code});if(await fenster('Klassencode ändern',[h('p',{},'Der alte Code gilt dann nicht mehr. Wer schon ein Konto hat, merkt davon nichts.'),h('label.feld',{},'Neuer Klassencode',i)],[['Abbrechen'],['Speichern',1,'haupt']])&&await setz({code:i.value}))steuerung();})),
 h('section.karte',{},h('h2',{},'Klassenarbeit und Tempo'),h('label',{},'Termin',h('input',{type:'date',value:c.ka,on:{change:e=>e.target.value&&setz({ka:e.target.value})}})),h('label',{},'Mindestziel pro Tag (neue Kann-Sätze)',h('select',{on:{change:e=>setz({min:+e.target.value})}},[1,2,3,4].map(n=>h('option',{value:n,selected:n===c.min},n)))),h('p.klein',{},'Reicht das bis zum Termin nicht, erhöht die Seite das Ziel an Unterrichtstagen von selbst auf bis zu 10. Unterricht: '+Object.entries(N.stunden(c.name)).map(([i,n])=>['','Montag','Dienstag','Mittwoch','Donnerstag','Freitag'][i]+' '+n+' Stunden').join(', ')+'.'),h('label',{},'Im Unterricht schon behandelt bis',h('select',{on:{change:e=>setz({warm:e.target.value})}},N.folge.slice(12).map(k=>h('option',{value:k,selected:k===(c.warm||'A13')},k)))),h('p.klein',{},'Alles bis hierhin wird nur kurz wiederholt: eine richtige Aufgabe je Kann-Satz genügt. Alles danach wird gründlich geübt.'),h('h3',{},'Kapitel freigeben'),h('p.klein',{},'„Nach und nach“ heißt: Es öffnet sich, wenn das Kapitel davor geschafft ist. Kapitel mit kurzer Wiederholung sind gleich offen.'),[1,2,3,4,5,6,7].map(kz)),
 h('section.karte',{},h('h2',{},'Namen (nur in diesem Browser)'),h('p.klein',{},'Eine Zeile je Person: Kennung; Name. Die Namen werden nicht an den Server geschickt.'),nt,neben('Namen merken',()=>{const o={};let f=0;nt.value.split('\n').forEach(z=>{const m=z.trim().match(/^([0-9]{2}[A-Za-zÄÖÜäöü]{2})\s*[;,\t ]\s*(.+)$/);if(m)o[m[1].toUpperCase()]=m[2].trim();else if(z.trim())f++;});if(demo)demoNamen=o;else merke('namen.'+D.cfg.id,o);toast(f?`${f} Zeilen waren nicht lesbar.`:'Gemerkt.');})),
 h('section.karte',{},h('h2',{},'KI-Rückmeldung (freiwillig, gilt für alle Klassen)'),h('p.klein',{},'Ohne KI prüft die Seite Freitexte mit festen Regeln. Mit KI gibt Claude eine genauere Rückmeldung. Gesendet wird nur der Text, ohne Kennung. Höchstens 25 Rückmeldungen pro Person und 400 insgesamt am Tag. Der Verbrauch wird über dein Konto in der Claude Console abgerechnet. Kläre vorher mit der Schule, ob das erlaubt ist.'),h('label',{},'API-Schlüssel aus der Claude Console',key),h('div.knopfreihe',{},neben('Schlüssel speichern',async()=>{try{const r=await ruf('lKey',{key:key.value});D.cfg=r.cfg;toast(key.value?'Schlüssel gespeichert.':'Schlüssel gelöscht.');steuerung();}catch(e){}}),c.ki.key&&neben('Testen',async()=>{leeren(kib).append('Die KI antwortet …');try{const r=await ruf('lKiTest');leeren(kib).append(h('p.kibox',{},'✓ Verbindung steht. Beispiel: '+r.probe.rueckmeldung));}catch(e){leeren(kib).append(h('p.fehler',{},e.fehler||'Der Test hat nicht geklappt.'));}})),kib,h('label',{},'Modell',h('select',{on:{change:e=>setz({ki:{modell:e.target.value}})}},[['claude-opus-5-6','Claude Opus 5.6 (am genauesten)'],['claude-sonnet-5-6','Claude Sonnet 5.6'],['claude-haiku-5-5','Claude Haiku 5.5 (am günstigsten)']].map(([v,t])=>h('option',{value:v,selected:v===c.ki.modell},t)))),h('label',{},h('input',{type:'checkbox',checked:c.ki.an,on:{change:e=>{if(e.target.checked&&!D.cfg.ki.key){e.target.checked=false;return toast('Hinterlege zuerst einen Schlüssel.');}setz({ki:{an:e.target.checked}});}}}),' KI einschalten'),h('label',{},h('input',{type:'checkbox',checked:c.ki.ges!==false,on:{change:e=>setz({ki:{ges:e.target.checked}})}}),' KI-Gespräche in fünf Lernszenarien erlauben (nur wenn die KI eingeschaltet ist)'),h('p.klein',{},'Die KI spielt zum Beispiel einen Kunden. Je Gespräch schreiben die Lernenden höchstens 8 Antworten. Am Tag sind es höchstens 40 Anfragen pro Person und 1.200 insgesamt.')),
 h('section.karte',{},h('h2',{},'Klassen'),h('p.klein',{},'Jede Klasse hat einen eigenen Klassencode, Termin und eigene Kapitelfreigaben. Oben auf der Seite wechselst du die Klasse.'),h('ul.zl',{},(D.klassen||[]).map(k=>h('li',{},h('span.kt',{},h('b',{},k.name),h('small',{},k.n===1?'1 Konto':k.n+' Konten')),k.id===c.id?h('span.klein',{},'gerade gewählt'):neben('Öffnen',()=>wechsle(k.id))))),h('div.knopfreihe',{},neben('Neue Klasse',async()=>{const i=h('input',{type:'text',maxlength:20});if(await fenster('Neue Klasse',h('label.feld',{},'Name, zum Beispiel AKT26C',i),[['Abbrechen'],['Anlegen',1,'haupt']]))try{const r=await ruf('lKlasseNeu',{name:i.value});await wechsle(r.id);toast('Die Klasse ist angelegt. Prüfe Termin und Kapitel.');}catch(e){}}),neben('Umbenennen',async()=>{const i=h('input',{type:'text',maxlength:20,value:c.name});if(await fenster('Klasse umbenennen',h('label.feld',{},'Neuer Name',i),[['Abbrechen'],['Speichern',1,'haupt']])&&await setz({name:i.value})){await laden();steuerung();}}),(D.klassen||[]).length>1&&!D.klasse.length&&neben('Klasse löschen',async()=>{if(await fenster('Klasse löschen',h('p',{},c.name+' hat keine Konten und wird gelöscht.'),[['Abbrechen',0,'haupt'],['Löschen',1]]))try{await ruf('lKlasseWeg');await wechsle('');}catch(e){}},'gefahr'))),
 h('section.karte',{},h('h2',{},'Passwort und Daten'),h('div.knopfreihe',{},neben('Passwort ändern',async()=>{const a=h('input',{type:'password',autocomplete:'current-password'}),b=h('input',{type:'password',autocomplete:'new-password'});if(await fenster('Passwort ändern',[h('label.feld',{},'Altes Passwort',a),h('label.feld',{},'Neues Passwort (mindestens 4 Zeichen)',b)],[['Abbrechen'],['Ändern',1,'haupt']]))try{const r=await ruf('lPasswort',{alt:a.value,pw:b.value});merke('geraet',r.geraet);setTok(r.token);toast('Das Passwort ist geändert.');}catch(e){}}),neben('Kann-Liste als CSV',csv),neben('Alle Konten der '+c.name+' löschen',async()=>{const i=h('input',{type:'text'});if(await fenster('Alles löschen',[h('p',{},'Alle Konten, Lernstände und Antworten der '+c.name+' werden endgültig gelöscht. Tippe zur Sicherheit: ALLES LÖSCHEN'),i],[['Abbrechen',0,'haupt'],['Endgültig löschen',1]])){if(i.value.trim()!=='ALLES LÖSCHEN')return toast('Nichts gelöscht. Der Text war nicht richtig.');try{await ruf('lLoeschen',{alle:'ALLES LÖSCHEN'});await laden();uebersicht();}catch(e){}}},'gefahr')),h('p.klein',{},'Einzelne Antworten werden nach 120 Tagen gelöscht. Lösche am Ende des Lernfelds alle Konten.')))); };

// ---------- Erfundene Klasse zum Ausprobieren
const demoStart=async()=>{ demo=true; kid='demo'; await laden(); uebersicht(); };
const demoKlasse=()=>{ const r=N.rng(26),V=['Ada','Bilal','Can','Dana','Emre','Finja','Goran','Hanna','Ilias','Jule','Kemal','Lara','Milo','Nele','Omar','Pia','Rico','Sena']; return V.map((v,i)=>{ const k=String(i+1).padStart(2,'0')+v.slice(0,2).toUpperCase(); demoNamen[k]=v+' (erfunden)'; let st=N.neu(); const kann=.45+r()*.5,fleiss=.3+r()*.7; for(let t=9;t>=0;t--){ if(r()>fleiss)continue; const j=new Date(Date.now()-t*864e5),d=N.tag(j); let c,n=0; while(n++<12+fleiss*25){ const p=N.plan(st,{},d); c=p.muss[0]||p.stationen[0]; if(!c)break; const it=N.naechste(st,c,{},r); const ok=r()<kann-(it.s-1)*.08; const tg=[...N.tagsVon(it)]; N.buche(st,it,ok?'ok':'nein',{tag:tg[Math.floor(r()*r()*tg.length)],sicher:r()<.4},j); if(p.muss.length)N.whPlus(st,40,d); } } st.sz={}; LP.szen.forEach((s,j)=>{ if(r()>fleiss*(1-j*.09))return; const x={v1:Math.floor(r()*r()*3+.5)%3,ts:st.ts}; if(r()<kann)Object.assign(x,{v2:r()<kann+.2?0:1,e:st.tage[st.tage.length-1]||N.tag(),...(s=>s.ki&&r()<.5?{m:'k',l:'nkm'[Math.floor(r()*3)],kz:[1,r()<.7?1:0,r()<.7?1:0,1],kf:'Das Wichtigste hast du richtig erklärt. Du bist ruhig geblieben.'}:{m:'ppga'[Math.floor(r()*4)]})(s),p:4,r:s.sch.map(()=>r()<kann+.1?1:0),t:r()<.5?s.text.muster:''}); st.sz[s.id]=x; }); return {kennung:k,zuletzt:st.ts,lk:{},stand:st}; }); };
let demoD=null; const demoRuf=async(a,x)=>{ demoD||={cfg:{id:'demo',name:'Beispielklasse',code:'LF3-BEISP',reg:true,ka:'2027-01-20',min:2,kap:{},check:null,ki:{an:false,key:false,modell:'claude-opus-5-6'}},klasse:demoKlasse()}; const C=demoD.cfg; switch(a){ case 'lAlles':return {cfg:C,klasse:demoD.klasse.map(s=>({...s}))}; case 'lEingriff':{const s=demoD.klasse.find(s=>s.kennung===x.kennung);s.lk={...s.lk,[x.k]:{a:x.a,ts:Date.now()}};return {lk:{[x.kennung]:s.lk}};} case 'lCfg':Object.assign(C,x.cfg.ki?{}:x.cfg);return {cfg:C}; case 'lDetail':return {ereignisse:[{t:Date.now()-864e5,i:'A14g',r:2,x:'Nein, er hat nur einen Vertrag. Die Felgen sind noch beim Autohaus.'}],checks:[]}; case 'lCheckStart':C.check={id:'demo',items:x.items,seed:1,bis:Date.now()+9e6};demoD.a=[];return {check:C.check}; case 'lCheckStopp':C.check=null;return {}; case 'lCheckStand':{demoD.klasse.forEach(s=>{const i=demoD.a.filter(y=>y.k===s.kennung).length;if(i<C.check?.items.length&&Math.random()<.6){const it=N.item(C.check.items[i]),ok=Math.random()<.6,o=(it.o||it.g||[]).filter(Array.isArray),w=o[Math.floor(Math.random()*o.length)];demoD.a.push({k:s.kennung,i:it.id,r:ok?1:0,g:ok?'':(w?.[1]||it.tag||''),x:ok?(it.o||it.g||[''])[0]:(w?.[0]||'')});}});return {check:C.check,antworten:demoD.a.slice()};} default:toast('Im Beispiel geht das nicht.');throw {fehler:'Beispiel'}; } };

$('#kwahl').addEventListener('change',e=>wechsle(e.target.value)); const SE={uebersicht,klasse,check,szenarien,steuerung,gross:()=>gross(grossS,{})}; document.querySelectorAll('#kopf nav button').forEach(b=>b.addEventListener('click',()=>D&&SE[b.dataset.o]())); $('#neuladen').addEventListener('click',async()=>{try{await laden();if(SE[ort]&&ort!=='steuerung'&&!(ort==='check'))SE[ort]();toast('Aktualisiert.');}catch(e){}}); $('#ab').addEventListener('click',()=>{setTok('');D=null;demo=false;kid=lies('klasse','');demoD=null;demoNamen={};anmeldung();});
setInterval(async()=>{ if(!D||demo||document.visibilityState!=='visible'||document.querySelector('dialog')||!['uebersicht','klasse'].includes(ort)||Date.now()-geladen<55e3)return; try{const o=ort;await laden();if(ort===o)o==='klasse'?klasseHalten():uebersicht();}catch(e){} },15000);
if(tok)laden().then(uebersicht).catch(()=>{ if(!D&&tok)anmeldung('Keine Verbindung. Versuche es noch einmal.'); });else anmeldung(); if(location.hash==='#beispiel')demoStart();
})();
