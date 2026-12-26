// Average XP per fight, by place and level: the game's own encounter and XP rules, replayed many times.
// Mirrors generateMonsterList and rewardFightVsMonsters in app/server/src/Fight/Service/fight.service.ts.
import path from 'node:path';
import * as g from './game.ts';
const { getLevelXp, calculatePvExp } = await import(path.join(g.GAME, 'packages/core/src/utils/dinozUtils.ts'));
const cfg = g.src('app/server/src/config/game.config.ts').split('production: {')[1], num = (k: string) => +new RegExp(k + ': (\\d+)').exec(cfg)![1];
const MAX = num('maxLevel'), FIRST = num('initialMaxLevel');
export const CAP = FIRST;
export { getLevelXp };
export const LEVELING_SRC = ['app/server/src/Fight/Service/fight.service.ts', 'packages/core/src/utils/dinozUtils.ts', 'packages/core/src/models/monster/monsterList.ts', 'packages/core/src/models/trainingCenter/trainingCenter.ts'];

let seed = 1; const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = <T>(l: [T, number][]): T => { let r = rnd() * l.reduce((a, x) => a + x[1], 0); for (const [v, w] of l) if ((r -= w) < 0) return v; return l.at(-1)![0]; };
const proba = (lv: number, p: number, m: number) => { let d = lv - m; if (d < 0) { if (d < -3) return 0; d = -d * 3; } return Math.round((p * 1000) / (3 + d ** 1.5)); };
const NEWB = [15, 10, 6.6, 4.3, 2.5];

// Gold of one fight for the whole team: about 605 per Dinoz, x10 once in 100 and x3 ten times in 100, less in a group
const GOLD = 605 * 1.29;
export type Result = { gold: number; xp: number; fights: number; hp: number; mlv: number; count: number; names: string[] };
/** n Dinoz of the same level. genLevel: level used to pick the monsters (training centre). */
export function simulate(pool: any[], level: number, n: number, trials = 1200, genLevel = level, mult = 1): Result {
	seed = level * 7919 + n; const power = Math.round(genLevel * n * ((n + 2) / (n * 2 + 1))), step = Math.max(Math.round(power / 4), 2); let xp = 0, gold = 0, hp = 0, cnt = 0, lvs = 0; const seen = new Map<string, number>();
	for (let i = 0; i < trials; i++) {
		const roll = Math.floor(rnd() * 100); let ml = pool.map(m => [m, proba(genLevel, m.special ? (m.odds >= roll ? 100 : 0) : m.odds, m.level)] as [any, number]); if (!ml.some(x => x[1] > 0)) ml = ml.map(x => [x[0], 100]); ml = ml.filter(x => x[1] > 0);
		const list: any[] = []; let lv = 0;
		while (lv < power) { const m = pick(ml); const c = 1 + (m.groups ? pick(m.groups.map((x: any) => [x.quantity, x.odds])) as number : 0); for (let k = 0; k < c; k++) { lv += m.level; list.push(m); if (m.groups && c > 1 && lv >= power) break; } if (m.special) break; lv += step; }
		let fg = 0, malus = 1; for (let k = 2; k <= n; k++) malus -= 0.5 * 0.1 ** (k - 2); for (const m of list) fg += (m.gold ?? 1) * (m.level >= level ? 1 : 4 / (4 + level - m.level)); gold += GOLD * n * (fg >= 1 ? fg * malus : fg);
		let x = 0; for (const m of list) { x += ((m.xp ?? 10) * (m.level >= level ? 1 : 4 / (4 + level - m.level)) + (NEWB[level - 1] ?? 0)) / n + (Math.abs(m.level - level) <= 5 && m.xpBonus ? m.xpBonus : 0); hp += m.hp; lvs += m.level; cnt++; }
		for (const m of new Set(list)) seen.set(m.name, (seen.get(m.name) ?? 0) + 1);
		xp += Math.round(calculatePvExp(x, level, MAX, FIRST) * mult);
	}
	xp /= trials; return { gold: gold / trials, xp, fights: Math.ceil(getLevelXp(level) / xp), hp: hp / trials, mlv: lvs / cnt, count: cnt / trials, names: [...seen].sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]) };
}
export const poolAt = (p: any) => g.monsters.filter((m: any) => m.name !== 'febreza' && !m.events?.length && m.zones.includes(p.map) && (!m.places?.length || m.places.includes(p.placeId)) && m.odds > 0);
/** Places grouped by identical monsters */
export const spots = (() => { const by = new Map<string, { zone: string; places: number[]; pool: any[] }>(); for (const p of g.places) { if (p.gotoPlaceId || !p.placeId || !g.reach.places.has(p.placeId)) continue; const pool = poolAt(p); if (!pool.length) continue; const k = p.map + '|' + pool.map((m: any) => m.id).join(); const o = by.get(k); o ? o.places.push(p.placeId) : by.set(k, { zone: p.map, places: [p.placeId], pool }); } return [...by.values()]; })();
