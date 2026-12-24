import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';
import { marked } from 'marked';
import * as g from './game.ts';
import { all as DUNGEONS, itemOf, type Stage, type Pt } from './dungeons.ts';
import { LANGS, raw, type Lang } from './game.ts';
import { mk, esc, zoneNames, events, days, CSS, JS } from './ui.ts';
import { quests, statusHow, hidden, collHow, missionAccess, type Quest, type T } from '../content/quests.ts';
import { upcoming, legacySource, legacyGivers } from '../content/upcoming.ts';

const OUT = path.resolve('dist');
const REVIEW = process.argv.includes('--review');
const SITE = JSON.parse(fs.readFileSync('content/site.json', 'utf8'));
// On GitHub, the address and repository are worked out automatically
if (process.env.GITHUB_REPOSITORY) {
	const [o, r] = process.env.GITHUB_REPOSITORY.split('/');
	SITE.repo ||= `https://github.com/${o}/${r}`;
	SITE.url ||= r.toLowerCase() === `${o.toLowerCase()}.github.io` ? `https://${r}/` : `https://${o}.github.io/${r}/`;
}
const warnings = [...g.warnings];
fs.rmSync(OUT, { recursive: true, force: true });
const write = (f: string, s: string) => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const git = (c: string) => { try { return execSync(`git -C "${g.GAME}" ${c}`, { encoding: 'utf8' }).trim(); } catch { return ''; } };
const commit = git('log -1 --format=%h'), commitFull = git('log -1 --format=%H'), commitDate = git('log -1 --format=%cs');
const version = /Global CHANGELOG/.test(g.src('CHANGELOG.md')) ? JSON.parse(g.src('package.json')).version : '?';

// --- "Was this guide checked against the current code?" ------------------------------------------------
const hashOf = (files: string[]) => crypto.createHash('sha256').update(files.map(f => (fs.existsSync(path.join(g.GAME, f)) ? g.src(f) : 'missing:' + f)).join('\0')).digest('hex').slice(0, 16);
const checkedFile = 'content/checked.json';
const checked: Record<string, string> = fs.existsSync(checkedFile) ? JSON.parse(fs.readFileSync(checkedFile, 'utf8')) : {};
const FIGHT_SRC = ['app/server/src/utils/fight/fightMethods.ts', 'app/server/src/utils/fight/generateFight.ts', 'packages/core/src/utils/fightConstants.ts', 'app/server/src/utils/fight/getFighters.ts', 'app/server/src/Dinoz/Service/setSkillState.service.ts'];
const guides: [string, string[]][] = [...quests.map(q => [q.id, q.sources] as [string, string[]]), ['fight', FIGHT_SRC]];
const stale = new Set<string>();
for (const [id, s] of guides) { const h = hashOf(s); if (REVIEW) checked[id] = h; else if (checked[id] !== h) { stale.add(id); warnings.push(`Guide "${id}": its source files changed, please re-check it`); } }
if (REVIEW) fs.writeFileSync(checkedFile, JSON.stringify(checked, null, 1) + '\n');
const covered = new Set([...quests.map(q => q.scenario), 'pac', 'kabukiEgg', 'clinic_surgery']);
for (const s of Object.values(g.scenarios)) { const k = s.nameKey.split('.')[1]; if (!covered.has(k)) warnings.push(`Scenario "${k}" exists in the game but has no guide yet`); }

// --- Images ---------------------------------------------------------------------------------------------
const A = path.join(g.GAME, 'app/client/src/assets');
const used = new Set<string>();
const has = (n: string) => ['webp', 'png'].find(e => fs.existsSync(path.join(A, `${n}.${e}`)));
const img = (up: string, n: string, cls = '', alt = '') => { const e = has(n); if (!e) return ''; used.add(`${n}.${e}`); return `<img src="${up}img/${n}.${e}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''} loading="lazy">`; };

const usedMt = new Set<string>();
const mt = (up: string, n: string) => { if (!fs.existsSync(path.join(g.GAME, 'app/client/public/dungeon/mt', n + '.png'))) return ''; usedMt.add(n + '.png'); return `<img src="${up}img/dungeon/${n}.png" alt="" loading="lazy">`; };

// --- History --------------------------------------------------------------------------------------------
const keyOf = (n: string) => n;
const snap: Record<string, string[]> = {
	missions: g.missions.map(m => m.key), items: g.items.map(i => i.name), ingredients: g.ingredients.map(i => i.name),
	skills: g.skills.filter(s => s.tree).map(s => s.name), monsters: [...new Set([...g.monsters, ...g.bosses].map(m => m.name))],
	places: g.places.filter(p => g.reach.places.has(p.placeId) && !p.gotoPlaceId).map(p => p.name), scenarios: Object.values(g.scenarios).map(s => s.nameKey.split('.')[1]),
	dungeons: g.dungeons.fr.filter(d => g.dungeonOpen(d.id)).map(d => d.id), shops: [...new Set(g.shops.filter(g.shopOpen).map(s => s.name))], collections: [...g.reach.coll.keys()], features: [...g.activeFeatures]
};
type Entry = { date: string; version: string; commit: string; added: Record<string, string[]>; removed: Record<string, string[]> };
const histFile = 'data/history.json', snapFile = 'data/snapshot.json';
const history: Entry[] = fs.existsSync(histFile) ? JSON.parse(fs.readFileSync(histFile, 'utf8')) : [];
fs.mkdirSync('data', { recursive: true });
if (fs.existsSync(snapFile)) {
	const old = JSON.parse(fs.readFileSync(snapFile, 'utf8')); const added: any = {}, removed: any = {};
	for (const k in snap) { const o = new Set(old.data[k] ?? []), n = new Set(snap[k]); const a = snap[k].filter(x => !o.has(x)), r = (old.data[k] ?? []).filter((x: string) => !n.has(x)); if (a.length) added[k] = a; if (r.length) removed[k] = r; }
	if (Object.keys(added).length || Object.keys(removed).length) history.unshift({ date: commitDate, version, commit, added, removed });
}
fs.writeFileSync(snapFile, JSON.stringify({ commit, version, date: commitDate, data: snap }, null, 1) + '\n');
fs.writeFileSync(histFile, JSON.stringify(history, null, 1) + '\n');
void keyOf;

const EL = ['', 'fire', 'wood', 'water', 'lightning', 'air', 'void'];
const missing = new Set<string>();

for (const lang of LANGS) {
	const t = mk(lang), tt = (x: T) => x[LANGS.indexOf(lang)];
	const nf = new Intl.NumberFormat(lang === 'en' ? 'en-GB' : lang + '-' + lang.toUpperCase());
	const name = (key: string, fb: string) => { const v = raw(lang, key); if (v) return v; const o = raw('en', key) ?? raw('fr', key); if (!o) missing.add(key); return o ?? fb; };
	const plain = (s: string) => s.replace(/\*\*|__/g, '').replace(/<br\s*\/?>/gi, ' ').replace(/&&/g, ' ').replace(/:(gold|hp|xp|pv|chrono|count):/g, '').replace(/\s+/g, ' ').trim();
	const rich = (s: string, up: string) => esc(s.replace(/&&/g, '\n')).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/&lt;br\s*\/?&gt;/gi, '<br>').replace(/&lt;\/?b&gt;/g, '').replace(/\n+/g, '<br>')
		.replace(/:(feu|fire|bois|wood|eau|water|foudre|lightning|air):/g, (_, e) => img(up, 'elements/elem_' + ({ feu: 'fire', bois: 'wood', eau: 'water', foudre: 'lightning' } as any)[e] || e, 'el', e) || img(up, 'elements/elem_' + e, 'el', e))
		.replace(/:gold:/g, () => t('or', 'gold', 'oro')).replace(/:(hp|pv):/g, () => t('PV', 'HP', 'PV')).replace(/:xp:/g, 'XP').replace(/:\w+:/g, '');
	const zone = (z: string) => tt((zoneNames[z] ?? [z, z, z]) as T);
	// The game has no translated name for a few technical or future places
	const pname = (id: number) => { const p = g.placeById.get(id); if (!p) return '?'; if (id === 0) return t('n’importe où', 'anywhere', 'en cualquier lugar'); if (p.name === 'marche') return raw(lang, 'place.name.market')!; const n = raw(lang, 'place.name.' + p.name); if (n) return n; if (p.gotoPlaceId) return raw(lang, 'place.name.' + g.placeById.get(p.gotoPlaceId)?.name) ?? p.name; return p.name; };
	const mname = (m: any) => { return (raw(lang, 'fight.monster.' + m.name) ?? raw('fr', 'fight.monster.' + m.name) ?? m.name).split(' | ')[0]; };
	const sname = (s: any) => name('skill.name.' + s.name, s.name);
	const iname = (i: any) => name('items.name.' + i.name, i.name), ingname = (i: any) => name('ingredients.name.' + i.name, i.name);
	const stname = (k: string) => raw(lang, 'status.name.' + g.statusIdByKey[k]) ?? (hidden[k] ? tokText(tt(hidden[k])) : k);
	const rname = (k: string) => name('rewards.name.' + k, k);
	const mission = (k: string) => g.missions.find(m => m.key === k);
	const missionName = (k: string) => { const m = mission(k); return m ? name(m.nameKey, k) : k; };
	const scen = (k: string) => { const s = g.scenarios[k]; return s ? name(s.nameKey, k) : tokText(tt((upcoming.find(u => u.scenario === k)?.title ?? [k, k, k]) as T)); };
	const group = (k: string) => { const n = g.npcOf(k); return { name: name(n.name, k), place: n.place }; };
	const shopName = (s: any) => name('shop.item.' + s.name + '.name', s.name);
	const clean = (p: number) => { const d = g.placeById.get(p); return d?.gotoPlaceId ?? p; };
	const L = {
		place: (up: string, id: number) => (id === 0 || id === 999 || !g.placeById.has(id) || !g.reach.places.has(clean(id)) ? esc(pname(id)) : `<a href="${up}${lang}/places.html#p${clean(id)}">${esc(pname(id))}</a>`),
		item: (up: string, i: any) => `<a href="${up}${lang}/items.html#i-${i.name}">${esc(iname(i))}</a>`,
		ing: (up: string, i: any) => `<a href="${up}${lang}/ingredients.html#g-${i.name}">${esc(ingname(i))}</a>`,
		status: (up: string, k: string) => (g.statusDefs[g.statusIdByKey[k]]?.displayed ? `<a href="${up}${lang}/objects.html#s-${k}">${esc(stname(k))}</a>` : esc(stname(k))),
		reward: (up: string, k: string) => !g.reach.coll.has(k) ? esc(rname(k)) : `<a href="${up}${lang}/objects.html#r-${k}">${esc(rname(k))}</a>`,
		mission: (up: string, k: string) => { const m = mission(k); return m ? `<a href="${up}${lang}/missions/${m.group}.html#m-${k}">${esc(missionName(k))}</a>` : esc(k); },
		monster: (up: string, m: any) => `<a href="${up}${lang}/bestiary.html#b-${m.name}">${esc(mname(m))}</a>`,
		skill: (up: string, s: any) => `<a href="${up}${lang}/skills.html#k-${s.name}">${esc(sname(s))}</a>`
	};
	const tok = (s: string, up: string) => esc(s).replace(/\{(\w):(\w+)\}/g, (m, k, v) => {
		switch (k) {
			case 'p': return L.place(up, g.placeByKey.get(v).placeId);
			case 'i': return L.item(up, g.items.find(i => i.name === v));
			case 'g': return L.ing(up, g.ingredients.find(i => i.name === v));
			case 's': return L.status(up, v); case 'r': return L.reward(up, v); case 'q': return L.mission(up, v);
			case 'n': return esc(name(`npc.${v}.name`, v)); case 'd': return `<a href="${up}${lang}/dungeons/${v}.html">${esc(g.dungeons[lang].find(d => d.id === v).name)}</a>`; case 'k': return L.monster(up, g.monsterByKey[v]); case 'x': return esc(name('race.name.' + v, v)); default: throw new Error('Unknown token ' + m);
		}
	});
	const search: [string, string, string][] = [];
	function tokText(s: string) { return tok(s, '').replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&'); }
	const NAV: [string, string][] = [['missions/index', t('Missions', 'Missions', 'Misiones')], ['quests/index', t('Quêtes', 'Quests', 'Aventuras')], ['dungeons/index', t('Donjons', 'Dungeons', 'Mazmorras')], ['objects', t('Objets de quête', 'Quest objects', 'Objetos de misión')], ['places', t('Lieux', 'Places', 'Lugares')], ['bestiary', t('Bestiaire', 'Bestiary', 'Bestiario')], ['skills', t('Compétences', 'Skills', 'Habilidades')], ['fight', t('Combat', 'Combat', 'Combate')], ['items', t('Objets', 'Items', 'Objetos')], ['ingredients', t('Ingrédients', 'Ingredients', 'Ingredientes')], ['shops', t('Boutiques', 'Shops', 'Tiendas')], ['beginner', t('Débuter', 'Getting started', 'Empezar')], ['upcoming', t('À venir', 'Upcoming', 'Próximamente')], ['news', t('Nouveautés', 'What’s new', 'Novedades')]];
	const SN = SITE.name[lang];
	function page(file: string, title: string, intro: string, body: string, opt: { hero?: string; crumb?: [string, string] } = {}) {
		const depth = file.split('/').length, up = '../'.repeat(depth);
		const cur = NAV.find(n => n[0] === file)?.[0] ?? (file.includes('/') ? file.split('/')[0] + '/index' : '');
		const url = (l: string) => `${up}${l}/${file}.html`;
		const abs = SITE.url ? SITE.url.replace(/\/?$/, '/') : '';
		write(`${lang}/${file}.html`, `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(file === 'index' ? SN : `${title} – ${SN}`)}</title><meta name="description" content="${esc(intro.replace(/<[^>]+>/g, ''))}">
${LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${abs ? `${abs}${l}/${file}.html` : url(l)}">`).join('')}
<link rel="icon" href="${up}img/icons/favicon.png"><link rel="stylesheet" href="${up}style.css"></head><body>
<a class="skip" href="#main">${t('Aller au contenu', 'Skip to content', 'Ir al contenido')}</a>
<header class="top"><div class="wrap bar"><a class="brand" href="${up}${lang}/index.html">${esc(SN)}<small>${t('Guide non officiel de DinoRPG Remastered', 'Unofficial DinoRPG Remastered guide', 'Guía no oficial de DinoRPG Remastered')}</small></a>
<div class="find"><input id="q" type="search" autocomplete="off" aria-label="${t('Rechercher', 'Search', 'Buscar')}" placeholder="${t('Mission, objet, monstre, lieu…', 'Mission, item, monster, place…', 'Misión, objeto, monstruo, lugar…')}" data-src="${up}${lang}/search.js" data-base="${up}${lang}/" data-none="${t('Aucun résultat', 'No result', 'Sin resultados')}"><div id="hits" class="hits" hidden></div></div>
<div class="langs">${LANGS.map(l => `<a href="${url(l)}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${l.toUpperCase()}</a>`).join('')}</div></div>
<nav class="main" aria-label="${t('Rubriques', 'Sections', 'Secciones')}"><div class="wrap">${NAV.map(n => `<a href="${up}${lang}/${n[0]}.html"${n[0] === cur ? ' aria-current="page"' : ''}>${n[1]}</a>`).join('')}</div></nav></header>
${opt.hero ?? `<div class="head"><div class="wrap">${opt.crumb ? `<div class="crumb"><a href="${opt.crumb[0]}">${opt.crumb[1]}</a></div>` : ''}<h1>${esc(title)}</h1>${intro ? `<p>${intro}</p>` : ''}</div></div>`}
<main id="main" class="wrap">${body}</main>
<footer><div class="wrap"><p>${t('Données lues dans le code du jeu', 'Data read from the game’s code', 'Datos leídos del código del juego')} : <a href="https://github.com/DinoCore-Labs/DinoRPG-Remastered/commit/${commitFull}">${t('version', 'version', 'versión')} ${esc(version)}, ${commitDate} (${commit})</a>.</p>
<p>${t('Site de fans, sans lien avec DinoCore Labs, Eternaltwin ou Motion Twin. Textes et images du jeu : Motion Twin et les contributeurs de DinoRPG Remastered, sous licence', 'Fan site, not affiliated with DinoCore Labs, Eternaltwin or Motion Twin. Game texts and images: Motion Twin and the DinoRPG Remastered contributors, under', 'Sitio de fans, sin relación con DinoCore Labs, Eternaltwin ni Motion Twin. Textos e imágenes del juego: Motion Twin y los colaboradores de DinoRPG Remastered, con licencia')} <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>. <a href="${up}${lang}/about.html">${t('À propos, sources et licences', 'About, sources and licences', 'Acerca de, fuentes y licencias')}</a>${SITE.repo ? ` · <a href="${SITE.repo}/issues">${t('Signaler une erreur', 'Report a mistake', 'Informar de un error')}</a>` : ''}</p></div></footer>
<script src="${up}site.js"></script></body></html>`);
	}
	const solo = (c: string, label: string) => `<details class="sol"><summary>${label}</summary><div>${c}</div></details>`;
	const allBtn = `<p><button class="btn" id="all" aria-pressed="false" data-on="${t('Afficher toutes les solutions', 'Show all solutions', 'Mostrar todas las soluciones')}" data-off="${t('Masquer les solutions', 'Hide solutions', 'Ocultar las soluciones')}">${t('Afficher toutes les solutions', 'Show all solutions', 'Mostrar todas las soluciones')}</button></p>`;
	const soon = `<span class="tag soon">${t('Pas encore accessible', 'Not reachable yet', 'Aún no accesible')}</span>`;
	const reward = (r: any, up: string) => {
		switch (r.type) {
			case 'XP': return `${nf.format(r.value)} XP`;
			case 'GOLD': return `${nf.format(r.value)} ${t('or', 'gold', 'oro')}`;
			case 'ITEM': { const i = g.items.find(x => x.name === r.itemKey); return `${r.quantity ?? 1} × ${i ? L.item(up, i) : esc(r.itemKey)}`; }
			case 'EFFECT': return r.effectKey === 'sphere' ? t('une Sphère élémentaire au hasard, à réclamer auprès du maître', 'a random elemental Sphere, to claim from the master', 'una Esfera elemental al azar, que hay que pedir al maestro') : L.status(up, r.effectKey);
			case 'COLLECTION': return L.reward(up, r.collectionKey);
			default: missing.add('reward ' + r.type); return esc(r.type);
		}
	};
	// Readable conditions, from the game's own condition parser
	const fl = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
	const cond = (c: any, up: string, neg = false): string => {
		const no = neg ? t('ne pas avoir : ', 'must not have: ', 'no tener: ') : '';
		switch (c.type) {
			case 'and': return [cond(c.left, up, neg), cond(c.right, up, neg)].filter(Boolean).join(neg ? t(' ou ', ' or ', ' o ') : t(' et ', ' and ', ' y '));
			case 'or': { const o = [c.left, c.right].filter((x: any) => x.type !== 'admin').map((x: any) => cond(x, up, neg)).filter(Boolean); return o.length > 1 ? '(' + o.join(neg ? t(' et ', ' and ', ' y ') : t(' ou ', ' or ', ' o ')) + ')' : o[0] ?? ''; }
			case 'not': return cond(c.condition, up, !neg);
			case 'effect': case 'userEffect': return no + L.status(up, c.key);
			case 'status': return no + L.status(up, g.statusKeyById[c.value]);
			case 'collection': return no + L.reward(up, c.key);
			case 'mission': return (c.status?.type === 'current' ? t('mission en cours : ', 'mission in progress: ', 'misión en curso: ') : neg ? t('mission non terminée : ', 'mission not completed: ', 'misión no completada: ') : t('mission terminée : ', 'mission completed: ', 'misión completada: ')) + L.mission(up, c.key);
			case 'level': return neg ? t(`niveau inférieur à ${c.value}`, `below level ${c.value}`, `nivel inferior a ${c.value}`) : t(`niveau ${c.value}`, `level ${c.value}`, `nivel ${c.value}`);
			case 'life': return t(`${c.value} PV ou moins`, `${c.value} HP or less`, `${c.value} PV o menos`);
			case 'scenario': { const w = c.compare === 'gte' ? t('au moins l’étape', 'at least stage', 'al menos la etapa') : c.compare === 'lte' ? t('au plus l’étape', 'at most stage', 'como máximo la etapa') : t('à l’étape', 'at stage', 'en la etapa'); return `${neg ? t('sauf ', 'except ', 'salvo ') : ''}${t('aventure', 'adventure', 'aventura')} « ${esc(scen(c.key))} » ${w} ${c.progression}`; }
			case 'active': return t('contenu activé par les développeurs', 'content switched on by the developers', 'contenido activado por los desarrolladores');
			case 'dungeon': return t('donjon terminé : ', 'dungeon completed: ', 'mazmorra completada: ') + esc(g.dungeons[lang].find(d => d.id === c.key)?.name ?? c.key);
			case 'clanact': return t('construction de clan terminée', 'clan construction finished', 'construcción de clan terminada');
			case 'hasobject': { const i = g.items.find(x => x.name === c.key); return (neg ? no : '') + (i ? L.item(up, i) : esc(c.key)); }
			case 'day': return tt(days[c.key] as T); case 'event': return tt(events[c.key] as T);
			case 'skill': { const s = g.skills.find(x => x.name === c.key || x.id === +c.key); return (neg ? no : '') + t('compétence ', 'skill ', 'habilidad ') + (s ? L.skill(up, s) : esc(c.key)); }
			case 'position': { const p = g.placeByKey.get(c.key); return (neg ? t('sauf ', 'except ', 'salvo ') : '') + (p ? L.place(up, p.placeId) : esc(c.key)); }
			case 'random': return t(`1 chance sur ${c.max}`, `1 in ${c.max} chance`, `1 posibilidad entre ${c.max}`);
			case 'caushrock': return t('position du rocher tournant', 'position of the turning rock', 'posición de la roca giratoria');
			case 'admin': return '';
			default: missing.add('condition ' + c.type); return esc(c.type);
		}
	};
	const missionCond = (m: any, up: string) => {
		if (!m.condition) return '';
		const lv = [...m.condition.replace(/\s/g, '').matchAll(/canfight\((\w+)(?:,(\d+))?\)/g)].map((x: any) => +(x[2] ?? g.monsterByKey[x[1]]?.level));
		const rest = m.condition.replace(/\s/g, '').replace(/\+?canfight\([^)]*\)/g, '').replace(/^\+/, '');
		return fl([rest ? cond(g.parse(rest), up) : '', lv.length ? t(`niveau ${Math.max(...lv)}`, `level ${Math.max(...lv)}`, `nivel ${Math.max(...lv)}`) : ''].filter(Boolean).join(t(' et ', ' and ', ' y ')));
	};

	// ===== Missions =====
	const monsterNames = (ks: string[], up: string) => { const c = new Map<string, [any, number]>(); for (const k of ks ?? []) { const m = g.monsterByKey[k]; if (!m) { missing.add('monster ' + k); continue; } c.set(m.name, [m, (c.get(m.name)?.[1] ?? 0) + 1]); } return [...c.values()].map(([m, n]) => (n > 1 ? n + ' × ' : '') + L.monster(up, m)).join(', '); };
	const dur = (s: number) => { const h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60); return [h ? h + ' h' : '', m ? m + ' min' : ''].filter(Boolean).join(' '); };
	const steps = (m: any, up: string) => {
		const out: string[] = [];
		m.goals.forEach((x: any, i: number) => {
			const pl = x.place ?? x.kill?.place ?? x.fightAction?.place, nx = m.goals[i + 1];
			const at = pl != null && pl !== 0 ? `<b>${L.place(up, pl)}</b> : ` : '';
			const nm = esc(plain(name(x.nameKey ?? x.fightAction?.nameKey ?? x.kill?.displayNameKey ?? '', '')));
			switch (x.type) {
				case 'AT': { const np = nx?.place ?? nx?.kill?.place ?? nx?.fightAction?.place; if (nx && np === x.place && x.place != null && nx.type !== 'AT') return; out.push(x.place == null || x.place === 0 ? t('Se déplacer', 'Move', 'Desplazarse') : t('Aller à ', 'Go to ', 'Ir a ') + `<b>${L.place(up, x.place)}</b>`); break; }
				case 'TALK': out.push(at + t('parler à ', 'talk to ', 'hablar con ') + nm); break;
				case 'ACTION': out.push(at + t('choisir l’action ', 'choose the action ', 'elegir la acción ') + `« ${nm} »`); break;
				case 'KILL': { const z = x.kill.zone ? ` (${esc(zone(x.kill.zone))})` : ''; const ms = [...new Set((x.kill.monsterKeys ?? []) as string[])]; const mn = [...new Map(ms.map(k => [g.monsterByKey[k]?.name, g.monsterByKey[k]])).values()].filter(Boolean).map((q: any) => L.monster(up, q)).join(', '); out.push(at + t('vaincre ', 'defeat ', 'derrotar a ') + `${x.kill.count} × ${nm || t('monstres', 'monsters', 'monstruos')}${mn && ms.length ? ` (${mn})` : ''}${z}`); break; }
				case 'FIGHT': out.push(t('Combat en arrivant : ', 'Fight on arrival: ', 'Combate al llegar: ') + monsterNames(x.monsterKeys, up)); break;
				case 'FIGHT_ACTION': out.push(`${at}« ${nm} », ${t('combat contre ', 'fight against ', 'combate contra ')}${monsterNames(x.fightAction.monsterKeys ?? [], up) || t('les monstres du lieu', 'the local monsters', 'los monstruos del lugar')}${x.fightAction.allyKeys?.length ? t(' avec l’aide de ', ' with help from ', ' con la ayuda de ') + monsterNames(x.fightAction.allyKeys, up) : ''}`); break;
				case 'USE_ITEM': { const it = g.items.find(q => q.name === x.itemKey); out.push(at + t('donner ', 'give ', 'entregar ') + `${x.quantity} × ${it ? L.item(up, it) : nm}`); break; }
				case 'USE_INGREDIENT': { const it = g.ingredients.find(q => q.name === x.ingredientKey); out.push(at + t('donner ', 'give ', 'entregar ') + `${x.quantity} × ${it ? L.ing(up, it) : nm}`); break; }
				case 'USE_MONEY': out.push(at + nm); break;
				case 'WAIT': out.push(t('Attendre ', 'Wait ', 'Esperar ') + dur(x.duration)); break;
				case 'LOCK': out.push(nm); break;
				case 'VALIDATE': out.push(at + t('retourner voir ', 'go back to ', 'volver a ver a ') + nm); break;
				default: missing.add('goal ' + x.type); out.push(esc(x.type));
			}
		});
		const uniq: [string, number][] = []; for (const o of out) uniq.at(-1)?.[0] === o ? uniq.at(-1)![1]++ : uniq.push([o, 1]);
		return `<ol class="steps">${uniq.map(([o, n]) => o + (n > 1 ? ` (× ${n})` : '')).map(o => `<li>${fl(o)}</li>`).join('')}</ol>`;
	};
	const groups = [...new Set(g.missions.map(m => m.group))] as string[];
	const groupCards = (up: string) => `<ul class="cards">${groups.map(k => { const n = group(k), ms = g.missions.filter(m => m.group === k); const p = g.placeById.get(n.place); return `<li><a href="${up}${lang}/missions/${k}.html">${img(up, 'act/act_mission')}<span><b>${esc(n.name)}</b><small>${esc(pname(p.placeId))} · ${ms.length} ${ms.length > 1 ? t('missions', 'missions', 'misiones') : t('mission', 'mission', 'misión')}</small></span></a></li>`; }).join('')}</ul>`;
	page('missions/index', t('Missions', 'Missions', 'Misiones'), t(`Les ${g.missions.length} missions présentes dans le jeu, par personnage.`, `The ${g.missions.length} missions currently in the game, by character.`, `Las ${g.missions.length} misiones presentes en el juego, por personaje.`), groupCards('../../'));
	for (const k of groups) {
		const up = '../../', n = group(k), ms = g.missions.filter(m => m.group === k);
		search.push([n.name, t('Missions', 'Missions', 'Misiones'), `missions/${k}.html`]);
		for (const m of ms) search.push([missionName(m.key), t('Mission', 'Mission', 'Misión') + ' · ' + n.name, `missions/${k}.html#m-${m.key}`]);
		page(`missions/${k}`, n.name, `${L.place(up, n.place)} · ${esc(zone(g.placeById.get(n.place).map))}`, `<p><b>${t('Pour accéder à ses missions :', 'To unlock these missions:', 'Para acceder a sus misiones:')}</b> ${missionAccess[k] ? tok(tt(missionAccess[k]), up) : t('je ne sais pas, à vérifier en jeu.', 'unknown, to be checked in game.', 'desconocido, por comprobar en el juego.')}</p>
<div class="scroll"><table class="stack"><thead><tr><th>${t('Mission', 'Mission', 'Misión')}</th><th>${t('Prérequis', 'Requirements', 'Requisitos')}</th><th>${t('Récompenses', 'Rewards', 'Recompensas')}</th></tr></thead><tbody>${ms.map(m => `<tr><td><a href="#m-${m.key}">${esc(missionName(m.key))}</a>${g.reach.missions.has(m.key) ? '' : ' ' + soon}</td><td>${missionCond(m, up) || '–'}</td><td>${m.rewards.map((r: any) => reward(r, up)).join(', ')}</td></tr>`).join('')}</tbody></table></div>${allBtn}
${ms.map(m => `<article class="m" id="m-${m.key}"><h3>${esc(missionName(m.key))}</h3><blockquote>${rich(name(m.beginKey, ''), up)}</blockquote>${solo(steps(m, up) + (raw(lang, m.endKey) ? '' : ''), t('Voir la solution', 'Show the solution', 'Ver la solución'))}</article>`).join('')}`, { crumb: ['index.html', t('Missions', 'Missions', 'Misiones')] });
	}

	// ===== Quests =====
	const qTitle = (q: Quest) => (q.title ? tokText(tt(q.title)) : raw(lang, `scenarios.${q.scenario}.name`) ?? q.id);
	const qCards = (up: string) => `<ul class="cards">${quests.map(q => `<li><a href="${up}${lang}/quests/${q.id}.html">${img(up, q.icon)}<span><b>${esc(qTitle(q))}</b><small>${esc(q.gives[0] ? tok(tt(q.gives[0]), up).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').split(/ : |: |, /)[0] : '')}</small></span></a></li>`).join('')}</ul>`;
	page('quests/index', t('Quêtes et aventures', 'Quests and adventures', 'Aventuras'), t('Les grandes aventures jouables aujourd’hui, étape par étape. Les solutions restent masquées jusqu’au clic.', 'The major adventures you can play today, step by step. Solutions stay hidden until you click.', 'Las grandes aventuras jugables hoy, paso a paso. Las soluciones están ocultas hasta que hagas clic.'), qCards('../../') + `<p><a href="../upcoming.html">${t('Voir les aventures à venir', 'See upcoming adventures', 'Ver las próximas aventuras')}</a></p>`);
	const staleNote = (id: string) => (stale.has(id) ? `<div class="note"><p>${t('Le code du jeu lié à cette page a changé depuis sa dernière relecture. Certaines informations peuvent être dépassées.', 'The game code behind this page has changed since it was last reviewed. Some information may be out of date.', 'El código del juego relacionado con esta página ha cambiado desde la última revisión. Puede haber información desactualizada.')}</p></div>` : '');
	const li = (x: T[], up: string) => `<ul>${x.map(s => `<li>${tok(tt(s), up)}</li>`).join('')}</ul>`;
	const srcList = (s: string[]) => `<details><summary>${t('Fichiers du jeu utilisés pour vérifier', 'Game files used to check this page', 'Archivos del juego usados para comprobar')}</summary><div><ul>${s.map(f => `<li><a href="https://github.com/DinoCore-Labs/DinoRPG-Remastered/blob/${commitFull}/${f}">${f.split('/').pop()}</a></li>`).join('')}</ul></div></details>`;
	for (const q of quests) {
		const up = '../../'; search.push([qTitle(q), t('Quête', 'Quest', 'Aventura'), `quests/${q.id}.html`]);
		page(`quests/${q.id}`, qTitle(q), '', `${staleNote(q.id)}<div class="two"><section><h2 style="margin-top:0">${t('Il vous faut', 'You need', 'Necesitas')}</h2>${li(q.needs, up)}</section><section><h2 style="margin-top:0">${t('Vous obtenez', 'You get', 'Obtienes')}</h2>${li(q.gives, up)}</section></div>
<h2>${t('Déroulement', 'Walkthrough', 'Desarrollo')}</h2>${solo(`<ol class="steps">${q.steps.map(s => `<li>${tok(tt(s), up)}</li>`).join('')}</ol>`, t(`Voir les ${q.steps.length} étapes`, `Show the ${q.steps.length} steps`, `Ver los ${q.steps.length} pasos`))}
${q.notes ? `<h2>${t('Bon à savoir', 'Good to know', 'Conviene saber')}</h2>${li(q.notes, up)}` : ''}${srcList(q.sources)}`, { crumb: ['index.html', t('Quêtes', 'Quests', 'Aventuras')] });
	}

	// ===== Quest objects and collection =====
	{
		const up = '../'; const vis = Object.entries(g.statusDefs).filter(([, d]) => d.displayed).map(([id, d]) => ({ id: +id, ...d }));
		const row = (d: any) => { search.push([stname(d.key), t('Objet de quête', 'Quest object', 'Objeto de misión'), `objects.html#s-${d.key}`]); return `<tr id="s-${d.key}"><td>${img(up, 'status/' + d.icon, 'ic')}${esc(stname(d.key))}</td><td>${rich(raw(lang, 'status.description.' + d.id) ?? '', up)}</td><td>${statusHow[d.key] ? tok(tt(statusHow[d.key]), up) : ''}</td></tr>`; };
		const open = vis.filter(d => g.reach.fx.has(d.key)), closed = vis.filter(d => !g.reach.fx.has(d.key));
		for (const d of open) if (!statusHow[d.key]) warnings.push(`Object "${d.key}" is obtainable but has no directions`);
		const table = (r: string, th: string[]) => `<div class="scroll"><table class="stack"><thead><tr>${th.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${r}</tbody></table></div>`;
		const srcOf = (k: string) => { if (collHow[k]) return tok(tt(collHow[k]), up); const q = quests.find(q => q.gives.some(x => x[0].includes(`{r:${k}}`))); if (q) return `<a href="quests/${q.id}.html">${esc(qTitle(q))}</a>`; const s = g.reach.coll.get(k)![0]; return s.kind === 'mission' ? t('Mission ', 'Mission ', 'Misión ') + L.mission(up, s.ref) : s.place ? L.place(up, s.place) : t('Je ne sais pas', 'Unknown', 'Desconocido'); };
		const H = [t('Objet', 'Object', 'Objeto'), t('Effet', 'Effect', 'Efecto'), t('Comment l’obtenir', 'How to get it', 'Cómo conseguirlo')];
		page('objects', t('Objets de quête et collection', 'Quest objects and collection', 'Objetos de misión y colección'), t('Ce que porte un Dinoz et les récompenses uniques du joueur.', 'What a Dinoz carries, and the player’s unique rewards.', 'Lo que lleva un Dinoz y las recompensas únicas del jugador.'),
			`<h2>${t('Objets portés par le Dinoz', 'Objects carried by the Dinoz', 'Objetos que lleva el Dinoz')}</h2>${table(open.map(row).join(''), H)}
<h2>${t('Récompenses de collection', 'Collection rewards', 'Recompensas de colección')}</h2>${table([...g.reach.coll.keys()].map(k => { search.push([rname(k), t('Collection', 'Collection', 'Colección'), `objects.html#r-${k}`]); return `<tr id="r-${k}"><td>${img(up, 'epicRewards/collec_' + k, 'ic')}${esc(rname(k))}</td><td>${rich(raw(lang, 'rewards.description.' + k) ?? '', up)}</td><td>${srcOf(k)}</td></tr>`; }).join(''), H)}
<h2>${t('Présents dans le code, sans moyen d’obtention trouvé', 'In the code, with no way to get them found', 'En el código, sin forma de obtención encontrada')}</h2><p>${t('Ces objets existent, mais aucune façon de les obtenir n’a été repérée automatiquement dans les dialogues, les missions ou les fouilles.', 'These objects exist, but no way to get them was detected in dialogues, missions or digging.', 'Estos objetos existen, pero no se ha detectado ninguna forma de conseguirlos en diálogos, misiones o excavaciones.')}</p>${table(closed.map(d => `<tr id="s-${d.key}"><td>${img(up, 'status/' + d.icon, 'ic')}${esc(stname(d.key))}</td><td>${rich(raw(lang, 'status.description.' + d.id) ?? '', up)}</td></tr>`).join(''), H.slice(0, 2))}`);
	}

	// ===== Dungeons =====
	const DN = (id: string) => g.dungeons[lang].find(d => d.id === id);
	const lv = (n: number) => t(`Niveau -${n}`, `Level -${n}`, `Nivel -${n}`);
	const dCards = (up: string, openOnly = false) => `<ul class="cards">${DUNGEONS.filter(d => d.open || !openOnly).map(d => `<li><a href="${up}${lang}/dungeons/${d.id}.html">${mt(up, 'item_stair_down')}<span><b>${esc(DN(d.id).name)}</b><small>${esc(pname(g.placeByKey.get(d.def.enter.place).placeId))} · ${d.stages.reduce((a, s) => a + s.map.levels.length, 0)} ${t('plans', 'maps', 'planos')}${d.open ? '' : ' · ' + t('pas encore accessible', 'not reachable yet', 'aún no accesible')}</small></span></a></li>`).join('')}</ul>`;
	{
		const up = '../../';
		const kc = (k: number) => ['#e07b2a', '#8fbf2f', '#8a4fc0', '#2f86d1', '#8a8f93', '#e04fb0', '#2f9d86', '#e0b52c'][k % 8];
		const kimg = (k: number) => mt(up, `item_key_0${1 + (k % 8)}`);
		const drawLevel = (S: Stage, l: number, label: string) => {
			const T = S.map.levels[l].table as boolean[][], C = 14; let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
			T.forEach((col, x) => col.forEach((v, y) => { if (v) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }));
			x0--; y0--; x1++; y1++; const W = (x1 - x0 + 1) * C, H = (y1 - y0 + 1) * C; const X = (x: number) => (x - x0) * C, Y = (y: number) => (y - y0) * C, m = C / 2;
			let f = ''; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (T[x]?.[y]) { let e = x; while (T[e + 1]?.[y]) e++; f += `M${X(x)} ${Y(y)}h${(e - x + 1) * C}v${C}h-${(e - x + 1) * C}z`; x = e; }
			const here = (p: Pt) => p.l === l, tip = (s: string) => `<title>${esc(s)}</title>`, tx = (x: number, y: number, s: string, c = '#fff', z = 11) => `<text x="${x}" y="${y + z * 0.36}" font-size="${z}" fill="${c}">${esc(s)}</text>`;
			let o = '';
			for (const p of S.guards.filter(here)) o += `<path d="M${X(p.x) + m} ${Y(p.y) + 1}l6 6l-6 6l-6 -6z" fill="#d0342c">${tip(t('Combat', 'Fight', 'Combate'))}</path>`;
			for (const p of S.doors.filter(here)) o += `<g>${tip(t(`Porte : clé ${p.key}`, `Door: key ${p.key}`, `Puerta: llave ${p.key}`))}<rect x="${X(p.x) - 1}" y="${Y(p.y) - 1}" width="16" height="16" rx="2" fill="${kc(p.key)}" stroke="#14231c" stroke-width="2"/>${tx(X(p.x) + m, Y(p.y) + m, '' + p.key, '#14110a')}</g>`;
			for (const i of S.items.filter(here)) { const cx = X(i.x) + m, cy = Y(i.y) + m;
				if (i.kind === 'IGold') o += `<circle cx="${cx}" cy="${cy}" r="5" fill="#f2c230" stroke="#7a5a05" stroke-width="1.5">${tip(t('Or', 'Gold', 'Oro'))}</circle>`;
				else if (i.kind === 'IHeal') o += `<path d="M${cx - 2} ${cy - 6}h4v4h4v4h-4v4h-4v-4h-4v-4h4z" fill="#1c9c4a" stroke="#fff">${tip(t('Zone de soin', 'Healing zone', 'Zona de curación'))}</path>`;
				else if (i.kind === 'IKey') o += `<g>${tip(t(`Clé ${i.value}`, `Key ${i.value}`, `Llave ${i.value}`))}<circle cx="${cx}" cy="${cy}" r="10" fill="${kc(i.value)}" stroke="#fff" stroke-width="2.5"/>${tx(cx, cy, '' + i.value, '#14110a', 13)}</g>`;
				else { const k = S.scenarios[i.value].kind.type; const rw = S.rewards.indexOf(i.value); o += k === 'monsters' ? `<path d="M${cx} ${cy - 9}l9 9l-9 9l-9 -9z" fill="#7d1410" stroke="#fff">${tip(t('Combat imposé', 'Scripted fight', 'Combate obligatorio'))}</path>` : k === 'block' ? `<rect x="${cx - 7}" y="${cy - 7}" width="14" height="14" fill="#14231c">${tip(t('Passage bloqué', 'Blocked passage', 'Paso bloqueado'))}</rect>` : rw >= 0 ? `<g>${tip(t('Récompense', 'Reward', 'Recompensa'))}<rect x="${cx - 10}" y="${cy - 9}" width="20" height="18" rx="4" fill="#ff6a2b" stroke="#fff" stroke-width="2.5"/>${tx(cx, cy, 'R' + (rw + 1), '#1b0b03', 11)}</g>` : `<g>${tip('Note')}<rect x="${cx - 6}" y="${cy - 7}" width="12" height="14" rx="2" fill="#fff" stroke="#14231c"/>${tx(cx, cy, 'i', '#14231c', 11)}</g>`; } }
			for (const s of S.stairs) for (const [p, d] of [[s.a, '↓'], [s.b, '↑']] as [Pt, string][]) if (here(p)) o += `<g>${tip(t('Escalier ', 'Stairs ', 'Escalera ') + s.name)}<rect x="${X(p.x) + m - 12}" y="${Y(p.y) + m - 8}" width="24" height="16" rx="8" fill="#14231c" stroke="#fff" stroke-width="1.5"/>${tx(X(p.x) + m, Y(p.y) + m, s.name + d, '#fff', 11)}</g>`;
			for (const [p, w, c] of [[S.map.start, t('Entrée', 'Entrance', 'Entrada'), '#0f7a4d'], [S.map.exit, t('Sortie', 'Exit', 'Salida'), '#0b5fa5']] as [Pt, string, string][]) if (here(p)) { const bw = 58, bh = 17, px = X(p.x) + m, py = Y(p.y) + m; const busy = [...S.guards, ...S.doors, ...S.items, ...S.stairs.flatMap(z => [z.a, z.b])].filter(here).map(q => [X(q.x) + m, Y(q.y) + m]);
				// Put the label where it hides nothing
				const spots = [10, 24, 38, 52].flatMap(k => [[px - bw / 2, py + k], [px - bw / 2, py - k - bh], [px + k, py - bh / 2], [px - k - bw, py - bh / 2], [px + k, py + k], [px - k - bw, py + k], [px + k, py - k - bh], [px - k - bw, py - k - bh]]);
				const fits = ([ax, ay]: number[]) => ax > 0 && ay > 0 && ax + bw < W && ay + bh < H; const hits = ([ax, ay]: number[]) => busy.filter(([qx, qy]) => qx > ax - 10 && qx < ax + bw + 10 && qy > ay - 10 && qy < ay + bh + 10).length;
				const best = spots.filter(fits).sort((u, v) => hits(u) - hits(v))[0]; if (hits(best)) warnings.push(`Label "${w}" hides something in ${label}`);
				o += `<path d="M${px} ${py}L${best[0] + bw / 2} ${best[1] + bh / 2}" stroke="${c}" stroke-width="2"/><circle cx="${px}" cy="${py}" r="6" fill="${c}" stroke="#fff" stroke-width="2"/><rect x="${best[0]}" y="${best[1]}" width="${bw}" height="${bh}" rx="4" fill="${c}"/>${tx(best[0] + bw / 2, best[1] + bh / 2, w, '#fff', 12)}`; }
			const rt = S.routes.map(r => { let d = ''; for (const L of r.legs) { let pen = false; for (const p of L.path) { if (p.l !== l) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${X(p.x) + m} ${Y(p.y) + m}`; pen = true; } } return d ? `<path class="rt" data-r="${r.id}" d="${d}"/>` : ''; }).join('');
			return `<figure><figcaption>${label}</figcaption><div class="scroll plan"><svg viewBox="0 0 ${W} ${H}" style="min-width:${Math.round(Math.min(W, W * 0.72))}px;max-width:${Math.round(W * 1.15)}px" role="img" aria-label="${esc(label)}"><path d="${f}" fill="#e9dfc6"/>${rt}<g text-anchor="middle" font-weight="800">${o}</g></svg></div></figure>`;
		};
		const rwName = (S: Stage, v: number, short = false) => { const k = S.scenarios[v].kind; if (k.type === 'collection') return short ? rname(k.key) : L.reward(up, k.key); const i = itemOf(k.key); return `${k.count} × ${i ? (short ? iname(i) : L.item(up, i)) : esc(k.key)}`; };
		const RG = [
			t('Déplacez-vous case par case. Chaque losange rouge est un combat à gagner pour passer.', 'You move square by square. Each red diamond is a fight you must win to get past.', 'Te mueves casilla a casilla. Cada rombo rojo es un combate que hay que ganar para pasar.'),
			t('Il faut une action disponible pour chaque Dinoz du groupe. Un combat en consomme une par Dinoz : prévoyez des Potions d’Irma.', 'Every Dinoz in the group needs an available action. A fight uses one per Dinoz, so bring Irma’s potions.', 'Cada Dinoz del grupo necesita una acción disponible. Un combate gasta una por Dinoz: lleva pociones de Irma.'),
			t('Une clé ouvre toutes les portes de sa couleur et de son numéro, et ne s’use pas. Son nom en jeu change selon le Dinoz qui mène le groupe, mais pas sa couleur.', 'A key opens every door of its colour and number and is never used up. Its in-game name depends on the leading Dinoz, but its colour does not.', 'Una llave abre todas las puertas de su color y número, y no se gasta. Su nombre en el juego depende del Dinoz líder, pero su color no.'),
			t('Zone de soin : vous pouvez y utiliser vos objets de soin. Elle disparaît dès que vous la quittez.', 'Healing zone: you can use your healing items there. It vanishes as soon as you leave it.', 'Zona de curación: allí puedes usar tus objetos de curación. Desaparece en cuanto la abandonas.'),
			t('En sortant par l’entrée ou la sortie, la progression est gardée pour le Dinoz qui menait le groupe : clés, portes et combats gagnés.', 'If you leave by the entrance or the exit, progress is kept for the leading Dinoz: keys, doors and fights won.', 'Si sales por la entrada o la salida, el Dinoz líder conserva su progreso: llaves, puertas y combates ganados.'),
			t('L’or vient d’une réserve commune à tous les joueurs : plus elle est entamée, moins chaque tas rapporte.', 'Gold comes from a reserve shared by all players: the more has been taken, the less each pile gives.', 'El oro sale de una reserva común a todos los jugadores: cuanto más se ha sacado, menos da cada montón.')
		];
		page('dungeons/index', t('Donjons et labyrinthes', 'Dungeons and mazes', 'Mazmorras y laberintos'), t('Tous les plans, étage par étage, avec les clés, les trésors et un itinéraire conseillé.', 'Every map, floor by floor, with keys, treasures and a suggested route.', 'Todos los planos, piso por piso, con llaves, tesoros y una ruta recomendada.'), `${dCards(up)}<h2>${t('Comment ça marche', 'How it works', 'Cómo funciona')}</h2><ul>${RG.map(x => `<li>${x}</li>`).join('')}</ul>`);
		const dot = (c: string, s: string, r = '50%') => `<span class="k"><i style="background:${c};border-radius:${r}"></i>${s}</span>`;
		const LG = `<p class="legend">${dot('#d0342c', t('Combat', 'Fight', 'Combate'), '2px')}${dot('#8fbf2f', t('Clé (rond numéroté)', 'Key (numbered circle)', 'Llave (círculo numerado)'))}${dot('#8fbf2f', t('Porte (carré, même numéro)', 'Door (square, same number)', 'Puerta (cuadrado, mismo número)'), '2px')}${dot('#ff6a2b', t('Récompense (R1, R2…)', 'Reward (R1, R2…)', 'Recompensa (R1, R2…)'), '3px')}${dot('#f2c230', t('Or', 'Gold', 'Oro'))}${dot('#1c9c4a', t('Zone de soin', 'Healing zone', 'Zona de curación'), '2px')}${dot('#14231c', t('Escalier (A↓ mène à A↑)', 'Stairs (A↓ leads to A↑)', 'Escalera (A↓ lleva a A↑)'), '99px')}</p>`;
		for (const d of DUNGEONS) {
			const df = DN(d.id), pid = g.placeByKey.get(d.def.enter.place).placeId, xid = g.placeByKey.get(d.def.exit.place).placeId; search.push([df.name, t('Donjon', 'Dungeon', 'Mazmorra'), `dungeons/${d.id}.html`]);
			const mons = [...new Map((d.def.monsters as string[]).map(k => g.monsterByKey[k]).filter(Boolean).map((m: any) => [m.name, m])).values()]; const multi = d.stages.length > 1;
			page(`dungeons/${d.id}`, df.name, `${L.place(up, pid)} · ${esc(zone(g.placeById.get(pid).map))}`, `${d.open ? '' : `<div class="note"><p>${soon} ${t('Ces plans sont déjà dans le code du jeu, mais peuvent encore changer.', 'These maps are already in the game’s code, but may still change.', 'Estos planos ya están en el código del juego, pero aún pueden cambiar.')}</p></div>`}<blockquote>${rich(df.enter.text, up)}</blockquote>
<dl class="meta"><dt>${t('Entrée', 'Entrance', 'Entrada')}</dt><dd>${L.place(up, pid)}</dd><dt>${t('Sortie', 'Exit', 'Salida')}</dt><dd>${L.place(up, xid)}</dd><dt>${t('Plans', 'Maps', 'Planos')}</dt><dd>${d.stages.reduce((a, s) => a + s.map.levels.length, 0)}${multi ? t(` (${d.stages.length} parties)`, ` (${d.stages.length} parts)`, ` (${d.stages.length} partes)`) : ''}</dd><dt>${t('Monstres', 'Monsters', 'Monstruos')}</dt><dd>${mons.map(m => `${L.monster(up, m)} (${t('niv.', 'lvl', 'niv.')} ${(m as any).level})`).join(', ')}</dd><dt>${t('Réserve d’or commune', 'Shared gold reserve', 'Reserva común de oro')}</dt><dd>${nf.format(d.def.gold)}</dd></dl>
<p><a href="index.html">${t('Règles des donjons', 'Dungeon rules', 'Reglas de las mazmorras')}</a></p>${LG}${d.stages.map((S, si) => {
				const pre = multi ? t(`Partie ${si + 1}`, `Part ${si + 1}`, `Parte ${si + 1}`) : t('Plans', 'Maps', 'Planos'); const one = S.map.levels.length === 1; const txts = g.dungeons[lang].find(x => x.id === d.id)!.stages[si].scenarios;
				const lab = (r: any) => (r.id === 'all' ? t('Toutes les récompenses, puis la sortie', 'All rewards, then the exit', 'Todas las recompensas y la salida') : r.id === 'exit' ? t('Sortie directe', 'Straight to the exit', 'Directo a la salida') : `R${S.rewards.indexOf(r.reward) + 1} : ${rwName(S, r.reward, true)}`);
				const step = (L2: any) => { const p = L2.path.at(-1), st: string[] = []; L2.path.forEach((c: Pt, i: number) => { const b = L2.path[i - 1]; if (b && b.l !== c.l) st.push(S.stairs.find(s => s.a.x === c.x && s.a.y === c.y && s.a.l === Math.min(b.l, c.l))!.name); }); const what = L2.key !== undefined ? `${kimg(L2.key)} <b>${t('clé', 'key', 'llave')} ${L2.key}</b>` : L2.exit ? `<b>${t('sortie', 'exit', 'salida')}</b>` : `<b>${S.rewards.includes(L2.reward) ? `R${S.rewards.indexOf(L2.reward) + 1}, ${rwName(S, L2.reward)}` : t('combat imposé', 'scripted fight', 'combate obligatorio')}</b>`; return `<li>${fl(st.length ? t(`escaliers ${st.join(', ')}, puis `, `stairs ${st.join(', ')}, then `, `escaleras ${st.join(', ')}, luego `) : t('aller à : ', 'go to: ', 'ir a: '))}${what}${one ? '' : ` (${lv(p.l + 1).toLowerCase()})`} – ${L2.fights} ${L2.fights > 1 ? t('combats', 'fights', 'combates') : t('combat', L2.fights ? 'fight' : 'fights', L2.fights ? 'combate' : 'combates')}</li>`; };
				return `<section class="stage" id="p${si + 1}"><h2>${pre}</h2>${S.rewards.length ? `<ul>${S.rewards.map((v, i) => `<li><b>R${i + 1}</b> – ${rwName(S, v)}${one ? '' : `, ${lv(S.items.find(x => x.kind === 'IScenario' && x.value === v)!.l + 1).toLowerCase()}`}</li>`).join('')}</ul>` : ''}<details class="sol"><summary>${one ? t('Voir le plan', 'Show the map', 'Ver el plano') : t(`Voir les ${S.map.levels.length} plans`, `Show the ${S.map.levels.length} maps`, `Ver los ${S.map.levels.length} planos`)}</summary><div>${S.routes.length ? `<fieldset class="routes"><legend>${t('Tracer un itinéraire conseillé', 'Draw a suggested route', 'Trazar una ruta recomendada')}</legend>${[`<button type="button" class="btn" data-r="" aria-pressed="true">${t('Aucun', 'None', 'Ninguna')}</button>`, ...S.routes.map(r => `<button type="button" class="btn" data-r="${r.id}" aria-pressed="false">${esc(lab(r))} (${r.fights} ${t('combats', 'fights', 'combates')})</button>`)].join('')}</fieldset>${S.routes.map(r => `<div class="rs" data-r="${r.id}" hidden><ol class="steps">${r.legs.map(step).join('')}</ol></div>`).join('')}` : ''}${S.map.levels.map((_: any, l: number) => drawLevel(S, l, one ? pre : lv(l + 1))).join('')}${txts.some((x: any) => x.text) ? `<details><summary>${t('Textes trouvés en chemin', 'Texts found along the way', 'Textos hallados por el camino')}</summary><div>${txts.filter((x: any) => x.text).map((x: any) => `<blockquote>${rich(x.text, up)}</blockquote>`).join('')}</div></details>` : ''}</div></details></section>`;
			}).join('')}${d.open ? `<p>${t('L’itinéraire cherche à limiter les combats. Il a été rejoué pas à pas avec les règles de déplacement du jeu, mais il n’est pas garanti comme le plus court.', 'The route aims to keep fights low. It was replayed step by step with the game’s own movement rules, but is not guaranteed to be the shortest.', 'La ruta intenta limitar los combates. Se ha reproducido paso a paso con las reglas de movimiento del juego, pero no se garantiza que sea la más corta.')}</p>` : ''}`, { crumb: ['index.html', t('Donjons', 'Dungeons', 'Mazmorras')] });
		}
	}

	// ===== Places =====
	const zones = Object.keys(zoneNames).filter(z => !['all', 'nowhere'].includes(z));
	const mapSize: Record<string, [number, number]> = { zone_roydin: [450, 450], zone_tchaud: [350, 420], zone_ileatl: [650, 350], zone_dnwest2: [450, 550], zone_jungle: [450, 400], zone_magnet: [1000, 500], zone_atdark: [650, 350], zone_monisl: [398, 280], zone_nimbao: [640, 512], zone_caush: [850, 595] };
	const zmap = (z: string, up: string) => { const [w, h] = mapSize[z]; const seen = new Set<number>(); const pts = g.mapPos.filter(m => m.zone === z && g.reach.places.has(m.id) && !g.placeById.get(m.id)?.gotoPlaceId && !seen.has(m.id) && seen.add(m.id)); return `<div class="map" style="max-width:${Math.max(w, 560)}px">${img(up, 'map/map/' + z, '', zone(z))}${pts.map(m => `<a${m.id === 5 ? ' class="up"' : ''} href="${up}${lang}/places.html#p${m.id}" style="left:${(((m.x + 8.5) / w) * 100).toFixed(1)}%;top:${(((m.y + 8.5) / h) * 100).toFixed(1)}%" aria-label="${esc(pname(m.id))}"><span>${esc(pname(m.id))}</span></a>`).join('')}</div>`; };
	const gname = (x: any) => name(`gather.action.${x.action}`, x.action);
	const regular = g.monsters.filter(m => m.zones.length && m.odds > 0);
	const monstersAt = (p: any) => [...new Map(regular.filter(m => !m.events?.length && (m.zones.includes(p.map)) && (!m.places || m.places.includes(p.placeId))).map(m => [m.name, m])).values()];
	{
		const up = '../'; const real = (p: any) => !p.gotoPlaceId && p.placeId !== 0 && ![996, 997, 999, 118].includes(p.placeId);
		const openZ = zones.filter(z => g.places.some(p => p.map === z && g.reach.places.has(p.placeId) && real(p)));
		page('places', t('Lieux', 'Places', 'Lugares'), t('Toutes les zones accessibles aujourd’hui, avec les passages et ce qu’on y trouve.', 'Every area reachable today, with its paths and what you find there.', 'Todas las zonas accesibles hoy, con sus caminos y lo que hay en ellas.'), openZ.map(z => `<section id="${z}"><h2>${esc(zone(z))}</h2>${zmap(z, up)}<br>
<div class="scroll"><table class="stack"><thead><tr><th>${t('Lieu', 'Place', 'Lugar')}</th><th>${t('Passages', 'Paths', 'Caminos')}</th><th>${t('Sur place', 'What’s there', 'Qué hay')}</th></tr></thead><tbody>${g.places.filter(p => p.map === z && real(p) && g.reach.places.has(p.placeId)).map(p => {
			search.push([pname(p.placeId), t('Lieu', 'Place', 'Lugar'), `places.html#p${p.placeId}`]);
			const mv = p.moves.filter((m: any) => g.placeById.get(m.target) && !g.placeById.get(m.target).name.startsWith('goto')).map((m: any) => { const T = g.placeById.get(m.target), op = g.reach.places.has(m.target); const real = T.gotoPlaceId ?? T.placeId; return { op, h: `${L.place(up, real)}${T.gotoPlaceId && raw(lang, 'place.name.' + T.name) ? ` <small>(« ${esc(pname(m.target))} »)</small>` : ''}${m.condition ? ` <small>– ${cond(m.condition, up)}</small>` : ''}` }; });
			const js = (d: any) => /"type":"(scenario|event|utime|time)"/.test(JSON.stringify(d.cond ?? '')); const at = g.dialogs.filter(d => d.place === p.placeId && g.reach.dialogs.has(d.id)); const nn = (a: any[]) => [...new Set(a.map(d => name(d.name, '')))].filter(n => n && !n.includes('(')); const npc = nn(at.filter(d => !js(d))), npc2 = nn(at.filter(js)).filter(n => !npc.includes(n));
			const sh = g.shops.filter(s => s.placeId === p.placeId && g.shopOpen(s)), ga = g.gathers.filter(x => p.gathers?.includes(x.type) && !['xmas', 'anniv', 'party', 'daily', 'labo'].includes(x.action)), dg = g.dungeons[lang].filter(d => g.placeByKey.get(d.enter.place)?.placeId === p.placeId && g.dungeonOpen(d.id));
			const L2 = [npc.length ? `<b>${t('Personnages', 'Characters', 'Personajes')} :</b> ${npc.map(esc).join(', ')}` : '', npc2.length ? `<b>${t('Selon la quête ou la date', 'Depending on quest or date', 'Según la misión o la fecha')} :</b> ${npc2.map(esc).join(', ')}` : '', sh.length ? `<b>${t('Boutique', 'Shop', 'Tienda')} :</b> ${sh.map(s => `<a href="shops.html#shop${s.shopId}">${esc(shopName(s))}</a>`).join(', ')}` : '', dg.length ? `<b>${t('Donjon', 'Dungeon', 'Mazmorra')} :</b> ${dg.map(d => `<a href="dungeons/${d.id}.html">${esc(d.name)}</a>`).join(', ')}` : '', ga.length ? `<b>${t('Collecte', 'Gathering', 'Recolección')} :</b> ${[...new Set(ga.map(gname))].map(esc).join(', ')}` : ''].filter(Boolean);
			if (p.placeId === 29) L2.push(`<b>${t('Marais', 'Swamp', 'Pantano')} :</b> ${g.swampBlock ? t('jeudi et samedi, on ne peut pas en sortir', 'on Thursday and Saturday you cannot leave', 'los jueves y sábados no se puede salir') : ''}${g.swampFog ? t(' ; mercredi et dimanche, aucun combat', '; on Wednesday and Sunday there are no fights', '; los miércoles y domingos no hay combates') : ''}`);
			return `<tr id="p${p.placeId}"><td><b>${esc(pname(p.placeId))}</b></td><td>${mv.filter((m: any) => m.op).map((m: any) => m.h).join('<br>') || '–'}</td><td>${L2.join('<br>') || '–'}</td></tr>`;
		}).join('')}</tbody></table></div><p><b>${t('Monstres', 'Monsters', 'Monstruos')} :</b> ${[...new Map(g.places.filter(p => p.map === z && g.reach.places.has(p.placeId)).flatMap(monstersAt).map(m => [m.name, m])).values()].map(m => L.monster(up, m)).join(', ') || '–'}</p></section>`).join(''));
	}

	// ===== Bestiary =====
	const elems = (e: any, up: string) => EL.slice(1, 6).filter(k => e?.[k]).map(k => `${img(up, 'elements/elem_' + k, 'el', raw(lang, 'element.' + k)?.replace(/\*|Element |Elemento |Élément /g, '').trim() ?? k)} ${e[k]}`).join(' ') || '–';
	{
		const up = '../'; const uniq = new Map<string, any>();
		for (const m of [...g.monsters, ...g.bosses]) { const k = [m.name, m.level, m.hp, JSON.stringify(m.elements), !!m.boss].join('|'); const o = uniq.get(k); if (o) { o.zones = [...new Set([...o.zones, ...m.zones])]; o.ids.push(m.id); } else uniq.set(k, { ...m, ids: [m.id] }); }
		const used2 = new Set<string>();
		const rows = [...uniq.values()].sort((a, b) => a.level - b.level || a.hp - b.hp).map(m => {
			const fi = m.ids.flatMap((i: string) => g.foughtIn.get(i) ?? []); const places = m.places ? m.places.filter((p: number) => p) : [];
			const real = m.zones.filter((z: string) => z !== 'nowhere'); const wild = !m.boss && real.length > 0 && m.odds > 0;
			const openW = wild && (places.length ? places.some((p: number) => g.reach.places.has(p)) : real.some((z: string) => z === 'all' || g.places.some(p => p.map === z && g.reach.places.has(p.placeId))));
			const openF = fi.some((f: any) => f.kind === 'tower' || (f.kind === 'mission' ? g.reach.missions.has(f.ref.key) : g.reach.dialogs.has(f.ref.id)));
			const where = [wild ? (places.length ? places.map((p: number) => L.place(up, p)).join(', ') : real.map((z: string) => esc(zone(z))).join(', ')) : '', m.events?.length ? `<span class="tag">${m.events.map((e: string) => esc(tt(events[e] as T))).join(', ')}</span>` : '', ...fi.map((f: any) => (f.kind === 'tower' ? `<a href="quests/steppes.html">${t('Gardien de la Tour Sombre', 'Dark Tower guardian', 'Guardián de la Torre Oscura')}</a>` : f.kind === 'mission' ? t('Mission ', 'Mission ', 'Misión ') + L.mission(up, f.ref.key) : `${esc(name(f.ref.name, ''))}, ${L.place(up, f.ref.place)}`))].filter(Boolean);
			const state = openW || openF ? 'open' : where.length ? 'soon' : 'unknown';
			const id = used2.has(m.name) ? '' : ` id="b-${m.name}"`; if (id) { used2.add(m.name); search.push([mname(m), m.boss ? 'Boss' : t('Monstre', 'Monster', 'Monstruo'), `bestiary.html#b-${m.name}`]); }
			const sk = [...new Set((m.skills ?? []) as number[])].map(s => g.skillById.get(s)).filter((s: any) => s?.tree).map((s: any) => L.skill(up, s)).join(', ');
			return `<tr${id} data-z="${[...m.zones].join(' ')}" data-k="${m.boss ? 'boss' : 'mob'}" data-s="${state}"><td>${esc(mname(m))}${m.boss ? ' <span class="tag">Boss</span>' : ''}</td><td class="n">${m.level}</td><td class="n">${nf.format(m.hp)}</td><td>${elems(m.elements, up)}</td><td>${where.join('<br>') || t('Non repéré', 'Not found', 'No localizado')}${state === 'soon' ? ' ' + soon : ''}</td><td>${sk}</td><td>${m.canBeCaptured ? t('Oui', 'Yes', 'Sí') : t('Non', 'No', 'No')}</td></tr>`;
		});
		const th = (s: string) => `<th><button>${s}</button></th>`;
		page('bestiary', t('Bestiaire', 'Bestiary', 'Bestiario'), t('Niveau, points de vie, éléments et lieux de chaque monstre.', 'Level, hit points, elements and location of every monster.', 'Nivel, puntos de vida, elementos y lugares de cada monstruo.'), `<div class="filter" data-for="tb"><label>${t('Nom, lieu ou compétence', 'Name, place or skill', 'Nombre, lugar o habilidad')}<input type="search" id="bq"></label><label>${t('Zone', 'Area', 'Zona')}<select name="z" id="bz"><option value="">${t('Toutes', 'All', 'Todas')}</option>${zones.map(z => `<option value="${z}">${esc(zone(z))}</option>`).join('')}</select></label><label>Type<select name="k" id="bk"><option value="">${t('Tous', 'All', 'Todos')}</option><option value="mob">${t('Monstres', 'Monsters', 'Monstruos')}</option><option value="boss">Boss</option></select></label><label>${t('Accès', 'Access', 'Acceso')}<select name="s" id="bs"><option value="">${t('Tous', 'All', 'Todos')}</option><option value="open" selected>${t('Rencontrable aujourd’hui', 'Can be met today', 'Se puede encontrar hoy')}</option><option value="soon">${t('Pas encore accessible', 'Not reachable yet', 'Aún no accesible')}</option><option value="unknown">${t('Lieu non repéré', 'Location not found', 'Lugar no localizado')}</option></select></label></div><p class="count"></p>
<div class="scroll"><table class="stack" id="tb"><thead><tr>${th(t('Nom', 'Name', 'Nombre'))}${th(t('Niveau', 'Level', 'Nivel'))}${th(t('PV', 'HP', 'PV'))}<th>${t('Éléments', 'Elements', 'Elementos')}</th><th>${t('Où', 'Where', 'Dónde')}</th><th>${t('Compétences', 'Skills', 'Habilidades')}</th><th>Capture</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`.replace('<th>Capture</th>', `<th>${t('Capturable', 'Capturable', 'Capturable')}</th>`));
	}

	// ===== Skills =====
	const FC = ['MIN_HP', 'MAX_HP', 'FULL_HP', 'LOST_HP_0', 'LOST_HP_1', 'LOST_HP_2', 'ALIVE', 'ESCAPED', 'INVOCATION', 'STATUS', 'BAD_STATUS', 'GOOD_STATUS', 'TEAM_STATUS', 'OPPONENT_STATUS', 'HYPERVENTILATION', 'MAINS_COLLANTES', 'HYPNOSIS', 'CAN_HIT_FLYING', 'ENVIRONMENT', 'MIN_ALLIES', 'MIN_OPPONENTS', 'MIN_ELEMENTS', 'ITEM_USED', 'MIN_SPEED'];
	const fcond = (c: any): string => {
		if (!c) return '';
		if (c.AND) return c.AND.map(fcond).join(t(' et ', ' and ', ' y ')); if (c.OR) return '(' + c.OR.map(fcond).join(t(' ou ', ' or ', ' o ')) + ')'; if (c.NOT) return t('sauf si : ', 'unless: ', 'salvo si: ') + fcond(c.NOT);
		return Object.entries(c).map(([k, v]: any) => { switch (FC[+k]) {
			case 'MIN_HP': return t(`au moins ${v} PV`, `at least ${v} HP`, `al menos ${v} PV`); case 'MAX_HP': return t(`${v} PV au plus`, `${v} HP at most`, `${v} PV como máximo`); case 'FULL_HP': return t('PV intacts', 'HP intact', 'PV intactos'); case 'LOST_HP_0': return t(`au moins ${v} PV perdus`, `at least ${v} HP lost`, `al menos ${v} PV perdidos`);
			case 'LOST_HP_1': case 'LOST_HP_2': return t('tirage lié aux PV perdus', 'roll based on HP lost', 'tirada según los PV perdidos'); case 'INVOCATION': return t('invocation disponible', 'invocation available', 'invocación disponible'); case 'BAD_STATUS': return t('avoir un statut négatif', 'have a negative status', 'tener un estado negativo'); case 'GOOD_STATUS': return t('avoir un statut positif', 'have a positive status', 'tener un estado positivo');
			case 'ENVIRONMENT': return t('environnement utilisable', 'environment usable', 'entorno utilizable'); case 'MIN_ALLIES': return t(`au moins ${v[1]} allié(s)`, `at least ${v[1]} ally/allies`, `al menos ${v[1]} aliado(s)`); case 'MIN_OPPONENTS': return t(`au moins ${v[1]} adversaire(s)`, `at least ${v[1]} opponent(s)`, `al menos ${v[1]} adversario(s)`); case 'MIN_ELEMENTS': return t(`au moins ${v} éléments dans la roue`, `at least ${v} elements in the wheel`, `al menos ${v} elementos en la rueda`);
			case 'CAN_HIT_FLYING': return t('pouvoir toucher les volants', 'able to hit flyers', 'poder golpear a los voladores'); case 'HYPERVENTILATION': case 'MAINS_COLLANTES': case 'HYPNOSIS': return t('cible valable', 'valid target', 'objetivo válido');
			default: return t('statut de combat précis', 'a specific combat status', 'un estado de combate concreto'); } }).join(', ');
	};
	const TYPE: Record<string, T> = { A: ['Attaque', 'Attack', 'Ataque'], E: ['Événement', 'Event', 'Evento'], I: ['Invocation', 'Invocation', 'Invocación'], P: ['Passive', 'Passive', 'Pasiva'], S: ['Spéciale', 'Special', 'Especial'], C: ['Collecte (C)', 'Gathering (C)', 'Recolección (C)'], U: ['Unique (U)', 'Unique (U)', 'Única (U)'] };
	const elName = (n: number) => t(...(({ 1: ['Feu', 'Fire', 'Fuego'], 2: ['Bois', 'Wood', 'Madera'], 3: ['Eau', 'Water', 'Agua'], 4: ['Foudre', 'Lightning', 'Rayo'], 5: ['Air', 'Air', 'Aire'], 6: ['Vide', 'Void', 'Vacío'] } as any)[n] as T));
	const raceById = new Map(g.races.map(r => [r.raceId, r]));
	{
		const up = '../'; const list = g.skills.filter(s => s.tree);
		const rows = list.map(s => { search.push([sname(s), t('Compétence', 'Skill', 'Habilidad'), `skills.html#k-${s.name}`]);
			const els = [...new Set((s.element ?? []) as number[])]; const from = (s.unlockedFrom ?? []).map((i: number) => g.skillById.get(i)).filter(Boolean);
			const cats = [s.type === 'I' ? 'inv' : '', els.length > 1 ? 'dbl' : '', s.isSphereSkill ? 'sph' : '', s.tree === 'Ether' ? 'eth' : '', s.raceId?.length ? 'race' : ''].filter(Boolean);
			const rc = (s.raceId ?? []).map((r: number) => raceById.get(r)).filter(Boolean).map((r: any) => esc(name('race.name.' + r.name, r.name)));
			return `<tr id="k-${s.name}" data-e="${els.map(e => 'e' + e).join(' ')}" data-t="${s.type}" data-c="${cats.join(' ')}"><td>${esc(sname(s))}<br>${els.map(e => img(up, 'elements/elem_' + EL[e], 'el', elName(e))).join(' ')}${s.isSphereSkill ? ` <span class="tag">${t('Sphère', 'Sphere', 'Esfera')}</span>` : ''}${s.tree === 'Ether' ? ` <span class="tag">${t('Éther', 'Ether', 'Éter')}</span>` : ''}</td><td>${tt(TYPE[s.type])}</td><td>${rich(raw(lang, 'skill.description.' + s.name) ?? '', up)}</td><td class="n">${s.probability != null ? s.probability + ' %' : ''}</td><td class="n">${s.priority ?? ''}</td><td class="n">${s.energy || ''}</td><td>${s.activatable ? t('Oui', 'Yes', 'Sí') : ''}</td><td>${fcond(s.fightCondition)}</td><td>${[from.map((f: any) => L.skill(up, f)).join(' + '), rc.length ? `${t('Race', 'Breed', 'Raza')} : ${rc.join(', ')}` : ''].filter(Boolean).join('<br>')}</td></tr>`; });
		const b = (x: string) => `<th><button>${x}</button></th>`;
		page('skills', t('Compétences', 'Skills', 'Habilidades'), t(`Les ${list.length} compétences des Dinoz. Filtrez par élément ou par type, triez en cliquant sur une colonne.`, `All ${list.length} Dinoz skills. Filter by element or type, click a column to sort.`, `Las ${list.length} habilidades de los Dinoz. Filtra por elemento o tipo y ordena pulsando una columna.`), `<p>${t('Pour comprendre la probabilité et la priorité, lisez', 'To understand probability and priority, read', 'Para entender la probabilidad y la prioridad, lee')} <a href="fight.html">${t('la page Combat', 'the Combat page', 'la página Combate')}</a>.</p><div class="filter" data-for="ts"><label>${t('Nom ou effet', 'Name or effect', 'Nombre o efecto')}<input type="search" id="sq"></label><label>${t('Élément', 'Element', 'Elemento')}<select name="e" id="se"><option value="">${t('Tous', 'All', 'Todos')}</option>${[1, 2, 3, 4, 5, 6].map(e => `<option value="e${e}">${elName(e)}</option>`).join('')}</select></label><label>Type<select name="t" id="st"><option value="">${t('Tous', 'All', 'Todos')}</option>${Object.keys(TYPE).map(k => `<option value="${k}">${tt(TYPE[k])}</option>`).join('')}</select></label><label>${t('Catégorie', 'Category', 'Categoría')}<select name="c" id="sc"><option value="">${t('Toutes', 'All', 'Todas')}</option><option value="dbl">${t('Doubles éléments', 'Double element', 'Doble elemento')}</option><option value="inv">${t('Invocations', 'Invocations', 'Invocaciones')}</option><option value="sph">${t('Sphères', 'Spheres', 'Esferas')}</option><option value="eth">${t('Éther', 'Ether', 'Éter')}</option><option value="race">${t('Raciales', 'Racial', 'Raciales')}</option></select></label></div><p class="count"></p>
<div class="scroll"><table class="stack" id="ts"><thead><tr>${b(t('Compétence', 'Skill', 'Habilidad'))}<th>Type</th><th>${t('Effet', 'Effect', 'Efecto')}</th>${b(t('Probabilité', 'Probability', 'Probabilidad'))}${b(t('Priorité', 'Priority', 'Prioridad'))}${b(t('Énergie', 'Energy', 'Energía'))}<th>${t('Désactivable', 'Can be turned off', 'Desactivable')}</th><th>${t('Condition', 'Condition', 'Condición')}</th><th>${t('Débloquée par', 'Unlocked by', 'Desbloqueada por')}</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`.replaceAll('<th>Type</th>', `<th>${t('Type', 'Type', 'Tipo')}</th>`).replaceAll('<label>Type<', `<label>${t('Type', 'Type', 'Tipo')}<`));
	}

	// ===== Fight =====
	{
		const up = '../'; const sk = (n: string) => L.skill(up, g.skills.find(s => s.name === n)); const k = (n: string) => g.skills.find(s => s.name === n);
		const X = [['Berserk', t('double les assauts, mais retire toutes les compétences et tous les objets du Dinoz jusqu’à la fin du combat', 'doubles assaults, but removes all of the Dinoz’s skills and items until the fight ends', 'duplica los asaltos, pero quita al Dinoz todas sus habilidades y objetos hasta el final del combate')], ['Sieste', t('rend 1 à 20 PV et endort le Dinoz, même s’il est en pleine forme', 'restores 1 to 20 HP and puts the Dinoz to sleep, even at full health', 'recupera de 1 a 20 PV y duerme al Dinoz, aunque esté en plena forma')], ['Kamikaze', t('frappe fort, puis coûte la moitié des PV restants', 'hits hard, then costs half of the remaining HP', 'golpea fuerte y luego cuesta la mitad de los PV restantes')], ['Detonation', t('coûte 5 PV et 60 d’énergie pour gagner en initiative', 'costs 5 HP and 60 energy to gain initiative', 'cuesta 5 PV y 60 de energía para ganar iniciativa')]].filter(x => k(x[0]));
		page('fight', t('Comprendre le combat', 'Understanding combat', 'Entender el combate'), t('Comment les compétences se déclenchent, et lesquelles couper.', 'How skills trigger, and which ones to turn off.', 'Cómo se activan las habilidades y cuáles desactivar.'), `${staleNote('fight')}<h2 style="margin-top:0">${t('Le tour d’un Dinoz', 'A Dinoz’s turn', 'El turno de un Dinoz')}</h2><ol class="steps">
<li>${t('Sous 5 points d’énergie, il est fatigué et passe son tour.', 'Below 5 energy, it is tired and skips its turn.', 'Con menos de 5 de energía, está cansado y pierde el turno.')}</li>
<li>${t('Le jeu tire au sort un <b>événement</b> : une compétence E ou un objet. Un seul par tour, et le tour continue.', 'The game rolls for an <b>event</b>: an E skill or an item. One at most per turn, and the turn goes on.', 'El juego sortea un <b>evento</b>: una habilidad E o un objeto. Uno como máximo por turno, y el turno continúa.')}</li>
<li>${t('Il tire ensuite une <b>attaque spéciale ou une invocation</b>. Si elle part, elle remplace l’assaut.', 'It then rolls for a <b>special attack or invocation</b>. If one triggers, it replaces the assault.', 'Después sortea un <b>ataque especial o una invocación</b>. Si se activa, sustituye al asalto.')}</li>
<li>${t('Sinon, le Dinoz fait un <b>assaut</b>, qui coûte 4 points d’énergie, plus en cas de coups multiples.', 'Otherwise the Dinoz makes an <b>assault</b>, which costs 4 energy, more with multiple hits.', 'Si no, el Dinoz realiza un <b>asalto</b>, que cuesta 4 de energía, o más con golpes múltiples.')}</li></ol>
<h2>${t('Probabilité et priorité', 'Probability and priority', 'Probabilidad y prioridad')}</h2><p>${t('Les compétences sont testées une par une, de la priorité la plus haute à la plus basse. Celle dont la condition n’est pas remplie ou dont l’énergie manque est ignorée. La première qui réussit son tirage est jouée, les suivantes ne sont pas tirées.', 'Skills are tested one by one, from highest to lowest priority. A skill whose condition is not met or that lacks energy is skipped. The first to succeed is used, and the rest are not rolled.', 'Las habilidades se prueban una a una, de mayor a menor prioridad. Se ignora la que no cumple su condición o no tiene energía suficiente. Se usa la primera que acierta y las demás no se sortean.')}</p>
<p>${t('Exemple : une compétence à 20 % placée derrière une autre à 15 % se déclenche dans 85 % × 20 % = 17 % des cas. Couper celle qui passe devant lui rend ses 20 %.', 'Example: a 20% skill placed behind a 15% one triggers 85% × 20% = 17% of the time. Turning off the first gives it back its full 20%.', 'Ejemplo: una habilidad del 20 % situada detrás de otra del 15 % se activa el 85 % × 20 % = 17 % de las veces. Al desactivar la primera, recupera su 20 %.')}</p>
<h2>${t('Désactiver une compétence', 'Turning a skill off', 'Desactivar una habilidad')}</h2><p>${t('Il faut ', 'You need ', 'Necesitas ')}${L.status(up, 'amulst')} (${L.mission(up, 'init2')}). ${t('Une compétence coupée est retirée avant le combat. Aucune compétence désactivable ne donne de bonus permanent : la couper ne baisse donc pas les statistiques du Dinoz.', 'A skill turned off is removed before the fight. No skill that can be turned off gives a permanent bonus, so doing it never lowers the Dinoz’s stats.', 'Una habilidad desactivada se retira antes del combate. Ninguna habilidad desactivable da una bonificación permanente, así que hacerlo no reduce las estadísticas del Dinoz.')}</p>
<h2>${t('Compétences à double tranchant', 'Double-edged skills', 'Habilidades de doble filo')}</h2><ul>${X.map(x => `<li>${sk(x[0])} (${k(x[0]).probability} %, ${t('priorité', 'priority', 'prioridad')} ${k(x[0]).priority}) : ${x[1]}.</li>`).join('')}</ul>
<div class="note"><p>${t('L’aide officielle dit que la barre d’énergie commence à moitié pleine. Dans le code, elle commence pleine (100 de base).', 'The official help says the energy bar starts half full. In the code, it starts full (100 by default).', 'La ayuda oficial dice que la barra de energía empieza a la mitad. En el código, empieza llena (100 de base).')}</p></div>${srcList(FIGHT_SRC)}`);
		for (const s of g.skills.filter(s => s.activatable && (Object.keys(s.effects ?? {}).length || Object.keys(s.globalEffects ?? {}).length))) if (lang === 'fr') warnings.push(`Skill "${s.name}" can be turned off and has passive effects: the Combat page says none do`);
	}

	// ===== Items, ingredients, shops =====
	const soldIn = (type: number, id: number, up: string) => g.shops.filter(s => g.shopOpen(s)).flatMap(s => s.listItemsSold.filter((x: any) => x.type === type && x.id === id).map((x: any) => ({ s, x })));
	const cur = (s: any) => (s.type === 'magical' ? t('napodinos', 'napodinos', 'napodinos') : s.type === 'filou' ? t('pour 1 bon du trésor', 'for 1 treasure ticket', 'por 1 bono del tesoro') : t('or', 'gold', 'oro'));
	const day = (s: any) => (s.condition?.type === 'day' ? tt(days[s.condition.key] as T) : '');
	const soldTxt = (type: number, id: number, up: string) => soldIn(type, id, up).map(({ s, x }) => `<a href="shops.html#shop${s.shopId}">${esc(shopName(s))}</a>${day(s) ? ` (${day(s)})` : ''} : ${nf.format(x.price)} ${cur(s)}`).join('<br>');
	{
		const up = '../'; const itemImg = (i: any) => img(up, 'item/item_' + i.name, 'ic') || img(up, 'item/item_' + i.display, 'ic');
		page('items', t('Objets', 'Items', 'Objetos'), t('Ce qu’on achète, équipe et utilise.', 'Everything you buy, equip and use.', 'Todo lo que se compra, equipa y usa.'), `<div class="filter" data-for="ti"><label>${t('Nom ou effet', 'Name or effect', 'Nombre o efecto')}<input type="search" id="iq"></label><label>${t('Type', 'Type', 'Tipo')}<select name="t" id="it"><option value="">${t('Tous', 'All', 'Todos')}</option><option value="classic">${t('Classique', 'Classic', 'Clásico')}</option><option value="magical">${t('Magique', 'Magical', 'Mágico')}</option><option value="cursed">${t('Maudit', 'Cursed', 'Maldito')}</option></select></label><label>${t('En vente', 'On sale', 'A la venta')}<select name="v" id="iv"><option value="">${t('Tous', 'All', 'Todos')}</option><option value="y">${t('Vendu en boutique', 'Sold in a shop', 'Vendido en tienda')}</option></select></label></div><p class="count"></p>
<div class="scroll"><table class="stack" id="ti"><thead><tr><th><button>${t('Objet', 'Item', 'Objeto')}</button></th><th>${t('Effet', 'Effect', 'Efecto')}</th><th>${t('Équipable', 'Equippable', 'Equipable')}</th><th><button>${t('Déclenchement en combat', 'Trigger in combat', 'Activación en combate')}</button></th><th>${t('Où l’acheter', 'Where to buy', 'Dónde comprarlo')}</th></tr></thead><tbody>${g.items.filter(i => i.name !== 'undefined' && LANGS.some(l => raw(l, 'items.name.' + i.name))).map(i => { search.push([iname(i), t('Objet', 'Item', 'Objeto'), `items.html#i-${i.name}`]); const so = soldTxt(1, i.itemId, up); return `<tr id="i-${i.name}" data-t="${i.itemType}" data-v="${so ? 'y' : 'n'}"><td>${itemImg(i)}${esc(iname(i))}</td><td>${rich(raw(lang, 'items.description.' + i.name) ?? '', up)}</td><td>${i.canBeEquipped ? t('Oui', 'Yes', 'Sí') : ''}</td><td>${i.probability != null ? `${i.probability} %, ${t('priorité', 'priority', 'prioridad')} ${i.priority}` : ''}</td><td>${so}</td></tr>`; }).join('')}</tbody></table></div>`);
		const gat = (i: any) => g.gathers.filter(x => x.action !== 'labo').flatMap(x => x.found.filter((f: any) => f.reward.kind === 'ingredient' && f.reward.keys.includes(i.name)).map((f: any) => {
			const c = f.condition ? g.parse(f.condition.replace(/\s/g, '')) : null; let at = g.places.filter(p => p.gathers?.includes(x.type) && g.reach.places.has(p.placeId) && !p.gotoPlaceId);
			const pos: string[] = [], neg: string[] = [], sks: string[] = []; let rnd = 0; const go = (c: any, n = false) => { if (!c) return; if (c.type === 'and') { go(c.left); go(c.right); } else if (c.type === 'not') go(c.condition, true); else if (c.type === 'position') (n ? neg : pos).push(c.key); else if (c.type === 'skill') sks.push(c.key); else if (c.type === 'random') rnd = c.max; }; go(c);
			if (pos.length) at = at.filter(p => pos.includes(p.name)); at = at.filter(p => !neg.includes(p.name));
			if (!at.length) return ''; const tk = x.cost ?? g.items.find(q => q.name === x.object); const need = [...new Set([sks.at(-1) ?? x.skill].filter(Boolean))].map(n => g.skills.find(s => s.name === n)).filter(Boolean);
			return `<b>${esc(gname(x))}</b> : ${at.map(p => L.place(up, p.placeId)).join(', ')}${need.length ? ` – ${t('compétence', 'skill', 'habilidad')} ${need.map(s => L.skill(up, s)).join(', ')}` : ''}${tk ? ` – ${t('avec', 'with', 'con')} ${L.item(up, tk)}` : ''}${rnd ? ` – ${t(`présent 1 fois sur ${rnd}`, `present 1 time in ${rnd}`, `presente 1 de cada ${rnd} veces`)}` : ''}`;
		})).filter(Boolean);
		page('ingredients', t('Ingrédients', 'Ingredients', 'Ingredientes'), t('Où les récolter, avec quelle compétence, et à qui les vendre.', 'Where to gather them, with which skill, and who buys them.', 'Dónde recolectarlos, con qué habilidad y quién los compra.'), `<div class="filter" data-for="tg"><label>${t('Nom ou lieu', 'Name or place', 'Nombre o lugar')}<input type="search" id="gq"></label></div><p class="count"></p><div class="scroll"><table class="stack" id="tg"><thead><tr><th><button>${t('Ingrédient', 'Ingredient', 'Ingrediente')}</button></th><th><button>${t('Maximum', 'Maximum', 'Máximo')}</button></th><th>${t('Où le récolter', 'Where to gather it', 'Dónde recolectarlo')}</th><th>${t('Où le vendre', 'Where to sell it', 'Dónde venderlo')}</th></tr></thead><tbody>${g.ingredients.map(i => { search.push([ingname(i), t('Ingrédient', 'Ingredient', 'Ingrediente'), `ingredients.html#g-${i.name}`]); return `<tr id="g-${i.name}"><td>${img(up, 'ingredients/' + i.name, 'ic')}${esc(ingname(i))}</td><td class="n">${i.maxQuantity}</td><td>${gat(i).join('<br>') || (i.name === 'graine_de_devoreuse' ? `<a href="quests/jerome.html">${t('Contrôler une Dévoreuse à minuit', 'Control a Devourer at midnight', 'Controlar una Devoradora a medianoche')}</a>` : t('Aucun lieu accessible trouvé', 'No reachable place found', 'Ningún lugar accesible encontrado'))}</td><td>${soldTxt(0, i.ingredientId, up)}</td></tr>`; }).join('')}</tbody></table></div>`);
		page('shops', t('Boutiques', 'Shops', 'Tiendas'), t('Les boutiques ouvertes, leurs prix et leurs conditions d’accès.', 'Open shops, their prices and how to reach them.', 'Las tiendas abiertas, sus precios y cómo acceder.'), `<p>${t('Deux marchands vous achètent vos ingrédients. Le Marchand Ambulant paie en or : il change de lieu au hasard chaque semaine et ce qu’il achète dépend du jour. L’Homme Louche les échange contre des bons du trésor.', 'Two merchants buy your ingredients. The Itinerant Merchant pays in gold: he moves to a random place every week and what he buys depends on the day. The Shadowy Man trades them for treasure tickets.', 'Dos comerciantes compran tus ingredientes. El Mercader Ambulante paga en oro: cambia de lugar al azar cada semana y lo que compra depende del día. El Hombre Sospechoso los cambia por bonos del tesoro.')}</p>${g.shops.filter(g.shopOpen).map(s => { search.push([shopName(s) + (day(s) ? ` (${day(s)})` : ''), t('Boutique', 'Shop', 'Tienda'), `shops.html#shop${s.shopId}`]); return `<section id="shop${s.shopId}"><h2>${esc(shopName(s))}${day(s) ? ` – ${day(s)}` : ''}</h2><p>${s.placeId === 0 ? t('Accessible partout', 'Available everywhere', 'Disponible en todas partes') : s.placeId === 999 ? '' : L.place(up, s.placeId)}${s.condition && s.condition.type !== 'day' ? ` – ${t('condition :', 'condition:', 'condición:')} ${cond(s.condition, up)}` : ''}</p>${['itinerant', 'filou'].includes(s.type) ? `<p><b>${t('Il vous achète :', 'He buys from you:', 'Te compra:')}</b></p>` : ''}<ul>${s.listItemsSold.map((x: any) => { const i = x.type === 1 ? g.itemById.get(x.id) : g.ingredientById.get(x.id); return `<li>${x.type === 1 ? L.item(up, i) : L.ing(up, i)} : ${nf.format(x.price)} ${cur(s)}</li>`; }).join('')}</ul></section>`; }).join('')}${g.demonRaces.length ? `
<section id="demon"><h2>${t('Boutique Démoniaque', 'Demon Shop', 'Tienda Demoníaca')}</h2><p>${L.place(up, 11)} – ${t('condition :', 'condition:', 'condición:')} ${L.reward(up, 'demon')}. ${t('Démons proposés :', 'Demons offered:', 'Demonios disponibles:')} ${g.demonRaces.filter(r => r.enabled).map(r => esc(name('race.name.' + raceById.get(r.raceId).name, ''))).join(', ')}.</p><div class="scroll"><table><thead><tr><th>${t('Niveau du Dinoz sacrifié', 'Level of the sacrificed Dinoz', 'Nivel del Dinoz sacrificado')}</th>${[1, 10, 20, 30, 40, 50].map(l => `<th>${l}</th>`).join('')}</tr></thead><tbody><tr><td>${t('Tickets reçus', 'Tickets received', 'Tickets recibidos')}</td>${[1, 10, 20, 30, 40, 50].map(l => `<td class="n">${g.demonTickets(l)}</td>`).join('')}</tr></tbody></table></div></section>` : ''}`);
	}

	// ===== Official beginner guide =====
	{
		const up = '../'; const order = ['adopt', 'name', 'card', 'move', 'fight', 'exp', 'heal', 'death', 'group', 'status', 'missions', 'equipment', 'ingredient', 'epic', 'clans', 'gdc', 'cdc', 'dojo'];
		const sect = order.filter(o => fs.existsSync(path.join(g.GAME, `app/client/src/content/guide/${o}${lang.toUpperCase()}.md`))).map(o => { let md = g.src(`app/client/src/content/guide/${o}${lang.toUpperCase()}.md`); const title = md.match(/^#\s+(.+)/)?.[1] ?? o; md = md.replace(/^#\s+.+\n/, '').replace(/^##/gm, '###'); let h = marked.parse(md) as string; h = h.replace(/<img src="asset:\/\/([^"]+)" alt="([^"]*)">/g, (_, n, a) => img(up, n, '', a)).replace(/:(feu|foudre|water|wood|air):/g, (_, e) => img(up, 'elements/elem_' + (({ feu: 'fire', foudre: 'lightning' } as any)[e] ?? e), 'el', e)).replace(/:gold:/g, '').replace(/:pv:/g, t('PV', 'HP', 'PV')).replace(/:xp:/g, 'XP'); search.push([title, t('Débuter', 'Getting started', 'Empezar'), `beginner.html#${o}`]); return { o, title, h }; });
		page('beginner', t('Débuter', 'Getting started', 'Empezar'), t('Le guide officiel du jeu, repris tel quel et mis à jour avec lui.', 'The game’s official guide, reproduced as is and updated with it.', 'La guía oficial del juego, reproducida tal cual y actualizada con él.'), `<ul class="cards">${sect.map(s => `<li><a href="#${s.o}"><b>${esc(s.title)}</b></a></li>`).join('')}</ul><div class="note"><p>${t('Une différence relevée avec le code : l’énergie commence pleine en combat, pas à moitié. Voir', 'One difference found with the code: energy starts full in combat, not half full. See', 'Una diferencia con el código: la energía empieza llena en combate, no a la mitad. Consulta')} <a href="fight.html">${t('la page Combat', 'the Combat page', 'la página Combate')}</a>.</p></div><div class="md">${sect.map(s => `<section id="${s.o}"><h2>${esc(s.title)}</h2>${s.h}</section>`).join('')}</div>`);
	}

	// ===== Upcoming =====
	{
		const up = '../'; const real = (p: any) => !p.gotoPlaceId && ![0, 996, 997, 999, 118, 134, 135].includes(p.placeId) && raw(lang, 'place.name.' + p.name) && !/^\?+$/.test(raw(lang, 'place.name.' + p.name)!);
		const cz = zones.map(z => [z, g.places.filter(p => p.map === z && !g.reach.places.has(p.placeId) && real(p))] as const).filter(x => x[1].length);
		const cd = g.dungeons[lang].filter(d => !g.dungeonOpen(d.id));
		page('upcoming', t('À venir', 'Upcoming', 'Próximamente'), t('Ce qui est prévu ou connu de l’ancien jeu, mais pas encore jouable.', 'What is planned or known from the original game, but not playable yet.', 'Lo que está previsto o se conoce del juego original, pero aún no se puede jugar.'), `<div class="note"><p><b>${t('Rien n’est confirmé sur cette page.', 'Nothing on this page is confirmed.', 'Nada en esta página está confirmado.')}</b> ${t('Les noms de lieux et de donjons viennent du code actuel. Les aventures résument l’ancien DinoRPG et pourront changer.', 'Place and dungeon names come from the current code. The adventures summarise the original DinoRPG and may change.', 'Los nombres de lugares y mazmorras vienen del código actual. Las aventuras resumen el DinoRPG original y pueden cambiar.')}</p></div>
<h2>${t('Déjà dans le code, pas encore accessible', 'Already in the code, not reachable yet', 'Ya en el código, aún no accesible')}</h2>${cz.map(([z, ps]) => `<h3>${esc(zone(z))}</h3><p>${ps.map(p => esc(pname(p.placeId))).join(', ')}</p>`).join('')}<h3>${t('Donjons', 'Dungeons', 'Mazmorras')}</h3><p>${cd.map(d => `<a href="dungeons/${d.id}.html">${esc(d.name)}</a>`).join(', ')}</p><p><a href="bestiary.html">${t('Leurs monstres sont dans le bestiaire', 'Their monsters are in the bestiary', 'Sus monstruos están en el bestiario')}</a> (${t('filtre « Pas encore accessible »', 'filter “Not reachable yet”', 'filtro «Aún no accesible»')}).</p>
<h2>${t('Aventures de l’ancien jeu', 'Adventures from the original game', 'Aventuras del juego original')}</h2>${upcoming.filter(u => !g.scenarios[u.scenario]).map(u => { search.push([tokText(tt(u.title)), t('À venir', 'Upcoming', 'Próximamente'), `upcoming.html#u-${u.scenario}`]); return `<article class="m" id="u-${u.scenario}"><h3>${esc(tokText(tt(u.title)))} ${soon}</h3><p>${tok(tt(u.text), up)}</p><p><b>${t('Récompense dans l’ancien jeu :', 'Reward in the original game:', 'Recompensa en el juego original:')}</b> ${tok(tt(u.reward), up)}</p></article>`; }).join('')}<p style="margin-top:20px">${esc(tt(legacyGivers))}</p><p>${t('Source pour l’ancien jeu :', 'Source for the original game:', 'Fuente para el juego original:')} <a href="${legacySource}">Rianon’s DinoRPG Home Page</a> (2016).</p>`);
		for (const u of upcoming) if (g.scenarios[u.scenario] && lang === 'fr') warnings.push(`"${u.scenario}" has arrived in the game: write its guide and remove it from content/upcoming.ts`);
	}

	// ===== News =====
	{
		const up = '../'; const lab: Record<string, string> = { missions: t('Missions', 'Missions', 'Misiones'), items: t('Objets', 'Items', 'Objetos'), ingredients: t('Ingrédients', 'Ingredients', 'Ingredientes'), skills: t('Compétences', 'Skills', 'Habilidades'), monsters: t('Monstres', 'Monsters', 'Monstruos'), places: t('Lieux accessibles', 'Reachable places', 'Lugares accesibles'), scenarios: t('Aventures', 'Adventures', 'Aventuras'), dungeons: t('Donjons', 'Dungeons', 'Mazmorras'), shops: t('Boutiques', 'Shops', 'Tiendas'), collections: t('Récompenses de collection', 'Collection rewards', 'Recompensas de colección'), features: t('Contenus activés', 'Features switched on', 'Contenidos activados') };
		const nm = (k: string, v: string) => ({ missions: () => missionName(v), items: () => raw(lang, 'items.name.' + v), ingredients: () => raw(lang, 'ingredients.name.' + v), skills: () => raw(lang, 'skill.name.' + v), monsters: () => mname({ name: v }), places: () => raw(lang, 'place.name.' + v), scenarios: () => raw(lang, `scenarios.${v}.name`), dungeons: () => g.dungeons[lang].find(d => d.id === v)?.name, shops: () => raw(lang, `shop.item.${v}.name`), collections: () => raw(lang, 'rewards.name.' + v), features: () => tt((({ starquest: ['Quête de l’Être Étrange', 'Strange Being quest', 'Misión del Ser extraño'], dojo: ['Dojo', 'Dojo', 'Dojo'], intro: ['Taurus le Magnifique', 'Taurus the Magnificent', 'Taurus el Magnífico'], cavmagnet: ['Donjon des Pylônes de Magnétite', 'Magnetite Pylons dungeon', 'Mazmorra de los Pilones de Magnetita'], kabuki: ['Quête Kabuki', 'Kabuki quest', 'Misión Kabuki'], clinik: ['Clinique', 'Clinic', 'Clínica'], katatombs: ['Katatombes', 'Katatombs', 'Katatumbas'], leprechaun: ['Événement de la Saint-Patrick', 'St Patrick’s Day event', 'Evento de San Patricio'] } as any)[v] ?? [v, v, v]) as T) } as any)[k]?.() ?? v;
		const blk = (o: Record<string, string[]>, h: string) => (Object.keys(o).length ? `<h3>${h}</h3><ul>${Object.entries(o).map(([k, v]) => `<li><b>${lab[k]} :</b> ${v.map(x => esc(nm(k, x))).join(', ')}</li>`).join('')}</ul>` : '');
		page('news', t('Nouveautés du jeu', 'What’s new in the game', 'Novedades del juego'), t('Établies en comparant le code du jeu d’une mise à jour à l’autre.', 'Worked out by comparing the game’s code from one update to the next.', 'Obtenidas al comparar el código del juego entre actualizaciones.'), history.map(h => `<article class="m"><h2 style="margin-top:0">${t('Version', 'Version', 'Versión')} ${esc(h.version)} – ${new Date(h.date + 'T12:00:00Z').toLocaleDateString(lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</h2>${blk(h.added, t('Ajouté', 'Added', 'Añadido'))}${blk(h.removed, t('Retiré', 'Removed', 'Retirado'))}</article>`).join('') || `<p>${t('Aucun changement depuis l’ouverture du site.', 'No change since the site opened.', 'Sin cambios desde la apertura del sitio.')}</p>`);
	}

	// ===== About =====
	page('about', t('À propos', 'About', 'Acerca de'), '', `<h2>${t('D’où viennent les informations', 'Where the information comes from', 'De dónde viene la información')}</h2><ul><li>${t('Missions, compétences, monstres, lieux, objets et boutiques : lus automatiquement dans le', 'Missions, skills, monsters, places, items and shops: read automatically from the', 'Misiones, habilidades, monstruos, lugares, objetos y tiendas: leídos automáticamente del')} <a href="https://github.com/DinoCore-Labs/DinoRPG-Remastered">${t('code source du jeu', 'game’s source code', 'código fuente del juego')}</a>.</li><li>${t('Pages de quêtes et page Combat : écrites à la main, puis vérifiées dans le code. Un avis s’affiche si ce code change.', 'Quest pages and the Combat page: written by hand, then checked against the code. A notice appears if that code changes.', 'Páginas de aventuras y Combate: escritas a mano y comprobadas en el código. Aparece un aviso si ese código cambia.')}</li><li>${t('« Pas encore accessible » : calculé en suivant tous les passages, dialogues et missions depuis Dinoville. Ce calcul peut se tromper si une règle est cachée ailleurs.', '“Not reachable yet”: worked out by following every path, dialogue and mission from Dinotown. It can be wrong if a rule is hidden elsewhere.', '«Aún no accesible»: calculado siguiendo todos los caminos, diálogos y misiones desde Dinovilla. Puede fallar si hay una regla en otra parte.')}</li></ul>
<h2>Licences</h2><ul><li>${t('Textes et images du jeu : Motion Twin et contributeurs de DinoRPG Remastered,', 'Game texts and images: Motion Twin and DinoRPG Remastered contributors,', 'Textos e imágenes del juego: Motion Twin y colaboradores de DinoRPG Remastered,')} <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>. ${t('Images reprises sans modification. Ce site n’est pas commercial et ses textes sont partagés sous la même licence.', 'Images are used unmodified. This site is non-commercial and its own texts are shared under the same licence.', 'Las imágenes no se han modificado. Este sitio no es comercial y sus textos se comparten con la misma licencia.')}</li><li>${t('Générateur du site : AGPL-3.0 ou ultérieure.', 'Site generator: AGPL-3.0 or later.', 'Generador del sitio: AGPL-3.0 o posterior.')}</li><li>${t('Polices Chango et Figtree : SIL Open Font License.', 'Chango and Figtree fonts: SIL Open Font License.', 'Fuentes Chango y Figtree: SIL Open Font License.')}</li></ul><h2>${t('Remerciements', 'Thanks', 'Agradecimientos')}</h2><p>${t('À Rianon, dont le guide de l’ancien jeu a inspiré l’organisation de celui-ci, sans en reprendre les textes.', 'To Rianon, whose guide to the original game inspired this one’s structure; none of its text is copied.', 'A Rianon, cuya guía del juego original inspiró la organización de esta, sin copiar sus textos.')}</p>`.replace('<h2>Licences</h2>', `<h2>${t('Licences', 'Licences', 'Licencias')}</h2>`));

	// ===== Home =====
	{
		const up = '../'; const last = history[0];
		page('index', SN, t('Missions, quêtes, compétences, monstres et objets de DinoRPG Remastered, tirés du code du jeu.', 'DinoRPG Remastered missions, quests, skills, monsters and items, straight from the game’s code.', 'Misiones, aventuras, habilidades, monstruos y objetos de DinoRPG Remastered, sacados del código del juego.'), `<h2 style="margin-top:12px">Missions</h2>${groupCards(up)}<h2>${t('Quêtes et aventures', 'Quests and adventures', 'Aventuras')}</h2>${qCards(up)}<h2>${t('Donjons et labyrinthes', 'Dungeons and mazes', 'Mazmorras y laberintos')}</h2>${dCards(up, true)}
<h2>${t('Tout le reste', 'Everything else', 'Todo lo demás')}</h2><ul class="cards">${NAV.slice(3).map(n => { const ic: any = { objects: 'status/fx_gant', places: 'act/act_move', bestiary: 'act/act_fight', skills: 'act/act_levelup', fight: 'act/act_attack', items: 'item/item_cloud_burger', ingredients: 'act/act_gather', shops: 'act/act_shop', beginner: 'act/act_help', upcoming: 'act/act_construct', news: 'act/act_history' }; return `<li><a href="${n[0]}.html">${img(up, ic[n[0]])}<b>${n[1]}</b></a></li>`; }).join('')}</ul>${last ? `<p>${t('Dernière évolution repérée :', 'Latest change found:', 'Último cambio detectado:')} <a href="news.html">${t('version', 'version', 'versión')} ${esc(last.version)}</a></p>` : ''}`.replace('>Missions<', `>${t('Missions', 'Missions', 'Misiones')}<`), { hero: `<div class="hero"><div class="wrap"><div><h1>${t('Tout Dinoland, à jour', 'All of Dinoland, up to date', 'Todo Dinoland, al día')}</h1><p style="margin-top:14px">${t('Missions, quêtes, monstres et compétences de DinoRPG Remastered, tirés directement du code du jeu. Les solutions restent cachées tant que vous ne cliquez pas.', 'DinoRPG Remastered missions, quests, monsters and skills, taken straight from the game’s code. Solutions stay hidden until you click.', 'Misiones, aventuras, monstruos y habilidades de DinoRPG Remastered, sacados del código del juego. Las soluciones están ocultas hasta que hagas clic.')}</p><p><a class="go" href="missions/index.html">${t('Trouver une mission', 'Find a mission', 'Buscar una misión')}</a><a class="go alt" href="beginner.html">${t('Je débute', 'I’m new here', 'Soy nuevo')}</a></p></div>${zmap('zone_roydin', up)}</div></div>` });
	}
	write(`${lang}/search.js`, 'window.INDEX=' + JSON.stringify(search).replace(/</g, '\\u003c'));
}

// --- Shared files ----------------------------------------------------------------------------------------
write('style.css', CSS.trim()); write('site.js', JS.trim());
write('index.html', `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(SITE.name.fr)}</title><script>let l;try{l=localStorage.getItem('lang')}catch{}l=l||(navigator.languages||[]).map(x=>x.slice(0,2)).find(x=>['fr','en','es'].includes(x))||'en';location.replace(l+'/index.html')</script></head><body><p><a href="fr/index.html">Français</a> · <a href="en/index.html">English</a> · <a href="es/index.html">Español</a></p></body></html>`);
write('404.html', `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>404</title></head><body><p>Page introuvable · Page not found · Página no encontrada</p><p><a href="${esc(SITE.url || '/')}">${esc(SITE.name.fr)}</a></p></body></html>`);
write('.nojekyll', '');
used.add('icons/favicon.png');
for (const f of used) { const d = path.join(OUT, 'img', f); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(path.join(A, f), d); }
for (const f of usedMt) { fs.mkdirSync(path.join(OUT, 'img/dungeon'), { recursive: true }); fs.copyFileSync(path.join(g.GAME, 'app/client/public/dungeon/mt', f), path.join(OUT, 'img/dungeon', f)); }
fs.cpSync('assets/fonts', path.join(OUT, 'fonts'), { recursive: true });
const w = [...new Set(warnings)];
const report = [`Game ${version} (${commit}, ${commitDate})`, `Missing texts or unknown data types: ${[...missing].join(', ') || 'none'}`, ...(w.length ? ['To review:', ...w.map(x => '- ' + x)] : ['Nothing to review'])].join('\n');
console.log(report); fs.writeFileSync('data/report.md', report + '\n');
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + '\n');
