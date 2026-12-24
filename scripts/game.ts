// Loads the game's data straight from its source code and works out what is reachable today.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const GAME = path.resolve(process.env.GAME_DIR ?? './game');
const M = path.join(GAME, 'packages/core/src/models');
if (!fs.existsSync(M)) throw new Error(`Game source not found in ${GAME}. Set GAME_DIR.`);
const imp = (f: string): Promise<any> => import(pathToFileURL(path.join(M, f + '.ts')).href);
export const src = (f: string) => fs.readFileSync(path.join(GAME, f), 'utf8');

export const LANGS = ['fr', 'en', 'es'] as const;
export type Lang = (typeof LANGS)[number];
const dict: Record<Lang, any> = {} as any;
for (const l of LANGS) dict[l] = JSON.parse(src(`app/client/src/i18n/locales/${l.toUpperCase()}.json`));
export function raw(l: Lang, key: string | null | undefined): string | undefined {
	if (!key) return undefined;
	const v = key.split('.').reduce((o: any, p) => o?.[p], dict[l]);
	return typeof v === 'string' ? v : undefined;
}

const [pl, mo, bo, mk, it, ing, sh, ga, sk, st, sd, skm, ra, re, rk, mi, di, sc, cl, dm] = await Promise.all(
	['place/placeListv2', 'monster/monsterList', 'monster/bossList', 'monster/monsterKeyMap', 'items/itemList', 'ingredients/ingredientList',
	 'shop/shopListV2', 'gather/gatherListV2', 'skills/skillList', 'dinoz/statusList', 'dinoz/statusDefinition', 'dinoz/statusKeyMap', 'dinoz/raceList',
	 'rewards/rewardList', 'rewards/rewardsKeyMap', 'missions/data/index', 'dialogs/data/index', 'scenarios/scenarioList', 'clan/clanActions', 'dungeon/dungeon.mtData'].map(imp)
);
const ds: any = await imp('shop/demonShop').catch(() => ({ DEMON_SHOP_RACE_CONFIGS: [], calculateDemonTickets: () => 0 }));
export const places: any[] = Object.values(pl.placeListv2);
export const placeById = new Map(places.map(p => [p.placeId, p]));
export const placeByKey = new Map(places.map(p => [p.name, p]));
export const FLOODED: number[] = pl.SWAMP_FLOODED_DAYS;
export const FOG: number[] = pl.SWAMP_FOG_DAYS;
export const monsters: any[] = Object.values(mo.monsterList);
export const bosses: any[] = Object.values(bo.bossList);
export const monsterByKey: Record<string, any> = mk.monsterByKey;
export const items: any[] = Object.values(it.itemList);
export const itemById = new Map(items.map(i => [i.itemId, i]));
export const ingredients: any[] = Object.values(ing.ingredientList);
export const ingredientById = new Map(ingredients.map(i => [i.ingredientId, i]));
export const shops: any[] = Object.values(sh.shopListV2);
export const gathers: any[] = Object.values(ga.gatherListV2);
export const skills: any[] = Object.values(sk.skillList);
export const skillById = new Map(skills.map(s => [s.id, s]));
export const statusDefs: Record<string, { key: string; icon: string | null; displayed: boolean }> = sd.DINOZ_STATUS_DEFINITIONS;
export const statusKeyById = skm.dinozStatusKeyById as Record<number, string>;
export const statusIdByKey = skm.dinozStatusIdByKey as Record<string, number>;
export const StatusId = st.DinozStatusId;
export const races: any[] = Object.values(ra.raceList);
export const rewards: any[] = Object.values(re.rewardList);
export const missions: any[] = mi.missionList;
export const dialogs: any[] = di.dialogDefinitions;
export const scenarios: Record<string, any> = sc.scenarioList;
export const clanActions: Record<string, any> = cl.clanActionDefinitions;
export const demonRaces: any[] = ds.DEMON_SHOP_RACE_CONFIGS;
export const demonTickets = ds.calculateDemonTickets as (l: number) => number;

const dungeonExport: any = Object.values(dm).find((v: any) => v && typeof v === 'object' && Array.isArray(v.fr));
if (!dungeonExport) throw new Error('Dungeon data layout changed');
export const dungeons: Record<Lang, any[]> = dungeonExport;

// --- Live configuration -----------------------------------------------------------------------
const cfg = src('app/server/src/config/game.config.ts');
const prod = cfg.slice(cfg.indexOf('production: {'));
export const activeFeatures = new Set([...prod.match(/activeFeatures:\s*\[([^\]]*)\]/)![1].matchAll(/'([^']+)'/g)].map(m => m[1].toLowerCase()));
export const timeZone = prod.match(/gameTimeZone:\s*'([^']+)'/)?.[1] ?? '?';
export const swampBlock = /disableSwampMovementBlock:\s*false/.test(prod);
export const swampFog = /disableSwampFightRules:\s*true/.test(prod);
export const eventsConfig = [...cfg.matchAll(/event: GameEvent\.(\w+),\s*(?:start: \{\s*month: (\d+),\s*day: (\d+)\s*\},\s*end: \{\s*month: (\d+),\s*day: (\d+)\s*\}|schedule: GameEventSchedule\.(\w+))/g)]
	.map(m => ({ key: m[1], from: m[2] ? [+m[3], +m[2]] : null, to: m[4] ? [+m[5], +m[4]] : null, schedule: m[6] }));

// --- Map coordinates (client) -------------------------------------------------------------------
const zoneEnum = Object.fromEntries([...src('packages/core/src/models/enums/MapZone.ts').matchAll(/(\w+) = '([^']+)'/g)].map(m => [m[1], m[2]]));
export const mapPos = [...src('app/client/src/constants/place.ts').matchAll(/placeId: (\d+),\s*name: '([^']*)',[^\n]*\s*posLeft: (-?\d+),\s*posTop: (-?\d+),\s*icon: PlaceIcon\.(\w+),\s*map: MapZone\.(\w+),\s*hidden: (\w+)/g)]
	.map(m => ({ id: +m[1], x: +m[3], y: +m[4], icon: m[5], zone: zoneEnum[m[6]], hidden: m[7] === 'true' }));

// --- Reachability -------------------------------------------------------------------------------
// Optimistic fixed point: starting in Dinotown, follow every move, dialogue, mission, dig and dungeon
// that the code allows with what has been obtained so far.
export type Source = { kind: 'dialog' | 'mission' | 'dig' | 'code' | 'dungeon'; ref: string; place?: number };
export const reach = { places: new Set<number>([5]), fx: new Map<string, Source[]>(), coll: new Map<string, Source[]>(), missions: new Set<string>(), groups: new Map<string, any>(), dialogs: new Set<string>() };
const add = (m: Map<string, Source[]>, k: string, s: Source) => {
	const a = m.get(k) ?? [];
	if (!a.some(x => x.kind === s.kind && x.ref === s.ref)) { a.push(s); m.set(k, a); return true; }
	return false;
};
const cmp = (max: number, v: number, c: string) => (c === 'gte' || c === 'eq' ? v <= max : true);
export function possible(c: any): boolean {
	if (!c) return true;
	switch (c.type) {
		case 'true': return true;
		case 'false': case 'admin': return false;
		case 'not': return c.condition.type === 'true' ? false : true;
		case 'and': return possible(c.left) && possible(c.right);
		case 'or': return possible(c.left) || possible(c.right);
		case 'effect': case 'userEffect': return reach.fx.has(c.key);
		case 'status': return reach.fx.has(statusKeyById[c.value]);
		case 'collection': return reach.coll.has(c.key);
		case 'mission': return reach.missions.has(c.key);
		case 'scenario': {
			if (c.key === 'tutorial') return true;
			const s = scenarios[c.key];
			return s ? cmp(s.maxProgression, c.progression, c.compare) : cmp(0, c.progression, c.compare);
		}
		case 'active': return activeFeatures.has(c.key.toLowerCase());
		case 'clanact': return !!clanActions[c.key] && !!scenarios[clanActions[c.key].scenarioKey];
		case 'dungeon': return dungeonOpen(c.key);
		case 'position': { const p = placeByKey.get(c.key); return !!p && reach.places.has(p.placeId); }
		case 'promo': case 'war': case 'config': case 'date': return false;
		default: return true; // level, life, time, random, items, events… can be met by playing
	}
}
const pc: any = await import(pathToFileURL(path.join(M, 'utils/conditions/parseConditions.ts')).href);
export const parse = (s: string) => pc.parseCondition(s);
export function dungeonOpen(id: string): boolean {
	const d = dungeons.fr.find(x => x.id === id); if (!d) return false;
	const p = placeByKey.get(d.enter.place);
	return !!p && reach.places.has(p.placeId) && dungeonCond(d.condition);
}
function dungeonCond(c: string | null) {
	if (!c) return true;
	return possible(missionSafe(c));
}
// "mission(x)" and friends all parse with the game's own parser once blanks are removed
export function missionSafe(c: string) { return parse(c.replace(/\s+/g, '').replace(/canfight\((\w+),\d+\)/g, 'canfight($1)')); }

const digSrc = src('app/server/src/Dinoz/Controller/digTreasures.controller.ts');
const placeEnum = (await imp('enums/PlaceEnum')).PlaceEnum;
export const digs = [...digSrc.matchAll(/id: '(\w+)',\s*place: PlaceEnum\.(\w+)([\s\S]*?)(?=\n\t\},?\n)/g)]
	.map(m => ({ id: m[1], place: placeEnum[m[2]] as number, status: [...m[3].matchAll(/DinozStatusId\.(\w+)/g)].map(x => statusKeyById[StatusId[x[1]]]) }));
if (digs.length < 3) throw new Error('Digging data layout changed');

// Rewards given by server code rather than by data files. Each entry names the file that proves it.
const hard: { fx?: string; coll?: string; when: () => boolean; ref: string; proof: string; needle: string; place?: number }[] = [
	{ fx: 'sylkey', when: () => reach.places.has(104) && reach.places.has(113), ref: 'tower', proof: 'app/server/src/Fight/Service/movementListener.service.ts', needle: 'SYLVENOIRE_KEY', place: 104 },
	{ coll: 'kaura', when: () => reach.places.has(121), ref: 'kabuki', proof: 'app/server/src/Scenario/Controller/kabukiScenario.controller.ts', needle: 'Reward.KAURA', place: 121 },
	{ coll: 'pac', when: () => true, ref: 'pac', proof: 'app/server/src/Skill/Controller/discoveredUserSkills.controller.ts', needle: 'Reward.PAC' },
	...([['medal1', 10], ['medal2', 20], ['medal3', 30], ['medal4', 40]] as const).map(([fx, n]) => ({ fx, when: () => reach.fx.has('tourna'), ref: 'forcebrut' + n, proof: 'app/server/src/Forcebrut/Service/forcebrutTournament.service.ts', needle: `case ${n}:`, place: 4 })),
	...(['reinca', 'reincas'] as const).map(fx => ({ fx, when: () => true, ref: 'reincarnate', proof: 'app/server/src/Dinoz/Service/reincarnateDinoz.service.ts', needle: 'DinozStatusId.REINCARNATION' })),
	{ fx: 'maudit', when: () => true, ref: 'curse', proof: 'app/server/src/utils/fight/generateFight.ts', needle: 'DinozStatusId.CURSED' },
	{ fx: 'tidchamp', when: () => true, ref: 'dojotournament', proof: 'app/server/src/utils/tournamentRewards.ts', needle: 'TID_CHAMPION' },
	{ fx: 'brkpel', when: () => reach.fx.has('pelle'), ref: 'shovelbreak', proof: 'app/server/src/Dinoz/Service/dig.service.ts', needle: 'BROKEN_SHOVEL' }
];
export const warnings: string[] = [];
for (const h of hard) if (!fs.existsSync(path.join(GAME, h.proof)) || !src(h.proof).includes(h.needle)) warnings.push(`Reward "${h.fx ?? h.coll}" is no longer proven by ${h.proof}`);

export const npcOf = (group: string) => {
	const m = missions.find(x => x.group === group && x.goals.some((g: any) => g.type === 'VALIDATE'));
	const g = m?.goals.find((g: any) => g.type === 'VALIDATE');
	return g ? { name: g.nameKey as string, place: g.place as number } : { name: 'npc.guideMichel.name', place: 5 };
};
function walk(d: any) {
	let ch = false;
	const seen = new Set<string>(); const todo = d.inject?.length ? Object.keys(d.links) : [];
	const q: string[] = d.inject?.length ? d.inject.flatMap((x: any) => x.linkIds.map((l: string) => d.links[l]?.target ?? l)) : [d.first ?? Object.keys(d.phases)[0]];
	void todo;
	while (q.length) {
		const id = q.pop()!; if (seen.has(id)) continue; seen.add(id);
		const p = d.phases[id]; if (!p) continue;
		const s: Source = { kind: 'dialog', ref: d.id, place: d.place };
		for (const e of p.effects ?? []) {
			if (e.type === 'effect') ch = add(reach.fx, e.effect, s) || ch;
			if (e.type === 'collection') ch = add(reach.coll, e.collection, s) || ch;
		}
		for (const x of p.special ?? []) {
			if (x.type === 'missions' && !reach.groups.has(x.group)) { reach.groups.set(x.group, d); ch = true; }
			if (x.type === 'startFight' || x.type === 'fightGroup') q.push(id + '_win');
			if (x.type === 'status') ch = add(reach.fx, x.status, s) || ch;
		}
		if (p.actions?.startFight) q.push(id + '_win');
		for (const n of p.next ?? []) { const l = d.links[n]; if (!l) q.push(n); else if (possible(l.cond)) q.push(l.target ?? l.id); }
	}
	return ch;
}
const goalPlace = (g: any) => g.place ?? g.kill?.place ?? g.fightAction?.place;
for (let ch = true, n = 0; ch && n < 60; n++) {
	ch = false;
	for (const id of [...reach.places]) for (const mv of placeById.get(id)?.moves ?? []) {
		const t = placeById.get(mv.target);
		if (!t || t.disabled || (t.activeKey && !activeFeatures.has(t.activeKey.toLowerCase())) || !possible(mv.condition) || !possible(t.condition)) continue;
		for (const x of [t.placeId, t.gotoPlaceId]) if (x != null && !reach.places.has(x)) { reach.places.add(x); ch = true; }
	}
	if (reach.fx.has('palmes') && reach.places.has(27) && !reach.places.has(115)) { reach.places.add(115); ch = true; } // concentration at Bao Bob's
	for (const d of dialogs) if (reach.places.has(d.place) && possible(d.cond)) { if (!reach.dialogs.has(d.id)) { reach.dialogs.add(d.id); ch = true; } ch = walk(d) || ch; }
	for (const m of missions) {
		if (!reach.groups.has(m.group)) continue;
		if (m.condition && !possible(missionSafe(m.condition))) continue;
		if (m.goals.some((g: any) => goalPlace(g) != null && goalPlace(g) !== 0 && !reach.places.has(goalPlace(g)))) continue;
		if (!reach.missions.has(m.key)) { reach.missions.add(m.key); ch = true; }
		for (const r of m.rewards) {
			if (r.type === 'EFFECT') ch = add(reach.fx, r.effectKey, { kind: 'mission', ref: m.key }) || ch;
			if (r.type === 'COLLECTION') ch = add(reach.coll, r.collectionKey, { kind: 'mission', ref: m.key }) || ch;
		}
	}
	if (reach.fx.has('pelle')) for (const d of digs) if (reach.places.has(d.place)) for (const s of d.status) ch = add(reach.fx, s, { kind: 'dig', ref: d.id, place: d.place }) || ch;
	for (const d of dungeons.fr) if (dungeonOpen(d.id)) {
		const e = placeByKey.get(d.exit.place); if (e && !reach.places.has(e.placeId)) { reach.places.add(e.placeId); ch = true; }
		for (const s of d.stages) for (const x of s.scenarios) if (x.kind.type === 'collection') ch = add(reach.coll, x.kind.key, { kind: 'dungeon', ref: d.id, place: placeByKey.get(d.enter.place)?.placeId }) || ch;
	}
	for (const h of hard) if (h.when()) ch = add(h.fx ? reach.fx : reach.coll, (h.fx ?? h.coll)!, { kind: 'code', ref: h.ref, place: h.place }) || ch;
}
export const placeOpen = (id: number) => id === 0 || id === 999 || reach.places.has(id);
export const shopOpen = (s: any) => placeOpen(s.placeId) && possible(s.condition) && s.listItemsSold.length > 0;

// Where each boss or scripted monster is fought, read from dialogues and missions
export const foughtIn = new Map<string, { kind: 'dialog' | 'mission' | 'tower'; ref: any }[]>();
const note = (id: string, x: any) => { const a = foughtIn.get(id) ?? []; if (!a.some(y => y.ref === x.ref)) a.push(x); foughtIn.set(id, a); };
for (const d of dialogs) for (const p of Object.values(d.phases) as any[]) for (const x of p.special ?? []) {
	if (x.type === 'startFight') for (const f of x.fightId ?? []) note(f.id, { kind: 'dialog', ref: d });
	if (x.type === 'fightGroup') for (const k of x.monsters ?? []) if (monsterByKey[k]) note(monsterByKey[k].id, { kind: 'dialog', ref: d });
}
for (const m of missions) for (const g of m.goals) for (const k of g.type === 'FIGHT' ? g.monsterKeys : g.fightAction?.monsterKeys ?? []) if (monsterByKey[k]) note(monsterByKey[k].id, { kind: 'mission', ref: m });
note('TOWER_GUARDIAN', { kind: 'tower', ref: 'tower' });
