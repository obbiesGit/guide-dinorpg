// Fails when a page links to a page, anchor or image that does not exist.
import fs from 'node:fs'; import path from 'node:path';
const D = path.resolve('dist'), files = fs.readdirSync(D, { recursive: true }).map(String).filter(f => f.endsWith('.html')); const ids = new Map(); let bad = new Set(), n = 0;
const read = f => fs.readFileSync(f, 'utf8'); const idsOf = f => { if (!ids.has(f)) ids.set(f, new Set([...read(f).matchAll(/ id="([^"]+)"/g)].map(m => m[1]))); return ids.get(f); };
for (const f of files) { const p = path.join(D, f), h = read(p);
	for (const m of h.matchAll(/(?:href|src|data-src)="([^"]+)"/g)) { let u = m[1].replace(/&amp;/g, '&'); if (/^(https?:|mailto:|data:|\/)/.test(u) || !u) continue; n++; const [a, b] = u.split('#'); const t = a ? path.resolve(path.dirname(p), a.split('?')[0]) : p; if (!fs.existsSync(t)) bad.add(`${f} -> ${u}`); else if (b && t.endsWith('.html') && !idsOf(t).has(b)) bad.add(`${f} -> ${u}`); }
	const seen = new Set(); for (const m of h.matchAll(/ id="([^"]+)"/g)) { if (seen.has(m[1])) bad.add(`${f}: duplicate id ${m[1]}`); seen.add(m[1]); }
	if (/undefined|\[object|NaN/.test(h.replace(/<script[\s\S]*?<\/script>/g, ''))) bad.add(`${f}: contains undefined/NaN`);
	if (/\{\w:\w+\}/.test(h)) bad.add(`${f}: unresolved token`); }
console.log(`${files.length} pages, ${n} links checked, ${bad.size} problems`); [...bad].slice(0, 60).forEach(x => console.log(x)); process.exit(bad.size ? 1 : 0);
