# Generator Result — dvr-4-1

## What was implemented

Added `docs-site/src/lib/__checks__/no-emdash.test.ts`, a new vitest module auto-discovered by `docs-test` (`vitest run` picks up any `*.test.ts` under `src/`, per `docs-site/src/lib/__smoke__/smoke.test.ts`'s idiom). The module adds two mechanical voice gates that read (never write) the docs tree on every test run:

1. **Em-dash gate** — asserts zero U+2014 across every `.mdx` file in `docs-site/src/content/docs/**` (nested) and `docs-site/src/lib/field-reference/_generated/**` (flat).
2. **Banned-term gate** — asserts zero unallowlisted hits of four scoped banned terms (`solution`, `component`, `page builder`, `content type`) across the same two trees.

Both gates walk the SAME combined file list (`allFiles = [...contentFiles, ...generatedFiles]`), built once with a single recursive helper, `collectMdxFiles(dir)`:

```ts
function collectMdxFiles(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.mdx'))
    .map((entry) => join(entry.parentPath, entry.name));
}
```

`readdirSync(dir, { recursive: true, withFileTypes: true })` (Node 20+; runtime here is v24.9.0) walks the nested `content/docs` tree (`docs/getting-started/`, `docs/core-concepts/`, etc.) and degrades harmlessly to a flat read for the already-flat `_generated` tree — no special-casing needed for the two different shapes. `entry.parentPath` (not the deprecated `entry.path`) supplies each entry's containing directory for the `join`.

- `CONTENT_DIR` is resolved via `resolve(import.meta.dirname, '..', '..', 'content', 'docs')` — relative to the test file's own location, mirroring `check-field-reference.mjs`'s `OUT_DIR` resolution, never hardcoded as an absolute path.
- `OUT_DIR` is imported directly from `../field-reference/generate.mjs`, not reconstructed by hand, per the prompt's instruction.

I added one small "file discovery sanity" `describe` block (two `it`s asserting `contentFiles.length > 0` and `generatedFiles.length > 0`) beyond the prompt's explicit requirements — this pins the walk against silently returning zero files (which would make every downstream assertion vacuously true). Not a scope deviation; a defensive addition that costs two cheap assertions.

## Em-dash assertion (U+2014-specific, self-sweep)

Per-file, per-line: `if (/—/.test(line)) offendingLines.push(index + 1)`, written via the JavaScript Unicode escape (backslash, `u`, `2014`) copied verbatim in form from `generate.test.ts`'s regression-lock matcher (`expect(fragment).not.toMatch(/—/)`), NOT the literal glyph. The pattern is codepoint-specific: it does not match ASCII hyphen-minus (`-`), en dash (U+2013), or minus sign (U+2212), so `--free` CLI flags, `block-padding` handles, hyphenated prose words, and numeric ranges/math do not false-positive. Each `it()` is per-file (`carries no em dash: <relative-path>`), and a failure's message names the file and every offending 1-based line number, e.g. `content/docs/getting-started/__throwaway__.mdx contains U+2014 (em dash) on line(s): 1`.

**Self-sweep result** (run after authoring, per Step 3):

```
$ rg -n '\x{2014}' docs-site/src/lib/__checks__/no-emdash.test.ts ; echo "SELF_SWEEP exit=$?"
SELF_SWEEP exit=1
```

Zero matches, as required — confirmed via `ripgrep` (which itself uses the ASCII escape form on the command line, carrying no glyph). Note: my first draft of this file DID accidentally paste the literal em-dash glyph twice (once in a doc-comment example, once in the regex itself) — caught before running any test, by re-sweeping the file with `rg` immediately after `Write` and before `npm test`. Both were rewritten to the `—` escape via a small Python script (to avoid the same paste-glyph risk recurring through a text-based Edit) before the self-sweep above was run. See Deviations.

## Banned-term scope and allowlist

Scoped to exactly the four terms named in the prompt: `component`, `solution`, `page builder`, `content type`. Confirmed against the live rulebook and `voice.yaml` (both read at Step 1) that all four are still on the 19-term banned list; did **not** widen to `block` or the hype adjectives (`easy`, `simple`, `powerful`, `robust`, `smart`, `clever`, etc.) — the prompt's stated false-positive-risk rationale (Gutenberg's own `block` term, `block-padding` handles, hype-word density in technical prose) still holds against the live tree.

Patterns:

- `solution: /\bsolution\b/i` — word-boundary keeps `resolution` / "image resolution" out. Verified: `rg -ni '\bcomponent'` / a bare-substring probe against `reference/sek-yml.mdx` and `core-concepts/handles-and-blade.mdx` confirmed those two files' only "solution"-adjacent text is "resolution", which the boundary correctly excludes (no allowlist entry needed — the boundary itself is the fix).
- `component: /\bcomponent\b/i` — word-boundary, singular only. Verified live that every plural import path (`@astrojs/starlight/components`, `../components/Premium.astro`, `../../../components/PremiumAside.astro`) structurally fails the boundary (the trailing `s` breaks `\b`), so those never reach the allowlist logic at all — confirmed via `rg -oi '\bcomponent\b' docs-site/src/content -g '*.mdx'`, which returned exactly the two files below and no import-line matches.
- `page builder: /page builder/i` and `content type: /content type/i` — plain case-insensitive phrase matches. Verified zero hits in both trees (`rg -ni '\bsolution\b|page builder|content type' docs-site/src/content -g '*.mdx'` and the same against `_generated` both returned no output beyond the `component`/`solution` lines already covered above). No allowlist entries needed for these two.

**Allowlist** (`BANNED_TERM_ALLOWLIST`), verified at runtime by re-reading both files before trusting the count:

| File (relative to `docs-site/src`) | Line | Term | Reason |
|---|---|---|---|
| `content/docs/editing/composing-pages.mdx` | 74 | `component` | "...is the same component the root page uses." — genuine `FieldRenderer` code-surface reference (A5), one occurrence. |
| `content/docs/defining-sections/config-and-yaml.mdx` | 140 | `component` | "...to the matching field component (`FieldRenderer`'s component registry)..." — genuine `FieldRenderer` code-surface reference (A5), **two** occurrences on this one line. |

Confirmed via `rg -oi '\bcomponent\b' docs-site/src/content/docs/defining-sections/config-and-yaml.mdx -n` that line 140 carries exactly two matches (not one), matching the prompt's pre-solved count (three total token occurrences across two files). No third singular-`component` prose site was found in either tree (`rg -ni '\bcomponent' docs-site/src/content -g '*.mdx'` and the `_generated` equivalent were read line-by-line; every other hit is a plural import path).

Each exemption is keyed to `(file, line, term)`, not to a whole file or a context substring: `isAllowlisted(file, line, term)` checks all three fields, so (a) both occurrences on the `config-and-yaml.mdx` line 140 are covered by a single entry, and (b) a `component` added on any *other* line of either file is still caught by the gate.

## Planted-violation self-verification (Step 5.2)

1. Ran `cd docs-site && npm test` on the clean tree first: **3 test files passed, 99 tests passed** — both new gates green on arrival, no surviving violation in either tree.
2. Planted a throwaway file in a `src/content` subdirectory (confirms recursion): `printf '\xe2\x80\x94' >> docs-site/src/content/docs/getting-started/__throwaway__.mdx` (raw UTF-8 bytes for U+2014, no glyph on the command line).
3. Re-ran `npm test`: the em-dash gate went **red**, naming the planted file exactly:
   ```
   FAIL  src/lib/__checks__/no-emdash.test.ts > docs voice gate: no em dash (U+2014) > carries no em dash: content/docs/getting-started/__throwaway__.mdx
   AssertionError: content/docs/getting-started/__throwaway__.mdx contains U+2014 (em dash) on line(s): 1
   Test Files  1 failed | 2 passed (3)
   Tests  1 failed | 99 passed (100)
   ```
4. Deleted the throwaway file (`rm docs-site/src/content/docs/getting-started/__throwaway__.mdx`).
5. Re-ran `npm test`: **3 test files passed, 99 tests passed** again — green restored, and `git status --porcelain` confirms the throwaway file left no trace (only `docs-site/src/lib/__checks__/` shows as untracked, the intended new deliverable).

The gate has teeth: it failed the moment a violation was planted and passed the moment it was removed, in both trees' code paths exercised (the plant targeted `src/content`, a nested subdirectory, proving the recursive walk).

## Validation gate results (verbatim, Step 5)

**`cd docs-site && npm test`** (docs-test):
```
 Test Files  3 passed (3)
      Tests  99 passed (99)
```

**`cd docs-site && npm run type-check`** (docs-type-check):
```
14:02:20 [sek-field-reference] emitted 43 field-type fragment(s) from the committed schema
14:02:21 [content] Syncing content
14:02:21 [content] Synced content
14:02:21 [types] Generated 379ms
14:02:21 [check] Getting diagnostics for Astro files in /data/projects/wp-component-editor/docs-site...
Result (14 files):
- 0 errors
- 0 warnings
- 0 hints
```
I additionally confirmed `astro check` genuinely type-checks the new `.ts` module (not just `.astro` files): I temporarily changed `relLabel`'s parameter type from `string` to `number`, re-ran `type-check`, and got 4 real `ts(2345)` errors pointing at `no-emdash.test.ts` lines 47/70/85/163 — then reverted via the pre-edit backup and re-ran to confirm 0 errors again. This is the concrete proof requested by the prompt ("a type error would otherwise ship uncaught").

**`cd docs-site && npm run build`** (docs-build):
```
14:02:27 [build] ✓ Completed in 655ms.
14:02:27 [starlight:pagefind] Building search index with Pagefind...
14:02:27 [starlight:pagefind] Found 32 HTML files.
14:02:27 [starlight:pagefind] Finished building search index in 69ms.
14:02:27 [WARN] [@astrojs/sitemap] The Sitemap integration requires the `site` astro.config option. Skipping.
14:02:27 [build] 32 page(s) built in 1.24s
14:02:27 [build] Complete!
```
The sitemap WARN is a pre-existing, unrelated config gap (no `site` option set in `astro.config`), not caused by this task's diff — `npm run build` still exits 0 and completes all 32 pages. All three gates green.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/lib/__checks__/no-emdash.test.ts` — new file. Two vitest `describe` blocks (`no em dash (U+2014)`, `banned terms`) plus a small file-discovery sanity block, covering `docs-site/src/content/docs/**` and `docs-site/src/lib/field-reference/_generated/**`.

No other file was created, modified, or deleted. `git status --porcelain` at the end of the session shows only `?? docs-site/src/lib/__checks__/`.

## Deviations

1. **First-draft self-trip near-miss, caught and fixed pre-verification.** My first `Write` of the module accidentally pasted the literal em-dash glyph twice — once inside a doc-comment describing "the escape (—), never the literal glyph" (ironic self-reference), and once in the regex itself (`/—/.test(line)` instead of `/—/.test(line)`). This is exactly the dvr-2-1 deviation the prompt warned about (Step 3). I caught it by running the self-sweep command (`rg -n '\x{2014}' ...`) immediately after the `Write`, before running any test — the self-sweep is what surfaced it, not a passing/failing test (a literal-glyph regex would have PASSED its own file's assertions while still carrying the glyph). Fixed by rewriting both sites to the `—` escape form via a small Python script (chosen specifically because typing the escape sequence through the Edit tool's text parameters risks the same accidental glyph-paste recurring, since the tool call's own text content is generated the same way the doc-comment was). Re-ran the self-sweep after the fix and got `SELF_SWEEP exit=1` (zero matches). `pre_approved: true, budget_counted: false` per the prompt's framing of line-number/marker drift as pre-approved — this is the analogous "verify your own module against the discipline you're implementing" class of finding, caught within the same generator pass, not escalated.
2. **No line-number/marker drift found in Step 1's static-context files.** All five sources named in Step 1 (`smoke.test.ts`, `check-field-reference.mjs`, `generate.mjs`, `generate.test.ts`, `package.json`) matched the prompt's description at the lines cited or close enough that string-marker location (not line-number trust) was used throughout, per `handoff-runtime-read`. No drift to record.
3. **No allowlist tuning beyond the pre-solved rules was needed.** The four patterns and two `component` exemptions worked against the live tree exactly as pre-solved in the prompt (Step 4) — zero false positives, zero false negatives found on the clean-tree green run. This confirms spec assumption A2 (allowlist keeps the check low-false-positive) held for this task's scope without adjustment.

No other deviations. Boundaries were respected: no `.mdx` file under `src/content/**` or `_generated/**` was edited; no `commands.json` token was added (the gate rides `docs-test` by auto-discovery); no `git commit` was run; no sub-agents were spawned.

## Lessons applied

- **`handoff-runtime-read`** (weight 5) — read all five Step-1 sources live at session start rather than trusting the prompt's paraphrase; located `generate.test.ts`'s em-dash matcher by string content, confirmed it uses `—` (the escape), and copied that exact form.
- **`test-failures-never-out-of-scope`** (weight 5) — ran all three validation gates (`docs-test`, `docs-type-check`, `docs-build`) to completion and confirmed all green before considering the task done; additionally went beyond a "the tool reported success" check for `docs-type-check` by proving with a deliberate temporary type error that the gate genuinely type-checks the new file (see Validation gate results above).
- **`spec-assumption-verification`** (weight 3) — re-verified the four banned terms are still on the live rulebook's 19-term list (not trusting the prompt's paraphrase) and re-verified the pre-solved allowlist count (three `component` token occurrences across two files) against the live tree before trusting it.
- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 3) — the banned-term gate's completeness claim ("zero hits outside the allowlist") is backed by an inventory-independent per-line regex scan of every file in both trees at test-run time, not by a frozen inventory; the allowlist itself is reconciled to exact `(file, line, term)` rows, not a file-level or substring-level exemption, so a new occurrence on an unlisted line is caught.
