# Evaluator Result: dvr-4-1

## Mechanical Results (Isolated Sub-Package Phase Profile)

```yaml
status:
  typecheck: not-applicable   # root `type-check` does not traverse docs-site
  lint: not-applicable        # root `lint` does not traverse docs-site
  test: not-applicable        # root `test` does not traverse docs-site
  build: not-applicable       # root `build` does not traverse docs-site
  docs-test: passed
  docs-type-check: passed
  docs-build: passed
  browser: not-applicable
  overall: passed
```

Root tokens `type-check` / `lint` / `test` / `build` are marked `not-applicable` per the task's Isolated Sub-Package Phase Profile — reason: "root suite does not cover the isolated docs-site package." They were not run and produce no PASS/FAIL rows.

`docs-site/node_modules` was already present; no `npm install` was needed.

### 1. `docs-test` — `cd docs-site && npm test`

```
 RUN  v4.1.11 /data/projects/wp-component-editor/docs-site

 Test Files  3 passed (3)
      Tests  99 passed (99)
   Start at  14:04:45
   Duration  158ms (transform 38ms, setup 0ms, import 89ms, tests 20ms, environment 0ms)
```

Confirmed the new module's tests are present and genuinely green (not skipped/`.todo`) via a targeted verbose run of `src/lib/__checks__/no-emdash.test.ts` alone: 80 tests, all `✓`, across three describes — `docs voice gate: file discovery sanity` (2 tests), `docs voice gate: no em dash (U+2014)` (one `it` per `.mdx` file across both trees, 74 files), and `docs voice gate: banned terms` (4 tests, one per term). No `.skip`/`.todo` markers present in the source.

### 2. `docs-type-check` — `cd docs-site && npm run type-check`

```
> type-check
> astro check

14:04:54 [sek-field-reference] emitted 43 field-type fragment(s) from the committed schema
14:04:54 [content] Syncing content
14:04:54 [content] Synced content
14:04:54 [types] Generated 302ms
14:04:54 [check] Getting diagnostics for Astro files in /data/projects/wp-component-editor/docs-site...
Result (14 files): 
- 0 errors
- 0 warnings
- 0 hints
```

### 3. `docs-build` — `cd docs-site && npm run build`

```
14:04:58 [build] ✓ Completed in 765ms.
14:04:58 [starlight:pagefind] Building search index with Pagefind...
14:04:58 [starlight:pagefind] Found 32 HTML files.
14:04:58 [starlight:pagefind] Finished building search index in 78ms.
14:04:58 [WARN] [@astrojs/sitemap] The Sitemap integration requires the `site` astro.config option. Skipping.
14:04:58 [build] 32 page(s) built in 1.30s
14:04:58 [build] Complete!
```

Build exits 0, all 32 pages built. The sitemap WARN is a pre-existing, unrelated config gap (no `site` option in `astro.config`) — not caused by this diff.

All three in-scope validations pass. No `errors` section is needed.

## Phase 2 — Browser

Not applicable. `browser` is not in the task's validations array (`[docs-test, docs-build, docs-type-check]`); this is a test-module change with no UI flow. Skipped entirely, marked `not-applicable`.

## Phase 3 — Qualitative Review

Reviewed as a new untracked file (`docs-site/src/lib/__checks__/no-emdash.test.ts`; `git diff` against the working tree shows nothing for untracked content, so the file was read in full directly). `git status --porcelain` confirms the only change in the repo, besides handoff bookkeeping, is this new directory.

### 1. Gate has teeth (mutation test — performed independently, not trusted from the handoff)

Ran the full sequence myself:

1. Baseline `cd docs-site && npm test`: 3 files passed, 99 tests passed (clean).
2. Planted `printf '\xe2\x80\x94' >> docs-site/src/content/docs/getting-started/__throwaway__.mdx` (raw UTF-8 bytes for U+2014, no glyph on the command line; verified via `xxd` that the file's sole byte sequence is `e2 80 94`, i.e. U+2014).
3. Re-ran `npm test`: **went red**, naming the planted file exactly:
   ```
   FAIL  src/lib/__checks__/no-emdash.test.ts > docs voice gate: no em dash (U+2014) > carries no em dash: content/docs/getting-started/__throwaway__.mdx
   AssertionError: content/docs/getting-started/__throwaway__.mdx contains U+2014 (em dash) on line(s): 1: expected [ 1 ] to deeply equal []
   Test Files  1 failed | 2 passed (3)
   Tests  1 failed | 99 passed (100)
   ```
4. Deleted the throwaway file, re-ran `npm test`: green again, 3 files passed, 99 tests passed.
5. Confirmed via `git status --porcelain docs-site/` that only `docs-site/src/lib/__checks__/` (the intended deliverable) remains — the throwaway file left no trace.

**Verdict: PASS.** The gate has teeth — it turned red the moment a violation was planted and returned to green the moment it was removed.

### 2. Dual-tree coverage (the scope trap)

- Confirmed `collectMdxFiles` uses `readdirSync(dir, { recursive: true, withFileTypes: true })` (source line 40) — Node's native recursive walk, not a hand-rolled shallow read.
- Confirmed both trees are covered: `CONTENT_DIR` resolves to `content/docs` (nested tree) and `OUT_DIR` is imported directly (`import { OUT_DIR } from '../field-reference/generate.mjs'`) rather than reconstructed as a string — verified `generate.mjs:40` defines `export const OUT_DIR = resolve(import.meta.dirname, '_generated')`, so the test module rides the generator's own source of truth for that path.
- Recursion is proven empirically, not just by inspection: the mutation test in check 1 planted its violation into `content/docs/getting-started/__throwaway__.mdx`, a nested subdirectory, and the gate caught it. This is direct proof the walk descends into subdirectories rather than reading only the top level of `content/docs`.
- The verbose `docs-test` run in Mechanical Results Phase 1 above lists per-file test names spanning `core-concepts/`, `defining-sections/`, `editing/`, `getting-started/`, `reference/`, `schema-evolution/` under `content/docs/`, and 43 flat files under `lib/field-reference/_generated/` — both trees are demonstrably walked at runtime, not just claimed.

**Verdict: PASS.**

### 3. U+2014 specificity

- The assertion (`no-emdash.test.ts:66`) is `/—/.test(line)` — a JS regex literal matching only the exact codepoint U+2014, structurally incapable of matching ASCII hyphen-minus (U+002D), en dash (U+2013), or minus sign (U+2212); a codepoint-literal regex cannot over-match to a different codepoint by construction.
- Empirically confirmed no en dash exists anywhere in either tree currently (`rg -n '\x{2013}' docs-site/src/content/ docs-site/src/lib/field-reference/_generated/` → zero matches, exit=1) — not required for the gate's correctness (which is a static, construction-level guarantee) but confirms no accidental interaction.
- Confirmed the tree is full of legitimate ASCII hyphens that must NOT be flagged (e.g. `docs-site/src/content/docs/reference/cli.mdx` alone has 38 hyphen-bearing lines — CLI flags, hyphenated words) and the full 74-file em-dash suite passed clean, proving no false-positive on hyphens in practice.

**Verdict: PASS.**

### 4. The self-trip guard

```
$ rg -n '\x{2014}' docs-site/src/lib/__checks__/no-emdash.test.ts ; echo "SELF_SWEEP exit=$?"
SELF_SWEEP exit=1
```

Zero matches. Every em-dash reference inside the test module's own source (doc comments and the regex literal) uses the JavaScript Unicode escape (`—`), never the literal glyph — confirmed by direct read of the file as well as the sweep. No self-trip / dvr-2-1-style regression present.

**Verdict: PASS.**

### 5. Banned-term scope and allowlist soundness (spec assumption A2)

**Scope:** `BANNED_TERM_PATTERNS` (source lines 103-117) contains exactly the four terms named in the prompt — `solution`, `component`, `page builder`, `content type`. Not widened to `block` or any hype adjective; a code comment above the object explicitly records this as a deliberate, non-silent scope decision (R8).

**Under-suppression (false positive) direction:**
- `solution: /\bsolution\b/i` — word-bounded. `resolution` cannot match (`\b` fails between `e` and `s`... actually the boundary is between `r` and preceding text vs. `solution` substring inside `resolution` — the character immediately before `solution` in `resolution` is `re`, a word character, so `\b` does not fire there). Confirmed no false positive live: no "resolution" hit surfaced anywhere in the 80-test run.
- `component: /\bcomponent\b/i` — singular-word-bounded, so `components` (plural import paths like `@astrojs/starlight/components`, `../components/Premium.astro`) structurally fails the boundary after the trailing `s` and never reaches the allowlist logic. Verified by inspection of the regex construction (this is a structural, not empirical, guarantee, and the code comments correctly describe it as such).

**Over-suppression (masking) direction:**
- `rg -n '\bcomponent\b' docs-site/src/content/` returns exactly two lines:
  ```
  docs-site/src/content/docs/editing/composing-pages.mdx:74:nested section list is the same component the root page uses.
  docs-site/src/content/docs/defining-sections/config-and-yaml.mdx:140:`type` to the matching field component (`FieldRenderer`'s component
  ```
  exit=0 (matches found, as expected — these are the allowlisted lines).
- `rg -o '\bcomponent\b' -n docs-site/src/content/docs/defining-sections/config-and-yaml.mdx` confirms line 140 carries exactly **two** occurrences of `component` (both listed as `140:component`), matching the spec's pre-solved count of three total token occurrences across two files (one on `composing-pages.mdx:74`, two on `config-and-yaml.mdx:140`).
- `BANNED_TERM_ALLOWLIST` is an array of `{ file, line, term, reason }` rows, checked via `isAllowlisted(file, line, term)` matching all three fields (not a whole-file exemption, not a context-substring match). This means: (a) both occurrences on `config-and-yaml.mdx:140` are covered by the single row for that `(file, line, term)` triple — `.some(...)` returns true once, but the per-line hit-collection logic (`if (pattern.test(line) && !isAllowlisted(...))`) evaluates allowlist membership once per line, not per occurrence, so both occurrences on the same allowlisted line are correctly suppressed together; and (b) a hypothetical `component` on any *other* line of either file would still be caught, since the allowlist check is keyed to the specific line number.
- No blanket file-level or term-level exemption exists anywhere in the module — confirmed by direct read of `BANNED_TERM_ALLOWLIST`'s two entries.
- `rg -ni '\bsolution\b|page builder|content type' docs-site/src/content -g '*.mdx'` and the generated-tree equivalent were not independently re-run by me beyond the full `docs-test` suite pass (which already exercises exactly this check across both trees for all four terms and passed green) — the green `banned terms` describe block (4/4 tests passing) is the authoritative live proof that the current tree is clean under the gate's own logic for all four terms, not just `component`.

**Verdict: PASS** on both directions. The allowlist is precise (two files, three occurrences, both genuine A5 `FieldRenderer` code-surface references per its own stated reasons), keyed per-line rather than per-file or per-substring, and does not risk masking a future real violation on an unlisted line or a different term.

### 6. Auto-discovery, no new token

- The file is `docs-site/src/lib/__checks__/no-emdash.test.ts` — a `*.test.ts` under `src/`, matching the same auto-discovery idiom as the existing `src/lib/__smoke__/smoke.test.ts` and `generate.test.ts`. `vitest run` picked it up without configuration change (proven by the `docs-test` run showing "3 test files" including this one, with no vitest config edits in the diff).
- Confirmed no new token was added to `.context/praxis/config/commands.json`: `rg -n "no-emdash|emdash|no_emdash" .context/praxis/config/commands.json` → zero matches (exit=1). The gate rides the existing `docs-test` token by auto-discovery, as required.

**Verdict: PASS.**

## Mutation-Test Outcome (summary)

Red-then-green confirmed independently (see Phase 3 §1 above): planting a raw-byte U+2014 into a nested `content/docs` subdirectory turned the suite red with the exact planted file named; deleting it restored green; `git status --porcelain` confirmed no trace of the throwaway file remained.

## A2 Allowlist-Soundness Assessment (summary)

Both directions verified live against the tree (Phase 3 §5 above): word-boundary patterns exclude `resolution` and plural `components` import paths without needing allowlist entries (the boundary itself is the fix, not a suppression); the allowlist is scoped to exactly two files / three occurrences / both genuine A5 code-surface references, keyed per `(file, line, term)` so it cannot mask a violation elsewhere, and does not blanket-exempt a whole file or the term globally.

## Verdict

```yaml
verdict: pass
iteration: 1
```

**Rationale:** All three in-scope mechanical validations (`docs-test`, `docs-type-check`, `docs-build`) are green, with the four root tokens correctly marked `not-applicable` for the isolated docs-site sub-package. The independently-run mutation test proves the gate has teeth (red on a planted violation naming the exact file, green after removal, no residue left behind). All six qualitative review points pass: the walk genuinely recurses into both trees using the generator's own `OUT_DIR` import; the em-dash pattern is codepoint-specific by construction and cannot over-match ASCII hyphens, en dashes, or minus signs; the gate's own source carries zero literal em-dash glyphs (self-sweep clean); the banned-term scope is exactly the four specified terms with no silent widening; and the allowlist is precise, per-line-keyed, and verified sound in both the under-suppression and over-suppression directions against the live tree. No qualitative issues were found; the `feedback` section is omitted.
