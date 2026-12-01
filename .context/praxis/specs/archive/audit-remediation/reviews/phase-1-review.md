# Code Review: audit-remediation - Phase 1: Test-suite subprocess hygiene

## Summary

Phase 1 has a single implementation task, `ar-1-1`, that converts every `execSync('docker exec …')` shell-string call across the two premium Playwright e2e specs (`migrations-recursive-descent.spec.ts` and `mass-migration-admin.spec.ts`) to the args-array `execFileSync('docker', ['exec', CONTAINER, 'wp', …args])` form, sources the container name from the shared `tests/e2e/shared/docker-config.ts` module rather than a hardcoded literal, and folds two lessons (promoting `subprocess-injection-via-args-array` weight 2 → 3 with a partial-application prohibition, and authoring a new `test-docker-exec-discipline` lesson).

The recurring failure mode this phase corrects is *partial* application — the lesson having been applied to two `post meta update` sites in the migrations spec while their adjacent identical create/seed/eval/teardown siblings remained `execSync`. The conversion is complete and uniform: an independent `rg -F 'execSync('` sweep over both target specs returns zero matches, the args-array shape is consistent across all 43 functional call sites (10 in migrations, 33 in mass-migration), the JSON `_wce_data` payloads and `--post_title` values that were formerly shell-quoted are now verbatim positional elements, the `wp eval` scripts are single positional elements with the SQL deliberately not parameterised (correct scope boundary), and the lesson fold is additive and correctly recorded. Type-check and lint are both green. The premium e2e suite was honestly recorded as not-run (live Docker dependency) with the residue sweep + deterministic gates as the acceptance evidence.

The work is high-quality and the spine surfaces no Critical, High, or Medium findings against the task as scoped. The one substantive observation — that two *other* premium specs (`migrations-content-type-tabs.spec.ts`, `mass-migration-content-type-scope.spec.ts`) still carry the hardcoded `DOCKER_PREMIUM_CLI = 'wce_premium_php_cli'` literal — is explicitly outside this task's scope (those files already use `execFileSync`; they have no injection surface) and is logged as a Low forward-pointer, not a defect in this phase.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `tests/e2e/premium/migrations-recursive-descent.spec.ts` | dropped `execSync` import binding; removed local `DOCKER_PREMIUM_CLI` const; added shared `DOCKER_CLI_CONTAINER_PREMIUM` import; 6 `execSync` sites → `execFileSync`; 2 pre-existing `execFileSync` sites repointed to shared const; Decision-4 comments corrected | PASS |
| `tests/e2e/premium/mass-migration-admin.spec.ts` | added top-level `execFileSync` + `DOCKER_CLI_CONTAINER_PREMIUM` imports; 7 inline `await import('node:child_process')` collapsed to one; 33 `execSync` sites → `execFileSync`; stale Test-4 hardcoded-container comment corrected | PASS |
| `.context/praxis/lessons/subprocess-injection-via-args-array.md` | +5/-1: partial-application prohibition paragraph, deliberate-exception (test-setup) paragraph, ar-1-1 weight-2→3 promotion in Validation | PASS |
| `.context/praxis/lessons/index.yaml` | `subprocess-injection-via-args-array` weight 2→3; summary rewritten with partial-application clause; new `test-docker-exec-discipline` entry appended; `total_lessons` 61→62 | PASS |
| `.context/praxis/lessons/test-docker-exec-discipline.md` | new lesson detail file (weight 1, category testing) | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` (tsc -b --noEmit) exit 0, clean |
| Lint | PASS | `npm run lint` (eslint .) exit 0, clean |
| Tests | N/A | `test` not in the task's `validations` array — no app-source change for Vitest; premium e2e suite needs a live Docker site and is not a mechanical gate (correct exclusion) |
| Build | N/A | `build` not in `validations` — no app-source change to compile |
| Residue sweep | PASS | independent `rg -F 'execSync('` over both target specs returns zero; `shell: true` / `shell:true` zero; `DOCKER_PREMIUM_CLI` zero in migrations spec; `wce_premium_php_cli` zero in both target specs |

## What's Good

- **Genuine uniformity.** The conversion leaves zero `execSync(` residue across both target specs, including the easily-missed surfaces the prompt called out: inline cleanup `execSync` in `catch`/`finally` teardown blocks, the `wp post meta get` stdout reads, and the `wp eval` usage-index insert/delete calls. The sweep table enumerates every one of the 41 candidate sites (8 migrations + 33 mass-migration) with a per-site decision and zero skips, making uniformity auditable by structure rather than by careful reading.
- **The injection vectors are actually closed.** The load-bearing JSON `_wce_data` payloads (formerly `'{"sections":…}'` shell-quoted strings) are now verbatim positional array elements with the shell single-quotes correctly dropped; `--post_title="WCE Accept Test"` became `--post_title=WCE Accept Test` (no leftover shell quoting); post IDs are `String(id)` positional elements. No concatenation, no `{ shell: true }` anywhere.
- **Capture behaviour preserved correctly.** `--porcelain` create calls and `wp post meta get` reads keep `{ encoding: 'utf-8' }` + `.trim()`; fire-and-forget writes use `{ stdio: 'pipe' }`. Output-reading semantics are unchanged.
- **Scope discipline.** The `wp eval` scripts remain single positional elements (shell removed) with the SQL inside *not* parameterised — exactly the documented boundary. No scope overreach.
- **Cleanliness.** Stale "Decision 4 / execSync only" header and inline comments corrected to the `execFileSync` reality; the unused `execSync` import binding dropped; seven scattered inline dynamic imports collapsed to one top-level import; the stale Test-4 hardcoded-container comment rewritten to name the shared-config source.
- **Honest premium-suite reporting.** Both generator and evaluator recorded the premium Docker site as unreachable and relied on the deterministic residue sweep + type-check/lint rather than claiming an unrun suite-pass.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. The Phase 1-specific High triggers were checked and not present: zero surviving `execSync(` in either target spec; every converted site appears in the Sweep Table and every Sweep Table row maps to a real edit; no concatenation or `{ shell: true }` at any subprocess site.

### Medium (M)

None. The wp-eval scope boundary was respected (shell eliminated, SQL untouched) — no scope-overreach finding. The AVL was not advanced, but per the phase prompt that is correct and not a finding (see Appendix A).

### Low (L)

**L1 — Two sibling premium specs still carry the hardcoded container literal (out of this task's scope; forward-pointer).** `tests/e2e/premium/migrations-content-type-tabs.spec.ts` (line 76) and `tests/e2e/premium/mass-migration-content-type-scope.spec.ts` (line 64) still declare `const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli';` and use it at their `execFileSync` sites instead of importing `DOCKER_CLI_CONTAINER_PREMIUM` from the shared config. This is **not** a partial-application failure of `ar-1-1`: those two files already use `execFileSync` with args arrays (no injection surface — the `subprocess-injection-via-args-array` concern is fully satisfied there), and the task was explicitly scoped to "the two premium e2e specs" carrying the `execSync` injection (the generator prompt names exactly `migrations-recursive-descent.spec.ts` and `mass-migration-admin.spec.ts`). The residual is purely the `docker-exec-container-name-hardcoding-coupling` lesson being incompletely applied *across the suite as a whole* — a maintainability nit, not a security one. Worth a 10-minute follow-up (import the shared const in both files, delete the two local consts) but it does not belong to this phase and does not block approval. Recommend logging it as a candidate for a Phase 4 / dead-artefact-adjacent cleanup or a standalone chore.

**L2 — `mass-migration-content-type-scope.spec.ts` carries a comment that now points at a partially-superseded convention.** That file's lines 60-64 comment block still frames the hardcoded `DOCKER_PREMIUM_CLI` as the intentional convention ("If the Docker topology changes, update all docker exec calls in this file together"). Once L1 is addressed the comment should be updated to name the shared-config source, mirroring the cleanup `ar-1-1` performed on the two in-scope specs. Bundled with L1; no independent action this phase.

### Process Observations

#### Common Friction Points

Only one agent worked the implementation surface, so there are no cross-task friction patterns to aggregate. The single-task reflections each surfaced one notable friction point:

- **Generator** — `replace_all` disambiguation in `migrations-recursive-descent.spec.ts`: the substring `'exec', DOCKER_PREMIUM_CLI,` was safe to bulk-replace at the two pre-existing `execFileSync` array positions, but the constant name itself appeared in the import and const declaration, requiring deliberate per-Edit scoping. And sequential multi-site editing across `mass-migration-admin.spec.ts` (1324 lines, 7 independent test bodies, 14+ Edit calls) required careful context-targeting on each `old_string`.
- **Evaluator** — the `;`-chained negative zero-residue sweep produced no terminal output (the correct zero-match outcome) which is superficially indistinguishable from a silently-errored command; the evaluator disambiguated by running the positive-shape sweep next. Also a `child_process` regex search returned empty and had to be re-run as a literal-string search.

#### Effective Patterns

- The empty-`context` + annotated runtime-read-list shape worked cleanly — every edit site was located by structural marker, type-check and lint passed first-run, and the `rg -F 'execSync('` sweep returned zero on first check (no missed sites, no retries).
- The write-then-register sequence for the new lesson was followed exactly (detail file written before the index entry), so the index never referenced a missing file.
- The evaluator's three-layer verification (negative residue sweep → positive shape/decoupling sweep → Sweep-Table cross-read with spot-reads) is a strong, repeatable shape for mechanical-conversion phases.

#### Prompt Improvement Recommendations

- **`templates/evaluator/prompt.md` (or the audit-remediation evaluator adaptation): make zero-match sweeps self-signalling.** The evaluator reflection notes the silent-output ambiguity of a `;`-chained negative sweep. Recommend the prompt instruct appending `; echo SWEEP_DONE` (or capturing `$?` per invocation) so a completed-with-zero-matches run is visibly distinct from a silently-errored one. Cited by `process-reflection-evaluator.md`. Priority: low (cosmetic robustness; the evaluator already disambiguated correctly here).
- **`templates/generator/general.md`: for large multi-test-body spec conversions, supply a structured test-body inventory.** The generator reflection requests a list of test-body names + approximate line ranges so each Edit can target with confidence rather than mentally searching a 1300-line file. Cited by `process-reflection-generator.md`. Priority: low (efficiency only; no errors resulted).

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

`ar-1-1`'s prescribed `lessons`: `subprocess-injection-via-args-array`, `docker-exec-container-name-hardcoding-coupling`, `premium-suite-default-test`, `test-failures-never-out-of-scope`, `sweep-table-in-handoff`. The progress session's `lessons_applied` lists all five. Code-evidence verification:

- **`subprocess-injection-via-args-array`** — Prescribed, self-reported with the explicit no-Sync exception, and **confirmed by the diff**: every site is `execFileSync('docker', [...])` with positional args, no concatenation, no `{ shell: true }`. The three load-bearing sub-rules (execFile-only, args-as-array, no-shell) all hold; the no-Sync sub-rule is deliberately and defensibly set aside for the synchronous Playwright setup surface. This lesson was also the *subject* of the fold (weight 2→3) and the diff confirms the index weight, the summary rewrite carrying the partial-application clause, and the detail-file additions (partial-application prohibition paragraph, deliberate-exception paragraph, ar-1-1 in Validation) — additive, the four-pattern content retained. Effective: the prescription demonstrably drove the uniformity gate.
- **`docker-exec-container-name-hardcoding-coupling`** — Confirmed in the two target specs: local `DOCKER_PREMIUM_CLI` removed from migrations, all `'wce_premium_php_cli'` literals replaced by the shared import in mass-migration, stale coupling comment corrected. (Incompletely applied across the *non-target* sibling specs — see L1 — but fully applied within the task's scope.)
- **`premium-suite-default-test`** — Applied honestly: live premium suite unreachable, recorded as such, deterministic gates (type-check, lint, residue sweep) used as acceptance evidence with no claimed suite-pass.
- **`test-failures-never-out-of-scope`** — Vacuously satisfied: type-check and lint both clean, no baseline failures surfaced. Independently reconfirmed in this review (both green).
- **`sweep-table-in-handoff`** — Confirmed: the generator handoff carries the required `Candidate site / Decision / Reason` table covering all 41 sites with zero skips; the evaluator cross-checked it against the file.

No discrepancies. No lesson was claimed-but-contradicted, and no non-prescribed lesson was violated within scope.

### Suggested Actions

- **No further weight change to `subprocess-injection-via-args-array`.** It was just promoted to weight 3 (established) by this very task; the promotion is well-grounded (first whole-file uniform conversion from a partially-applied state) and the summary/detail fold is sound. Hold at 3.
- **Hold `test-docker-exec-discipline` at weight 1 (emerging) — correctly placed.** The new lesson's framing is sound: it scopes itself to the Playwright test-setup surface, codifies the no-Sync exception with four concrete justifications, cross-references both sibling lessons (`subprocess-injection-via-args-array` as parent, `docker-exec-container-name-hardcoding-coupling` as architectural motivation), and includes a `wp-eval` scope boundary and counter-examples (async non-test code, `docker compose exec` service-name form, Makefile shell scripts). The `testing` category is the right call (audience is e2e spec authors, not platform engineers). Its own Validation section names the correct promotion condition: "Promote when a new e2e spec is authored that follows this shape from the start." One minor note for a future editor (not a finding): the index summary and the detail file say "more than twenty / 24+" mass-migration sites while the Sweep Table enumerates 33 — the lessons are deliberately approximate, but a future promotion edit could tighten the count to match. No action required this phase.
- **No merges or deprecations.** The two subprocess lessons cover distinct ground (general four-pattern discipline vs. test-setup-specific exception); they reference each other cleanly and should stay separate.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

`ar-1-1` is the only task with a `task-creation-result.md` handoff.

- **Prompt effectiveness.** High. The generator produced exactly what the task-creation reasoning intended: uniform conversion gated on `rg -F 'execSync('` returning zero (not a fixed site count), the no-Sync exception correctly preserved, the wp-eval SQL left unparameterised, and the lesson fold executed via the write-then-register sequence. The task author's front-loading of "the live file has MORE sites than the plan's ~31 estimate" prevented the generator from anchoring on a stale count — the live mass-migration file had 33 functional sites and all were converted.
- **Prompt issues.** None traceable to ambiguity. The two friction points the reflections surfaced (replace_all disambiguation; large-file sequential editing) are inherent to a 1300-line multi-test-body conversion, not prompt defects. The prompt's repeated framing of the gate as "every call site, zero residue" was the correct emphasis for the partial-application failure mode.
- **Template catalogue usage.** `generator/general.md` was the right base — the dominant deliverable is mechanical TS edits with a small lesson-markdown sub-deliverable; `skill-implementation.md` would have mis-centred on the lesson work. The evaluator adaptation (mechanical checks reduced to type-check + lint, two structural phases added: zero-residue sweep with the execFileSync-not-a-violation guard, and lesson-fold verification) matched the task shape precisely and prevented the predictable false-positive of flagging `execFileSync` as a missed conversion.
- **Validations accuracy.** `[type-check, lint]` is correct and complete for this surface. `test`/`build`/`php-test` were rightly excluded (no app-source, no PHP); `browser`/premium-suite was rightly treated as a where-reachable confirmation rather than a gate. The evaluator caught everything it should and raised nothing spurious.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ar-1-1 | `templates/base/standard-pipeline.yaml` | 5 customisations (general.md mechanical-conversion adaptation; explicit sync-variant exception; zero-residue-sweep gate not a site count; evaluator reduced to type-check+lint + two structural phases; documentation AVL-audit scoped out) | None structural — all five customisations are documented scope/gate adaptations, not departures from the template's section structure. Generator, evaluator, and documentation handoffs all matched their template formats. |

### Pattern Observations

Single-task phase, so the 2+-task thresholds for customisation / context-removal / optional-step / handoff-format candidates are not met by definition. No recurring cross-task pattern can be asserted from one task. Recorded here so a future reader does not mistake the absence of pattern findings for an un-run analysis.

- **Customisation candidates:** none (1 task).
- **Context removal candidates:** none — the `context` array was intentionally empty (runtime-read list), so there are no staged-but-unused context files.
- **Optional step candidates:** none (1 task; all pipeline steps ran).
- **Handoff format candidates:** none — generator, evaluator, and documentation handoffs were all consumed cleanly downstream (the documentation reflection reports all reads load-bearing and all edits first-try).

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `templates/evaluator/prompt.md`
- **Change**: When prescribing a `;`-chained negative (must-be-zero) `rg` sweep, instruct the evaluator to append a visible completion marker (`; echo SWEEP_DONE`) or capture `$?` per invocation, so a zero-match success is distinguishable from a silently-errored command.
- **Evidence**: `ar-1-1` `process-reflection-evaluator.md` reports the silent-output ambiguity and the workaround (running the positive sweep next to confirm the chain ran).
- **Rationale**: removes an interpretation hazard in the most common evaluator gate for conversion/excision phases; cheap and purely additive.

**Recommendation 2** (priority: low)
- **Template**: `templates/generator/general.md`
- **Change**: For mechanical conversions across large multi-block files, suggest the task author include a structured inventory (block/test-body names + approximate line ranges) in the runtime-read list so the generator targets each Edit confidently.
- **Evidence**: `ar-1-1` `process-reflection-generator.md` requests exactly this for the 1324-line, 7-test-body `mass-migration-admin.spec.ts`.
- **Rationale**: efficiency only (no errors resulted here), but reduces the per-Edit search overhead on large-file conversions.

---

## Phase 1-Specific Analyses

This phase's deliverable is a mechanical, well-bounded conversion plus a lesson fold; it does not involve a not-git-tracked tree, a render-time security gate, or a `git mv` rename, so the canonical four-appendix patterns do not apply. The phase-specific verifications the prompt called out are recorded as three focused appendices.

### Appendix A — Assumption Validation Log Status (untriggered by Phase 1)

The `audit-remediation` spec carries an AVL, but **Phase 1 reality-tests none of its rows**, so an unadvanced AVL row is **not** a Phase 1 finding. Per the index `meta.rules` and the task-creation manifest: A1/A2 resolve in Phase 5's dual-build findReferences sweep, A3 in Phase 2's per-field Vitest, and A4 at cross-spec scheduling (already discharged by sequencing the spec after boundary-safety-hardening). The documentation step explicitly scoped the AVL audit out for this reason. This is the deliberate point of divergence from the `bsh-1-review` precedent — there, A1 was the phase's explicit Review Trigger and an unadvanced row WAS a Medium finding; here, no AVL row is in Phase 1's path, so the untouched AVL is correct and must not be mistaken by a future reader for an oversight. **Verdict: no AVL finding (correctly untriggered).**

### Appendix B — Conversion Uniformity & Injection-Vector Closure (independent verification)

Independent reviewer checks, not relying on the generator/evaluator passes:

- **Zero residue (the load-bearing gate).** `rg -F 'execSync('` over both target specs → zero matches (exit 1). `rg -F 'shell: true'` / `'shell:true'` over `tests/e2e/premium/*.spec.ts` → zero. Confirmed independently.
- **Sweep-Table completeness.** Functional `execFileSync('docker'` site counts: 10 in migrations (8 functional + 2 header-comment occurrences), 33 in mass-migration — matching the Sweep Table's 8 + 33 row enumeration. No converted site is absent from the table.
- **Injection vectors closed at the values that matter.** All four `_wce_data` JSON payloads are now single verbatim positional elements (shell single-quotes dropped); all nine `--post_title` values are verbatim (no leftover `\"`-shell-quoting — `rg` for `--post_title=\"` returns zero); post IDs are `String(id)` positional elements. No concatenation survives at any subprocess site.
- **execFileSync is the intended endpoint** — confirmed and explicitly *not* raised as a no-Sync violation, per the phase prompt. The load-bearing sub-rules (no-shell, args-as-array) hold at every site.
- **Container-name decoupling.** `DOCKER_CLI_CONTAINER_PREMIUM` imported from `../shared/docker-config` and used in both specs; local `DOCKER_PREMIUM_CLI` gone from migrations; `wce_premium_php_cli` literal absent from both target specs' executable code (history-documenting comments correctly rewritten, no active reference). Confirmed.
- **wp-eval scope boundary.** Eval scripts are single positional elements; SQL inside unmodified. No parameterisation overreach. Confirmed.

**Verdict: uniform conversion confirmed; injection vectors closed; scope boundary respected. No findings.**

### Appendix C — Premium-Suite Status (honesty check)

The premium e2e suite requires a live Docker premium site (`make up SITE=premium`) and is therefore not a mechanical gate. Both the generator handoff and the evaluator result record the site as unreachable in their environments and rely on the deterministic evidence trio — type-check green, lint green, `rg -F 'execSync('` zero — as the acceptance basis, with no claimed suite-pass. This is the honest disposition the `premium-suite-default-test` lesson prescribes (an honest "not run here; deterministic evidence is the sweep" is acceptable; a claimed pass without evidence would have been a finding). The one residual runtime risk the task-creation handoff itself flagged — an options-object capture-behaviour change that could break output reading yet pass type-check/lint/sweep — is mitigated by the evaluator's spot-reads confirming `{ encoding: 'utf-8' }` preservation on the `--porcelain` create and `wp post meta get` read sites, and is independently reconfirmed in Appendix B. The eventual live premium-suite run remains the backstop. **Verdict: premium-suite status handled honestly; no finding.**

---

## Recommendation: APPROVE

The phase's single task delivers exactly what it was scoped to: a complete, uniform `execSync → execFileSync` conversion across both target premium specs with zero residue, the injection vectors genuinely closed (verbatim JSON payloads, titles, and IDs), the container name decoupled to shared config within scope, the wp-eval SQL correctly left out of scope, stale comments and dead bindings cleaned up, and a sound, additive lesson fold (weight 2→3 with a partial-application prohibition, plus a well-framed new `test-docker-exec-discipline` lesson at weight 1). Type-check and lint are green and independently reconfirmed; the premium suite's not-run status is recorded honestly with deterministic evidence in its place. No Critical, High, or Medium findings. The two Low findings (L1/L2) concern container-literal residue in two *sibling* specs that are out of this task's scope and carry no injection surface — a maintainability follow-up worth logging, not a blocker. The AVL is correctly untouched (no Phase 1 row triggered). Approve, and capture L1/L2 as a small standalone cleanup chore for a later phase.
