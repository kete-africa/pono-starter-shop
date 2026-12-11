#!/usr/bin/env node
// The design of a Pono app (skill app-shape, DESIGN.md): the chosen world exists, every world names
// the shared tokens, and its text stays readable (WCAG AA, 4.5:1). Run before a pull request.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const dir = join(root, 'src/design');
const problems = [];
const TOKENS = ['--background', '--surface', '--text', '--text-muted', '--line', '--accent', '--accent-text'];
const PAIRS = [
  ['--text', '--background'],
  ['--text-muted', '--background'],
  ['--text', '--surface'],
  ['--accent-text', '--accent'],
];

if (!existsSync(join(root, 'DESIGN.md'))) problems.push('DESIGN.md is missing.');
const chosen = existsSync(join(dir, 'world.css'))
  ? /@import\s+['"]\.\/worlds\/([a-z0-9-]+)\.css['"]/.exec(readFileSync(join(dir, 'world.css'), 'utf8'))?.[1]
  : undefined;
if (!chosen) problems.push("src/design/world.css must import one world: @import './worlds/<name>.css';");

const worlds = existsSync(join(dir, 'worlds')) ? readdirSync(join(dir, 'worlds')).filter((f) => f.endsWith('.css')) : [];
if (chosen && !worlds.includes(`${chosen}.css`)) problems.push(`src/design/worlds/${chosen}.css does not exist.`);

const hex = (v) => {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v.trim());
  if (!m) return null;
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1];
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
};
const lum = ([r, g, b]) =>
  [r, g, b].map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const blocks = (css) => [...css.matchAll(/:root\s*\{([^}]*)\}/g)].map((m) => Object.fromEntries([...m[1].matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)].map((t) => [t[1], t[2].trim()])));

for (const file of worlds) {
  const palettes = blocks(readFileSync(join(dir, 'worlds', file), 'utf8'));
  const base = palettes[0] ?? {};
  for (const t of TOKENS) if (!(t in base)) problems.push(`${file}: the token ${t} is missing.`);
  palettes.forEach((palette, i) => {
    const p = { ...base, ...palette };
    const where = i === 0 ? '' : ' (dark)';
    for (const [fg, bg] of PAIRS) {
      const a = hex(p[fg] ?? ''), b = hex(p[bg] ?? '');
      if (a && b && ratio(a, b) < 4.5) problems.push(`${file}${where}: ${fg} on ${bg} reads at ${ratio(a, b).toFixed(2)}:1, under 4.5:1.`);
    }
    // Swatches carry their own ink: --sw-N is read with --sw-N-ink.
    for (const [name, value] of Object.entries(p).filter(([k]) => /^--sw-\d+$/.test(k))) {
      const a = hex(p[`${name}-ink`] ?? ''), b = hex(value);
      if (!a) problems.push(`${file}${where}: ${name} has no ${name}-ink.`);
      else if (b && ratio(a, b) < 4.5) problems.push(`${file}${where}: ${name}-ink on ${name} reads at ${ratio(a, b).toFixed(2)}:1, under 4.5:1.`);
    }
  });
}

if (problems.length) {
  console.error(`The design is not respected (DESIGN.md):\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`Design respected: world « ${chosen} », ${worlds.length} worlds readable.`);
