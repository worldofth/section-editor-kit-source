# Generator: dvr-4-1 — Add the vitest em-dash + banned-term detection gate

You are a generator implementing a TypeScript vitest check module in the `docs-site` Astro sub-package. You add a mechanical gate that fails the test suite if any em dash (`—`, U+2014) reappears anywhere in the docs content or generated field-reference trees, plus a scoped banned-term check with an allowlist for legitimate code identifiers and import paths. This is Phase 4 of the `docs-voice-remediation` spec: the durable, inventory-independent guarantee that the one absolute rule (no em dashes) cannot silently regress. It lands last so it is green on arrival.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to that root unless absolute.

## Boundaries — what you do and do not do

- You create one new test module: `docs-site/src/lib/__checks__/no-emdash.test.ts` (or an equivalently auto-discovered path under `docs-site/src/`; the `__checks__/` directory is the intended home, mirroring `src/lib/__smoke__/`).
- You do NOT edit any `.mdx` file under `docs-site/src/content/**` or any fragment under `docs-site/src/lib/field-reference/_generated/**`. Those trees are already clean (Phases 2 and 3). Your gate reads them; it never writes them. If your gate goes red on arrival, that is a real surviving violation to surface, not a tree to hand-fix (see Step 5).
- You do NOT add a new validation token to `.context/praxis/config/commands.json`. The gate is a vitest test; it rides the existing `docs-test` token (`cd docs-site && npm test` → `vitest run`) by auto-discovery. No new wiring.
- You do NOT run `git commit` or any state-changing git command — the orchestrator owns all commits.
- You do NOT spawn sub-agents.

## Step 1 — Read these files live (empty `context[]` by design)

Your task folder stages no frozen snapshots. Read each of these with the Read tool at the start of your session and work against the live file, not against any line number quoted below (line numbers are task-creation-time hypotheses and may have drifted — locate by string marker, per the `handoff-runtime-read` lesson, weight 5):

- `docs-site/src/lib/__smoke__/smoke.test.ts` — the minimal vitest idiom this package uses (`import { describe, expect, it } from 'vitest'`) and the auto-discovery convention (any `*.test.ts` under `src/` is picked up by `vitest run`). Your module follows this import shape.
- `docs-site/scripts/check-field-reference.mjs` — the established `node:fs` directory-read pattern to mirror (`readdirSync` + `readFileSync` from `node:fs`, `resolve`/`join` from `node:path`, `import.meta.dirname` for the script's own location). Note it reads a FLAT directory (`_generated`) — your content-tree walk must recurse (see Step 2).
- `docs-site/src/lib/field-reference/generate.mjs` — confirm it exports `OUT_DIR` (the absolute path to `_generated`, `resolve(import.meta.dirname, '_generated')`). Import `OUT_DIR` from it rather than reconstructing the generated path by hand.
- `docs-site/src/lib/field-reference/generate.test.ts` — the existing sibling test. Note its regression-lock idiom: it matches U+2014 using the JavaScript Unicode escape (a backslash, then the letter `u`, then `2014`) inside a regex, NEVER the literal em-dash glyph. Read that file and copy its matcher form verbatim; you must do the same in your module (see Step 3, the self-trip guard).
- `docs-site/package.json` — confirm `test` is `vitest run` (the token your gate rides) and `type: module`.
- `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md` (§ Terminology bank, "Banned terms") and its canonical source `.context/brand/subjects/wp-component-editor/system/voice.yaml` — the authoritative banned-term list. Read them live; the live file wins over any list paraphrased in this prompt. This prompt scopes the gate to four of those terms (Step 4); confirm those four are still on the banned list when you read it.

## Step 2 — The em-dash gate (requirement R8, headline)

Add a test that reads every `.mdx` file across BOTH trees and asserts zero U+2014 per file:

- `docs-site/src/content/**` — the authored pages. This tree is NESTED (`docs/`, `docs/getting-started/`, `docs/core-concepts/`, `docs/defining-sections/`, `docs/editing/`, `docs/schema-evolution/`, `docs/reference/`, plus top-level `docs/index.mdx` and `docs/changelog.mdx`). A flat `readdirSync` misses the subdirectories — you MUST recurse. Use `readdirSync(dir, { recursive: true, withFileTypes: true })` (Node 20+, available here) or a small recursive helper, and filter to files ending in `.mdx`.
- `docs-site/src/lib/field-reference/_generated/**` — the generated fragments. This tree is FLAT. Import `OUT_DIR` from `generate.mjs` for its path.

The scope trap is load-bearing: a check limited to `src/content/**` silently misses the 45 (now zero) generated em dashes under `_generated/`. Cover both trees, or the gate is a false guarantee. Resolve the `src/content` base path relative to the test file's own location (`import.meta.dirname`), the same way `check-field-reference.mjs` resolves `OUT_DIR` — do not hardcode an absolute path.

For each file, assert no U+2014. Give a per-file failure message that names the offending file and ideally the line number(s), so a future regression points straight at the culprit rather than failing with a bare boolean. Match U+2014 by codepoint, and target it SPECIFICALLY:

- Do NOT flag the ASCII hyphen-minus `-` (e.g. `--free` CLI flags, `block-padding` handles, hyphenated words).
- Do NOT flag the en dash U+2013 or the minus sign U+2212 (numeric ranges, math). The rule is em-dash-only; widening it would produce false positives on legitimate punctuation.

## Step 3 — The self-trip guard (mandatory)

Your own test source will be scanned by `vitest` but NOT by the gate (the gate reads `src/content` and `_generated`, not `src/lib/__checks__`). Even so, you must express every U+2014 in your module using its JavaScript Unicode escape (a backslash, then the letter `u`, then `2014`), never the literal em-dash glyph. Read `generate.test.ts` and copy its regex matcher verbatim — it already writes the em-dash matcher in the correct escape form. This mirrors dvr-2-1's recorded deviation: its first-draft lock assertion pasted the literal em-dash glyph into the regex instead of the escape, which passed the test but reintroduced a real em dash into the test source and broke the tree sweep; it was fixed by switching to the escape form (same code point, zero embedded glyphs). Do the same. After writing the module, sweep your own new file to prove it carries no glyph (the pattern below matches U+2014 by codepoint, so this command line carries no glyph either):

```
rg -n '\x{2014}' docs-site/src/lib/__checks__/no-emdash.test.ts ; echo "SELF_SWEEP exit=$?"
```

Expect `SELF_SWEEP exit=1` (ripgrep exit 1 = zero matches).

## Step 4 — The banned-term gate (requirement R8) and its allowlist (spec assumption A2)

Add a second test that scans the SAME two trees for a SCOPED set of banned terms and asserts zero hits outside the allowlist. Scope the gate to exactly these four terms from the rulebook's banned list:

- `component` (retired brand term; the primitive is the `section`)
- `solution` (the never-word)
- `page builder` (the inverted category)
- `content type` (say `post type`)

Do NOT widen the gate to the full 19-term rulebook list. `block` and the hype adjectives (`easy`, `simple`, `powerful`, `robust`, `smart`, `clever`, `custom`, and the rest) are consciously excluded: `block` legitimately names WordPress's Gutenberg block editor and appears in code/config identifiers (`block-padding`, `blocks/<handle>.yaml`), and the hype words carry high false-positive risk in technical prose. This scope is a deliberate design decision recorded in the spec (R8) and the manifest; keep to the four. If you believe the scope should change, surface it to the orchestrator rather than widening it silently.

The allowlist keeps the check low-false-positive (this is spec assumption A2, which this task reality-tests). It has been pre-solved against the current tree; implement these rules:

1. **`solution` requires a word boundary.** A bare substring match hits `resolution` and `image resolution` (verified: two hits in `reference/sek-yml.mdx` and `core-concepts/handles-and-blade.mdx`). Match `\bsolution\b` (case-insensitive), not `solution`.
2. **`component` requires a singular word boundary.** Match `\bcomponent\b` (case-insensitive, singular). This auto-skips every plural import path — `@astrojs/starlight/components`, `../components/Premium.astro`, `../../../components/PremiumAside.astro` — because the boundary after `component` fails on the trailing `s`. That leaves two legitimate singular-`component` prose FILES, all genuine references to the actual `FieldRenderer` React component (kept per the spec's A5 disposition, code surface not brand surface). Note the token count is THREE, not two: one file has a single occurrence and the other has two occurrences on one line:
   - `docs-site/src/content/docs/editing/composing-pages.mdx` — one occurrence: "...is the same component the root page uses."
   - `docs-site/src/content/docs/defining-sections/config-and-yaml.mdx` — TWO occurrences on a single line (~L140): "...to the matching field component (`FieldRenderer`'s component...". Both are the same A5 code-surface reference.
   So the allowlist must exempt two files but three token occurrences. Key each exemption to a `(file, line)` pair — the file path plus the specific allowlisted line (by its content or line number) — NOT to a single context substring: a substring keyed to one occurrence on the config-and-yaml line would leave the sibling occurrence on that same line flagged as a real-looking failure. Keying per line (rather than per whole file) also keeps the exemption tight, so a `component` added on any OTHER line of these two files is still caught. Record an inline comment on each entry stating WHY it is exempt (genuine `FieldRenderer` code-surface reference, A5). Verify at runtime by reading the two files that these are still the only singular-`component` prose occurrences before trusting the count; if a third singular-`component` prose site has appeared, that is a real finding, not something to allowlist.
3. **`content type` and `page builder` are phrase matches**, case-insensitive, currently zero in the tree. No allowlist entries needed. Match the space-separated prose phrase.
4. **General allowlist shape.** Beyond the two explicit `component` sites, exempt import lines / code-identifier lines structurally where a term appears only as part of a package or path identifier. Keep the allowlist minimal and each entry justified — an over-broad allowlist that silently swallows a real banned term is as much a defect as a false positive (the review will audit both directions).

Give the banned-term failure message the file, the term, and the offending line so a future regression is actionable.

## Step 5 — Verify the gate is genuine and green (test-failures-never-out-of-scope, weight 5)

The gate must be a REAL gate, not one that passes vacuously. Prove both directions:

1. **It passes on the current (clean) tree.** Run the suite and confirm your new tests are green:
   ```
   cd docs-site && npm test
   ```
   All tests green, including your two new ones. If either goes red on arrival, a real violation survives in the tree — surface it (do NOT hand-edit `src/content` or `_generated`; a surviving em dash in `_generated` is a Phase 2 regression, a surviving one in `src/content` is a Phase 3 regression, each routed as its own task). Green is green, red is red; there is no baseline-failing pass (`test-failures-never-out-of-scope`, weight 5).
2. **It fails on a planted violation** (self-verify the gate has teeth). Temporarily create a throwaway `.mdx` in a `src/content` SUBDIRECTORY (planting into a subdirectory also confirms the walk recurses) and write a single U+2014 into it by its UTF-8 bytes, carrying no glyph on the command line: `printf '\xe2\x80\x94' >> docs-site/src/content/docs/getting-started/__throwaway__.mdx`. Re-run `npm test` and confirm the em-dash test now FAILS naming that file. Then DELETE the throwaway file and re-run to confirm green again. Record the planted-violation result in your handoff. Do this with a temp file you remove; never leave a planted em dash behind, and never commit one. (Do not plant into `_generated` — that would fail `check:field-reference`; plant into a throwaway content path.)

Then confirm the whole suite plus the build are green:

```
cd docs-site && npm test              # docs-test — vitest, now including no-emdash.test.ts
cd docs-site && npm run type-check    # docs-type-check — astro check; type-checks the new .ts module (vitest/esbuild and astro build do NOT type-check it)
cd docs-site && npm run build         # docs-build — astro build; must remain green (a stray test-only import must not break the build)
```

All three must return success. `docs-type-check` matters specifically because the deliverable is a new TypeScript module and neither `docs-test` (vitest via esbuild) nor `docs-build` (astro) type-checks a `.test.ts` file — a type error would otherwise ship uncaught. If any is red — even a failure you believe pre-existing — it is in scope: fix it within this task or stop and surface it as a blocker (`test-failures-never-out-of-scope`, weight 5).

## Output

After completing all work, write your result to `handoffs/generator-result.md` following `.context/praxis/templates/handoff/generator-result.md`. Cover: the new module path and how it recurses both trees (the fs read shape you used, and that you imported `OUT_DIR`); the em-dash assertion (U+2014-specific, written via the JavaScript Unicode escape, not the glyph) and the self-sweep result proving your own file carries no glyph; the banned-term scope (the four terms, and that you did NOT widen to `block`/hype words) and the allowlist you implemented (the `\bsolution\b` and `\bcomponent\b` boundaries, the two explicit A5 exemptions with their reasons); the planted-violation self-verification (the gate went red then green); and the `docs-test`, `docs-type-check`, and `docs-build` results verbatim. If any allowlist tuning beyond the pre-solved rules above was needed (a false positive surfaced), record it as a Deviation (this is spec assumption A2 being reality-tested — a tuning is expected signal, not a failure). Record any line-number/marker drift you found as a Deviation with `pre_approved: true, budget_counted: false`.

After the handoff, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`.
