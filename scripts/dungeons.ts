// Decodes the game's own dungeon maps, works out a sensible route and replays it with the game's movement engine.
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { GAME, src, dungeons, dungeonOpen, itemById, items } from './game.ts';

const D = path.join(GAME, 'packages/core/src/models/dungeon');
const imp = (f: string): Promise<any> => import(pathToFileURL(path.join(D, f + '.ts')).href);
const [data, codec, cat, ex, sc] = await Promise.all(['dungeon.mtData', 'dungeon.codec', 'dungeon.catalog', 'dungeon.exploration', 'dungeon.scene'].map(imp));
void itemById; void src;

export type Pt = { x: number; y: number; l: number };
export type Leg = { path: Pt[]; key?: number; reward?: number; exit?: boolean; fights: number };
export type Route = { id: string; reward?: number; legs: Leg[]; fights: number };
export type Stair = { name: string; a: Pt; b: Pt };
export type Stage = { map: any; scenarios: any[]; items: (Pt & { kind: string; value: number })[]; doors: (Pt & { key: number })[]; guards: Pt[]; stairs: Stair[]; rewards: number[]; routes: Route[] };
export type Dungeon = { id: string; open: boolean; def: any; stages: Stage[] };
export const itemOf = (display: string) => items.find(i => i.display === display);
export const letters = (n: number): string => (n >= 26 ? letters(Math.floor(n / 26) - 1) : '') + String.fromCharCode(65 + (n % 26));

function build(file: string, def: any, withRoutes: boolean): Stage {
	const map = codec.decodeMtDungeon(data.MT_DUNGEON_MAPS_ENCODED[file]).structure;
	const at = (p: Pt) => p.l * map.width * map.height + p.x * map.height + p.y;
	const S: Stage = { map, scenarios: def.scenarios, items: [], doors: [], guards: [], stairs: [], rewards: [], routes: [] };
	const seen = new Set<string>(); const down: Pt[] = [];
	map.levels.forEach((L: any, l: number) => L.rooms.forEach((r: any) => {
		if (r.item) S.items.push({ ...r.item, l });
		for (const d of r.doors) {
			const k = [l, d.x, d.y, d.up, d.key].join(); if (seen.has(k)) continue; seen.add(k); const p = { x: d.x, y: d.y, l };
			if (d.key !== null) S.doors.push({ ...p, key: d.key }); else if (d.up === null) S.guards.push(p); else if (d.up) down.push(p);
		}
	}));
	down.sort((a, b) => a.l - b.l || a.y - b.y || a.x - b.x).forEach((a, i) => S.stairs.push({ name: letters(i), a, b: { ...a, l: a.l + 1 } }));
	S.rewards = S.items.filter(i => i.kind === 'IScenario' && ['object', 'collection'].includes(def.scenarios[i.value].kind.type)).sort((a, b) => a.l - b.l).map(i => i.value);
	if (withRoutes) {
		const guard = new Set(S.guards.map(at)), door = new Map(S.doors.map(d => [at(d), d.key]));
		const keyAt = new Map(S.items.filter(i => i.kind === 'IKey').map(i => [at(i), i.value])), scAt = new Map(S.items.filter(i => i.kind === 'IScenario').map(i => [at(i), i.value]));
		const st = new Map<number, Pt[]>(); for (const s of S.stairs) { st.set(at(s.a), [...(st.get(at(s.a)) ?? []), s.b]); st.set(at(s.b), [...(st.get(at(s.b)) ?? []), s.a]); }
		const need: number[] = [...new Set(def.scenarios.filter((s: any) => s.kind.type === 'block').flatMap((s: any) => s.kind.scenarioIndexes as number[]))] as number[];
		type N = { pos: Pt; got: Set<string>; dead: Set<number>; cost: number; legs: Leg[] };
		const reach = (n: N) => {
			// 0-1-style Dijkstra on fights first, then steps
			const N0 = map.levels.length * map.width * map.height, dist = new Float64Array(N0).fill(Infinity), prev = new Int32Array(N0).fill(-1); const pts = new Map<number, Pt>();
			const q: [number, Pt][][] = []; const push = (c: number, p: Pt) => { const f = Math.floor(c / 1e5); (q[f] ??= []).push([c, p]); };
			const s = at(n.pos); dist[s] = 0; push(0, n.pos); pts.set(s, n.pos);
			const isKill = (i: number) => (guard.has(i) && !n.dead.has(i)) || (scAt.has(i) && !n.dead.has(i) && def.scenarios[scAt.get(i)!].kind.type === 'monsters');
			for (let f = 0; f < q.length; f++) { const b = q[f] ?? []; for (let h = 0; h < b.length; h++) {
				const [c, p] = b[h], i = at(p); if (c > dist[i]) continue;
				if (i !== s && ((keyAt.has(i) && !n.got.has('k' + keyAt.get(i))))) continue; // a leg stops at the first new key
				const nb: Pt[] = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => ({ x: p.x + x, y: p.y + y, l: p.l })); nb.push(...(st.get(i) ?? []));
				for (const t of nb) {
					if (t.x < 0 || t.y < 0 || t.x >= map.width || t.y >= map.height || !map.levels[t.l].table[t.x][t.y]) continue; const j = at(t);
					if (door.has(j) && !n.got.has('k' + door.get(j))) continue;
					const v = scAt.get(j); if (v !== undefined && def.scenarios[v].kind.type === 'block' && !def.scenarios[v].kind.scenarioIndexes.every((z: number) => n.got.has('s' + z))) continue;
					const w = c + 1 + (isKill(j) ? 1e5 : 0); if (w < dist[j]) { dist[j] = w; prev[j] = i; pts.set(j, t); push(w, t); }
				} } if (b.length) b.sort((x, y) => x[0] - y[0]); }
			return { dist, trace: (p: Pt) => { const o: Pt[] = []; for (let i = at(p); i !== -1; i = prev[i]) o.push(pts.get(i)!); return o.reverse(); }, isKill };
		};
		const solve = (id: string, goals: number[], exit: boolean, reward?: number): Route | null => {
			const want = [...new Set([...goals])]; const best = new Map<string, number>(); let open: N[] = [{ pos: map.start, got: new Set(), dead: new Set(), cost: 0, legs: [] }];
			for (let it = 0; open.length && it < 6000; it++) {
				let bi = 0; for (let i = 1; i < open.length; i++) if (open[i].cost < open[bi].cost) bi = i; const n = open.splice(bi, 1)[0];
				const ok = want.every(v => n.got.has('s' + v));
				if (n.legs.at(-1)?.exit || (ok && !exit)) return { id, reward, legs: n.legs, fights: n.legs.reduce((a, l) => a + l.fights, 0) };
				const r = reach(n);
				const go = (p: Pt, extra: Partial<Leg>, tok?: string) => {
					const d = r.dist[at(p)]; if (!isFinite(d)) return; const tr = r.trace(p); const dead = new Set(n.dead); let fights = 0; const got = new Set(n.got);
					for (const c of tr.slice(1)) { const i = at(c); if (r.isKill(i) && !dead.has(i)) { fights++; } if (guard.has(i) || scAt.has(i)) dead.add(i); if (scAt.has(i)) got.add('s' + scAt.get(i)); }
					if (tok) got.add(tok); const m: N = { pos: p, got, dead, cost: n.cost + d, legs: [...n.legs, { path: tr, fights, ...extra }] };
					const k = [...got].filter(x => x[0] === 'k' || want.includes(+x.slice(1)) || need.includes(+x.slice(1))).sort().join() + '|' + at(p) + (extra.exit ? 'E' : ''); if ((best.get(k) ?? Infinity) <= m.cost) return; best.set(k, m.cost); open.push(m);
				};
				for (const i of S.items) if (i.kind === 'IKey' && !n.got.has('k' + i.value)) go({ x: i.x, y: i.y, l: i.l }, { key: i.value }, 'k' + i.value);
				for (const i of S.items) if (i.kind === 'IScenario' && !n.got.has('s' + i.value) && (want.includes(i.value) || need.includes(i.value))) go({ x: i.x, y: i.y, l: i.l }, { reward: i.value });
				if (ok && exit) go(map.exit, { exit: true });
			}
			return null;
		};
		const icons = (done: Set<number>) => def.scenarios.map((s: any) => (s.kind.type === 'block' && !s.kind.scenarioIndexes.every((z: number) => done.has(z)) ? { kind: 'DIBlock' } : { kind: 'DINothing' }));
		const replay = (r: Route) => {
			// Every step must be accepted by the game's own movement rules
			let state: any = { position: { ...map.start }, keys: [], flags: new Set(), locked: false, fog: null }; const done = new Set<number>();
			for (const leg of r.legs) for (const p of leg.path.slice(1)) {
				const h = state.position, dir = p.l > h.l ? 'down' : p.l < h.l ? 'up' : p.x > h.x ? 'east' : p.x < h.x ? 'west' : p.y > h.y ? 'south' : 'north';
				const m = ex.decideMtDungeonMove({ map, state, direction: dir, scenarioIcons: icons(done) });
				if (m.kind !== 'command' || !m.moved || m.position.x !== p.x || m.position.y !== p.y || m.position.l !== p.l) throw new Error(`Route ${file}/${r.id} refused by the game at ${JSON.stringify(h)} going ${dir}: ${JSON.stringify(m).slice(0, 200)}`);
				state = ex.applyMtDungeonArrival(map, { ...state, position: m.position }); const v = scAt.get(at(p)); if (v !== undefined) done.add(v);
				if (guard.has(at(p))) state.flags.add(sc.getMtFlagIndex(map, p.l, p.x, p.y));
			}
		};
		const add = (r: Route | null, what: string) => { if (!r) throw new Error(`No route found in ${file} for ${what}`); replay(r); S.routes.push(r); };
		if (S.rewards.length) add(solve('all', S.rewards, true), 'all');
		add(solve('exit', [], true), 'exit');
		if (S.rewards.length > 1) for (const v of S.rewards) add(solve('r' + v, [v], false, v), 'reward ' + v);
	}
	return S;
}
export const all: Dungeon[] = dungeons.fr.map(def => { const open = dungeonOpen(def.id); return { id: def.id, open, def, stages: (cat.MT_DUNGEON_MAPS[def.id] as string[]).map((f, i) => build(f, def.stages[i], open)) }; }).sort((a, b) => +b.open - +a.open);
