// SEK design-contract pipeline: compiles the detector-parseable frontmatter
// value layer (colors, typography.scale, rounded) from brand tokens.json,
// plus a prose craft-floor body transcluded verbatim from brand's scattered
// craft material, into
// .context/frontend/subjects/wp-component-editor/design-contract.md.
//
// Mirrors scripts/generate-tokens.mjs / scripts/generate-schema.js: this
// module exports the pure computation (computeArtifacts) so
// scripts/check-design-contract-freshness.js can recompute in memory and diff
// against the committed design-contract.md bytes without touching disk.
//
// Unlike generate-tokens.mjs, this pipeline does NOT need to regenerate the
// CAM16 palettes — it only dereferences the sek.color.light.* aliases down to
// the primitive hexes tokens.json already carries (which generate-tokens.mjs
// and its own freshness gate keep CAM16-certain). That is why computeArtifacts
// here is synchronous and has no @material/material-color-utilities
// dependency.
//
// The prose body (qfb-1-2) is a deterministic TRANSCLUSION, not a summary:
// each source below is read fresh from disk on every call and its
// load-bearing block is copied verbatim (no paraphrase, no re-ordering) into
// the body under a heading naming its source. That is what keeps the body
// freshness-checkable — check-design-contract-freshness.js recomputes this
// same transclusion in memory from the same brand sources and diffs.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';
import { resolveAlias } from './generate-tokens.mjs';

const projectRoot = resolve(import.meta.dirname, '..');
const TOKENS_PATH = resolve(
  projectRoot,
  '.context/brand/subjects/wp-component-editor/system/tokens.json',
);
const RULES_PATH = resolve(
  projectRoot,
  '.context/brand/subjects/wp-component-editor/system/rules.json',
);
const VOICE_PATH = resolve(
  projectRoot,
  '.context/brand/subjects/wp-component-editor/system/voice.yaml',
);
const PRINCIPLES_PATH = resolve(
  projectRoot,
  '.context/brand/subjects/wp-component-editor/sessions/distilled-principles-v1.md',
);
const CONTRACT_PATH = resolve(
  projectRoot,
  '.context/frontend/subjects/wp-component-editor/design-contract.md',
);

// The semantic sek.color.light.* roles emitted into the contract's `colors`
// value layer, per generator/frontmatter-contract.md's recommended
// allow-list: every role variants actually render against via the
// bg-primary / text-on-surface utility bridge, plus brand-anchor. The dark
// scheme is deliberately excluded — brand's own token pipeline treats dark as
// check-only and never emits it (see generate-tokens.mjs renderCss). Order is
// fixed so the emitted frontmatter is byte-deterministic across runs.
const LIGHT_COLOR_ROLES = [
  'surface',
  'on-surface',
  'surface-variant',
  'on-surface-variant',
  'outline',
  'outline-variant',
  'primary',
  'on-primary',
  'primary-container',
  'on-primary-container',
  'secondary',
  'on-secondary',
  'secondary-container',
  'on-secondary-container',
  'tertiary',
  'on-tertiary',
  'tertiary-container',
  'on-tertiary-container',
  'error',
  'on-error',
  'error-container',
  'on-error-container',
  'brand-anchor',
];

// sek.font.size xs..5xl, emitted verbatim as typography.scale (brand stores
// these $values as px strings already — no unit conversion).
const TYPOGRAPHY_SCALE_KEYS = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl'];

// sek.radius, emitted verbatim as `rounded`. The "pill" name is load-bearing:
// the detector's addRoundedScale sets its pill flag from a name matching
// /(full|pill|round|rounded-full)$/, so the name must be kept exactly.
const ROUNDED_KEYS = ['none', 'xs', 'sm', 'pill'];

// qfb-3-1: the five-axis expressive-budget vocabulary. Fixed, verbatim,
// hyphenated exactly as written — this is the canonical vocabulary the rest
// of Phase 3 mirrors (qfb-3-2's per-variant direction-contract at fan-out,
// qfb-3-3's pin `budget-profile` key), so a renamed or de-hyphenated axis id
// here silently breaks that downstream schema parity.
//
// Each axis carries three ordered levels, named to mirror brand's own
// `brandWeight` spine as declared in rules.json ("substrate (must not flex
// the brand) | functional (the quiet field) | expressive (conforms most
// tightly to the Logic set)"): restrained ~ substrate, considered ~
// functional, maxed ~ expressive. This is the grounding the task prompt
// asks for — conceptual, not a per-component derivation.
const BUDGET_LEVEL_NAMES = ['restrained', 'considered', 'maxed'];

// `levelDescriptions` are ordered to match BUDGET_LEVEL_NAMES. Entries that
// need to name brand's currently expressive-weighted surfaces use the
// `{{EXPRESSIVE}}` placeholder, resolved at render time from a live read of
// rules.json (see expressiveComponentIds) rather than a hardcoded component
// list — so the "maxed" grounding tracks brand's actual classification and
// stays freshness-checkable instead of silently drifting from it.
const BUDGET_AXES = [
  {
    id: 'color-strategy',
    meaning:
      "How boldly hue, saturation, and color-family breadth are deployed across a variant's surfaces, beyond the WCAG-safe minimum every surface already owes the floor.",
    levelDescriptions: [
      'Neutral and on-surface tokens only, with at most one functional accent color; no primary/secondary/tertiary family plays a compositional role. Mirrors the substrate tier\'s "must not flex the brand."',
      'The primary family plus one supporting family (secondary or tertiary) in feedback/state roles. Mirrors the functional tier\'s "quiet field" — present, disciplined, not loud.',
      'Full primary/secondary/tertiary/brand-anchor family use at the saturation and contrast the tokens license, concentrated on the surfaces brand already classifies expressive ({{EXPRESSIVE}}) — never an invented off-token hue.',
    ],
  },
  {
    id: 'typographic-expression',
    meaning:
      "How much of the sek.font.size ramp (xs through 5xl) a variant spans, and how sharply role differentiation (a display moment versus its supporting body text) reads.",
    levelDescriptions: [
      "Ramp span limited to adjacent steps (for example sm/md/lg), a single weight, minimal role differentiation. Mirrors substrate's must-not-flex discipline applied to type.",
      "A clear two-tier split — a heading step distinct from body — using a deliberate mid-ramp gap. Mirrors the functional tier's quiet-but-legible field.",
      'Full ramp span from xs to 5xl within the same composition, maximum size and weight contrast between a display moment and its supporting text, reserved for the surfaces brand already classifies expressive ({{EXPRESSIVE}}) where the noise is earned.',
    ],
  },
  {
    id: 'depth-materiality',
    meaning:
      "How much radius license and layered depth (shadow, overlap, z-stacking) a variant spends, grounded in sek.radius's none/xs/sm/pill scale and its deliberate absence of a 6-16px middle band.",
    levelDescriptions: [
      "none/xs radius only, flat surfaces, no elevation cues. Mirrors substrate's must-not-flex discipline.",
      "sm radius plus a single elevation cue (a subtle shadow or border) on functional surfaces. Mirrors the functional tier's quiet, minimal materiality.",
      'pill or full radius where the token licenses it, plus layered depth (shadow stacking, overlap, z-order) concentrated on the surfaces brand already classifies expressive ({{EXPRESSIVE}}). No level may place a radius in the banned 6-16px middle band.',
    ],
  },
  {
    id: 'motion',
    meaning:
      "How much orchestration (animated-element count, duration, easing layering, stagger) a variant spends, grounded in sek.motion's easing/duration/stagger tokens and measured post-hoc by the getAnimations() manifest outside the determinism envelope.",
    levelDescriptions: [
      'No motion, or a single instant state-feedback transition. No orchestration.',
      "Functional transitions — hover, focus, enter/exit — using token durations and easings, one animated element at a time. Mirrors the functional tier's quiet field in motion.",
      'Full orchestration — staggered sequences via sek.motion.stagger, layered easings across multiple elements — concentrated on the surfaces brand already classifies expressive ({{EXPRESSIVE}}). Always respects prefers-reduced-motion and never crosses into the floor\'s banned bounce-easing overshoot.',
    ],
  },
  {
    id: 'delight',
    meaning:
      'Compositional boldness and moments of surprise beyond motion alone — the axis the spec\'s own assumption ledger flags as the fuzziest to grade, so its levels lean on countable, structural signals (moment count, surface concentration) rather than a purely subjective "delightfulness" judgment.',
    levelDescriptions: [
      'No unexpected compositional moment; strictly utilitarian layout and copy.',
      'One composed moment (an icon accent, a copy flourish, a small compositional surprise) scoped to a single functional surface.',
      'Multiple composed moments concentrated on the surfaces brand already classifies expressive ({{EXPRESSIVE}}), still bounded by the craft floor — a maxed delight budget cannot introduce a fundamentals violation (gradient-text, purple-slop palette, etc.) to buy its surprise.',
    ],
  },
];

/** The component ids brand currently classifies `brandWeight: "expressive"`,
 * read live from rules.json — the anchor for every axis's "maxed" level. */
function expressiveComponentIds(rules) {
  return rules.components.filter((c) => c.brandWeight === 'expressive').map((c) => c.id);
}

function resolveBudgetAxisText(text, expressiveIds) {
  return text.replace('{{EXPRESSIVE}}', expressiveIds.join(', '));
}

function resolveLightColors(tokens) {
  const colors = {};
  for (const role of LIGHT_COLOR_ROLES) {
    const node = tokens.sek.color.light[role];
    if (!node) {
      throw new Error(`sek.color.light.${role} not found in tokens.json`);
    }
    // Empty `palettes` object: every alias here resolves through the
    // getByPath branch straight to the primitive's committed $value, which
    // is already the CAM16-regenerated hex (guarded by check:tokens).
    colors[role] = resolveAlias(node.$value, tokens, {});
  }
  return colors;
}

function buildTypographyScale(tokens) {
  const scale = {};
  for (const key of TYPOGRAPHY_SCALE_KEYS) {
    const node = tokens.sek.font.size[key];
    if (!node) {
      throw new Error(`sek.font.size.${key} not found in tokens.json`);
    }
    scale[key] = node.$value;
  }
  return scale;
}

function buildRounded(tokens) {
  const rounded = {};
  for (const key of ROUNDED_KEYS) {
    const node = tokens.sek.radius[key];
    if (!node) {
      throw new Error(`sek.radius.${key} not found in tokens.json`);
    }
    rounded[key] = node.$value;
  }
  return rounded;
}

function renderFrontmatter({ colors, scale, rounded }) {
  const lines = ['---', 'colors:'];
  for (const [name, hex] of Object.entries(colors)) {
    lines.push(`  ${name}: "${hex}"`);
  }
  lines.push('typography:');
  lines.push('  scale:');
  for (const [name, size] of Object.entries(scale)) {
    lines.push(`    ${name}: "${size}"`);
  }
  lines.push('rounded:');
  for (const [name, px] of Object.entries(rounded)) {
    lines.push(`  ${name}: "${px}"`);
  }
  // qfb-3-1: the machine-readable five-axis budget block. Strictly additive,
  // below `rounded` and inside the closing fence — the detector's
  // parseYamlSubset only ever reads `colors`/`typography`/`rounded` off the
  // frontmatter object (see BODY_HEADER's neighbouring comment below and
  // generator/frontmatter-contract.md), so this key parses-but-is-not-read,
  // pre-verified inert at the Phase 1 review (Appendix A.8) and mechanically
  // re-proven by generate-design-contract.test.ts's A4 inertness test. Flat
  // per-axis `levels` list — the simplest shape the subset parser cannot
  // choke on (a bare bracketed scalar, not YAML list syntax it would need to
  // support).
  lines.push('budget-axes:');
  for (const axis of BUDGET_AXES) {
    lines.push(`  ${axis.id}:`);
    lines.push(`    levels: [${BUDGET_LEVEL_NAMES.join(', ')}]`);
  }
  lines.push('---');
  return lines.join('\n');
}

// The detector's parseYamlSubset only ever reads `colors` / `typography` /
// `rounded` off the frontmatter object (see generator/frontmatter-contract.md)
// — everything below the closing fence, including the body built below, is
// inert to it. That inertness is what makes this a safe append point for the
// prose craft-floor: the value layer and the craft floor share one generated
// file without either interfering with the other's contract.
const BODY_HEADER = [
  '',
  '# Design Contract',
  '',
  '_Value layer generated by `scripts/generate-design-contract.mjs` from brand',
  'tokens; do not hand-edit — run `npm run generate:design-contract`. The prose',
  'craft-floor body below the frontmatter transcludes brand craft material',
  'verbatim from the sources named under each heading._',
  '',
].join('\n');

/**
 * Renders every component's do/dont rules verbatim from brand's rules.json,
 * including the `_global` invariants (just another component entry, id
 * "_global") — the two are not structurally distinct in the source, so one
 * loop covers "component do/dont statements and the _global invariants" as
 * named in the task prompt. Each component's `brandWeight` classification
 * (substrate / functional / expressive) is preserved in its heading so the
 * model can read the weight at fan-out. `statement` and `example` strings are
 * copied unmodified from the parsed JSON — no rewording, no re-ordering.
 */
function renderRulesBlock(rules) {
  const lines = [];
  for (const component of rules.components) {
    const tierPart = component.tier ? `, tier: ${component.tier}` : '';
    lines.push(`### ${component.id} — brandWeight: ${component.brandWeight}${tierPart}`);
    lines.push('');
    for (const rule of component.rules) {
      const label = rule.type === 'do' ? 'Do' : "Don't";
      const examplePart = rule.example ? ` (example: ${rule.example})` : '';
      lines.push(`- **${label}:** ${rule.statement}${examplePart}`);
    }
    lines.push('');
  }
  return lines.join('\n').trimEnd();
}

/**
 * Renders the terminology-bank.banned blocklist verbatim from brand's
 * voice.yaml — each term string is copied unmodified from the parsed YAML
 * list, in source order.
 */
function renderBannedTermsBlock(voice) {
  const lines = [
    'The following terms are banned from all brand-facing language:',
    '',
  ];
  for (const term of voice['terminology-bank'].banned) {
    lines.push(`- ${term}`);
  }
  return lines.join('\n');
}

// Extraction boundaries into distilled-principles-v1.md's `## principle-set`
// section: START_MARKER opens the preamble bold-line, END_MARKER is the next
// top-level heading. The slice between them is copied byte-for-byte — no
// paraphrase — and captures the preamble plus all four principles with their
// full junior-designer-test / pass / fail / rationale sub-blocks, exactly as
// the prompt requires ("carry the block as authored rather than truncating to
// the one-line headings").
const PRINCIPLES_START_MARKER = "**Preamble: The tool never competes with the user's work.**";
const PRINCIPLES_END_MARKER = '\n## logic-vs-treatment-tags';

function extractPrincipleSetBlock(principlesText) {
  const startIdx = principlesText.indexOf(PRINCIPLES_START_MARKER);
  if (startIdx === -1) {
    throw new Error(
      `distilled-principles-v1.md: preamble marker not found: ${JSON.stringify(PRINCIPLES_START_MARKER)}`,
    );
  }
  const endIdx = principlesText.indexOf(PRINCIPLES_END_MARKER, startIdx);
  if (endIdx === -1) {
    throw new Error(
      `distilled-principles-v1.md: end marker not found after preamble: ${JSON.stringify(PRINCIPLES_END_MARKER)}`,
    );
  }
  return principlesText.slice(startIdx, endIdx).trimEnd();
}

/**
 * Per-axis prose budget guidance — appended below the craft-floor sections.
 * This is what the model reads at variant fan-out to decide, per axis, how
 * much expressive budget a variant spends. The load-bearing framing is
 * stated up front: out-of-box means MAXED, not broken — a variant that maxes
 * the five expressive budgets while keeping the fundamentals (the craft
 * floor above, and the detector's fundamentals gate at the Phase 3 design
 * gate) fully intact, never one that breaks a fundamental to buy expressive
 * punch.
 */
function renderBudgetGuidanceBlock(rules) {
  const expressiveIds = expressiveComponentIds(rules);
  const lines = [
    'Five fixed expressive axes carry the budget vocabulary a variant spends at fan-out: `color-strategy`, `typographic-expression`, `depth-materiality`, `motion`, `delight`. Each axis has three ordered levels — **restrained**, **considered**, **maxed** — mirroring brand\'s own `brandWeight` spine (`rules.json`: "substrate (must not flex the brand) | functional (the quiet field) | expressive (conforms most tightly to the Logic set)"): restrained mirrors substrate discipline, considered mirrors the functional quiet field, maxed mirrors the expressive tier\'s license.',
    '',
    "**Out-of-box means maxed, not broken.** An out-of-box variant maxes the expressive budgets across all five axes while keeping the fundamentals — the craft floor above and the detector's floor at the Phase 3 gate — fully intact. A variant that breaks a fundamental (contrast, gradient-text, purple-slop palette, bounce-easing overshoot, cramped padding) to buy expressive punch is not out-of-box; it is a floor violation wearing a budget-max costume. Allocate levels per axis independently — a variant need not max every axis to read as out-of-box's overall spirit, but the canonical out-of-box basis (see the pin's `variant-basis` key) maxes all five.",
    '',
  ];
  for (const axis of BUDGET_AXES) {
    lines.push(`### ${axis.id}`);
    lines.push('');
    lines.push(axis.meaning);
    lines.push('');
    for (let i = 0; i < BUDGET_LEVEL_NAMES.length; i++) {
      const levelName = BUDGET_LEVEL_NAMES[i];
      const description = resolveBudgetAxisText(axis.levelDescriptions[i], expressiveIds);
      lines.push(`- **${levelName}:** ${description}`);
    }
    lines.push('');
  }
  return lines.join('\n').trimEnd();
}

function renderBody({ rules, voice, principlesText }) {
  const sections = [
    BODY_HEADER,
    '## Brand rules — component do/dont statements and global invariants',
    '',
    '_Source: `.context/brand/subjects/wp-component-editor/system/rules.json`_',
    '',
    renderRulesBlock(rules),
    '',
    '## Banned vocabulary',
    '',
    '_Source: `.context/brand/subjects/wp-component-editor/system/voice.yaml` (terminology-bank.banned)_',
    '',
    renderBannedTermsBlock(voice),
    '',
    '## Distilled principles',
    '',
    '_Source: `.context/brand/subjects/wp-component-editor/sessions/distilled-principles-v1.md` (principle-set)_',
    '',
    extractPrincipleSetBlock(principlesText),
    '',
    '## Expressive-budget axes',
    '',
    "_Source: five fixed axes authored for this contract; the level scheme is grounded in `.context/brand/subjects/wp-component-editor/system/rules.json`'s `brandWeight` tiering, and the \"maxed\" level's surface anchor is read live from the same file's `brandWeight: \"expressive\"` components. Axis rationale: `.context/praxis/research/frontend-quality-floor-and-budgets-research.md`._",
    '',
    renderBudgetGuidanceBlock(rules),
    '',
  ];
  return sections.join('\n');
}

/**
 * Pure computation, side-effect-free: reads no files other than the four
 * *Text params handed in (or read fresh from disk by default — tokens.json,
 * rules.json, voice.yaml, distilled-principles-v1.md). No generation
 * timestamp is emitted anywhere (frontmatter or body), so unchanged inputs
 * always produce byte-identical output — the idempotence proof this pipeline
 * is guarded by. scripts/check-design-contract-freshness.js imports this to
 * recompute in memory and diff against the committed design-contract.md.
 */
export function computeArtifacts({
  tokensText = readFileSync(TOKENS_PATH, 'utf-8'),
  rulesText = readFileSync(RULES_PATH, 'utf-8'),
  voiceText = readFileSync(VOICE_PATH, 'utf-8'),
  principlesText = readFileSync(PRINCIPLES_PATH, 'utf-8'),
} = {}) {
  const tokens = JSON.parse(tokensText);
  const rules = JSON.parse(rulesText);
  const voice = yaml.load(voiceText);

  const colors = resolveLightColors(tokens);
  const scale = buildTypographyScale(tokens);
  const rounded = buildRounded(tokens);

  const frontmatter = renderFrontmatter({ colors, scale, rounded });
  const body = renderBody({ rules, voice, principlesText });
  const contractText = frontmatter + '\n' + body;

  return { contractText, colors, scale, rounded };
}

export { TOKENS_PATH, CONTRACT_PATH };

function main() {
  const artifacts = computeArtifacts();

  mkdirSync(dirname(CONTRACT_PATH), { recursive: true });
  writeFileSync(CONTRACT_PATH, artifacts.contractText, 'utf-8');
  console.log(`${CONTRACT_PATH} written.`);
  console.log(`  colors: ${Object.keys(artifacts.colors).length}`);
  console.log(`  typography.scale: ${Object.keys(artifacts.scale).length}`);
  console.log(`  rounded: ${Object.keys(artifacts.rounded).length}`);
}

const isMainModule =
  process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;
if (isMainModule) {
  try {
    main();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
