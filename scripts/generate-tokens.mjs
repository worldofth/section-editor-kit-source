// SEK brand token pipeline: regenerates the six tonal palettes with CAM16/HCT
// certainty, writes the resulting hexes back into tokens.json with a
// provenance note, enforces WCAG AA (tone-delta construction + hex-level
// gate), and emits src/styles/tokens.generated.css.
//
// Mirrors scripts/generate-schema.js / scripts/check-schema-freshness.js:
// this module exports the pure computation (computeArtifacts) so
// scripts/check-tokens-freshness.js can recompute in memory and diff against
// the committed artefacts without touching disk.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

const projectRoot = resolve(import.meta.dirname, '..');
const TOKENS_PATH = resolve(
  projectRoot,
  '.context/brand/subjects/wp-component-editor/system/tokens.json',
);
const CSS_OUT_PATH = resolve(projectRoot, 'src/styles/tokens.generated.css');
const MCU_BASE = resolve(
  projectRoot,
  'node_modules/@material/material-color-utilities',
);

// The published @material/material-color-utilities@0.4.0 barrel (index.js)
// transitively imports scheme/scheme_*.js files that reference
// '../dynamiccolor/dynamic_scheme' WITHOUT a .js extension — a bug in the
// published package that fails Node's strict ESM resolution
// (ERR_MODULE_NOT_FOUND) the instant anything imports the bare package
// specifier ('@material/material-color-utilities'). None of the four symbols
// this script needs (Hct, TonalPalette, Contrast, hexFromArgb/argbFromHex)
// touch that broken import chain, so each submodule is imported directly by
// file path. This bypasses the package's `exports` map — which only gates
// resolution through the bare specifier, not direct file-path imports — and
// avoids pulling in the broken files entirely.
//
// UPGRADE MARKER: this workaround is pinned to 0.4.0's internal file layout.
// On ANY @material/material-color-utilities version bump you MUST:
//   1. Re-verify the four resolved submodule paths below still exist and still
//      export these symbols (hct/hct.js, palettes/tonal_palette.js,
//      contrast/contrast.js, utils/string_utils.js). A file move will break
//      loadMcu() at runtime, not at install time.
//   2. Retest a plain bare-specifier import first
//      (`node -e "import('@material/material-color-utilities')"`) — if the
//      barrel defect is fixed upstream, drop this file-path workaround and
//      import the symbols normally instead of carrying it forward.
async function loadMcu() {
  const [{ Hct }, { TonalPalette }, { Contrast }, { hexFromArgb, argbFromHex }] =
    await Promise.all([
      import(pathToFileURL(resolve(MCU_BASE, 'hct/hct.js')).href),
      import(pathToFileURL(resolve(MCU_BASE, 'palettes/tonal_palette.js')).href),
      import(pathToFileURL(resolve(MCU_BASE, 'contrast/contrast.js')).href),
      import(pathToFileURL(resolve(MCU_BASE, 'utils/string_utils.js')).href),
    ]);
  return { Hct, TonalPalette, Contrast, hexFromArgb, argbFromHex };
}

// Per-palette anchor tone: hue/chroma are recovered from this tone's current
// $value rather than hardcoded, so a stable run (anchor already CAM16-exact)
// reproduces the same coordinates on every regeneration.
const PALETTE_ANCHORS = {
  green: '20',
  lavender: '40',
  amber: '40',
  red: '40',
  neutral: '95',
  'neutral-variant': '50',
};

const TEXT_CONTRAST_THRESHOLD = 4.5;

function regeneratePalettes(tokens, { Hct, TonalPalette, hexFromArgb, argbFromHex }) {
  const palettes = {};
  const coordinates = {};
  for (const [paletteName, anchorTone] of Object.entries(PALETTE_ANCHORS)) {
    const anchorHex = tokens.sek.color[paletteName][anchorTone].$value;
    const hct = Hct.fromInt(argbFromHex(anchorHex));
    coordinates[paletteName] = {
      anchorTone,
      anchorHex,
      hue: hct.hue,
      chroma: hct.chroma,
    };
    const tonalPalette = TonalPalette.fromHueAndChroma(hct.hue, hct.chroma);
    const toneKeys = Object.keys(tokens.sek.color[paletteName]);
    palettes[paletteName] = {};
    for (const toneKey of toneKeys) {
      const hex = hexFromArgb(tonalPalette.tone(Number(toneKey)));
      palettes[paletteName][toneKey] = '#' + hex.slice(1).toUpperCase();
    }
  }
  return { palettes, coordinates };
}

function getByPath(tokens, path) {
  let node = tokens;
  for (const part of path.split('.')) {
    node = node?.[part];
  }
  return node;
}

/** Direct-alias {sek.color.<palette>.<tone>} match — used for the tone-delta layer. */
function paletteToneMatch(raw) {
  if (typeof raw !== 'string') return null;
  const match = /^\{sek\.color\.([a-z-]+)\.(\d+)\}$/.exec(raw);
  if (!match) return null;
  return { palette: match[1], tone: Number(match[2]) };
}

/**
 * Recursively resolves a DTCG `{a.b.c}` alias string to its final literal
 * value, with a cycle guard. Primitive-palette leaves resolve to the
 * REGENERATED hex (not the stale $value still sitting in the parsed
 * `tokens` object) so CSS emission and the contrast gate both see
 * CAM16-certain colours even before the tokens.json write-back lands on
 * disk.
 */
function resolveAlias(raw, tokens, palettes, seen = new Set()) {
  if (typeof raw !== 'string') return raw;
  const match = /^\{([^}]+)\}$/.exec(raw);
  if (!match) return raw; // literal (hex, dimension, etc.)
  const path = match[1];
  if (seen.has(path)) {
    throw new Error(`Alias cycle detected: ${[...seen, path].join(' -> ')}`);
  }
  const parts = path.split('.');
  if (
    parts[0] === 'sek' &&
    parts[1] === 'color' &&
    parts.length === 4 &&
    palettes[parts[2]] &&
    palettes[parts[2]][parts[3]] !== undefined
  ) {
    return palettes[parts[2]][parts[3]];
  }
  const node = getByPath(tokens, path);
  if (!node || typeof node.$value === 'undefined') {
    throw new Error(`Unresolved alias reference: {${path}}`);
  }
  const nextSeen = new Set(seen);
  nextSeen.add(path);
  return resolveAlias(node.$value, tokens, palettes, nextSeen);
}

function derivePairings(groupObj) {
  const pairs = [];
  for (const key of Object.keys(groupObj)) {
    if (!key.startsWith('on-')) continue;
    const baseKey = key.slice(3);
    if (groupObj[baseKey]) pairs.push([key, baseKey]);
  }
  return pairs;
}

function srgbToLinear(channel) {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex, argbFromHex) {
  const argb = argbFromHex(hex);
  const r = (argb >> 16) & 0xff;
  const g = (argb >> 8) & 0xff;
  const b = argb & 0xff;
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}

function wcagRatio(hexA, hexB, argbFromHex) {
  const la = relativeLuminance(hexA, argbFromHex);
  const lb = relativeLuminance(hexB, argbFromHex);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Two-layer AA gate over every on-<name>/<name> pairing in sek.color.light and
 * sek.color.dark:
 *  (a) tone-delta construction rule — only when BOTH sides are direct
 *      primitive-palette aliases (Contrast.ratioOfTones on the tone labels).
 *  (b) WCAG relative-luminance contrast from the resolved hexes — applies to
 *      EVERY pair, including literal-hex sides such as #FFFFFF.
 * Every declared pairing defaults to the 4.5:1 text threshold; none of this
 * brand's pairings are classified at the 3:1 UI threshold (see handoff).
 */
function runContrastGate(tokens, palettes, { Contrast, argbFromHex }) {
  const results = [];
  const violations = [];
  for (const scheme of ['light', 'dark']) {
    const group = tokens.sek.color[scheme];
    for (const [onKey, baseKey] of derivePairings(group)) {
      const onRaw = group[onKey].$value;
      const baseRaw = group[baseKey].$value;
      const onHex = resolveAlias(onRaw, tokens, palettes);
      const baseHex = resolveAlias(baseRaw, tokens, palettes);
      const onPT = paletteToneMatch(onRaw);
      const basePT = paletteToneMatch(baseRaw);

      let toneRatio = null;
      if (onPT && basePT) {
        toneRatio = Contrast.ratioOfTones(onPT.tone, basePT.tone);
        if (toneRatio < TEXT_CONTRAST_THRESHOLD) {
          violations.push(
            `[tone-delta] sek.color.${scheme}.${onKey} vs .${baseKey}: tone-construction ratio ${toneRatio.toFixed(3)} < ${TEXT_CONTRAST_THRESHOLD} (${onHex} vs ${baseHex})`,
          );
        }
      }

      const hexRatio = wcagRatio(onHex, baseHex, argbFromHex);
      if (hexRatio < TEXT_CONTRAST_THRESHOLD) {
        violations.push(
          `[wcag-hex] sek.color.${scheme}.${onKey} (${onHex}) vs .${baseKey} (${baseHex}): ratio ${hexRatio.toFixed(3)} < ${TEXT_CONTRAST_THRESHOLD}`,
        );
      }

      results.push({
        scheme,
        onKey,
        baseKey,
        onHex,
        baseHex,
        toneRatio,
        hexRatio,
        threshold: TEXT_CONTRAST_THRESHOLD,
      });
    }
  }
  return { results, violations };
}

const PROVENANCE_NOTE = (spec, taskId, date) =>
  `Colour values are CAM16-certain: regenerated by scripts/generate-tokens.mjs (${spec} ${taskId}, ${date}) from the seed and per-palette anchors; do not hand-edit — run npm run generate:tokens.`;

/**
 * Surgical text-level write-back: every changed primitive $value is replaced
 * in place (fixed 7-char "#RRGGBB" length, so no offset drift across
 * replacements), and the notes[0] provenance caveat is swapped only when a
 * value actually changed or the old Lab-approximation caveat is still
 * present. tokens.json is otherwise parsed only for reading — never
 * re-serialized — so the maker's sign-off diff shows exactly the value (and,
 * on first run, the note) changes.
 */
function writeBackTokensText(tokensText, tokens, palettes, today) {
  const replacements = [];

  for (const [paletteName, tones] of Object.entries(palettes)) {
    const blockRe = new RegExp(`"${paletteName}":\\s*\\{`);
    const blockMatch = blockRe.exec(tokensText);
    if (!blockMatch) {
      throw new Error(`Could not locate palette block for "${paletteName}" in tokens.json`);
    }
    const blockStart = blockMatch.index;
    let depth = 0;
    let i = blockStart + blockMatch[0].length - 1; // positioned at the opening '{'
    for (; i < tokensText.length; i++) {
      if (tokensText[i] === '{') depth++;
      else if (tokensText[i] === '}') {
        depth--;
        if (depth === 0) break;
      }
    }
    const blockEnd = i + 1;
    const blockText = tokensText.slice(blockStart, blockEnd);

    for (const [toneKey, newHex] of Object.entries(tones)) {
      const toneRe = new RegExp(`("${toneKey}":\\s*\\{\\s*"\\$value":\\s*")([^"]+)(")`);
      const m = toneRe.exec(blockText);
      if (!m) {
        throw new Error(`Could not locate tone "${toneKey}" inside palette "${paletteName}"`);
      }
      const oldHex = m[2];
      if (oldHex !== newHex) {
        const valueStart = blockStart + m.index + m[1].length;
        const valueEnd = valueStart + oldHex.length;
        replacements.push({
          start: valueStart,
          end: valueEnd,
          value: newHex,
          token: `${paletteName}.${toneKey}`,
          oldHex,
          newHex,
        });
      }
    }
  }

  const anyValueChanged = replacements.length > 0;

  const currentNote = tokens.$schema.metadata.notes[0];
  const needsNoteUpdate = anyValueChanged || currentNote.includes('Lab-approximated');
  let noteReplacement = null;
  if (needsNoteUpdate) {
    const newNote = PROVENANCE_NOTE('sek-brand-application', 'sba-4-1', today);
    const quotedCurrent = JSON.stringify(currentNote);
    const idx = tokensText.indexOf(quotedCurrent);
    if (idx === -1) {
      throw new Error('Could not locate notes[0] string for provenance replacement');
    }
    noteReplacement = {
      start: idx + 1,
      end: idx + quotedCurrent.length - 1,
      value: newNote,
      token: 'notes[0]',
      oldHex: currentNote,
      newHex: newNote,
    };
    replacements.push(noteReplacement);
  }

  replacements.sort((a, b) => a.start - b.start);
  let updatedTokensText = '';
  let cursor = 0;
  for (const r of replacements) {
    updatedTokensText += tokensText.slice(cursor, r.start) + r.value;
    cursor = r.end;
  }
  updatedTokensText += tokensText.slice(cursor);

  const valueDiffs = replacements.filter((r) => r.token !== 'notes[0]');

  return { updatedTokensText, valueDiffs, anyValueChanged, noteUpdated: needsNoteUpdate };
}

/** Full per-token comparison (changed AND unchanged) for the handoff's sign-off table. */
function buildFullValueDiff(tokens, palettes) {
  const rows = [];
  for (const [paletteName, tones] of Object.entries(palettes)) {
    for (const [toneKey, newHex] of Object.entries(tones)) {
      const oldHex = tokens.sek.color[paletteName][toneKey].$value;
      rows.push({
        token: `${paletteName}.${toneKey}`,
        oldHex,
        newHex,
        changed: oldHex !== newHex,
      });
    }
  }
  return rows;
}

function cssVarName(pathParts) {
  // Two abbreviations documented in the handoff: motion.easing.* collapses to
  // --sek-ease-* (the easing key already carries the "ease-" prefix) and
  // motion.duration.* collapses to --sek-duration-* (dropping the redundant
  // "motion" segment). sek.color.light.* drops the "light" segment since the
  // generated CSS ships the light scheme only (dark is check-only, never
  // emitted). Every other group (primitives, radius, font.*, motion.stagger)
  // uses the generic flatten: join the path segments (minus the leading
  // "sek") with hyphens, prefixed by "--sek-".
  if (pathParts[0] === 'motion' && pathParts[1] === 'easing') {
    return `--sek-${pathParts[2]}`;
  }
  if (pathParts[0] === 'motion' && pathParts[1] === 'duration') {
    return `--sek-duration-${pathParts[2]}`;
  }
  if (pathParts[0] === 'color' && pathParts[1] === 'light') {
    return `--sek-color-${pathParts[2]}`;
  }
  return `--sek-${pathParts.join('-')}`;
}

function cssValueOf(node) {
  if (node.$type === 'cubicBezier') {
    return `cubic-bezier(${node.$value.join(', ')})`;
  }
  return String(node.$value);
}

function renderCss(tokens, palettes) {
  const lines = [];
  lines.push('/* GENERATED by scripts/generate-tokens.mjs — do not edit. Run: npm run generate:tokens */');
  lines.push(':root {');

  for (const paletteName of Object.keys(tokens.sek.color)) {
    if (!palettes[paletteName]) continue; // 'light' / 'dark' are semantic groups, handled separately
    for (const toneKey of Object.keys(tokens.sek.color[paletteName])) {
      lines.push(`  ${cssVarName(['color', paletteName, toneKey])}: ${palettes[paletteName][toneKey]};`);
    }
  }

  for (const key of Object.keys(tokens.sek.color.light)) {
    const resolved = resolveAlias(tokens.sek.color.light[key].$value, tokens, palettes);
    lines.push(`  ${cssVarName(['color', 'light', key])}: ${resolved};`);
  }

  for (const key of Object.keys(tokens.sek.radius)) {
    lines.push(`  ${cssVarName(['radius', key])}: ${cssValueOf(tokens.sek.radius[key])};`);
  }

  for (const sub of ['family', 'size', 'weight']) {
    for (const key of Object.keys(tokens.sek.font[sub])) {
      lines.push(`  ${cssVarName(['font', sub, key])}: ${cssValueOf(tokens.sek.font[sub][key])};`);
    }
  }

  for (const key of Object.keys(tokens.sek.motion.easing)) {
    lines.push(`  ${cssVarName(['motion', 'easing', key])}: ${cssValueOf(tokens.sek.motion.easing[key])};`);
  }
  for (const key of Object.keys(tokens.sek.motion.duration)) {
    lines.push(`  ${cssVarName(['motion', 'duration', key])}: ${cssValueOf(tokens.sek.motion.duration[key])};`);
  }
  for (const key of Object.keys(tokens.sek.motion.stagger)) {
    lines.push(`  ${cssVarName(['motion', 'stagger', key])}: ${cssValueOf(tokens.sek.motion.stagger[key])};`);
  }

  lines.push('}');
  lines.push('');
  return lines.join('\n');
}

/**
 * Pure computation, side-effect-free: reads no files other than the
 * tokens.json text handed in (or read fresh from disk by default) and
 * touches no MCU state outside its own call. scripts/check-tokens-freshness.js
 * imports this to recompute in memory and diff against the committed
 * artefacts.
 */
export async function computeArtifacts({
  tokensText = readFileSync(TOKENS_PATH, 'utf-8'),
  today = new Date().toISOString().slice(0, 10),
} = {}) {
  const mcu = await loadMcu();
  const tokens = JSON.parse(tokensText);

  const { palettes, coordinates } = regeneratePalettes(tokens, mcu);
  const { results: pairings, violations } = runContrastGate(tokens, palettes, mcu);
  const { updatedTokensText, valueDiffs, anyValueChanged, noteUpdated } = writeBackTokensText(
    tokensText,
    tokens,
    palettes,
    today,
  );
  const fullValueDiff = buildFullValueDiff(tokens, palettes);
  const cssText = renderCss(tokens, palettes);

  return {
    updatedTokensText,
    cssText,
    valueDiffs,
    fullValueDiff,
    anyValueChanged,
    noteUpdated,
    coordinates,
    pairings,
    violations,
  };
}

// resolveAlias is also reused by scripts/generate-design-contract.mjs to
// dereference sek.color.light.* aliases to their committed primitive hex
// (called with an empty `palettes` object, which makes it fall through to the
// getByPath branch and resolve directly against tokens.json's own $value
// chain — no MCU regeneration needed for that consumer).
export { TOKENS_PATH, CSS_OUT_PATH, resolveAlias };

async function main() {
  const tokensText = readFileSync(TOKENS_PATH, 'utf-8');
  const artifacts = await computeArtifacts({ tokensText });

  if (artifacts.violations.length > 0) {
    console.error('Contrast gate FAILED:');
    for (const v of artifacts.violations) console.error('  ' + v);
    process.exit(1);
  }

  if (artifacts.updatedTokensText !== tokensText) {
    writeFileSync(TOKENS_PATH, artifacts.updatedTokensText, 'utf-8');
    console.log(`tokens.json updated (${artifacts.valueDiffs.length} value(s) changed, note updated: ${artifacts.noteUpdated}).`);
  } else {
    console.log('tokens.json already up to date.');
  }

  mkdirSync(dirname(CSS_OUT_PATH), { recursive: true });
  writeFileSync(CSS_OUT_PATH, artifacts.cssText, 'utf-8');
  console.log(`${CSS_OUT_PATH} written.`);

  console.log('\nRecovered coordinates:');
  for (const [name, c] of Object.entries(artifacts.coordinates)) {
    console.log(
      `  ${name}: anchor ${c.anchorTone}=${c.anchorHex} -> hue ${c.hue.toFixed(2)}, chroma ${c.chroma.toFixed(2)}`,
    );
  }

  console.log(`\nContrast gate: all ${artifacts.pairings.length} pairings passed (>= ${TEXT_CONTRAST_THRESHOLD}:1).`);
}

const isMainModule =
  process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;
if (isMainModule) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
