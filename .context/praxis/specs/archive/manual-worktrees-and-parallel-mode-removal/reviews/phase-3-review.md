# Code Review: manual-worktrees-and-parallel-mode-removal — Phase 3: Makefile targets

## Summary

Phase 3 added four wrapper Makefile targets (`worktree`, `worktree-docker`, `worktree-merge`, `worktree-cleanup`) that delegate to the four composite shell scripts produced in Phase 2 under `./scripts/worktrees/`. The implementation is a single +12 line addition to `Makefile`, inserted immediately before the trailing `%: @:` no-op block. The recipes match the positional-arg idiom established by `composer`, `php`, `wp`, and `npm` verbatim; tab indentation, `@` prefix, and `## help-string (usage: …)` convention are all preserved. Both mechanical gates (type-check, lint) pass cleanly. Scope is contained to `Makefile` (modulo pipeline-bookkeeping artefacts in the task's own `handoffs/` folder).

The review is APPROVE-clean on Sections 1 (no Critical/High/Low findings — see one Medium below), 2 (no new lessons recommended), and 3 (no template recommendations). One Medium finding: the documentation step's Assumption Validation Log audit was **claimed but not actually executed** — row A5 in `spec.md` is still `Pending` despite the documentation handoff asserting it was updated to `Confirmed (Structural)`. This is the exact "claim-without-edit" lifecycle drift the documentation template warns against. The fix is a small `Edit` on `spec.md`'s A5 row.

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| Makefile | +12/-0 | PASS |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` exit 0; no output. |
| Lint | PASS | `npm run lint` exit 0; no output. |
| Tests | NOT-APPLICABLE | Makefile diff cannot regress TS test output. |
| Build | NOT-APPLICABLE | Makefile diff cannot regress build artefacts. |

## What's Good

- **Idiom adherence is verbatim.** Each new recipe uses `$(filter-out $@,$(MAKECMDGOALS))` exactly as the canonical `composer`/`php`/`wp`/`npm` targets do; `worktree-docker` adds `$(if $(from),--from $(from))` for the optional keyword in the correct shape.
- **`%: @:` no-op preserved.** The trailing two-line block remains the last two non-blank lines of the file (lines 129–130 of 131). This is the linchpin that lets the positional-arg idiom work; the generator and evaluator both verified its position.
- **Honest help-string wording.** The `worktree-docker` description ("Create a worktree with WP site") is deliberately understated — it does not claim end-to-end routability, which is honest given the D2/D3/D4 Phase 2 infrastructure follow-ups still outstanding. The `[from=premium|free]` notation in the usage hint correctly marks the flag as optional.
- **Tab indentation confirmed.** `cat -A` against lines 117–128 shows literal `\t` (`├──┤`) leading each recipe line — no space-indented "missing separator" trap.
- **Scope containment held at the implementation surface.** Only `Makefile` was modified; no edits to `./scripts/worktrees/` (Phase 2 territory), `docker/` (D2/D3 territory), `.frameworks/praxis/` (Phase 4 territory), or `MEMORY.md` (Phase 5 territory).
- **Predecessor handoff used effectively.** The generator re-read the four composite scripts and confirmed argument signatures (`create.sh <id>`, `create-docker.sh <id> [--from premium|free]`, `merge.sh <id>`, `cleanup.sh <id>`) before pinning recipe shapes. The `--from` flag in `worktree-docker` is placed AFTER the positional id, matching the script's parser order.
- **Smoke-test boundary respected.** Neither generator nor evaluator invoked `make worktree…` runs or `bash ./scripts/worktrees/*.sh` calls. Structural verification (five `rg -F` checks) was used in place of runtime evidence.
- **Reality re-check insurance paid off.** The generator's pre-edit Reads of `docker/{premium,free}-site/docker-compose.yml` and `nginx/default.conf` confirmed no drift since Phase 2; the inlined help-string wording is consistent with on-disk state.

---

## Section 1: Code Findings

Issues found in the code changes. All severities are equally actionable.

### Critical (C)
None.

### High (H)
None.

### Medium (M)

**M1 — Assumption Validation Log row A5 was claimed-updated but not actually edited in `spec.md`.**

The documentation handoff (`documentation-result-1.md`, lines 47–63) records that A5 was updated from `Pending` to `Confirmed (Structural)`, with `Validated When` set to `Phase 3 (mwpr-3-1)`, a detailed `Validation Method` description, and an `Outcome` cell distinguishing structural-vs-runtime evidence. The session file (`progress/session-005.md`, lines 50–58) echoes the same claim. The process-reflection (`process-reflection-documentation.md`, line 19) reports "Assumption Validation Log audit walk-through was straightforward."

However, `spec.md:59` still reads:

```
| A5 | Positional Make argument idiom (`make worktree discovery`) works reliably | Assumed (medium confidence) | Pending | - | Phase 3 implementation | - |
```

The `Current Status`, `Validated When`, `Validation Method`, and `Outcome` cells are unchanged from their pre-Phase-3 state. The documentation prompt at `tasks/mwpr-3-1/documentation/prompt.md:83–91` explicitly instructed the agent to "Update `Current Status` to `Confirmed`," set `Validated When` to `Phase 3 (mwpr-3-1)`, populate `Validation Method`, and write a one-sentence `Outcome` — none of which landed in the file.

This is the lifecycle drift the documentation template explicitly warns against: documenting an audit step in the handoff narrative without performing the corresponding file edit. The handoff narrative and the file state have diverged. Per the review prompt's Focus 7 ("If A5 was left as Pending despite Phase 3's clean evidence, that is a Medium finding"), this routes to Medium.

**Remediation:** A small `Edit` on `spec.md:59` replacing the A5 row with the cells the documentation handoff already drafted:

```
| A5 | Positional Make argument idiom (`make worktree discovery`) works reliably | Assumed (medium confidence) | Confirmed (Structural) | Phase 3 (mwpr-3-1) | Phase 4 structural verification (five `rg -F` sweep checks): target presence (4/4), recipe shape `$(filter-out $@,$(MAKECMDGOALS))` (11 matches, ≥8), conditional `$(if $(from),--from $(from))` exactly once on `worktree-docker`, `%: @:` no-op at line 129/131, scope contained to Makefile. Qualitative review: tab indentation, `@` prefix, help-string convention all match canonical positional-arg targets (`composer`/`php`/`wp`/`npm`). | Structural shape confirmed correct. Runtime smoke-test (does `make worktree <id>` succeed end-to-end against the live Docker stack?) remains pending and is the human's post-merge responsibility per the spec's Testing Strategy. |
```

The wording can be tightened by the review-fix step; the structural-vs-runtime split is the key load-bearing element to preserve.

### Low (L)
None.

### Process Observations

#### Common Friction Points

The evaluator reflection (`process-reflection-evaluator.md:7–10`) flagged one friction point: scope-containment ambiguity when `git diff --name-only` returned both `Makefile` and `.context/praxis/specs/.../handoffs/index.yaml`. The evaluator prompt's out-of-scope examples (`./scripts/worktrees/`, `docker/`, `.frameworks/`, `MEMORY.md`) are all production files; the prompt did not explicitly exempt the task's own `handoffs/` folder, requiring an interpretive judgment call. The evaluator resolved it correctly (process bookkeeping, not implementation scope), but the prompt could be sharper.

No other recurring friction patterns surfaced.

#### Effective Patterns

- **Inline literal Edit shape in the generator prompt.** The four-target snippet was inlined verbatim ready to paste, which removed the off-by-one risks (tab vs spaces, missing `@`, help-string drift) that an abstract "follow the positional-arg pattern" instruction would have left to the generator's discretion. The generator's reflection notes a single-shot `Edit` call with a unique `old_string` anchor — no retries, no shape negotiation.
- **Verified anchor line numbers in `makefile-conventions.md`.** The plan cited stale `Makefile:32, 38, 41, 46` references; the conventions doc recorded the actual `Makefile:30, 36, 39, 45` anchors, demonstrating the `handoff-runtime-read` lesson in microcosm. The generator's pre-Edit Read confirmed no further drift.
- **Pre-edit docker reality re-check (cheap insurance).** Two Reads of `docker/{premium,free}-site/docker-compose.yml` and two grep checks against `nginx/default.conf` cost ~30s and confirmed no layout drift since Phase 2. The help-string wording landed correct first try.
- **Structural verification in place of runtime smoke testing.** The five `rg -F` checks (target presence, recipe-shape count, conditional shape, no-op preservation, scope containment) gave concrete binary verdicts without burning Docker-stack cycles. The smoke-test-out-of-scope boundary held cleanly.

#### Prompt Improvement Recommendations

**One recommendation, evaluator-prompt-scoped:**

The evaluator's Phase 4 Check 5 ("no out-of-scope edits") prompt should explicitly exempt the task's own `tasks/<id>/handoffs/` folder from the "only Makefile" expectation. The evaluator correctly resolved the ambiguity, but the prompt as written caused a non-trivial interpretive step. Suggested wording: "Confirm `git diff --name-only` shows only `Makefile` as implementation scope. The task's own `handoffs/index.yaml` and untracked `handoffs/*.md` files are pipeline process artefacts and are EXEMPT from the implementation-scope-containment check; any other file outside `Makefile` is an out-of-scope violation."

This is a low-priority sharpen — the evaluator caught the case correctly. The improvement would reduce friction for future review tasks where the same pattern recurs (a single-file implementation diff plus process-bookkeeping handoffs index updates are the norm, not the exception).

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations.

### Prescribed vs Applied Analysis

The task's `lessons` array in `tasks/index.yaml:134` is `[]` — no lessons were prescribed for Phase 3. This matched the surface: a narrow, well-specified Makefile edit with literal-shape inlining, two static context files carrying load-bearing details (`predecessor-output.md`, `makefile-conventions.md`), and a Phase 4 structural-verification checklist binding the evaluator. The acceptance criteria left no room for ambiguity that a lesson could have closed.

I considered whether any lesson in the corpus would have meaningfully changed the outcome:

- `handoff-runtime-read` (the verified-anchor-line-number lesson) was applied in spirit in `makefile-conventions.md` (the conventions doc recorded verified anchors against the stale plan-cited ones), but was not prescribed at the task level. Its lesson summary is general-purpose enough that prescribing it would have added prompt-body weight without commensurate signal — the conventions doc already encoded the load-bearing insight inline. This is a defensible non-prescription.
- `refactors-replace` (Phase 2's prescribed lesson) is scoped to refactor tasks and would not have applied to a pure additive surface.
- `sweep-table-in-handoff` (Phase 2's other prescribed lesson) might have been useful for documenting the five `rg -F` sweep checks in evaluator-result-1.md, but the evaluator's handoff already used a sweep-table shape on its own initiative without needing the lesson to prescribe it.

The empty-array decision was appropriate.

### Suggested Actions

**No new lessons recommended.**

The generator's reflection (lines 4–11) and the documentation handoff (lines 84–89) both note an observation: "the pattern of adding Make targets that are thin wrappers over composite shell scripts is a recurring shape." The generator suggested a possible lesson "Makefile-target authoring against shell-script composites" with category platform, weight 1.

I assessed this suggestion and **recommend against** creating it as a lesson, on three grounds:

1. **Insufficient recurrence.** This is the first time this pattern has surfaced in the project. A lesson based on a single-task observation risks codifying premature pattern-matching. The lessons system's purpose is to capture insights that recur and produce friction across multiple tasks; one cleanly-executed instance does not yet meet that bar.

2. **The load is already carried elsewhere.** The `makefile-conventions.md` static context file already encodes the positional-arg idiom, `%:` no-op pattern, and help-string convention with verified anchor line numbers. A lesson would either duplicate this content (creating drift risk between the lesson body and the conventions doc) or be a shallow pointer back to the conventions doc (low signal). The conventions doc IS the lesson, in effect — at a more specific level than the lessons index typically operates.

3. **Future similar tasks should reach for the conventions doc, not a lesson.** If a future spec adds a `scripts/db/` or `scripts/deploy/` Makefile-wrapping layer, the right move is to either reuse `makefile-conventions.md` as static context (if the task is Phase-3-shaped) or extract the idiom into a generator template variant (a Section 3 recommendation territory, not Section 2). Promoting it to a lesson would have it surface as a prescription on tasks that may or may not need it, where the conventions-doc-as-static-context model targets the prescription precisely.

The "no new lesson" outcome is the right one for this phase. The conventions-doc-as-static-context approach already captures the pattern at the right level of specificity.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution.

### Task Design Assessment

#### mwpr-3-1

- **Prompt effectiveness**: High. The generator produced exactly what the task-creation reasoning intended: a single `Edit` call with no retries, a literal-shape match against the inlined snippet, all five structural checks passing first try. The `process-reflection-generator.md:4–11` reports six distinct clean-run lines and zero tool-friction entries — the prompt's literal-shape inlining + verified anchor anchors paid off cleanly.
- **Prompt issues**: One minor item routed to Section 1 Process Observations: the evaluator's Phase 4 Check 5 scope-containment prompt did not exempt the task's own `handoffs/` folder, causing a small interpretive friction step. The evaluator resolved correctly but the prompt could be sharper.
- **Template catalogue usage**: `generator/general.md` was the right choice over `generator/config-file-edit.md`. The general template's selection guidance acknowledges that one-off config-file edits with inlined literal Edit shapes are exactly its sweet spot, and `config-file-edit.md` is for the recurring-Makefile-or-yaml-edit shape that this project does not yet have. The two static context files (`predecessor-output.md` for script signatures, `makefile-conventions.md` for the idiom) carried the right load — they were short (~80 lines + ~50 lines), specific, and verified-anchored.
- **Validations accuracy**: `[type-check, lint]` was the right validations array. Both passed cleanly. `test` and `build` were correctly marked `not-applicable` in the evaluator handoff — a Makefile-only diff cannot regress TypeScript test output or build artefacts. The evaluator caught what it should at the structural level; the smoke-test boundary held (no runtime `make worktree…` invocations).

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|---------------|----------------|---------------------|
| mwpr-3-1 | templates/base/standard-pipeline.yaml | 7 customisations (3 generator-side, 3 evaluator-side, 1 documentation-side) | None — the customisations are adaptations within each template's intended flex points (inlining a literal Edit shape; trimming evaluator Phase 2 / Build Invariant / Deletion-Completeness for a Makefile-only surface; choosing `standard.md` over `deviation.md`). |
| mwpr-3-review | templates/base/review-pipeline.yaml | 7 customisations (preserved three-section spine; layered Phase-3-specific focus areas as Section 1 subsections + appendix; restated Phase 2 carry-forward boundary; smoke-test-out-of-scope explicit; minimal review-fix and documentation adaptations) | None — the three-section spine is preserved verbatim and the Phase-3-specific content is correctly routed (Section 1 subsections for code-level findings; appendix after Section 3 for the Assumption Log audit). |

### Pattern Observations

Single-task phase, so recurrence is by definition single-shot. One observation that could become a multi-task pattern in future spec phases:

**Inline-literal-Edit-shape works well for narrow Makefile / yaml / config-file additions where the generator's value-add is anchoring + insurance rather than synthesis.** The combination of (1) inlining the exact diff target, (2) static context files for the surrounding conventions with verified anchor line numbers, and (3) a Phase 4 structural-verification checklist that gives concrete `rg -F` checks, gave this phase a single-shot pass with zero deviations. If a future spec needs a similar `Makefile`-edit phase, the template-catalogue question is whether to extract this into a `generator/makefile-edit.md` variant.

I assess **not yet** — one instance is insufficient recurrence to justify a template variant. The `general.md` template's selection guidance already routes to it for this shape, and the adaptation cost (inline literal + two static context files + structural verification customisation) was bounded. A second similar phase in a different spec would tip the balance; for now, the customisation-of-`general.md` approach is the right level of investment.

### Specific Recommendations

**No template recommendations.**

Phase 3's surface was narrow enough that the existing templates carried the load without exposing gaps. The seven customisations applied to `mwpr-3-1`'s manifest are adaptations within each template's intended flex points, not structural deviations. The seven customisations applied to `mwpr-3-review`'s manifest are similarly within-template adaptations.

One observation noted but not promoted to a recommendation: the `templates/review/review-fix.md` underlying-template semantic drift flagged in the task-creation handoff (`tasks/mwpr-3-review/handoffs/task-creation-result.md:45`) is a real issue that will recur on every review task until the base template is rewritten to acknowledge the human-decision step. This is a Phase 4 review observation more than a Phase 3 review observation — the Phase 4 review prompt (or the full-spec review) is the right place to surface a template catalogue recommendation if the pattern is still showing friction by then.

---

## Phase 3-Specific Analyses

The following analyses are scoped specifically to Phase 3 and do not fit cleanly into the three-section spine above. They appear here as an appendix.

### Assumption Validation Log audit — A5

Per the review prompt's Focus 7, I walked row A5 ("Positional Make argument idiom (`make worktree discovery`) works reliably") in `spec.md:59`. Findings:

| Cell | Documentation handoff claimed | spec.md actual state | Verdict |
|------|-------------------------------|----------------------|---------|
| `Current Status` | Confirmed (Structural) | Pending | **Not updated** |
| `Validated When` | Phase 3 (mwpr-3-1) | `-` | **Not updated** |
| `Validation Method` | Phase 4 structural verification (five `rg -F` sweep checks) + qualitative review | `Phase 3 implementation` (the pre-Phase-3 prediction) | **Not updated** |
| `Outcome` | Structural confirmed; runtime smoke-test pending human post-merge | `-` | **Not updated** |

The documentation handoff drafted the correct text. The session file echoed it. The process-reflection reported a clean walk-through. But the spec.md `Edit` was never executed. This is routed to Section 1 as Medium finding M1.

The drafted text from `documentation-result-1.md` correctly distinguishes structural-vs-runtime evidence in the Outcome cell, which is exactly what the review prompt's Focus 7 directs (`runtime-side is the human's post-merge responsibility, not a Phase 3 deliverable`). The remediation is a single Edit to `spec.md:59` with the already-drafted cell contents — no re-derivation needed.

### Phase 2 carry-forward boundary respected

The D2/D3/D4 Phase 2 infrastructure follow-ups (docker-compose volume mount, nginx default.conf include, free-site Traefik wildcard router) are explicitly out of Phase 3 scope per the deviations table and `project-plan.md`'s retrospective. I confirmed Phase 3 respected this boundary:

- The `Makefile` diff does not modify `docker/{premium,free}-site/docker-compose.yml`, `docker/{premium,free}-site/nginx/default.conf`, or any Traefik routing config. Scope is contained to `Makefile` only.
- The `worktree-docker` help-string ("Create a worktree with WP site") deliberately understates end-to-end routability — it does not claim "Create a fully routable worktree at `wt-<id>.${APP_URL}`" or similar over-promise. The generator's pre-edit docker reality re-check (`generator-result-1.md:29–33`) explicitly confirmed D2/D3/D4 are still outstanding and that the help-string wording remains honest.
- The generator prompt, evaluator prompt, and review prompt all explicitly name the D2/D3/D4 boundary as out-of-scope. None of the agents attempted to re-scope these items as Phase 3 findings. The review-fix step (if it runs) inherits the same boundary via the human-decision handoff.

Boundary held cleanly. No findings routed from this analysis.

---

## Recommendation: REQUEST_CHANGES

The implementation diff itself is clean — APPROVE-clean on the code-level findings (no Critical, High, or Low). The four targets match the canonical positional-arg idiom verbatim, scope is contained to `Makefile`, both mechanical gates pass, the `%: @:` no-op is preserved, help-string wording is honest, and the smoke-test boundary held cleanly. Section 2 (no new lessons) and Section 3 (no template recommendations) are also APPROVE-clean.

The single Medium finding (M1 — A5 row in `spec.md` claimed-updated but not actually edited) is below the High/Critical threshold but is structurally important: the Assumption Validation Log is the spec's load-bearing record of what has been validated and how. A row left as `Pending` when its evidence supports `Confirmed (Structural)` is exactly the lifecycle drift the documentation template warns against, and leaving it unfixed at phase close would propagate the mis-state into the full-spec review's audit.

I recommend **REQUEST_CHANGES** with a tightly-scoped review-fix:

1. **Edit `spec.md:59`** — replace the A5 row with the cells the documentation handoff already drafted (the structural-vs-runtime split language; the verbatim text in `documentation-result-1.md:47–63` is correct). No re-derivation is needed — this is a copy-from-handoff Edit.

That is the only required remediation. The lesson and template-catalogue gates are APPROVE-clean and need no action.

The human-decision step that follows this review should:
- **Gate 1 (Code Findings)**: APPROVE M1 for remediation (single small `spec.md` Edit).
- **Gate 2 (Lessons)**: APPROVE the "no new lessons" outcome.
- **Gate 3 (Templates)**: APPROVE the "no template recommendations" outcome.

If the human prefers to defer M1 (the Medium finding is below the High threshold and could in principle be folded into Phase 4 or 5's documentation pass), APPROVE on Gate 1 is also a defensible choice — but I recommend remediating now while the context is fresh and the drafted cell contents are still in scope.
