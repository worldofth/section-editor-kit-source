# Evaluator Result: ms-1-5

## Profile note

Isolated Sub-Package profile: root `type-check` / `lint` / `test` / `build` tokens are
`not-applicable` — root suites do not cover the isolated `marketing-site` package. Task
`validations` is `[marketing-test]`; per the task's read from `config/commands.json`,
`marketing-test` → `cd marketing-site && npm run test`. `node_modules` was already present so
no install step was needed.

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: passed   # marketing-test (cd marketing-site && npm run test)
  build: not-applicable
  browser: not-applicable
  overall: passed

## marketing-test output (verbatim)

```
> test
> vitest run


 RUN  v4.1.11 /data/projects/wp-component-editor/marketing-site


 Test Files  2 passed (2)
      Tests  23 passed (23)
   Start at  15:29:06
   Duration  126ms (transform 24ms, setup 0ms, import 42ms, tests 7ms, environment 0ms)

EXIT_CODE=0
```

23 tests = 2 (file-discovery sanity) + 1 (em-dash gate, one file currently in tree:
`pages/index.astro`) + 19 (banned-term gate, one `it` per pattern) + 1 (smoke test).

## Phase 2: Non-vacuity self-test (independently reproduced)

Reproduced the mutation self-test myself rather than only trusting the generator's recorded
transcript, per the prompt's "either reproduce... or verify" instruction — chose reproduce for
an independent result.

1. Planted `marketing-site/src/pages/evaluator-mutation-selftest.astro` via a Python script
   writing raw UTF-8 bytes (`chr(0x2014)` for the em dash, never a text-editor paste); verified
   the raw bytes with `xxd`/`repr()` before running the suite (`e2 80 94` = U+2014, confirmed).
   Content: `This is a powerful feature—trust us.`
2. Ran `npm run test` — went RED:
   ```
   ❯ src/lib/__checks__/no-emdash.test.ts (23 tests | 2 failed)
     × carries no em dash: pages/evaluator-mutation-selftest.astro
     × does not use the banned term "powerful" outside the allowlist
   Test Files  1 failed | 1 passed (2)
        Tests  2 failed | 22 passed (24)
   EXIT_CODE=1
   ```
   Both the em-dash gate and the banned-term gate fired independently, each naming the exact
   file and line of the plant, matching the generator's recorded transcript.
3. Deleted the throwaway file, confirmed `git status --porcelain` showed no trace of it (only
   pre-existing untracked/modified entries unrelated to the plant), and re-ran `npm run test`:
   clean GREEN, `Test Files 2 passed (2)`, `Tests 23 passed (23)`.

**Non-vacuity verdict**: confirmed. The gate genuinely detects both violation classes it claims
to detect; it is not a vacuous pass.

**File-discovery sanity guard**: present and load-bearing — `marketing-site voice gate: file
discovery sanity` asserts `pagesFiles.length > 0` and `allFiles.length > 0` (in
`no-emdash.test.ts`), so an empty/broken walk (wrong path, wrong extension filter) fails loudly
rather than letting every downstream assertion pass vacuously over zero files. Verified `src/
content` genuinely does not exist yet in the live tree (`ls` → "No such file or directory") and
`src/pages` holds exactly the one placeholder page (`find` → `pages/index.astro`), matching the
generator's account and the `collectContentFiles` graceful-empty-array behavior for the
not-yet-existing root.

# Phase 3: Qualitative review

## Completeness reconciliation (independently re-derived, not sampled)

Independently read `.context/brand/subjects/wp-component-editor/system/voice.yaml`'s
`terminology-bank.banned` array in full (19 entries: `solution`, `page builder`, `component`,
`block`, `custom`, `content type`, `seamless`, `frictionless`, `effortless`, `easy`, `simple`,
`powerful`, `robust`, `disrupt`, `revolutionary`, `game-changing`, `innovative`, `smart`,
`clever`) and cross-checked it against `voice-rulebook.md`'s "**Banned terms (19):**" paragraph
(line 111), which lists the identical 19 terms verbatim — two independently-authored sources
agree on the set. Grepped the wider brand-subject directory for `banned`; `rules.json` only
references example terms (`powerful, easy, solution`) inline in a do/don't pair, no separate
banned-surface list exists.

Extracted the actual `BANNED_TERM_PATTERNS` object keys from the live test file
programmatically (not by eye) — 19 keys, and they match the 19 `voice.yaml` terms
term-for-term, one-to-one, no additions, no omissions. Every term is `included-as-pattern`;
none are `excluded-with-reason` in the generator's table, which is consistent with what's in
the file — there is nothing to reconcile-by-exclusion because everything was included.
**Reconciliation is complete**: no term in `voice.yaml` is missing from the patterns, and no
pattern exists that isn't traceable to a `voice.yaml` term.

## Boundary correctness

Verified by regex inspection and reasoning through the two high-false-positive-risk terms named
in the task brief:

- `component: /\bcomponent\b/i` — singular-only `\b` boundary; `components/` (plural, the
  actual on-disk directory name and every import path referencing it) structurally fails the
  trailing boundary check. Correct.
- `block: /(?<!-)\bblock\b(?!-)/i` — hyphen-lookaround guard on both sides;
  `block-padding`/`content-block`-style compound identifiers structurally fail (the `-` fails
  the lookaround); plural `blocks` already fails plain `\b`. A genuine "Gutenberg block editor"
  prose mention still matches, which is correct — that's the banned usage the term exists to
  catch — and needs a per-line allowlist entry if/when it appears, exactly as documented.
- `custom: /(?<!-)\bcustom\b(?!-)(?!\s+propert)/i` — same hyphen guard, plus a phrase-level
  negative lookahead excluding "custom propert(y|ies)" (the CSS custom-properties collision).
  "custom fields"/"custom post type" still match — the intended catch (ACF's frame). A
  capitalized WordPress "Custom Post Type" proper-noun mention isn't structurally excluded and
  would need an allowlist entry — documented as a known residual, not silently dropped.

Both terms are carefully bounded rather than silently dropped, per the task's requirement. All
17 remaining terms are bare `\b`-wrapped words or space-separated phrases with no known
false-positive risk in this codebase's prose.

## Em-dash self-trip discipline

Ran the required sweep:

```
$ rg -n $'—' marketing-site/src/lib/__checks__/no-emdash.test.ts ; echo "SWEEP exit=$?"
SWEEP exit=1
```

Exit 1 = no match. Zero literal U+2014 glyphs anywhere in the gate file, including comments —
every reference to the character is via the `—` JavaScript Unicode escape. Ran the
identical sweep against `docs-site`'s original file as a baseline comparison: also exit 1 (zero
literal glyphs), confirming the ported file matches the source discipline it claims to mirror.

## Content root scope

`SRC_DIR = resolve(import.meta.dirname, '..', '..')` — resolved relative to the test file's own
location, never a hardcoded absolute path. Roots at both `src/pages` (Astro's page-routing
root, holding all authored copy today) and `src/content` (where a future Phase 3+ content
collection would land), so a future sibling collection cannot silently escape the gate.
Extension filter `.astro` / `.md` / `.mdx` deliberately excludes `.ts`/`.tsx` component/layout
files — this is not a gap: `voice.yaml`'s `component` ban explicitly exempts "React code
identifiers... code surface, not brand surface," and the filter's exclusion of code files is
exactly the mechanism that keeps that exemption structurally true rather than relying on the
allowlist to carry it. No false-positive extension risk observed.

## Allowlist shape

`BANNED_TERM_ALLOWLIST: Array<{ file; line; term; reason }>` — keyed per (file, line, term),
matching docs-site's precedent exactly (same-line, different-term entries don't collide; same
term on a different line of the same file is still caught). Currently empty, correctly so:
Phase 1's only authored content is the brand-neutral placeholder page, which the live suite run
confirms carries none of the 19 terms and no em dash.

## Smoke test

`diff docs-site/src/lib/__smoke__/smoke.test.ts marketing-site/src/lib/__smoke__/smoke.test.ts`
shows exactly one line changed: the `describe` label, `'docs-site smoke test'` →
`'marketing-site smoke test'`. Faithful copy, as required.

## Findings

None. No High+ finding stands; no Medium+ completeness finding either — the reconciliation
reached every one of the 19 `voice.yaml` terms individually (verified programmatically, not by
sampling) and both named high-false-positive terms are carefully bounded rather than dropped.

# Verdict
verdict: pass
iteration: 1
