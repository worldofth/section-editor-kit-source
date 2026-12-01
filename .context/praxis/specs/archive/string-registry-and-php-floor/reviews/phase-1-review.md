# Code Review: string-registry-and-php-floor - Phase 1: Compatibility floor

## Summary

Phase 1 declares the runtime compatibility floor (`Requires PHP: 8.2`, `Requires at least: 6.7`) in both plugin main-file headers, adds a net-new standard `readme.txt` to each plugin, and reconciles the free plugin's stale `Version: 1.0.0` header up to `1.1.0` so the header, the `SEK_VERSION` constant, and the readme `Stable tag` all agree. The pro plugin's `Version: 1.0.0` was left untouched (it already agrees with `SEK_PRO_VERSION`) and a one-line comment was added to the pro header block distinguishing the two new WP-core headers from the plugin's existing custom, documentary `SEK requires at least:` / `SEK tested up to:` headers.

The phase closes a latent activation-time gap that rides alongside the spec's registry-reshape work but is mechanically independent of it: the shipped code already uses PHP 8.0+ syntax (constructor promotion, `match`, union return types) while declaring no `Requires PHP` header, so a WordPress admin/zip install on PHP 7.4 could activate the plugin and fatal immediately. `composer.json`'s `>=8.2` pin gates Composer installs only, not admin installs. With the floor now declared in the plugin headers, WordPress core's `validate_plugin_requirements()` blocks activation with a readable admin notice instead. The phase is a single implementation task (`srf-1-1`, passed) plus this review; it builds nothing later phases consume.

The work is clean, tightly scoped, and correct. All Phase-1-specific focus areas pass. One trivial cosmetic observation (a one-column whitespace difference in the pro header, traceable to the prompt's literal example block, WordPress-parse-safe) is recorded as Low and is non-blocking.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/web/app/plugins/section-editor-kit/section-editor-kit.php` | +3/-1 (header: `Version` 1.0.0→1.1.0; +`Requires PHP: 8.2`; +`Requires at least: 6.7`) | PASS |
| `site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php` | +4 (header: +`Requires PHP: 8.2`; +`Requires at least: 6.7`; +blank `*` separator; +one-line distinguishing comment) | PASS |
| `site/web/app/plugins/section-editor-kit/readme.txt` | +15 (new file; standard readme header block, `Stable tag: 1.1.0`) | PASS |
| `site/web/app/plugins/section-editor-kit-pro/readme.txt` | +15 (new file; standard readme header block, `Stable tag: 1.0.0`) | PASS |
| Praxis bookkeeping (progress/tasks indexes, session-001.md, srf-1-1 handoffs) | +bookkeeping | PASS (orchestration record, not source) |

Scope containment confirmed: `git show 5bead519 --stat` shows the diff touches only header/comment lines in the two main plugin files, the two new `readme.txt` files, and the phase's own Praxis bookkeeping. No runtime logic, hooks, class bodies, or other constants were touched; no `languages/` directory or `.pot` file was created (Phase 2's scope). No premature Phase-2 work leaked in.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | Phase touches no `.ts`/`.tsx` source; correctly marked not-applicable. |
| Lint | N/A | No TypeScript/PHP lint gate in the task's validations array. |
| Tests | PASS | `php-test` (`make test`) re-run independently at review time, exit 0. Free suite: 594 tests, 1905 assertions, 1 skipped (pre-existing PHPUnit skip, unrelated). Premium suite: 281 tests, 1382 assertions. Matches the evaluator's recorded result byte-for-byte. |
| Build | N/A | No build gate; header/text-only change. |
| Browser | N/A | No new user-facing UI flow. Server-side surfaces covered by PHPUnit render assertions. |

Docker preflight run at review time: `make ps` (premium up), `make up SITE=free` (all four containers Running), `make up SITE=premium` (all four containers Running), `make isAccessible` → `OK: https://sek.dev.tom-hopkins.com returned HTTP 200`. No denials, no preflight failures.

**Reasoned-not-exercised acceptance point.** The acceptance criterion that `Requires PHP` gracefully blocks activation on an out-of-floor runtime is reasoned from WordPress core's `validate_plugin_requirements()` semantics, not exercised (local PHP-version gating is impractical). Per the review scope, this is NOT raised as a coverage finding — the header is correctly declared in both plugins (verified below), and the reasoning is sound.

**Open coordination-note sweep.** `rg -n 'COORDINATION-NOTE \(open\)'` over the spec's `progress/` and `tasks/` trees returned no matches (exit 1). No open notes to disposition — expected for a fresh Phase 1.

## What's Good

- **Three-way free-version reconciliation is exact.** Free `Version: 1.1.0` (header) = `define('SEK_VERSION', '1.1.0')` (line 25) = `Stable tag: 1.1.0` (readme). No residual `1.0.0` anywhere in the free plugin. This is the phase's core acceptance criterion and it landed cleanly.
- **Pro version correctly left untouched.** Pro `Version: 1.0.0` is unchanged (verified: no `+`/`-` on that line in the diff), still agrees with `SEK_PRO_VERSION = '1.0.0'`, and the pro readme `Stable tag: 1.0.0` matches. No accidental pro version bump.
- **Both core headers present and correctly placed in both plugins**, inserted immediately after `Text Domain:`, each carrying the file's ` * ` comment-continuation prefix.
- **The core-vs-custom distinguishing comment is present and precise.** The pro header carries a single logical comment line (preceded by a bare `*` separator, not additional prose — the "one line" constraint is honoured) explaining that `Requires PHP` / `Requires at least` are core WP headers enforced at activation, while `SEK requires/tested` are custom documentary-only headers WP core does not read. This forecloses a future reader "consolidating" the two header families.
- **Both `readme.txt` files carry a coherent standard developer.wordpress.org header block** — `Requires at least: 6.7`, `Tested up to: 6.7`, `Requires PHP: 8.2`, a valid `Stable tag`, `License: GPL-2.0-or-later` + License URI, and a minimal `== Description ==` — with no invented changelog or FAQ content. The pro readme correctly documents the free-plugin dependency.
- **Disciplined verification under the hood.** The generator verified the header whitespace byte-exactly against the prompt's literal example via `cat -A` rather than eyeballing; the evaluator computed value-start columns programmatically rather than trusting visual alignment, correctly identifying that exact column-matching was mathematically impossible in the free file (the two new keys are longer than every pre-existing key) and clearing self-consistent new-line alignment as the correct fallback. This is exactly the rigor a whitespace-sensitive header edit warrants.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially. All severities are equally actionable.

### Critical (C)

None.

### High (H)

None. The three High-severity trip-wires the review scope named — a residual free `Version: 1.0.0` or any header/constant/readme disagreement, and an accidental pro `Version` bump — are all confirmed absent.

### Medium (M)

None. The core-vs-custom distinguishing comment is present (its absence would have been Medium). The Assumption Validation Log needs no transition this phase (A3 was already `Confirmed` at spec time; see below), so there is no stale-`Pending` Medium. Both readmes are well-formed with `Stable tag` present, so there is no malformed-readme Medium.

### Low (L)

**L1 — Pro header's two new lines align one column wider than the block's pre-existing keys (cosmetic, parse-safe).** In `section-editor-kit-pro.php`, the pre-existing header keys align their values to a single value-start column (e.g. `Text Domain:`, `Requires Plugins:` → value starts at column 22, 0-indexed). The two new lines land one space wider: `Requires PHP:       8.2` and `Requires at least:  6.7` start their values at column 23. This is a single-character whitespace discrepancy inside a PHP doc-comment. WordPress trims header values when parsing (`get_file_data()`), so it has zero effect on header recognition or the declared floor. It is not a defect in the generator's execution — the generator reproduced the task prompt's literal example block byte-exact (verified independently via `cat -A`), so the one-column drift originates in the prompt's authored example, not the implementation. Recorded for completeness; non-blocking, safe to leave as-is or normalise opportunistically in a future touch of this file. (The free file does not exhibit this: its two new keys are longer than every pre-existing key, so no common column was achievable and self-consistent new-line alignment is the correct outcome there.)

### Process Observations

#### Common Friction Points

Single-task phase, so "common across tasks" does not apply. Within `srf-1-1`, two related friction points surfaced across the generator and evaluator reflections, both rooted in the same cause — a literal example block carrying prompt-authored whitespace as the acceptance bar:

- **Generator** re-verified the pro header's spacing byte-for-byte with `cat -A` (one verification pass) rather than trusting the visual spacing, and condensed a first 4-line distinguishing-comment draft down to one line after re-reading the "keep it to one line" instruction.
- **Evaluator** noted that `cat -A` alone is error-prone for column-matching claims and used a small column-offset script to compute exact key-length/value offsets, correctly avoiding a false-positive iterate on the free file (where exact column-matching is mathematically impossible).

#### Effective Patterns

- **Locating edit sites by structural marker** (`Text Domain:`, `Version:`, `define('SEK_VERSION', ...)`, the custom `SEK ...` headers) rather than by line number worked cleanly on the first Read of each file — the right call for a small, high-visibility edit surface where line numbers are advisory.
- **Programmatic alignment verification over eyeballing** (both steps) caught a subtlety a visual check would have mishandled, and produced a defensible clear rather than a spurious finding.
- **readme.txt authoring from convention** (no in-repo precedent beyond the Sage theme) required no iteration — the prompt's explicit field list plus a minimal-`== Description ==` boundary was enough to produce a valid standard header without inventing changelog/FAQ content.

#### Prompt Improvement Recommendations

One low-priority, well-supported recommendation carries into Section 3: when a generator prompt hands over a literal example block whose whitespace is the acceptance bar, the prompt should (a) instruct up-front `cat -A` / column-offset verification rather than leaving it to be discovered, and (b) ensure the authored example's own alignment is internally consistent with the surrounding block (the L1 drift originates in the prompt example, not the generator). Both the generator and evaluator reflections independently name this friction.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

`srf-1-1` carries an **empty `lessons` array** in `tasks/index.yaml` — no lessons were prescribed for this task, which is appropriate: it is a first-task, header/config/text-only change with no cross-source schema-parity, React, refactor-removal, or testing-fixture surface for an indexed lesson to bear on.

The generator nonetheless self-reported applying two lessons in a preventive mode, and the code evidence is consistent with both:

- **`test-failures-never-out-of-scope` (weight 5)** — self-reported as applied preventively: the generator confirmed via `rg` that the `SEK_VERSION` assertion in `DocsLinksTest.php:116` (`assertSame('1.1.0', SEK_VERSION)`) targets the PHP constant, not the reconciled header-comment text, so the free `Version` reconciliation required no test change. Code evidence confirms: the constant was already `1.1.0`, only the header text moved, and `make test` is green. No contradiction; the lesson was correctly applied in preventive mode.
- **`agent-git-discipline` (weight 3)** — self-reported: the generator ran no `git commit`, leaving git state for the orchestrator. Confirmed by the single clean phase commit `5bead519` authored at the orchestration layer. No contradiction.

No prescribed lesson was omitted (none were prescribed); no non-prescribed lesson was violated.

### Suggested Actions

- **No new lessons recommended.** Nothing in this phase rises to a reusable, non-obvious pattern worth indexing. The whitespace-example friction (Section 1 Process Observations) is a template/prompt authoring nuance, better addressed as the Section 3 template recommendation below than promoted to a standalone lesson — it is narrow to literal-example-block tasks and does not recur across the diverse task shapes lessons are meant to generalise over.
- **No weight adjustments, summary rewrites, deprecations, or merges** are indicated by this phase's evidence.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

`srf-1-1` has a `task-creation-result.md` handoff. Assessment against actual execution:

- **Prompt effectiveness**: High. The task-creation reasoning intended a surgical, precisely-bounded header/readme edit with two pinned version-agreement invariants (free triple-agreement at `1.1.0`; pro left at `1.0.0`). The generator produced exactly that — no over-reconciliation of the pro version, no scope creep into Phase 2's `languages/`/`.pot` surface, correct three-way free agreement. The prompt's decision to name edit sites by structural marker and give exact header lines with continuation prefixes translated directly into a clean first-pass implementation.
- **Prompt issues**: One minor, low-priority friction (documented in both process reflections): the prompt's literal example block for the pro header carried authored whitespace as the acceptance bar but did not instruct up-front byte-level verification, costing the generator one verification pass and the evaluator a column-offset script. The pro example's own alignment is also one column wider than the surrounding block (source of L1). Neither caused a wrong result — the gates held — but both are avoidable with a small prompt note.
- **Template catalogue usage**: Clean single-template task. `generator/general.md` (Mode-B: empty `context[]` + annotated runtime-read list, per the "static context declined for canonical project files" guidance) is the correct backbone for a surgical edit to canonical, versioned files with no predecessors iterating them; a frozen snapshot would only have added staleness risk. `evaluator/prompt.md` was correctly stripped to the PHP gate with the Docker preflight retained and the TypeScript/browser gates removed. `documentation/standard.md` (not `deviation.md`) fits a well-specified edit with low divergence latitude. No template was combined or departed from.
- **Validations accuracy**: Correct and complete. `[php-test]` is the right and only gate; type-check/lint/build were rightly marked not-applicable (no `.ts`/`.tsx`), browser rightly removed (no UI flow). The evaluator caught what it should — three-way version agreement, header placement/prefix, readme format, the distinguishing comment, scope containment — and correctly did NOT flag the reasoned-not-exercised activation-gating point as a coverage hole. Validations were neither too strict nor too loose.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| srf-1-1 | `templates/base/standard-pipeline.yaml` (generator `general.md` / evaluator `prompt.md` / documentation `standard.md`) | 3 (Mode-B empty-context generator shape; evaluator stripped to PHP gate + Docker preflight, TS/browser removed; documentation `standard.md` not `deviation.md`) | None structural — all three handoffs (generator/evaluator/documentation) matched their template's expected shape; all prescribed evaluator checks were run. |

### Pattern Observations

Single-task phase, so the 2+-task thresholds the base methodology uses to promote patterns cannot be met:

- **Customisation candidates**: None qualify (each requires the pattern in 2+ tasks). The three customisations here are all sound, task-appropriate specialisations of the standard pipeline, not signals of template misfit.
- **Context removal candidates**: None. The generator used the Mode-B runtime-read list (empty `context[]`), so there are no staged-but-unused context files to flag.
- **Optional step candidates**: None. All three pipeline steps ran and produced useful handoffs.
- **Handoff format candidates**: None. Every handoff was parsed cleanly by the downstream step (evaluator read the generator result first per instruction; documentation read all handoffs without friction).

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `templates/generator/general.md` § `## Verification` (the section instructing the generator how to self-check its edit before handoff).
- **Change**: Add a short note: when the task prompt supplies a **literal example block whose exact whitespace is the acceptance bar** (e.g. an aligned plugin-header column), verify the landed edit against the example with `cat -A` (or a column-offset script) **up front** rather than by eye, and confirm the example's own alignment is internally consistent with the surrounding block before reproducing it.
- **Evidence**: `srf-1-1` — the generator's process reflection records one verification pass spent running `cat -A` to confirm the pro header spacing (`process-reflection-generator.md`, "Alignment-column verification"), and its explicit suggestion to call this out in the prompt's Verification section up front. The evaluator's reflection independently warns that "`cat -A` alone is error-prone for column-matching claims" and recommends a column-offset script (`process-reflection-evaluator.md`). The residual L1 (pro header one column wider) traces to the prompt's authored example, reinforcing the "check the example's own consistency" half of the note.
- **Rationale**: Codifying the verification approach up front would have saved one generator pass and pre-empted the L1 whitespace drift, at zero cost to tasks that carry no literal-whitespace example (the note is conditional on such a block being present). Low priority because the gates held regardless — this is an efficiency/polish improvement, not a correctness fix.

---

## Phase 1-Specific Analyses

No phase-specific appendices apply. Phase 1 is a single-file-family header/readme edit with no not-git-tracked deliverable, no schema-anchor first-consumer contract, no `git mv` rename, and no render-time security-gate change — the four documented appendix patterns (not-git-tracked cleanup, behavioural-validation, two-appendix schema-parity, trust-model disposition) are all out of shape here. The phase's specific focus areas (both headers in both plugins; free three-way reconciliation; pro version untouched; core-vs-custom comment; readme coherence; scope containment; reasoned-not-exercised acceptance point) are fully dispositioned inline under `## What's Good`, `## Changes Overview`, `## Validation Results`, and Section 1, per the review scope's instruction to confirm them there when no defect surfaces.

### Assumption Validation Log — Phase 1 bearing

Per the review scope, this phase's evidence bears mainly on **A3** ("New `Requires PHP` header does not double-gate the pro version guard"), which was already `Confirmed` at spec time (2026-09-22) via codebase gate audit + `validate_plugin_requirements()` docs. The landed headers are consistent with that confirmation: the new WP-core activation-time `Requires PHP: 8.2` header and the pro plugin's runtime version guard (`SEK_PRO_REQUIRES_SEK_VERSION = '1.1.0'`, enforced at `plugins_loaded`) are orthogonal on every axis — one enforced by WP core before any plugin code runs, the other at runtime — and the header edit landed alongside the runtime guard without conflict. No AVL row that this phase's evidence supports still reads `Pending`/`Assumed` incorrectly: A1/A2/A3 are `Confirmed`; A4/A5/A6 are legitimately `Pending` and scoped to Phases 4–6 (make-pot, coverage, rename ledger), out of Phase 1's scope. **No spec.md AVL edit is required** — correctly, no Medium finding here.

---

## Recommendation: APPROVE

Phase 1 is sound. The compatibility floor is declared correctly in both plugins, the free version is reconciled to a clean three-way agreement (`1.1.0` across header / `SEK_VERSION` / readme `Stable tag`), the pro version is correctly left untouched at `1.0.0`, both `readme.txt` files are well-formed with coherent `Stable tag` values, the core-vs-custom distinguishing comment is present and precise, and scope is fully contained (no runtime logic, no premature Phase-2 `languages/`/`.pot` work). The `php-test` gate was re-run independently at review time and passes (free 594/1905 with 1 pre-existing skip; premium 281/1382; exit 0), matching the evaluator's recorded result. The single non-automatable acceptance point (graceful activation gating) is correctly reasoned from `validate_plugin_requirements()` semantics, not treated as a coverage hole. The AVL needs no transition. The one recorded finding (L1) is a cosmetic, WordPress-parse-safe, one-column whitespace difference in the pro header that traces to the prompt's literal example block, not the implementation — non-blocking and safe to leave or normalise opportunistically.

No Critical, High, or Medium findings. Phase 1 is complete and the spec may proceed to Phase 2 (`srf-2-1` / `srf-2-2` / `srf-2-3`, all gated on this review).
