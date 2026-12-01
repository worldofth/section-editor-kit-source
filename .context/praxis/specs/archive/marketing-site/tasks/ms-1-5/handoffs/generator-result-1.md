# Generator Result — ms-1-5 (iteration 1)

## What was implemented

Ported docs-site's Vitest brand-conformance gate into `marketing-site/` — the file-discovery
sanity guard, the em-dash gate, and the banned-term gate — and widened the banned-term gate
from docs-site's scoped 4-term subset to the full 19-term brand banned list read live from
`.context/brand/subjects/wp-component-editor/system/voice.yaml`'s `terminology-bank.banned`
array, with a per-(file, line, term) allowlist mechanism for future genuine code-surface or
brand-legitimate hits.

Before writing anything I read the ms-1-1 generator handoff to confirm the live scaffold's
shape (Vitest `node` environment, `astro build`/`type-check`/`test` scripts, `src/pages/`
holding the sole placeholder page), then read the live `marketing-site/src` tree directly
(`find src -type f`) to confirm no `src/content` collection exists yet in Phase 1 — content
collections are a Phase 3+ concern.

I read both docs-site source files in full (`docs-site/src/lib/__checks__/no-emdash.test.ts`,
`docs-site/src/lib/__smoke__/smoke.test.ts`) to reproduce their structure: the shared
`fileContents` Map (one `readFileSync` per file, shared across both gates), the `—`-escape
em-dash matcher, the `BANNED_TERM_PATTERNS` record, the per-(file, line, term)
`BANNED_TERM_ALLOWLIST`, and the file-discovery sanity `describe` block.

**Content root**: resolved via `import.meta.dirname` (never hardcoded), rooted at both
`src/pages` (Astro's page-routing root, where marketing-site's authored copy lives today) and
`src/content` (where a future Phase 3+ content collection would land). `collectContentFiles`
degrades gracefully (returns `[]`) when a root doesn't exist yet, so `src/content`'s absence in
Phase 1 doesn't crash the suite. Extension filter is `.astro` / `.md` / `.mdx`, deliberately
excluding layouts/components/config (code surface, not brand-facing prose) — mirroring
docs-site's decision to scan only its content root, not layouts.

**File-discovery sanity**: asserts `pagesFiles.length > 0` (concretely true today — the
placeholder page) rather than asserting a count on `src/content`, which doesn't exist yet and
would only hold once Phase 3 pages land. A second assertion (`allFiles.length > 0`) covers the
combined tree so a future regression in either root's walk still fails loudly.

## Files changed

- `/data/projects/wp-component-editor/marketing-site/src/lib/__smoke__/smoke.test.ts` — new:
  docs-site's smoke test copied verbatim, `describe` label renamed to `'marketing-site smoke
  test'`.
- `/data/projects/wp-component-editor/marketing-site/src/lib/__checks__/no-emdash.test.ts` —
  new: file-discovery sanity (2 assertions), em-dash gate (matches U+2014 via `—`, never
  the literal glyph), and the widened 19-term banned-term gate with an empty (but correctly
  shaped) `BANNED_TERM_ALLOWLIST`.

No other files were touched.

## Banned-term reconcile table

Enumerated directly from the live `.context/brand/subjects/wp-component-editor/system/voice.yaml`
`terminology-bank.banned` array (read in full, all 19 entries), independently corroborated by
`.context/brand/subjects/wp-component-editor/system/voice-rulebook.md`'s "Banned terms (19)"
paragraph, which lists the identical 19 terms verbatim — confirming the enumeration is
floor-independent (not seeded from this prompt's inventory) and exhaustive. I also grepped the
whole `wp-component-editor` brand subject directory for `banned` (17 files matched) and spot-checked
`rules.json`, which references the same terminology bank but carries no separate banned-surface
list — there is no additional banned surface beyond the `voice.yaml` array.

| Term | Included as pattern | Reason |
|---|---|---|
| `solution` | Yes — `/\bsolution\b/i` | Singular-only `\b` boundary, mirrors docs-site precedent excluding "resolution" |
| `page builder` | Yes — `/page builder/i` | Phrase match, zero current hits |
| `component` | Yes — `/\bcomponent\b/i` | Singular-only, so plural code-surface paths (`components/`) are structural non-matches |
| `block` | Yes — `/(?<!-)\bblock\b(?!-)/i` | Hyphen-boundary-guarded so `block-padding`/`content-block` compound identifiers are structural non-matches; a genuine Gutenberg "block editor" mention still matches and needs a per-line allowlist entry when it occurs |
| `custom` | Yes — `/(?<!-)\bcustom\b(?!-)(?!\s+propert)/i` | Hyphen-boundary-guarded plus an explicit exclusion for "custom propert(y\|ies)" (the CSS custom-properties collision); "custom fields"/"custom post type" still match (the intended catch — ACF's frame); a genuine WordPress "Custom Post Type" proper-noun mention needs a per-line allowlist entry when it occurs |
| `content type` | Yes — `/content type/i` | Phrase match; doesn't collide with the preferred term "post type" |
| `seamless` | Yes — `/\bseamless\b/i` | Bare word, no known false-positive risk |
| `frictionless` | Yes — `/\bfrictionless\b/i` | Bare word, no known false-positive risk |
| `effortless` | Yes — `/\beffortless\b/i` | Bare word, no known false-positive risk |
| `easy` | Yes — `/\beasy\b/i` | Banned "as a claim" per voice.yaml's inline comment; claim-vs-non-claim nuance handled per-line via the allowlist, not encoded in the regex |
| `simple` | Yes — `/\bsimple\b/i` | Same as `easy` — banned "as a claim" |
| `powerful` | Yes — `/\bpowerful\b/i` | Bare word, no known false-positive risk |
| `robust` | Yes — `/\brobust\b/i` | Bare word, no known false-positive risk |
| `disrupt` | Yes — `/\bdisrupt\b/i` | Literal token only (not stemmed to `disruptive`/`disruption`), consistent with the file's no-stemming discipline applied to every other term |
| `revolutionary` | Yes — `/\brevolutionary\b/i` | Bare word, no known false-positive risk |
| `game-changing` | Yes — `/\bgame-changing\b/i` | Already a hyphenated compound; `\b` at each end is sufficient, no internal-hyphen ambiguity |
| `innovative` | Yes — `/\binnovative\b/i` | Bare word, no known false-positive risk |
| `smart` | Yes — `/\bsmart\b/i` | Bare word, no known false-positive risk |
| `clever` | Yes — `/\bclever\b/i` | Bare word, no known false-positive risk |

All 19 distinct terms from `voice.yaml`'s banned surface are included as patterns; none were
excluded. `block` and `custom` — the two terms the task brief named as carrying the highest
false-positive risk in technical prose — are the two patterns with extra hyphen-boundary and
phrase-exclusion guards; both still admit genuine collisions (Gutenberg "block editor", CSS
"custom properties" beyond the phrase guard, WordPress "Custom Post Type") that the per-line
`BANNED_TERM_ALLOWLIST` mechanism is shaped to handle once Phase 3+ content actually contains
them. The allowlist is empty today because the only authored content — the placeholder page —
is brand-neutral and carries none of the 19 terms.

## Mutation self-test (red-then-green)

Planted a throwaway file, `marketing-site/src/pages/mutation-selftest.astro`, containing both a
banned term (`powerful`) and a raw-byte U+2014 em dash on the same line (written via a Python
script using `chr(0x2014)`, never pasted through the editor). Ran `npm run test`:

```
❯ src/lib/__checks__/no-emdash.test.ts (23 tests | 2 failed)
  × carries no em dash: pages/mutation-selftest.astro
  × does not use the banned term "powerful" outside the allowlist
Test Files  1 failed | 1 passed (2)
     Tests  2 failed | 22 passed (24)
```

Both the em-dash gate and the banned-term gate correctly went RED, each naming the exact file
and line of the plant. Deleted the throwaway file, confirmed `git status --porcelain` showed no
trace of it, and re-ran `npm run test`:

```
Test Files  2 passed (2)
     Tests  23 passed (23)
```

Clean GREEN. The gate is confirmed non-vacuous — both halves of the mechanism actually detect
what they claim to detect.

Additionally ran `npm run type-check` (0 errors/warnings/hints, 9 files) and `npm run build`
(1 page built successfully) to confirm no gate in the project's validation surface regressed.

## Deviations

One self-caught authoring mistake, corrected before this handoff: my first draft of
`no-emdash.test.ts` accidentally pasted the literal U+2014 em-dash glyph into several prose
comments and, critically, into the em-dash matcher regex itself (it read as the literal glyph
inside the slashes instead of the required `—` JavaScript Unicode escape), directly
contradicting the task's explicit instruction. I caught this by grepping the freshly-written
file for the literal glyph (`rg $'—' <file>`), confirmed docs-site's original file has zero
literal em dashes anywhere (including comments) as the baseline to match, then rewrote every
offending line via a Python script operating on `chr(0x2014)` matches (never re-typing the
glyph through the Edit/Write tools), replacing each with a colon- or period-based restructure
rather than the also-flagged `" -- "` sentence-break form. Re-grepped afterward to confirm zero
literal glyphs remain and the regex now correctly reads as the `—` escape. No other
deviations from the task's approach.

## Lessons applied

- `test-failures-never-out-of-scope` (weight 5) — all three validation gates (`npm run test`,
  `npm run type-check`, `npm run build`) were run to green before declaring the task complete.
  The mutation self-test additionally proves the gate itself is a meaningful red/green signal,
  not just a suite that happens to pass.
- `enumerate-then-reconcile-for-completeness-contracts` (weight 3) — the banned-term set was
  enumerated by reading `voice.yaml`'s `terminology-bank.banned` array directly and in full (not
  seeded from this task prompt's own inline mention of the list), independently corroborated
  against `voice-rulebook.md`'s separately-authored "Banned terms (19)" paragraph, and every one
  of the 19 distinct terms was reconciled to an explicit disposition in the table above — landed
  in this durable handoff artefact, not just narrated. No term was silently dropped; the two
  highest-false-positive-risk terms (`block`, `custom`) were disposed with documented extra
  regex care rather than excluded.
- `handoff-runtime-read` (implicit via ms-1-1 predecessor context) — read the live ms-1-1
  generator-result handoff and the live `marketing-site/src` tree at the start of the session
  rather than trusting the task prompt's description of the scaffold.

## Process reflection

See `handoffs/process-reflection-generator.md`.
