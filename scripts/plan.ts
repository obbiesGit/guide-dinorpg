// Skill planner. PLAN_JS is plain browser code: PLAN(D) returns the calculations, without touching the page.
// Rules: a level-up has one element, drawn by breed. It teaches one skill of that element, or unlocks all the waiting ones.
export const PLAN_JS = `
const PLAN=D=>{const S=new Map(D.s.map(s=>[s.id,s])),free=new Set([D.dbl]);const req=s=>s.req.filter(r=>!free.has(r));
const info=d=>{const race=D.r.find(r=>r.id===d.race),up=race?race.up:null,own=new Set([...d.sk,...(race?race.base:[])]);const why=new Map(),memo=new Map();
// Can this Dinoz ever learn it by levelling up? '' means yes
const block=s=>{if(memo.has(s.id))return memo.get(s.id);memo.set(s.id,'other');let w='';if(s.sph||s.el[0]>5)w='other';else if(s.races.length&&!s.races.includes(d.race))w='race';else if(s.id===D.re.id&&d.st.some(x=>D.re.st.includes(x)))w='re';else if(up&&!s.el.some(e=>up[e-1]>0))w='el';else for(const r of req(s))if(!own.has(r)){const p=S.get(r),x=!p||p.sph||p.el[0]>5?(r===D.inv?'inv':'other'):block(p);if(x){w=x;break}}memo.set(s.id,w);return w};
for(const s of D.s)if(!own.has(s.id)){const w=block(s);if(w)why.set(s.id,w)}
const pool=D.s.filter(s=>!own.has(s.id)&&!why.has(s.id));
// Skills whose requirements are met but which still wait for an unlocking level-up
const known=new Set(d.un||[]);const sure=s=>s.el.length===1&&req(s).length===1&&s.req.length===1&&D.s.some(x=>own.has(x.id)&&x.el.length===1&&x.el[0]===s.el[0]&&x.req.length===1&&x.req[0]===s.req[0]);
const ready=pool.filter(s=>req(s).length&&req(s).every(r=>own.has(r)));const ask=ready.filter(s=>!sure(s));const wait=new Set(ask.filter(s=>!known.has(s.id)).map(s=>s.id));
return{own,why,pool,ask,wait,up,left:Math.max(0,D.cap-d.level)}};
const addWith=(I,plan,id)=>{const out=new Set(plan);const go=i=>{if(I.own.has(i)||out.has(i)||!S.has(i))return;out.add(i);req(S.get(i)).forEach(go)};go(id);return out};
const dropWith=(plan,id)=>{const out=new Set(plan);const go=i=>{if(!out.delete(i))return;for(const j of [...out])if(req(S.get(j)).includes(i))go(j)};go(id);return out};
// Fewest level-ups for a plan, with the steps
const best=(I,planIds)=>{const plan=[...planIds].map(i=>S.get(i)).filter(s=>s&&!I.own.has(s.id)&&!I.why.has(s.id));const w=e=>I.up?I.up[e-1]:1;const pickEl=s=>[...s.el].sort((a,b)=>w(b)-w(a))[0];const memo=new Map();let budget=6000;
const run=(have,wait)=>{have=new Set(have);wait=new Set(wait);const steps=[];for(let again=true;again;){again=false;for(const s of plan)if(!have.has(s.id)&&!wait.has(s.id)&&req(s).every(r=>have.has(r)||I.own.has(r))){have.add(s.id);steps.push({e:pickEl(s),learn:s.id});for(const c of plan)if(!have.has(c.id)&&req(c).includes(s.id)&&req(c).every(r=>have.has(r)||I.own.has(r)))wait.add(c.id);again=true}}
if(have.size===plan.length)return steps;const key=[...have].sort().join()+'|'+[...wait].sort().join();if(memo.has(key))return steps.concat(memo.get(key));
const els=[...new Set([...wait].flatMap(i=>S.get(i).el))].filter(e=>w(e)>0);const open=plan.filter(s=>s.el.length>1&&!have.has(s.id));let tries=els;const simple=els.find(e=>!open.some(s=>s.el.includes(e)));if(simple)tries=[simple];else if(--budget<0)tries=[els.sort((a,b)=>[...wait].filter(i=>S.get(i).el.includes(b)).length-[...wait].filter(i=>S.get(i).el.includes(a)).length)[0]];
let top=null;for(const e of tries){const ids=[...wait].filter(i=>S.get(i).el.includes(e));const r=[{e,unlock:ids},...run(have,[...wait].filter(i=>!ids.includes(i)))];if(!top||r.length<top.length)top=r}memo.set(key,top||[]);return steps.concat(top||[])};
const steps=run([],plan.filter(s=>I.wait.has(s.id)).map(s=>s.id));return{steps,total:steps.length,need:[1,2,3,4,5].map(e=>steps.filter(x=>x.e===e).length)}};
// Share of draws where the whole plan is finished before the level cap, always playing the useful step first
const chance=(I,planIds,need,trials)=>{const P=I.pool,n=P.length,ix=new Map(P.map((s,i)=>[s.id,i]));const plan=new Uint8Array(n);let size=0;for(const id of planIds)if(ix.has(id)){plan[ix.get(id)]=1;size++}if(!size)return 1;if(!I.up)return null;
const kids=P.map(()=>[]),miss0=new Uint8Array(n);P.forEach((s,i)=>{for(const r of req(s))if(!I.own.has(r)){miss0[i]++;kids[ix.get(r)].push(i)}});
const depth=i=>1+Math.max(0,...kids[i].filter(k=>plan[k]).map(depth));const rank=P.map((s,i)=>plan[i]?100+depth(i)*2-(s.el.length>1?1:0)+(s.id===D.pdc?1000:0):0);const byEl=[1,2,3,4,5].map(e=>P.map((s,i)=>i).filter(i=>P[i].el.includes(e)).sort((a,b)=>rank[b]-rank[a]));
const wait0=P.map(s=>I.wait.has(s.id)?1:0);const pdc=ix.get(D.pdc);let seed=20261224;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let ok=0;const st=new Uint8Array(n),miss=new Uint8Array(n);// st: 0 locked or open, 1 waiting, 2 learned
for(let k=0;k<trials;k++){st.set(wait0);miss.set(miss0);let todo=size;const rest=[...need];let two=I.own.has(D.pdc);
for(let l=0;l<I.left&&todo;l++){const w=I.up.map((v,e)=>v&&byEl[e].some(i=>st[i]===1||st[i]===0&&!miss[i])?v:0),sum=w[0]+w[1]+w[2]+w[3]+w[4];if(!sum)break;const draw=()=>{let r=Math.ceil(rnd()*sum)||1;for(let e=0;e<5;e++){r-=w[e];if(r<=0)return e}return 4};
const act=e=>{let u=-1,j=-1;for(const i of byEl[e]){if(st[i]===2)continue;if(st[i]===0&&!miss[i]){if(plan[i])return{v:2,i};if(j<0)j=i}else if(st[i]===1&&plan[i])u=1}return u>0?{v:1}:{v:0,i:j}};
let e=draw(),a=act(e);if(two){const e2=draw(),b=act(e2);const val=(x,y)=>x.v?1+Math.max(0,rest[y])/w[y]:0;if(val(b,e2)>val(a,e)){e=e2;a=b}}
if(a.v)rest[e]--;if(a.v===1||a.i<0){for(const i of byEl[e])if(st[i]===1)st[i]=0}else{st[a.i]=2;if(plan[a.i])todo--;if(a.i===pdc)two=true;for(const c of kids[a.i])if(!--miss[c])st[c]=1}}
if(!todo)ok++}return ok/trials};
return{S,req,info,addWith,dropWith,best,chance}};
`;
