#!/usr/bin/env node
// DESIGN.md is the one source of the design tokens (Google's DESIGN.md format). This writes
// src/design/tokens.css from it: as a Vite plugin (on start, on build, on every save of DESIGN.md)
// or by hand with `node scripts/design-tokens.mjs`. Never edit tokens.css: edit DESIGN.md.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { lint } from '@google/design.md/linter';

const SYSTEM = /^(ui-[a-z-]+|system-ui|-apple-system|sans-serif|serif|monospace|cursive|'?segoe ui'?|helvetica.*|arial|georgia)$/i;

/** The CSS name of a colour token: primary is the accent every page already reads. */
const colorName = (name) => ({ primary: 'accent', 'on-primary': 'accent-text' })[name] ?? name;

const dimension = (d) => (d && typeof d === 'object' && 'value' in d ? `${d.value}${d.unit ?? ''}` : d == null ? undefined : String(d));
const first = (family) => family.split(',')[0].trim().replace(/^['"]|['"]$/g, '');
const stack = (family) => {
  if (family.includes(',')) return family;
  return `'${family}', ${/mono/i.test(family) ? 'ui-monospace, monospace' : 'ui-sans-serif, system-ui, sans-serif'}`;
};

/** The tokens.css text for a DESIGN.md text. Throws when the file cannot be read as DESIGN.md. */
export function tokensCss(markdown) {
  const ds = lint(markdown).designSystem;
  const light = [];
  const dark = [];
  for (const [path, value] of ds.colors ?? []) {
    const [group, ...rest] = path.split('.');
    const hex = value.hex ?? String(value);
    if (group === 'dark' && rest.length) dark.push([colorName(rest.join('-')), hex]);
    else if (group === 'light' && rest.length) light.push([colorName(rest.join('-')), hex]);
    else light.push([colorName(path.replaceAll('.', '-')), hex]);
  }

  const type = [...(ds.typography ?? [])];
  const families = new Map(); // family -> weights used
  const fontOf = (re) => type.find(([n]) => re.test(n))?.[1]?.fontFamily;
  const lines = [];
  for (const [name, t] of type) {
    const key = name.replaceAll('.', '-');
    if (t.fontFamily) {
      lines.push([`type-${key}-family`, stack(t.fontFamily)]);
      const f = first(t.fontFamily);
      if (!SYSTEM.test(f)) families.set(f, new Set([...(families.get(f) ?? []), t.fontWeight ?? 400]));
    }
    if (t.fontSize) lines.push([`type-${key}-size`, dimension(t.fontSize)]);
    if (t.fontWeight) lines.push([`type-${key}-weight`, String(t.fontWeight)]);
    if (t.lineHeight) lines.push([`type-${key}-line`, dimension(t.lineHeight)]);
    if (t.letterSpacing) lines.push([`type-${key}-tracking`, dimension(t.letterSpacing)]);
  }
  const body = fontOf(/^body-md$/) ?? fontOf(/^body/) ?? 'ui-sans-serif, system-ui, sans-serif';
  lines.push(['font-body', stack(body)]);
  lines.push(['font-display', stack(fontOf(/^(headline|display)/) ?? body)]);
  lines.push(['font-label', stack(fontOf(/^label/) ?? body)]);

  for (const [name, d] of ds.rounded ?? []) lines.push([`radius-${name.replaceAll('.', '-')}`, dimension(d)]);
  const radius = ds.rounded?.get('md') ?? [...(ds.rounded?.values() ?? [])][0];
  if (radius) lines.push(['radius', dimension(radius)]);
  for (const [name, d] of ds.spacing ?? []) lines.push([`space-${name.replaceAll('.', '-')}`, dimension(d)]);
  for (const [name, m] of ds.motion ?? []) {
    if (m.duration) lines.push([`motion-${name}-duration`, dimension(m.duration)]);
    if (m.timingFunction) lines.push([`motion-${name}-easing`, m.timingFunction]);
  }

  // Fonts: Google Fonts by default; `fonts:` in DESIGN.md gives a family's axes, or `local` when the
  // project serves it itself.
  const custom = ds.unknownKeyValues?.fonts ?? {};
  const params = [...families]
    .filter(([f]) => custom[f] !== 'local')
    .map(([f, w]) => `family=${f.replaceAll(' ', '+')}:${custom[f] ?? `wght@${[...w].sort((a, b) => a - b).join(';')}`}`);

  const block = (pairs) => pairs.filter(([, v]) => v != null).map(([k, v]) => `  --${k}: ${v};`).join('\n');
  return [
    '/* Generated from DESIGN.md by scripts/design-tokens.mjs. Do not edit: edit DESIGN.md. */',
    ...(params.length ? [`@import url('https://fonts.googleapis.com/css2?${params.join('&')}&display=swap');`] : []),
    `:root {\n${block([...light, ...lines])}\n  color-scheme: ${dark.length ? 'light dark' : 'light'};\n}`,
    ...(dark.length ? [`@media (prefers-color-scheme: dark) {\n  :root {\n${block(dark).replaceAll('\n', '\n  ').replace(/^/, '  ')}\n  }\n}`] : []),
    '',
  ].join('\n');
}

/** The DESIGN.md keys a world owns: choosing a world replaces them, the rest stays. */
export const WORLD_KEYS = ['colors', 'typography', 'rounded', 'fonts', 'components'];

/**
 * DESIGN.md with a world's tokens (src/design/worlds/<world>.yaml): its front matter keeps every
 * other key (name, description, spacing, motion) and the prose stays as written.
 */
export function withWorld(markdown, preset) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(markdown);
  if (!m) throw new Error('DESIGN.md has no front matter.');
  const chunks = (text) => text.split(/\r?\n(?=[A-Za-z_])/).filter((c) => /^[A-Za-z_]/.test(c));
  const key = (chunk) => chunk.split(':')[0].trim();
  const kept = chunks(m[1]).filter((c) => !WORLD_KEYS.includes(key(c)));
  const added = chunks(preset.replace(/^#.*\r?\n/gm, '')).filter((c) => WORLD_KEYS.includes(key(c)));
  return `---\n${[...kept, ...added].map((c) => c.replace(/\s+$/, '')).join('\n')}\n---\n${markdown.slice(m[0].length)}`;
}

/** Writes src/design/tokens.css under root; returns false when DESIGN.md is missing. */
export function writeTokens(root = process.cwd()) {
  const source = join(root, 'DESIGN.md');
  if (!existsSync(source)) return false;
  const target = join(root, 'src/design/tokens.css');
  const css = tokensCss(readFileSync(source, 'utf8'));
  if (!existsSync(target) || readFileSync(target, 'utf8') !== css) writeFileSync(target, css);
  return true;
}

/** The Vite plugin: tokens.css follows DESIGN.md, from the first request to every save. */
export function designTokens() {
  let root = process.cwd();
  return {
    name: 'pono-design-tokens',
    configResolved(config) {
      root = config.root;
      writeTokens(root);
    },
    configureServer(server) {
      const source = join(root, 'DESIGN.md');
      server.watcher.add(source);
      server.watcher.on('change', (file) => {
        if (file !== source) return;
        try {
          writeTokens(root);
        } catch (error) {
          server.config.logger.error(`DESIGN.md: ${error.message}`);
        }
      });
    },
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const world = process.argv[2] === '--world' ? process.argv[3] : undefined;
  if (world) {
    const preset = join(process.cwd(), 'src/design/worlds', `${world}.yaml`);
    if (!/^[a-z0-9-]+$/.test(world) || !existsSync(preset)) {
      console.error(`No world « ${world} » in src/design/worlds/.`);
      process.exit(1);
    }
    const design = join(process.cwd(), 'DESIGN.md');
    writeFileSync(design, withWorld(readFileSync(design, 'utf8'), readFileSync(preset, 'utf8')));
    writeFileSync(
      join(process.cwd(), 'src/design/world.css'),
      `/* The project's visual world: the tokens (generated from DESIGN.md), then one world's layout. */\n@import './tokens.css';\n@import './worlds/${world}.css';\n`,
    );
    console.log(`World « ${world} »: its tokens are in DESIGN.md, its layout in world.css.`);
  }
  if (!writeTokens()) {
    console.error('DESIGN.md is missing.');
    process.exit(1);
  }
  console.log('src/design/tokens.css written from DESIGN.md.');
}
