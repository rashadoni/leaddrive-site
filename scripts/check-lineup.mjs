// The site and the /live presentation name one product lineup. The presentation's module map
// (`MODS` in public/live/index.html) and the site's list (`PRODUCT_LINEUP` in lib/product-map.ts,
// whose length is the module count on the site) must hold the same tiles under the same names,
// and the presentation's typed fallbacks for the count must equal it. On 2026-12-04 the two
// said 14 and 19 for months; this makes a disagreement fail the build instead.
import { readFileSync } from 'node:fs';

const live = readFileSync(new URL('../public/live/index.html', import.meta.url), 'utf8');
const map = readFileSync(new URL('../lib/product-map.ts', import.meta.url), 'utf8');

const modsBlock = live.match(/var MODS = \[([\s\S]*?)\n {2}\];/);
if (!modsBlock) fail('public/live/index.html: no `var MODS = [...]` block');
const tiles = [...modsBlock[1].matchAll(/\['[a-z]+', '([^']+)', '[^']*', '([a-z]+)'\]/g)].map((m) => ({ name: m[1], live: m[2] }));

const lineupBlock = map.match(/export const PRODUCT_LINEUP[^=]*= \[([\s\S]*?)\n\];/);
if (!lineupBlock) fail('lib/product-map.ts: no `PRODUCT_LINEUP` list');
const lineup = [...lineupBlock[1].matchAll(/\{ live: '([a-z]+)', name: '([^']+)'/g)].map((m) => ({ live: m[1], name: m[2] }));

const problems = [];
if (!tiles.length) problems.push('the presentation map has no tiles');
if (!lineup.length) problems.push('PRODUCT_LINEUP is empty');
const byLive = (list) => new Map(list.map((x) => [x.live, x.name]));
const a = byLive(tiles), b = byLive(lineup);
for (const [key, name] of a) {
  if (!b.has(key)) problems.push(`presentation tile "${name}" (${key}) is missing from PRODUCT_LINEUP`);
  else if (b.get(key) !== name) problems.push(`"${key}": presentation says "${name}", PRODUCT_LINEUP says "${b.get(key)}"`);
}
for (const [key, name] of b) if (!a.has(key)) problems.push(`PRODUCT_LINEUP entry "${name}" (${key}) has no tile in the presentation`);
for (const t of tiles) if (!live.includes(`data-name="${t.live}"`)) problems.push(`presentation tile "${t.name}" opens scene "${t.live}", which does not exist`);
for (const m of live.matchAll(/<span data-mod-count>(\d+)<\/span>/g)) {
  if (Number(m[1]) !== tiles.length) problems.push(`presentation shows ${m[1]} modules before its script runs, but its map has ${tiles.length}`);
}

// The home page's module index (components/marketing/OneDay.tsx) lists the lineup by the same keys.
const oneDay = readFileSync(new URL('../components/marketing/OneDay.tsx', import.meta.url), 'utf8');
const grouped = [...oneDay.matchAll(/live: \[([^\]]*)\] \}/g)].flatMap((m) => [...m[1].matchAll(/'([a-z]+)'/g)].map((x) => x[1]));
const indexed = new Set([...oneDay.matchAll(/^  ([a-z]+): \{ name: /gm)].map((m) => m[1]));
if (!grouped.length) problems.push('OneDay.tsx: no GROUPS in the module index');
for (const key of b.keys()) {
  if (!grouped.includes(key)) problems.push(`PRODUCT_LINEUP entry "${b.get(key)}" (${key}) is in no group of the home page index (OneDay.tsx GROUPS)`);
  if (!indexed.has(key)) problems.push(`PRODUCT_LINEUP entry "${b.get(key)}" (${key}) has no line in the home page index (OneDay.tsx INDEX)`);
}
for (const key of grouped) if (!b.has(key)) problems.push(`the home page index lists "${key}", which is not in PRODUCT_LINEUP`);

// Every tile of the home page board has its small picture and its opened card (ModuleMinis.tsx, ModuleDeck.tsx):
// a module without them would silently drop out of the board.
const minis = readFileSync(new URL('../components/marketing/ModuleMinis.tsx', import.meta.url), 'utf8');
const deck = readFileSync(new URL('../components/marketing/ModuleDeck.tsx', import.meta.url), 'utf8');
const pictured = new Set([...minis.matchAll(/^  ([a-z]+): <Svg>/gm)].map((m) => m[1]));
const carded = new Set([...deck.matchAll(/^  ([a-z]+): \{ (?:scene|about|inside): /gm)].map((m) => m[1]));
for (const key of b.keys()) {
  if (!pictured.has(key)) problems.push(`PRODUCT_LINEUP entry "${b.get(key)}" (${key}) has no picture in ModuleMinis.tsx`);
  if (!carded.has(key)) problems.push(`PRODUCT_LINEUP entry "${b.get(key)}" (${key}) has no card in ModuleDeck.tsx DETAIL`);
}

if (problems.length) fail(problems.join('\n'));
console.log(`lineup: ${tiles.length} modules, the presentation and the site agree`);

function fail(message) {
  console.error(`check-lineup: ${message}`);
  process.exit(1);
}
