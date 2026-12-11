#!/usr/bin/env node
// The design of a Pono app (DESIGN.md, Google's format): Google's own lint, then Pono's rules — the
// shared tokens are there, text stays readable in light and dark (WCAG AA, 4.5:1), two font
// families at most, the chosen world exists. Run before a pull request (`pnpm check`).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { contrastRatio, lint } from '@google/design.md/linter';
import { writeTokens } from './design-tokens.mjs';

const root = process.cwd();
const problems = [];
const notes = [];
const REQUIRED = ['primary', 'on-primary', 'background', 'surface', 'text', 'text-muted', 'line'];
const PAIRS = [
  ['text', 'background'],
  ['text-muted', 'background'],
  ['text', 'surface'],
  ['on-primary', 'primary'],
];
// Google's warnings that make a DESIGN.md wrong rather than incomplete.
const BLOCKING = new Set(['contrast-ratio', 'broken-ref', 'missing-primary', 'missing-typography', 'section-order', 'unknown-key', 'token-like-ignored']);
const DEFAULT_FONTS = /^(inter|roboto|arial|space grotesk)$/i;

const source = join(root, 'DESIGN.md');
if (!existsSync(source)) {
  console.error('DESIGN.md is missing: write the design direction first (skill design-direction).');
  process.exit(1);
}

let report;
try {
  report = lint(readFileSync(source, 'utf8'), { filePath: source });
} catch (error) {
  console.error(`DESIGN.md cannot be read: ${error.message}`);
  process.exit(1);
}
for (const f of report.findings) {
  const line = `${f.path ? `${f.path}: ` : ''}${f.message} (${f.rule})`;
  if (f.severity === 'error' || (f.severity === 'warning' && BLOCKING.has(f.rule))) problems.push(line);
  else if (f.severity === 'warning') notes.push(line);
}

// Colours: the light palette (top level or `light`), and the dark one laid over it.
const colors = report.designSystem.colors ?? new Map();
const light = new Map();
const dark = new Map();
for (const [path, value] of colors) {
  const [group, ...rest] = path.split('.');
  if (group === 'dark' && rest.length) dark.set(rest.join('.'), value);
  else if (group === 'light' && rest.length) light.set(rest.join('.'), value);
  else light.set(path, value);
}
for (const name of REQUIRED) if (!light.has(name)) problems.push(`colors: the token ${name} is missing (top level or in light).`);
const palettes = [['', light], ...(dark.size ? [[' (dark)', new Map([...light, ...dark])]] : [])];
for (const [where, palette] of palettes) {
  const pairs = [...PAIRS, ...[...palette.keys()].filter((k) => palette.has(`on-${k}`) && k !== 'primary').map((k) => [`on-${k}`, k])];
  for (const [fg, bg] of pairs) {
    const a = palette.get(fg), b = palette.get(bg);
    if (!a || !b) continue;
    const r = contrastRatio(a, b);
    if (r < 4.5) problems.push(`colors${where}: ${fg} on ${bg} reads at ${r.toFixed(2)}:1, under 4.5:1.`);
  }
}

// Type: two families at most, and a reason when it is one of the defaults every generated site uses.
const families = new Set([...(report.designSystem.typography ?? new Map()).values()].map((t) => t.fontFamily?.split(',')[0].trim().replace(/^['"]|['"]$/g, '')).filter(Boolean));
if (families.size > 2) problems.push(`typography: ${families.size} font families (${[...families].join(', ')}); two at most.`);
for (const f of families) if (DEFAULT_FONTS.test(f)) notes.push(`typography: ${f} is the default of countless generated sites; keep it only if the brief asks for it.`);

// The world: world.css reads the tokens, then one world that exists.
const dir = join(root, 'src/design');
const worldCss = existsSync(join(dir, 'world.css')) ? readFileSync(join(dir, 'world.css'), 'utf8') : '';
const chosen = /@import\s+['"]\.\/worlds\/([a-z0-9-]+)\.css['"]/.exec(worldCss)?.[1];
if (!/@import\s+['"]\.\/tokens\.css['"]/.test(worldCss)) problems.push("src/design/world.css must import './tokens.css' first.");
if (!chosen) problems.push("src/design/world.css must import one world: @import './worlds/<name>.css';");
const worlds = existsSync(join(dir, 'worlds')) ? readdirSync(join(dir, 'worlds')).filter((f) => f.endsWith('.css')) : [];
if (chosen && !worlds.includes(`${chosen}.css`)) problems.push(`src/design/worlds/${chosen}.css does not exist.`);

if (!problems.length) writeTokens(root);
for (const n of notes) console.warn(`note: ${n}`);
if (problems.length) {
  console.error(`The design is not respected (DESIGN.md):\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`Design respected: « ${report.designSystem.name ?? 'DESIGN.md'} », world « ${chosen} », ${families.size} font ${families.size === 1 ? 'family' : 'families'}, tokens.css up to date.`);
