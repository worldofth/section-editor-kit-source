# Code Review: string-registry-and-php-floor - Phase 2: i18n safety-net + getter scaffolding

## Summary

Phase 2 lays the scaffolding the three later registry reshapes (Phases 3–5) consume, without touching a single registry source file. Three tasks landed:

- **srf-2-1** — the shared `SEK\Core\Support\ArrayRegistry` trait (one abstract `entries()` supplier + one concrete variadic strict getter `get(string $key, mixed ...$args): string`) plus a `\WP_UnitTestCase` test with an in-file fixture.
- **srf-2-2** — `make-pot` tooling (composer `scripts.make-pot` in both plugins + a root Makefile `make-pot` target) and the first committed `.pot` baselines for both plugins, generated from pre-reshape code. Flagged `deviation` (three entries: `--ignore-domain`, `--exclude=dist`, and 23 non-blocking audit warnings).
- **srf-2-3** — the string-key naming-convention document that governs role-based key renaming in Phases 4–5.

The work is high quality. The getter contract is implemented exactly to spec (LSB, `array_key_exists`, loud-on-missing two-branch, closure spread, no memoization), the `.pot` baselines are tool-produced and idempotent (independently re-verified byte-identical), and the convention doc's worked examples are all authentic real-codebase method names and literals. One process gap surfaces as a Medium: the srf-2-2 audit warnings that point at Phase-4/5 source fixes were recorded in prose and as a deviation but were **not** carried forward with the machine-greppable `COORDINATION-NOTE (open):` token the documentation template prescribes, so the base coordination-note sweep cannot surface them automatically in downstream reviews.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `packages/sek-core/src/Support/ArrayRegistry.php` | +64 (new) | PASS — exact-contract getter, sek-core style parity |
| `site/web/app/plugins/section-editor-kit/tests/Support/ArrayRegistryTest.php` | +80 (new) | PASS — free-plugin test convention, honest by-inspection note |
| `Makefile` | +17 | PASS — mirrors `test` target's in-container-exec, `$(SITE)`/`$(COMPOSE_DIR)` parameterised, timestamp normalized |
| `site/web/app/plugins/section-editor-kit/composer.json` | +3 | PASS (with L1) — `scripts.make-pot`, correct `--domain`; no timestamp normalization on this path |
| `site/web/app/plugins/section-editor-kit-pro/composer.json` | +3 | PASS (with L1) — same shape, correct pro domain |
| `.../section-editor-kit/languages/section-editor-kit.pot` | +499 (new) | PASS — 114 translatable msgids, 2 plural pairs, idempotent |
| `.../section-editor-kit-pro/languages/section-editor-kit-pro.pot` | +149 (new) | PASS — 32 translatable msgids, 0 plural pairs (expected) |
| `.../conventions/string-key-naming-convention.md` | +102 (new) | PASS — six rules, four authentic worked examples |
| `.../spec.md` | +1/-1 | PASS — A6 AVL row transitioned Pending → Refined |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No `.ts`/`.tsx` touched |
| Lint | N/A | No TypeScript surface |
| Tests | PASS | Free 600 tests / 1911 assertions / 1 skipped; Pro 281 tests / 1382 assertions; 0 failures |
| Build | N/A | No build surface |
| Browser | N/A | No user-facing UI flow |

Validation was run independently, not inferred:

- **Docker preflight**: both stacks already up (`docker ps` shows `sek_free_*` and `sek_premium_*` Running); `make test` exit 0.
- **Named test-discovery verification** (per the Validation directive — not inferred from dot-progress): `vendor/bin/phpunit --testdox --filter ArrayRegistryTest` inside `premium-site` `php-cli` reports the `Array Registry` testdox class with all **6 tests / 6 assertions passing** — the new `tests/Support/` file autoloaded and ran, it did not silently fail to discover.
- **`.pot` msgid/plural spot-verification** (independent): `rg -c '^msgid "'` = 115 free (114 translatable incl. header) / 33 pro (32 translatable); `rg -c '^msgid_plural '` = 2 free / 0 pro. Both free plural pairs inspected (`Demo content imported: %d item(s)...`, `Demo content removed: %d item(s)...`).
- **Idempotence** (independent re-run): backed up both committed `.pot` files, ran `make make-pot` live, `git diff` on both `.pot` paths returned **empty** — byte-identical regeneration, with `POT-Creation-Date` pinned to the `1970-01-01T00:00:00+00:00` sentinel. Working tree clean afterward (`git status --short` empty).
- **Scope containment**: `git diff --name-only 7f2f6a51..HEAD | rg -i 'Strings.php|DocsLinks.php'` returned nothing — no registry source or call site touched.

## What's Good

- **The getter contract is implemented exactly.** `ArrayRegistry::get()` uses `static::entries()` (late static binding, not `self::`), `array_key_exists` (not `isset`, so a `null`/falsy entry would still register as present), the loud two-branch (`\OutOfBoundsException` under `WP_DEBUG`, else `error_log` + `return $key` visible sentinel — never silent-empty), `...$args` spread into closure entries, verbatim constant return, and `: string` return type. Critically, `entries()` is called fresh on every `get()` with **no static cache** — the locale-switch-staleness trap the spec named twice is genuinely avoided. This is the load-bearing contract for all three later reshapes and it is correct.
- **Style-parity split honoured, not carbon-copied.** The trait carries `declare(strict_types=1)`, Allman braces, `namespace SEK\Core\Support`, and `entries()` declared `abstract protected static` (unimplemented) — sek-core convention. The test drops `declare(strict_types=1)`, uses `namespace SEK\Tests\Support`, `extends \WP_UnitTestCase`, and `assertSame` expected-first — free-plugin convention. Two conventions applied to two files, exactly as prescribed.
- **The `WP_DEBUG`-false sentinel branch is honestly documented, not faked.** The test carries a 17-line comment explaining precisely why the non-throwing branch cannot execute under the WP test bootstrap (WP_DEBUG defined true, PHP can't redefine constants, no runkit) and that it is verified by inspection of the `else` arm returning `$key` rather than empty string. This is the correct disposition the task asked for.
- **The `.pot` baseline is genuinely tool-produced and idempotent.** The `schema-generation-invariant` lesson held under independent re-run: regeneration is byte-identical, the timestamp is deterministically normalized, and no hand-editing is detectable. The two invocation deviations (`--ignore-domain`, `--exclude=dist`) are correct real-codebase discoveries — the `self::DOMAIN` class-constant pattern defeats WP-CLI's literal `--domain=` filter (a bare run extracts only 8 msgids), and the gitignored content-hashed `dist/` bundle would churn the baseline on every unrelated frontend rebuild. Both fixes stay inside the "fix the invocation, never the source" boundary.
- **The convention doc's worked examples are all authentic.** All four cited method names (`insufficientPermissionsToPerformAction`, `saveConfigButton`, `demoContentActionFailed`, `demoContentImported`) exist at the exact lines in the free `Strings.php`, and their literals (including the `_n()` plural pair and the `/* translators: */` comment) match source verbatim. No invented examples — the finding the spec warned would be High does not occur.
- **AVL discipline.** The A6 row was actually edited in `spec.md` (Pending → Refined) with substantive rationale matching the deviation record, not left stale.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — srf-2-2 audit warnings carried forward in prose, but not as the greppable `COORDINATION-NOTE (open):` token the coordination-note register relies on.**
`.context/.../progress/session-005.md:66-68` (`## Coordination Notes`) and `tasks/index.yaml:110-113` (deviation 3, `notes: "... Carry forward as coordination note for Phase 4/5/6 consideration."`) both record the 23 audit warnings and name Phase 4/5/6 as the owning surface. The srf-2-2 documentation prompt explicitly instructs that "if a warning points at a source fix that this task had no authority to make (source lives in `Strings.php`, reshaped later), carry it forward as a `COORDINATION-NOTE (open):` line naming the owning phase." The missing-translators-comment and unordered-placeholder warnings point at exactly such source fixes (adding `/* translators: */` comments and converting `%s %s` → `%1$s %2$s` in `Strings.php`, rewritten in Phase 4/5). No `COORDINATION-NOTE (open):` token exists anywhere in the spec's progress or task tree (verified: the base-methodology sweep `rg 'COORDINATION-NOTE \(open\)'` returns only prompt/template text, zero real markers).
**Failure scenario**: the Phase 4/5 and Phase 6 review coordination-note sweeps grep for `COORDINATION-NOTE (open):` and find nothing, so the i18n-polish carry-forward is never automatically re-surfaced at the phase that owns the fix; it survives only as prose a reviewer must remember to read. This is the precise silent-loss failure the register exists to prevent.
**Disposition**: routed as a finding (base-methodology disposition (b)). Fix is one line — add a `COORDINATION-NOTE (open): 23 make-pot audit warnings (15 free missing-translators-comment, 7 free unordered-placeholder, 1 pro missing-translators-comment) — source fix belongs to Phase 4/5 reshape or a dedicated Phase 6 cleanup` marker in `session-005.md`. Severity is Medium not Low because the documentation prompt required the token and the base sweep is the only automated guard against cross-phase loss; it is not High because the concern is genuinely recorded in three prose locations and the AVL, so the information is not lost, only un-greppable.

### Low (L)

**L1 — The composer `scripts.make-pot` path does not normalize `POT-Creation-Date`; only the Makefile target does.**
`site/web/app/plugins/section-editor-kit/composer.json` and `...-pro/composer.json` define `make-pot` as a bare `wp i18n make-pot ... --skip-audit` with no `sed` timestamp normalization. Idempotence is guaranteed **only** via `make make-pot` (Makefile:125–140), which pipes the output through the `1970-01-01T00:00:00+00:00` sed normalization. A contributor (or a naive freshness check) running `composer make-pot` directly would emit a live `POT-Creation-Date`, producing a non-byte-identical `.pot` and a false-positive "stale" diff.
**Failure scenario**: srf-6-1's `check-pot` freshness check — prescribed `schema-generation-invariant` — regenerates via the composer script rather than `make make-pot`, diffs against the committed baseline, and reports spurious staleness on the timestamp line alone. **Actionable for srf-6-1**: the freshness check must regenerate via `make make-pot` (or normalize the timestamp before diffing). Not raised higher because the Makefile is the documented regeneration path and the committed baselines are correct; this is a latent trap for one specific downstream consumer, not a defect in the shipped artefact.

### Process Observations

#### Common Friction Points

- **make-pot silent zero-extraction (srf-2-2).** The prescribed invocation ran with exit 0 and "Success" messaging while extracting only 8 of ~108 msgids, because `self::DOMAIN` (class constant) defeats WP-CLI's literal `--domain=` filter. The generator caught it only by manually counting msgids against the spec's known inventory. This is the single highest-value friction datum in the phase (see Prompt Improvement below).
- **Environment-fact assumption proved false (srf-2-2).** The task's runtime-read note asserted "no build-output tree to exclude" as settled fact; the real tree has a gitignored content-hashed `dist/`. `spec-assumption-verification` caught it, but only after the first real run surfaced it empirically.
- srf-2-1 and srf-2-3 reported essentially zero friction — clean single-pass generation.

#### Effective Patterns

- **Mode-B runtime-read across all three tasks.** Empty `context[]` + an annotated live-read list (canonical, versioned files) worked cleanly every time — the trait mirrored `ExtensionRegistry.php`'s header, the test mirrored `DocsLinksTest.php`'s convention, and the convention doc drew authentic examples straight from live `Strings.php`. No stale-snapshot drift.
- **The named-test-discovery hardening worked.** The create-next-tasks phase review had already added an explicit named `--testdox`/`--list-tests` verification step to srf-2-1's evaluator (documented in `srf-2-1/handoffs/task-creation-result.md:27-29`), specifically because dot-progress and the aggregate `OK (N)` line can stay green even if a new test-subdir fails to autoload. My independent re-run confirmed the class is discovered and runs — the hardening did its job.
- **Independent evaluator re-runs, not trust.** Both the srf-2-2 evaluator (idempotence byte-diff, dist/vendor leakage grep) and the srf-2-3 evaluator (archaeology grep, four method-name lookups) re-ran their checks rather than trusting handoffs. My review reproduced their results exactly.

#### Prompt Improvement Recommendations

- **Mandate a msgid-count sanity gate for make-pot-adjacent tasks.** The srf-2-2 generator reflection (`process-reflection-generator.md:21-22`) recommends that any future make-pot task (notably **srf-6-1**) instruct the generator to verify msgid counts against the spec's known inventory **before** treating a clean-exit make-pot run as trustworthy — a zero exit is not evidence of correct extraction when domain-resolution or scan-scope silently drops strings. This should land in srf-6-1's generator prompt. Supported by the silent zero-extraction friction above.
- **Phrase environment facts as hypotheses-to-verify.** The same reflection (`:23`) notes that task prompts asserting an environment fact ("no build-output tree") as settled context should instead phrase it as a claim to verify, per `spec-assumption-verification`. Applies to the generator prompt convention generally.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

- **srf-2-1** — `lessons: []` prescribed. The session narrative additionally self-reports `handoff-runtime-read`, `test-failures-never-out-of-scope`, and `premium-suite-default-test` applied opportunistically. Code evidence confirms: the runtime-read list caught the exact test convention (no `declare(strict_types=1)` in `DocsLinksTest.php`), and the evaluator ran the full both-suite gate. No contradiction.
- **srf-2-2** — `lessons: [schema-generation-invariant]` prescribed; session self-reports it plus `spec-assumption-verification`, `test-failures-never-out-of-scope`, `out-of-scope-validation`, `handoff-runtime-read`. **`schema-generation-invariant` is genuinely applied and independently confirmed**: I re-ran `make make-pot` and both `.pot` files diffed byte-identical — the artefact is tool-produced, reproducible, and the fixes went to the invocation (`--ignore-domain`, `--exclude=dist`) not the `.pot` or the source. This is a textbook clean application; the lesson demonstrably prevented the "hand-edit the generated file to make it look right" failure mode when the first run produced 8 msgids.
- **srf-2-3** — `lessons: []` prescribed. Session self-reports `spec-assumption-verification` (re-read live `Strings.php` method bodies before citing examples). Code evidence confirms all four examples are authentic. No contradiction.

No lesson was claimed-but-contradicted, and no non-prescribed lesson was clearly violated.

### Suggested Actions

- **No new lessons recommended.** The phase's one surfaced defect (M1) is a documentation-template compliance gap, not a novel pattern worth a lesson — it is already covered by the existing coordination-note carry-forward register discipline; the issue is that the register's greppable token was not written, not that the discipline is unknown.
- **No weight adjustments recommended.** `schema-generation-invariant` (prescribed to srf-2-2 and srf-6-1) performed exactly as intended; its current weight is appropriate and a single clean application does not warrant a bump.
- **No summary rewrites, deprecations, or merges recommended.**

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **srf-2-1** (`generator/general.md` + `evaluator/prompt.md` + `documentation/standard.md`). **Prompt effectiveness**: high — the generator produced the exact-contract getter the task-creation reasoning intended (LSB, `array_key_exists`, loud two-branch, no memoization, style-parity split), with zero rework. **Prompt issues**: none traceable to prompt ambiguity — the one authoring judgement (the `WP_DEBUG`-false branch coverage) was pre-resolved by the prompt's "document by inspection, don't fake" instruction and the generator complied. **Template usage**: Mode-B (empty context + runtime-read) was the right call for canonical stable files. **Validations accuracy**: the post-review-added named-test-discovery step (see task-creation-result) is exactly the right check and I confirmed it catches the highest-risk case (new file in a new subdir); validations were correct and complete.
- **srf-2-2** (`generator/general.md` + `evaluator/prompt.md` + `documentation/deviation.md`). **Prompt effectiveness**: high — `deviation.md` was correctly pre-selected because the plan flagged the A6 make-pot run as the probable deviation source, and all three deviations were framed exactly as the template's "finding-corrects-assumption" guidance prescribes. **Prompt issues**: the runtime-read note asserting "no build-output tree" as fact (rather than hypothesis) caused a discover-then-correct cycle — minor, self-corrected via `spec-assumption-verification`. **Template usage**: the added `.pot` structural-verification evaluator phase (msgid counts, plural pairs, idempotence, dist/vendor anti-grep) was well-designed and independently reproducible. **Validations accuracy**: complete — the evaluator caught nothing wrong because nothing was wrong, but its independent idempotence re-run and leakage greps are the right gates.
- **srf-2-3** (`generator/general.md` + `evaluator/prompt-markdown-only.md` + `documentation/standard.md`). **Prompt effectiveness**: high — six rules + four authentic examples produced in a single Write. **Prompt issues**: one iteration cycle consumed by the "no build/process archaeology" criterion (four backticked task-id tokens on line 12); the fix was mechanical. This is arguably a template-guidance sharpening opportunity (see below). **Template usage**: `prompt-markdown-only.md` correctly selected for a `validations: []` doc deliverable; Phase Po correctly skipped with documented rationale. **Validations accuracy**: the machine-checkable archaeology criterion (`rg -n 'srf-[0-9]|iteration|assumption A[0-9]'` must return nothing) worked exactly — it caught the token leak and the re-run confirmed the fix.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| srf-2-1 | `templates/base/standard-pipeline.yaml` | 3 (Mode-B generator; evaluator stripped to php-test + retuned qualitative; documentation standard.md) | None structural — output matched template shape |
| srf-2-2 | `templates/base/standard-pipeline.yaml` | 4 (Mode-B generator; schema-generation-invariant embedded; evaluator + `.pot` structural phase; documentation deviation.md) | None structural — three runtime deviations recorded per template |
| srf-2-3 | `templates/base/standard-pipeline.yaml` | 3 (Mode-B generator; evaluator markdown-only variant, Phase Po skipped; documentation standard.md) | 1 iteration cycle (archaeology-token remediation) |

### Pattern Observations

- **Customisation candidates**: The Mode-B generator shape (empty `context[]` + annotated runtime-read list) was customised into all three tasks and worked cleanly in every one. This is a recurring, effective pattern for net-new-file / doc tasks over canonical stable source — worth considering as first-class selection guidance rather than a per-task customisation note (medium-value; the pattern is already documented in `general.md`, so this is a selection-guidance nudge, not a template rewrite).
- **Context removal candidates**: None — no staged `context[]` files went unused (all three used empty `context[]` by design).
- **Optional step candidates**: None — no pipeline step was skipped across 2+ tasks (Phase Po skip in srf-2-3 is a within-evaluator-variant skip, not a pipeline-step skip, and is unique to the markdown-only path).
- **Handoff format candidates**: None — every handoff parsed cleanly for the downstream step and for this review.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/documentation/deviation.md` § the Coordination-Note Carry-Forward Register step (the step that produces the `COORDINATION-NOTE (open):` marker).
- **Change**: Add an explicit "prose is not enough" reminder — when a deviation's `notes`/session prose names a later phase as the owner of a deferred source fix, the same wave MUST emit the greppable `COORDINATION-NOTE (open): <body> — owner: phase-N` token in the session file, not only a `## Coordination Notes` prose paragraph. Optionally add an author self-check grep (`rg 'COORDINATION-NOTE \(open\)' <session-file>` must be non-empty when a carry-forward was described in prose).
- **Evidence**: srf-2-2 recorded the 23 audit warnings in three prose locations (session `## Coordination Notes`, deviation `notes`, AVL) and named Phase 4/5/6 as owner, but emitted no greppable token (finding M1) — so the base coordination-note sweep finds nothing.
- **Rationale**: the register's entire value is that a deferred cross-scope concern is *machine-discoverable* at the phase that owns the fix; a prose-only record defeats the automated sweep and re-introduces the silent-loss failure the register was built to prevent.

**Recommendation 2** (priority: low)
- **Template**: `templates/generator/general.md` § the "no build/process archaeology" guidance for spec-local convention/doc deliverables (the criterion srf-2-3's evaluator machine-checked).
- **Change**: Add a one-line authoring reminder that phase-number framing ("Phases 4 and 5 apply this convention...") is permitted but backticked task-id tokens (`srf-4-1`) are not, since they trip the `rg -n 'srf-[0-9]|iteration|assumption A[0-9]'` archaeology criterion.
- **Evidence**: srf-2-3 consumed one full iteration cycle solely to strip four backticked task-id tokens from line 12 while preserving the phase-number framing — a mechanical, predictable, and preventable round-trip.
- **Rationale**: a single pre-emptive sentence in the generator prompt would have avoided an entire generate→evaluate→regenerate cycle.

---

## Phase 2-Specific Analyses

### `.pot` Baseline Verification

Independently re-verified (not carried over from the srf-2-2 evaluator handoff):

| Plugin | Domain header | msgid (raw / translatable) | msgid_plural | Idempotent? | Timestamp handling |
|--------|--------------|----------------------------|--------------|-------------|--------------------|
| Free (`section-editor-kit`) | `Report-Msgid-Bugs-To: .../plugin/section-editor-kit`, `Project-Id-Version: Section Editor Kit 1.1.0` | 115 / 114 | **2** (`Demo content imported: %d item(s)…`, `Demo content removed: %d item(s)…`) | **Yes** — `make make-pot` re-run → `git diff` empty (byte-identical) | Normalized to `1970-01-01T00:00:00+00:00` sentinel via Makefile `sed`; stable across runs |
| Pro (`section-editor-kit-pro`) | `Report-Msgid-Bugs-To: .../plugin/section-editor-kit-pro`, `Project-Id-Version: Section Editor Kit Pro 1.0.0` | 33 / 32 | 0 (expected — no `_n()` in pro's current registry) | **Yes** — `make make-pot` re-run → `git diff` empty (byte-identical) | Same 1970 sentinel via Makefile `sed` |

- Counts are consistent with the spec inventory (≈108 free / ≈28 pro authored strings, plus header + `DemoShortcodes.php` contributions); extraction clearly succeeded and is nowhere near the near-zero the `self::DOMAIN` mis-extraction produced.
- Free `msgid_plural` count = 2 satisfies the `≥ 2` requirement; both pairs correctly formed as `msgid`/`msgid_plural`/`msgstr[0]`/`msgstr[1]` blocks (reinforces AVL **A1** — array+closure make-pot-safe incl. `_n()` plurals — with real-codebase evidence).
- Location comments reference only `includes/` and each plugin's root file — no `vendor/` or `dist/` leakage, confirming both invocation deviations are safe.
- The baseline was produced from **current** pre-reshape code: `git diff 7f2f6a51..HEAD` touches no `Strings.php`/`DocsLinks.php`. The `schema-generation-invariant` guard is intact for the Phase 3–5 reshape diffs and srf-6-1's freshness check.

### Assumption Validation Log Disposition

| Row | Pre-phase | Post-phase | Landed in spec.md? | Audit verdict |
|-----|-----------|-----------|--------------------|---------------|
| A6 (real-codebase make-pot clean) | Pending | **Refined** | **Yes** (`spec.md` diff confirms Pending→Refined with substantive rationale citing the 23 warnings + exact msgid inventory) | OK — disposition matches reality; the run surfaced non-blocking warnings so "Refined" (not "Confirmed") is the honest outcome |
| A1 (array+closure make-pot-safe incl. `_n()`) | Confirmed (spec time) | Confirmed | N/A (no change required) | OK — real-codebase plural-pair extraction reinforces it; no overclaim |
| A4 (per-domain grouping resolves collisions) | Pending | Pending | N/A | OK — srf-2-3 authors the governing convention but does not yet validate A4 (no renames exist); correctly left Pending, not overclaimed to Confirmed |

### Open Coordination-Note Sweep

`rg 'COORDINATION-NOTE \(open\)'` across the spec's `progress/` and `tasks/` returns only prompt/template text (the review prompt, review-fix template, and srf-2-2 documentation prompt) — **zero real markers**. There is therefore no pre-existing open note to disposition. However, this absence is itself finding **M1**: srf-2-2's audit warnings *should* have emitted such a token (the documentation prompt required it for warnings whose source fix belongs to a later phase) and did not. Disposition: routed as M1 to review-fix, which should add the token to `session-005.md` naming Phase 4/5 (or a dedicated Phase 6 cleanup) as owner. No token exists to flip from `(open)` to `(closed)` in this review because none was ever written.

---

## Recommendation: REQUEST_CHANGES

The Phase 2 scaffolding is correct and high quality: the getter contract is implemented exactly to spec (independently verified, including the load-bearing no-memoization and loud-on-missing behaviours), the `.pot` baselines are tool-produced and byte-identical on regeneration, the convention doc's examples are all authentic, tests pass in both suites with the new `ArrayRegistryTest` confirmed discovered-and-run by name, and no registry source was touched. There are **no Critical or High findings**.

I recommend **REQUEST_CHANGES** rather than APPROVE solely to land the one Medium (**M1**) before Phase 3 proceeds, because its value is entirely preventive and phase-boundary-sensitive: the srf-2-2 audit-warning carry-forward must exist as the greppable `COORDINATION-NOTE (open):` token before the Phase 4/5 reviews run their coordination-note sweeps, or the i18n-polish deferral will be silently lost at exactly the phases that own the fix. The fix is a one-line marker addition to `session-005.md` (plus, opportunistically, the L1 heads-up for srf-6-1 that its freshness check must regenerate via `make make-pot`, and the two low/medium template sharpenings in Section 3). None of these require code changes to the shipped artefacts.

- **M1** (Medium) → review-fix: add `COORDINATION-NOTE (open):` token to `session-005.md`.
- **L1** (Low) → carry into srf-6-1's prompt (freshness check must use `make make-pot` / normalize timestamp).
- **Section 3 Rec 1** (Medium) / **Rec 2** (Low) → template sharpenings, apply at maintainer discretion.
