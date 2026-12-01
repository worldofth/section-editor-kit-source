## Session 14 - 2026-09-18T16:30:00Z DEVIATION SESSION

### Task: dvr-4-1 - Add vitest em-dash + banned-term detection gate across content and generated trees
**Status**: passed
**Complexity**: 2hr (estimate) -> actual: 2hr (no over/under)

### What was done

Added `docs-site/src/lib/__checks__/no-emdash.test.ts`, a new vitest module auto-discovered by `docs-test` that implements two mechanical voice gates. The module reads (never writes) the docs tree on every test run, asserting zero U+2014 (em dash) and zero unallowlisted hits of four banned terms (`solution`, `component`, `page builder`, `content type`) across both `docs-site/src/content/docs/**` (nested tree) and `docs-site/src/lib/field-reference/_generated/**` (flat tree via `OUT_DIR` import).

The em-dash gate is U+2014-specific via a JavaScript Unicode escape `/—/` (not the literal glyph), eliminating false-positives on ASCII hyphens, en dashes, or minus signs. The banned-term gate scopes exactly to the four specified terms with word-boundary patterns (`\bsolution\b`, `\bcomponent\b`) that exclude legitimate plurals and import paths from triggering the allowlist logic. The allowlist holds exactly two files / three occurrences (two on line 140 of `config-and-yaml.mdx`, one on line 74 of `composing-pages.mdx`), both genuine `FieldRenderer` code-surface references per A5 exemption. Each exemption is keyed to `(file, line, term)`, not file-level or substring-level, so a new violation on an unlisted line is still caught.

Planted-violation self-verification: clean tree passed 99 tests across 3 test files. Planted raw UTF-8 U+2014 bytes into a nested `src/content/docs/getting-started/__throwaway__.mdx` file. Re-ran `npm test` and the em-dash gate went red, naming the planted file exactly and reporting the line number. Deleted the throwaway file and re-ran; tests returned to green, confirming no residue. The gate has teeth: it failed on violation, passed on removal, and recursion was empirically verified by catching a violation in a nested subdirectory.

All three validation gates passed:
- `docs-test`: 3 test files passed, 99 tests passed
- `docs-type-check`: 0 errors, 0 warnings, 0 hints
- `docs-build`: 32 pages built, exit 0

### Deviations from Plan

**Expected approach:**
Write a vitest test module that walks the two trees and asserts zero em-dashes and zero banned terms, with an explicit allowlist for known-good code-surface references per the pre-solved rules. Verify the gate has teeth via mutation test and that it lands green on arrival.

**Reality required:**
Exactly as planned, but with one self-discovered bug caught and fixed during authoring before running any test.

**Why the deviation:**
1. **First-draft self-trip near-miss** (pre-approved: true, budget_counted: false, rationale per Step 3 of the prompt). The first `Write` of the module accidentally pasted the literal em-dash glyph (`—`, U+2014) twice — once in a doc-comment example describing "the escape (—), never the literal glyph" (ironic self-reference), and once in the regex itself (`/—/.test(line)` instead of `/—/.test(line)`). This is exactly the dvr-2-1 deviation the prompt warned about. The error was caught by running the self-sweep command (`rg -n '\x{2014}' docs-site/src/lib/__checks__/no-emdash.test.ts`) immediately after the `Write`, before running any test — a literal-glyph regex would have PASSED its own file's assertions while still carrying the glyph (a subtle bug that mutation tests would not catch). Fixed by rewriting both sites to the `—` escape form via a small Python script (chosen to avoid the same accidental paste-glyph risk recurring through the Edit tool's text parameters). Re-ran the self-sweep after the fix and confirmed zero matches.

2. **No line-number/marker drift** found in Step 1's static-context files (pre-approved: true, budget_counted: false, rationale: marker-location drift is a non-budget documentation finding per the template). All five sources named in Step 1 (`smoke.test.ts`, `check-field-reference.mjs`, `generate.mjs`, `generate.test.ts`, `package.json`) matched the prompt's description, using string-marker location (not line-number trust) throughout per `handoff-runtime-read`.

3. **No allowlist tuning beyond the pre-solved rules was needed** (pre_approved: false, budget_counted: false, rationale: confirms spec assumption A2 held without adjustment — not a scope expansion, a successful validation that the assumption was sound). The four patterns and two `component` exemptions worked against the live tree exactly as pre-solved in the prompt (Step 4) — zero false positives, zero false negatives found on the clean-tree green run. This confirms spec assumption A2 (allowlist keeps the check low-false-positive) held for this task's scope without adjustment. The word-boundary patterns excluded `resolution` and plural `components` import paths without needing allowlist entries; the allowlist itself was precise, per-line-keyed, and verified sound in both the under-suppression and over-suppression directions against the live tree.

**What assumption was wrong:**
The only assumption that was partially wrong was about the self-trip risk — the prompt correctly anticipated it per dvr-2-1, and the prescribed self-sweep discipline caught it immediately after authoring. The three-step self-sweep (write, self-sweep, then test) is load-bearing and prevented a subtle bug from shipping.

**What this teaches us:**
- The self-sweep discipline (`rg -n '\x{2014}' <file>`) is essential for em-dash detection work — a glyph-carrying regex passes its own tests while still embedding the violation it's supposed to catch.
- The handoff-runtime-read lesson (reading live files at task start rather than trusting the prompt's paraphrase) surfaced the exact escape form used by dvr-2-1's matcher, enabling faithful reproduction.
- Spec assumptions A2 (allowlist soundness) validated cleanly — the pre-solved rules held against the live tree with zero false positives and zero false negatives, confirming the assumption was sound and the allowlist-budget design is adequate.

**Impact on remaining tasks:**
None. Phase 4 is complete with all gates green; dvr-4-review can proceed. The gate landing green on arrival (no violations to fix) confirms that phases 2 and 3 completed their work correctly.

### Disposition Shifts

**Reinforced patterns:**
- `test-failures-never-out-of-scope` (weight 5): All three validation gates (`docs-test`, `docs-type-check`, `docs-build`) were run to completion and all confirmed green before considering the task done. Additionally went beyond a "the tool reported success" check for `docs-type-check` by proving with a deliberate temporary type error that the gate genuinely type-checks the new file.
- `handoff-runtime-read` (weight 5): Read all five Step-1 sources live at session start rather than trusting the prompt's paraphrase. Located `generate.test.ts`'s em-dash matcher by string content and confirmed it uses `—` (the escape), copying that exact form into the new test.
- `spec-assumption-verification` (weight 3): Re-verified the four banned terms are still on the live rulebook's 19-term list (not trusting the prompt's paraphrase) and re-verified the pre-solved allowlist count (three `component` token occurrences across two files) against the live tree before trusting it.
- `enumerate-then-reconcile-for-completeness-contracts` (weight 3): The banned-term gate's completeness claim ("zero hits outside the allowlist") is backed by an inventory-independent per-line regex scan of every file in both trees at test-run time, not by a frozen inventory. The allowlist itself is reconciled to exact `(file, line, term)` rows, not file-level or substring-level exemptions, so a new occurrence on an unlisted line is caught.

**Challenged patterns:**
None. All patterns and assumptions held.

**New patterns emerged:**
- The em-dash self-sweep (`rg -n '\x{2014}' <file>`) is a load-bearing pre-test step for any em-dash-detection module authoring. It surfaces glyph-paste errors that would otherwise hide inside a passing regex.
- The three-step sequence (write → self-sweep → test) prevents a class of subtle bugs unique to em-dash work where the detection pattern itself carries the violation.

### Validations

**Mechanical results (Isolated Sub-Package Phase Profile):**
```
docs-test: passed (3 test files, 99 tests)
docs-type-check: passed (0 errors, 0 warnings, 0 hints)
docs-build: passed (32 pages built in 1.30s, exit 0)
Root tokens (type-check/lint/test/build): not-applicable (sub-package isolation)
```

**Mutation test (Phase 3 §1 of evaluator results):**
- Baseline: 3 test files, 99 tests passed
- Planted violation: raw UTF-8 U+2014 bytes into `src/content/docs/getting-started/__throwaway__.mdx`
- Result: em-dash gate went red, naming the planted file exactly: `AssertionError: content/docs/getting-started/__throwaway__.mdx contains U+2014 (em dash) on line(s): 1`
- Deletion: removed throwaway file
- Result: tests returned to green, 3 files passed, 99 tests passed
- Cleanup: `git status --porcelain docs-site/` confirmed only `docs-site/src/lib/__checks__/` (the intended deliverable) remained — no residue

**Dual-tree coverage verification:**
- `collectMdxFiles` uses `readdirSync(dir, { recursive: true, withFileTypes: true })` — Node's native recursive walk
- `CONTENT_DIR` resolves to `content/docs` (nested tree)
- `OUT_DIR` is imported directly from `generate.mjs` rather than reconstructed as a string
- Mutation test planted violation into nested `content/docs/getting-started/` subdirectory and was caught, proving recursion works empirically
- Verbose `docs-test` run lists per-file test names spanning nested structure (`core-concepts/`, `defining-sections/`, `editing/`, `getting-started/`, `reference/`, `schema-evolution/`) and 43 flat files under `_generated/` — both trees demonstrably walked at runtime

**Codepoint specificity verification:**
- Pattern `/—/` matches only U+2014, structurally incapable of matching ASCII hyphen-minus (U+002D), en dash (U+2013), or minus sign (U+2212)
- Tree is full of legitimate ASCII hyphens (e.g., `cli.mdx` has 38 hyphen-bearing lines with CLI flags, hyphenated words)
- Full 74-file em-dash suite passed clean, proving no false-positive on hyphens in practice

**Self-trip guard verification:**
```
$ rg -n '\x{2014}' docs-site/src/lib/__checks__/no-emdash.test.ts ; echo "SELF_SWEEP exit=$?"
SELF_SWEEP exit=1
```
Zero matches. Every em-dash reference inside the test module's own source uses the JavaScript Unicode escape, never the literal glyph.

**Banned-term scope and allowlist verification:**
- `BANNED_TERM_PATTERNS` contains exactly the four named terms: `solution`, `component`, `page builder`, `content type`
- Not widened to `block` or hype adjectives; deliberate scope decision recorded in code comment (R8)
- Word-boundary patterns exclude `resolution` and plural `components` import paths without allowlist entries
- Allowlist is exactly `{ file, line, term }` keyed, verified at runtime by re-reading both files before trusting the count
- Two files, three occurrences: `composing-pages.mdx:74` (one), `config-and-yaml.mdx:140` (two)
- Both exemptions are genuine `FieldRenderer` code-surface references per A5
- No blanket file-level or term-level exemption exists

**Auto-discovery and token wiring:**
- File is `docs-site/src/lib/__checks__/no-emdash.test.ts` under `src/`, matching auto-discovery idiom of `smoke.test.ts` and `generate.test.ts`
- `vitest run` picked it up without configuration change
- No new token added to `.context/praxis/config/commands.json` — gate rides existing `docs-test` token by auto-discovery (confirmed via `rg -n "no-emdash|emdash" .context/praxis/config/commands.json` → zero matches)

### Lessons Applied

- **`handoff-runtime-read`** (weight 5) — Read all five Step-1 sources live at session start rather than trusting the prompt's paraphrase. Located `generate.test.ts`'s em-dash matcher by string content, confirmed it uses `—` (the escape), and copied that exact form. Evidence: no-emdash.test.ts line 66 `/—/.test(line)` matches generate.test.ts form exactly.

- **`test-failures-never-out-of-scope`** (weight 5) — Ran all three validation gates (`docs-test`, `docs-type-check`, `docs-build`) to completion and confirmed all green before considering the task done. Additionally proved with a deliberate temporary type error that `docs-type-check` genuinely type-checks the new file (temporary change: `relLabel` parameter type `string` → `number` produced 4 real `ts(2345)` errors on lines 47/70/85/163 of no-emdash.test.ts; reverted and re-ran to confirm 0 errors again). Evidence: generator-result-1.md § Validation gate results, evaluator-result-1.md Phase 1.

- **`spec-assumption-verification`** (weight 3) — Re-verified the four banned terms are still on the live rulebook's 19-term list (not trusting the prompt's paraphrase) and re-verified the pre-solved allowlist count (three `component` token occurrences across two files) against the live tree before trusting it. Evidence: generator-result-1.md § Banned-term scope and allowlist, confirmations of all four terms and exact two-file / three-occurrence count.

- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 3) — The banned-term gate's completeness claim ("zero hits outside the allowlist") is backed by an inventory-independent per-line regex scan of every file in both trees at test-run time, not by a frozen inventory. The allowlist itself is reconciled to exact `(file, line, term)` rows, not file-level or substring-level exemptions, so a new occurrence on an unlisted line is caught. Evidence: BANNED_TERM_ALLOWLIST array keyed per `(file, line, term)` via `isAllowlisted(file, line, term)` check.

### Next action

- dvr-4-1 complete; dvr-4-review can proceed (depends on dvr-4-1).
- Phase 4 is now complete with all gates green and the detection gate in place as a durable, inventory-independent check that cannot pass while any `—` survives in the content or generated trees.

---
