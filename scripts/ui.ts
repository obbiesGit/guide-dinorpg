import type { Lang } from './game.ts';
export const mk = (l: Lang) => (fr: string, en: string, es: string) => (l === 'fr' ? fr : l === 'en' ? en : es);
export const esc = (s: unknown) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const zoneNames: Record<string, [string, string, string]> = {
	zone_roydin: ['Royaume de Dinoville', 'Kingdom of Dinotown', 'Reino de Dinovilla'],
	zone_tchaud: ['Grand Tout Chaud', 'Big All-Hot', 'Gran Todo Caliente'],
	zone_ileatl: ['Îles Atlantéinées', 'Atlantean Islands', 'Islas Atlánteas'],
	zone_dnwest2: ['Dinoplaza', 'Dinoplaza', 'Dinoplaza'],
	zone_jungle: ['Jungle de Grumhel', 'Grumhel Jungle', 'Jungla de Grumhel'],
	zone_magnet: ['Steppes Magnétiques', 'Magnetic Steppes', 'Estepas Magnéticas'],
	zone_atdark: ['Monde Sombre', 'Dark World', 'Mundo Oscuro'],
	zone_monisl: ['Île des Monstres', 'Monster Island', 'Isla de los Monstruos'],
	zone_nimbao: ['Nimbao', 'Nimbao', 'Nimbao'],
	zone_caush: ['Caushemesh', 'Caushemesh', 'Caushemesh'],
	all: ['Partout', 'Everywhere', 'En todas partes'], nowhere: ['Hors carte', 'Off the map', 'Fuera del mapa']
};
export const events: Record<string, [string, string, string]> = {
	APRIL_FOOLS: ['1er avril', 'April Fools', 'Día de las bromas'], BASTILLE_DAY: ['14 juillet', 'Bastille Day', '14 de julio'], BIRTHDAY: ['Anniversaire du jeu', 'Game anniversary', 'Aniversario del juego'],
	CHRISTMAS: ['Noël', 'Christmas', 'Navidad'], EASTER: ['Pâques', 'Easter', 'Pascua'], HALLOWEEN: ['Halloween', 'Halloween', 'Halloween'], ST_PATRICK: ['Saint-Patrick', 'St Patrick’s Day', 'San Patricio'], VALENTINE: ['Saint-Valentin', 'Valentine’s Day', 'San Valentín']
};
export const days: Record<string, [string, string, string]> = {
	monday: ['Lundi', 'Monday', 'Lunes'], tuesday: ['Mardi', 'Tuesday', 'Martes'], wednesday: ['Mercredi', 'Wednesday', 'Miércoles'], thursday: ['Jeudi', 'Thursday', 'Jueves'], friday: ['Vendredi', 'Friday', 'Viernes'], saturday: ['Samedi', 'Saturday', 'Sábado'], sunday: ['Dimanche', 'Sunday', 'Domingo']
};
export const CSS = `
@font-face{font-family:Chango;src:url(fonts/chango-latin-400-normal.woff2) format("woff2");font-display:swap}
@font-face{font-family:Figtree;src:url(fonts/figtree-latin-wght-normal.woff2) format("woff2");font-weight:300 900;font-display:swap}
:root{color-scheme:light dark;--bg:light-dark(#fff,#0b1914);--ink:light-dark(#14231c,#e6f1ea);--soft:light-dark(#4b5f55,#a5bbb0);--leaf:light-dark(#e2f1e5,#13291f);--line:light-dark(#c4dccb,#264638);--deep:light-dark(#0f4532,#0a2a1f);--lava:light-dark(#c63f10,#ff8a57);--hot:#ff6a2b}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:20px;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Figtree,system-ui,sans-serif;overflow-x:clip}
h1,h2,h3{line-height:1.12;text-wrap:balance;margin:0}h1,.brand{font-family:Chango,Figtree,sans-serif;font-weight:400}h1{font-size:clamp(28px,5vw,44px)}h2{font-size:26px;font-weight:800;margin:44px 0 12px}h3{font-size:19px;font-weight:750;margin:0 0 6px}
p{margin:0 0 12px;max-width:70ch}a{color:var(--lava);text-underline-offset:3px}img{max-width:100%;height:auto}ul,ol{padding-left:22px;margin:0 0 12px}li{margin:5px 0;max-width:75ch}
:focus-visible{outline:3px solid var(--hot);outline-offset:2px;border-radius:4px}
.skip{position:absolute;left:-999px}.skip:focus{left:8px;top:8px;background:#fff;color:#000;padding:8px;z-index:9}
.wrap{max-width:1240px;margin:auto;padding-inline:clamp(16px,4vw,40px)}
header.top{background:var(--deep);color:#fff}header.top a{color:#fff;text-decoration:none}
.bar{display:flex;flex-wrap:wrap;gap:8px 20px;align-items:center;padding-block:12px}.brand{font-size:20px}.brand small{font:600 13px Figtree,sans-serif;display:block;opacity:.85}
.find{flex:1 1 220px;position:relative}.find input,.filter input,.filter select{width:100%;min-height:44px;font:inherit;padding:8px 12px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink)}
.hits{position:absolute;z-index:5;left:0;right:0;top:48px;background:var(--bg);border:1px solid var(--line);border-radius:10px;max-height:60vh;overflow:auto;box-shadow:0 12px 30px #0005}.hits a{display:block;padding:10px 12px;color:var(--ink)!important}.hits a:hover,.hits a:focus{background:var(--leaf)}.hits span{color:var(--soft);font-size:14px}
.langs{display:flex;gap:2px}.langs a{padding:10px;font-weight:700}.langs a[aria-current]{background:var(--hot);color:#1b0b03;border-radius:8px}
nav.main{background:light-dark(#0b3627,#071f17);overflow-x:auto}nav.main .wrap{display:flex;gap:2px}@media(min-width:761px){nav.main .wrap{flex-wrap:wrap}}nav.main a{flex:none;padding:12px 10px;color:#fff;text-decoration:none;font-weight:650}nav.main a:hover{text-decoration:underline}nav.main a[aria-current]{box-shadow:inset 0 -4px var(--hot)}
.head{background:var(--leaf);padding-block:28px}.head p{margin:10px 0 0;font-size:17px}.crumb{font-size:14px;margin-bottom:6px}
main{padding-block:24px 60px}
.hero{background:var(--deep);color:#fff}.hero .wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:32px;align-items:center;padding-block:32px}.hero p{font-size:18px}.hero .go{display:inline-block;background:var(--hot);color:#1b0b03;font-weight:750;padding:12px 18px;border-radius:12px;text-decoration:none;margin:4px 8px 4px 0}.hero .go.alt{background:#fff;color:#0f4532}
@media(max-width:760px){.hero .wrap{grid-template-columns:minmax(0,1fr)}}
.map{position:relative;display:block;width:100%;margin:0 auto;border-radius:14px;overflow:hidden}.map img{display:block;width:100%}.map a{position:absolute;transform:translate(-50%,-50%);width:26px;height:26px;border-radius:50%;background:var(--hot);border:3px solid #fff;box-shadow:0 1px 5px #0009}.map a span{position:absolute;left:50%;top:100%;transform:translateX(-50%);background:#0b1914e6;color:#fff;font-size:13px;line-height:1.2;padding:3px 7px;border-radius:6px;white-space:nowrap;pointer-events:none}.map a:hover,.map a:focus{z-index:3;background:#fff}.map a:not(:hover):not(:focus) span{display:none}
.hero .map a span{display:block!important}.map a.up span{top:auto;bottom:100%}@media(max-width:480px){.map a span{font-size:11px}}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:12px;padding:0;list-style:none;margin:0 0 20px}.cards>li{margin:0;max-width:none}.cards a{display:flex;gap:12px;align-items:center;height:100%;padding:14px;border-radius:14px;background:var(--leaf);color:var(--ink);text-decoration:none}.cards a:hover b{text-decoration:underline}.cards b{display:block}.cards small{color:var(--soft);font-size:14px}.cards img{flex:none;width:36px;height:36px;object-fit:contain}
.scroll{overflow-x:auto;margin-bottom:16px}table{border-collapse:collapse;width:100%;font-size:15px}th{text-align:left;background:var(--leaf);white-space:nowrap}th,td{padding:9px 10px;border-bottom:1px solid var(--line);vertical-align:top}th button{all:unset;cursor:pointer}th button:focus-visible{outline:3px solid var(--hot)}td.n{font-variant-numeric:tabular-nums;white-space:nowrap}td img.ic{width:28px;height:28px;object-fit:contain;vertical-align:middle;margin-right:6px}img.el{width:16px;height:16px;vertical-align:-3px;object-fit:contain}
.filter{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:0 0 12px}.filter label{font-size:14px;font-weight:650}.count{color:var(--soft);font-size:14px}
.tag{display:inline-block;font-size:13px;font-weight:700;padding:2px 8px;border-radius:99px;background:var(--leaf);border:1px solid var(--line);white-space:nowrap}.tag.soon{background:light-dark(#ffe9df,#43200f);border-color:var(--lava)}
details{border:1px solid var(--line);border-radius:12px;margin:10px 0;background:var(--bg)}summary{cursor:pointer;padding:12px 14px;font-weight:700;min-height:44px}details>div{padding:0 16px 10px}details[open]>summary{border-bottom:1px solid var(--line);margin-bottom:12px}
article.m{padding:22px 0;border-bottom:1px solid var(--line)}blockquote{margin:0 0 12px;padding:10px 14px;background:var(--leaf);border-radius:12px;max-width:75ch}.meta{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:4px 14px;margin:0 0 12px}.meta dt{font-weight:700}.meta dd{margin:0}
.note{background:light-dark(#fff1ea,#33190d);border:1px solid var(--lava);border-radius:12px;padding:12px 14px;margin:0 0 16px;max-width:75ch}.note p:last-child{margin:0}.btn{font:inherit;font-weight:700;min-height:44px;padding:8px 14px;border-radius:10px;border:1px solid var(--line);background:var(--leaf);color:var(--ink);cursor:pointer}
ol.steps{list-style:none;counter-reset:s;padding:0}ol.steps li{counter-increment:s;padding-left:42px;position:relative;margin:12px 0}ol.steps li::before{content:counter(s);position:absolute;left:0;top:-2px;width:28px;height:28px;border-radius:50%;background:var(--deep);color:#fff;font-weight:800;display:grid;place-items:center;font-size:14px}
.two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px;align-items:start}@media(max-width:760px){.two{grid-template-columns:minmax(0,1fr)}}
.md img{vertical-align:middle}footer{background:var(--deep);color:#e6f1ea;padding-block:28px;font-size:14px}footer a{color:#fff}footer p{max-width:95ch}
figure{margin:22px 0}figcaption{font-weight:800;font-size:19px;margin-bottom:8px}.plan{background:#22362c;border-radius:12px;padding:10px}.plan svg{display:block;width:100%;height:auto;margin:auto}.plan .rt{display:none;fill:none;stroke:#1668d6;stroke-width:5;stroke-linejoin:round;stroke-linecap:round;opacity:.75}.plan .rt.on{display:inline}
.routes{border:0;padding:0;margin:0 0 14px;display:flex;flex-wrap:wrap;gap:8px}.routes legend{font-weight:750;margin-bottom:8px}.btn[aria-pressed=true]{background:var(--hot);color:#1b0b03;border-color:var(--hot)}#all.btn{background:var(--leaf);color:var(--ink);border-color:var(--line)}
.legend{display:flex;flex-wrap:wrap;gap:6px 18px;max-width:none}.legend .k{display:inline-flex;gap:7px;align-items:center}.legend i{width:14px;height:14px;flex:none;border:1px solid #0005}
.tabs{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 18px}.tabs img.el{width:20px;height:20px;vertical-align:-4px}.js .panel:not(.on){display:none}.js .panel>h2{display:none}
table.tree{border-collapse:separate;border-spacing:26px 8px;margin-inline:-26px;width:auto;min-width:calc(100% + 52px);font-size:14px;line-height:1.4}.tree th{white-space:normal;border:0;border-radius:8px}.tree th small{display:block;font-weight:500}
td.sk{position:relative;width:210px;min-width:158px;border:1px solid var(--line);border-left:5px solid var(--c);border-radius:8px;background:var(--bg);padding:8px 10px}.sk>b{display:block;font-size:15px}.sk p{margin:4px 0}.sk small{display:block;color:var(--soft);font-size:13px}
td.ch::before{content:"";position:absolute;left:-31px;top:50%;width:17px;height:3px;margin-top:-1.5px;background:var(--lava)}td.ch::after{content:"";position:absolute;left:-15px;top:50%;margin-top:-6px;border:6px solid transparent;border-left:9px solid var(--lava);border-right:0}
.bP,.tyP{--c:#2f86d1}.bA,.tyA{--c:#d0342c}.bE,.tyE{--c:#e08a1e}.bS,.tyS{--c:#8a4fc0}.bC,.tyC{--c:#2f9d57}.bU,.tyU{--c:#c2a010}.bI,.tyI{--c:#d6409f}.ty{display:inline-block;font-size:13px;font-weight:700;white-space:nowrap}.ty::before{content:"";display:inline-block;width:10px;height:10px;border-radius:3px;background:var(--c);margin-right:5px}
a.dbl{display:block;margin-top:6px;padding:5px 7px;border-radius:7px;background:light-dark(#ffe9df,#43200f);color:var(--ink);font-size:13px;text-decoration:none}a.dbl:hover{text-decoration:underline}
.path{display:block}.plus{display:block;font-weight:800;color:var(--lava);line-height:1.2}.combo tr:target>td{background:light-dark(#ffe9df,#43200f)}.combo td:nth-last-child(2){min-width:300px}
@media(max-width:760px){.tree thead{display:none}table.tree{margin:0;min-width:0;width:100%}.tree,.tree tbody,.tree tr{display:block}.tree td.sk{display:block;width:auto;min-width:0;margin:0 0 8px calc(var(--d)*18px)}td.ch::before{left:-16px;top:-8px;width:3px;height:26px;margin:0}td.ch::after{left:-14px;top:12px;border-width:5px;border-left-width:8px}.combo td:nth-last-child(2){min-width:0}}
@media(max-width:600px){.stack thead{display:none}.stack tr{display:grid;padding-block:10px;border-bottom:1px solid var(--line)}.stack tr[hidden]{display:none}.stack td{border:0;padding:3px 0 3px 8.5em;position:relative}.stack td::before{content:attr(data-l);position:absolute;left:0;width:8em;color:var(--soft);font-size:14px}.stack td:empty{display:none}.stack td:first-child{padding-left:0;font-weight:700}.stack td:first-child::before{content:none}}
@media(prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}
`;
export const JS = `
{const norm=s=>s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase();
const q=document.getElementById('q'),hits=document.getElementById('hits');let idx;
const load=()=>idx??=new Promise(ok=>{const s=document.createElement('script');s.src=q.dataset.src;s.onload=()=>ok(window.INDEX||[]);s.onerror=()=>ok([]);document.head.append(s)});
q.addEventListener('focus',load);
q.addEventListener('input',async()=>{const v=norm(q.value.trim());if(v.length<2){hits.hidden=true;return}const d=await load();
const r=d.filter(x=>norm(x[0]).includes(v)).sort((a,b)=>norm(a[0]).indexOf(v)-norm(b[0]).indexOf(v)).slice(0,12);hits.replaceChildren(...(r.length?r.map(x=>{const a=document.createElement('a'),s=document.createElement('span');a.href=q.dataset.base+x[2];a.textContent=x[0]+' ';s.textContent=x[1];a.append(s);return a}):[Object.assign(document.createElement('a'),{textContent:q.dataset.none})]));hits.hidden=false});
q.addEventListener('keydown',e=>{if(e.key==='Enter'){const a=hits.querySelector('a[href]');if(a&&!hits.hidden)location.href=a.href}if(e.key==='Escape')hits.hidden=true});
document.addEventListener('click',e=>{if(!e.target.closest('.find'))hits.hidden=true});
for(const t of document.querySelectorAll('table')){const h=[...t.querySelectorAll('thead th')].map(x=>x.textContent);for(const r of t.tBodies[0]?.rows??[])[...r.cells].forEach((c,i)=>c.dataset.l=h[i]||'')}
for(const f of document.querySelectorAll('.filter')){const t=document.getElementById(f.dataset.for),rows=[...t.tBodies[0].rows],n=f.parentNode.querySelector('.count'),txt=new Map(rows.map(r=>[r,norm(r.textContent)]));
const run=()=>{let k=0;const s=norm(f.querySelector('input').value.trim()),sel=[...f.querySelectorAll('select')];for(const r of rows){const ok=txt.get(r).includes(s)&&sel.every(e=>!e.value||(r.dataset[e.name]||'').split(' ').includes(e.value));r.hidden=!ok;k+=ok}n.textContent=k+' / '+rows.length};
f.addEventListener('input',run);run()}
for(const b of document.querySelectorAll('th button'))b.addEventListener('click',()=>{const th=b.parentNode,i=th.cellIndex,tb=th.closest('table').tBodies[0],d=th.ariaSort==='ascending'?-1:1;for(const o of th.parentNode.cells)o.ariaSort=null;th.ariaSort=d>0?'ascending':'descending';
tb.append(...[...tb.rows].sort((x,y)=>{const a=x.cells[i].dataset.v??x.cells[i].textContent,c=y.cells[i].dataset.v??y.cells[i].textContent,na=parseFloat(a),nb=parseFloat(c);return d*(!isNaN(na)&&!isNaN(nb)?na-nb:isNaN(na)!==isNaN(nb)?(isNaN(na)?1:-1):a.localeCompare(c))}))});
const all=document.getElementById('all');all?.addEventListener('click',()=>{const o=all.getAttribute('aria-pressed')!=='true';all.setAttribute('aria-pressed',o);all.textContent=o?all.dataset.off:all.dataset.on;document.querySelectorAll('details.sol').forEach(d=>d.open=o)});
for(const s of document.querySelectorAll('.stage'))for(const b of s.querySelectorAll('.routes button'))b.addEventListener('click',()=>{for(const o of s.querySelectorAll('.routes button'))o.setAttribute('aria-pressed',o===b);for(const r of s.querySelectorAll('.rt'))r.classList.toggle('on',r.dataset.r===b.dataset.r);for(const r of s.querySelectorAll('.rs'))r.hidden=r.dataset.r!==b.dataset.r});
const tab=p=>{for(const b of document.querySelectorAll('.tabs button'))b.setAttribute('aria-pressed',b.dataset.p===p);for(const s of document.querySelectorAll('.panel'))s.classList.toggle('on',s.id==='t-'+p)};
if(document.querySelector('.tabs')){document.documentElement.classList.add('js');for(const b of document.querySelectorAll('.tabs button'))b.addEventListener('click',()=>{tab(b.dataset.p);history.replaceState(null,'','#t-'+b.dataset.p)});tab(document.querySelector('.tabs button').dataset.p)}
const go=()=>{let e;try{e=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{}const pn=e?.closest?.('.panel');if(pn){tab(pn.id.slice(2));e.scrollIntoView({block:pn===e?'nearest':'center'})}else if(e&&document.querySelector('.tabs'))e.scrollIntoView({block:'center',behavior:'instant'});e?.querySelector?.('details.sol')&&(e.querySelector('details.sol').open=true)};
addEventListener('hashchange',go);go();
try{const l=document.documentElement.lang;localStorage.setItem('lang',l)}catch{}}
`;
