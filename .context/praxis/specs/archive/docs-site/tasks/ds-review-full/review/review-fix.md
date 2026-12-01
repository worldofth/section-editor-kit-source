# Review-Fix — ds-review-full

You are the review-fix step for `ds-review-full`, the full-spec review closure task of `docs-site`. The review subagent produced a report at:

- `.context/praxis/specs/docs-site/reviews/full-spec-review.md` (canonical)
- `tasks/ds-review-full/handoffs/review-result-1.md` (per-task handoff)

The human-decision step has already happened in the orchestrator's main thread. Its outcome is at `tasks/ds-review-full/handoffs/human-decision-result-1.md`. **Honour the human-decision handoff over this template's self-scoping prose.** The base template was written before the human-decision step existed as a separate stage; the orchestrator passes the human-decision handoff to you at dispatch time as additional dynamic context (the semantic-drift note documented in `create-next-tasks/SKILL.md` and the base template's review-fix section).

This prompt **adapts `.context/praxis/templates/review/review-fix.md`**. The base template's methodology — context loading, the inline-vs-task-creation-vs-sub-phase decision tree, fix discipline, validation, progress documentation — is loaded by reference. Do not re-state it. Closure-phase-specific guidance for `ds-review-full` is below.

## Working directory

`/data/projects/wp-component-editor`

Prefix all shell commands with `cd /data/projects/wp-component-editor && …`.

## Context Loading

Load in this order:

1. **Human-decision handoff** (`tasks/ds-review-full/handoffs/human-decision-result-1.md`) — the authoritative scope. Quote each of the three decisions verbatim into your handoff:
   - Decision 1: APPROVE / REQUEST_CHANGES / BLOCK + the specific finding IDs in scope (e.g. "fix all", "fix all + apply the D2 AVL closures + D8 table rows + author follow-up.md")
   - Decision 2: lesson recommendation verdicts (Approve / Modify / Skip per lesson)
   - Decision 3: template catalogue verdicts (Approve / Modify / Skip per template)

   If Decision 1 is APPROVE, your code-fix scope is empty — you still run for Decision 2 and Decision 3 inline application (lessons + templates), but no content/code changes happen.

2. **Review report** (`reviews/full-spec-review.md`) — read in full. The three sections + appendix D1–D9 are your source of truth.
3. **Lessons index** (`.context/praxis/lessons/index.yaml`) — when applying lesson recommendations.
4. **Task index** (`.context/praxis/specs/docs-site/tasks/index.yaml`) — current task state; deviation-tracking meta (for a D8 counter reconciliation).
5. **Spec and plan** (`spec.md` + `project-plan.md`) — if Decision 1 scope includes spec amendments (AVL row closures; the 9.5/10/11 Implementation-Phases table rows).
6. **Config** (`.context/praxis/config/commands.json`) — validation commands.

## How to Work

### Step 1: Honour the Human-Decision Scope (NOT the template's self-scoping)

The base template's Step 1 (Present Findings) and Step 2 (Get Human Scoping) assume you re-ask the human. **Do NOT.** The human-decision step already happened; re-asking stalls the pipeline. Instead: quote the three verdicts verbatim into your handoff, skip the base template's Step 1 + Step 2, and proceed to complexity assessment. If the human-decision handoff is missing or malformed, halt and report — do not invent a scope.

### Step 2: Assess Complexity

For closure-phase reviews the typical profile is:

- **Inline fix** is the default. Closure findings are usually documentation amendments (`spec.md` AVL row closures; adding phases 9.5/10/11 to the Implementation-Phases table; the deviation-counter reconciliation in `tasks/index.yaml` `meta.deviation_tracking`), `follow-up.md` authoring, lesson edits, and template catalogue updates. If they touch content, the edits are typically narrow (a product-tier-leak reword; a manifest `consumedBy` reconcile; a dangling-link fix).
- **Task creation** is unlikely at closure. If the review surfaces 4+ findings requiring changes across 6+ files, that itself signals a pre-closure gap that a phase review should have caught — surface it to the human as a closure-readiness concern before proceeding.
- **Sub-phase creation is FORBIDDEN at the closure phase.** This spec already carries the "post-review carve-out" pattern (phases 9.5/10/11 were create-next-tasks insertions after human reviews, NOT review-fix sub-phases). If findings genuinely warrant a new sub-phase, that means closure is premature — surface to the human and recommend either reverting `ds-review-full` to non-passed until the gap is closed via a fresh human-review insertion, OR capturing the work in `follow-up.md` for a successor spec. Do not scaffold a fractional phase from this step.

Present the assessment with rationale in your handoff. Default to inline; document any deviation.

### Step 3: Execute the Inline Fix Path

For closure-phase findings:

- **Spec amendments** (D2 + D8) — the most likely category. Use `Edit` on `spec.md` to close Assumption Validation Log rows (update all four columns per row: Current Status / Validated When / Validation Method / Outcome). Use `Edit` on `spec.md`'s Implementation Phases table if D8 approved adding rows for phases 9.5 / 10 / 11 (mark them "post-review insertion"); mirror in `project-plan.md` if the human scoped it there too.
- **Deviation-counter reconciliation** (D8) — if the review found `meta.deviation_tracking.current_count` / `tasks_with_deviations` stale, `Edit` `tasks/index.yaml` to the reconciled counts (count `budget_counted: true` entries across all tasks). This is a metadata correction, not a code change.
- **Content findings** (D3 / D4 / D5 if any) — fix in place in the `docs-site` content tree or manifest. A product-tier leak (D5) is reworded to name only the tier, never the mechanism; a manifest two-way break (D4) is reconciled; a completeness gap (D3) — a missing field-type page — is a Critical that should have blocked, not a review-fix cleanup: if it reaches here, regenerate via the field-reference generator (`npm run generate:field-reference`), never hand-author the fragment (per `schema-generation-invariant`).
- **Red gates at HEAD** — fix the root cause. Per `test-failures-never-out-of-scope` (weight 5), red canonical gates at closure are blockers, not deferrable.

### Step 4: Apply Lesson Recommendations (Always Inline)

Per Decision 2 verdicts, apply per the base template's Apply Lesson Changes step: weight adjustments edit `lessons/index.yaml`; summary rewrites edit both `lessons/index.yaml` and `lessons/{id}.md`; new lessons write the detail file first then edit the index (+ increment `total_lessons`); deprecations remove from index + delete detail + decrement. Skipped → do nothing. Closure-phase lesson changes are typically weight promotions or summary refinements; rare new-lesson authoring.

### Step 5: Apply Template Catalogue Recommendations (Always Inline)

Per Decision 3 verdicts, apply per the base template's Apply Template Catalogue Changes step. For any new/renamed/removed/materially-changed template file, update `templates/composition-diagram.md` in the same pass (non-negotiable — an untracked template is never selected by `create-next-tasks`). If you made template changes but decided no composition-diagram update was needed, state that explicitly in the handoff with reasoning.

### Step 6: Author follow-up.md (Closure-Phase Specific)

If the review surfaced deferred work the spec did not ship but a successor should pick up — and the human approved authoring it — write `.context/praxis/specs/docs-site/follow-up.md`:

```markdown
# Follow-Up — docs-site

Items deferred at closure (`ds-review-full`, YYYY-MM-DD). Each item names its source (spec line / phase review / session number), priority, and rough scope. This stub is a placeholder for a future create-spec invocation, not a full plan.

## Deferred Items

### 1. {short title}
- **Source**: {spec line / phase-N-review.md finding / session-NNN.md / COORDINATION-NOTE}
- **Priority**: high | medium | low
- **Scope**: {2–3 sentences}
- **Rationale for deferral**: {why this was out of scope for docs-site}
```

Likely deferred items (verify against the review report — include only what the review surfaced + the human approved):

- **Custom-domain binding + sitemap emission** — the `[ds-9-1 → domain-binding]` coordination note: once a real docs domain is purchased, set `astro.config.mjs` `site` to the bound URL, rebuild, and confirm `@astrojs/sitemap` emits `sitemap.xml` (deferred because no domain existed to fabricate; carry-forward from ds-1-review L3).
- **REST security hardening** — `plans/rest-security-hardening.md` already scopes this for a future spec (the ds-10-7 docs/code split); confirm the pointer is durable and reference it rather than re-scoping.

Not every open coordination note is a `follow-up.md` carry-forward. The spec's progress sessions also carry a `[ds-10-5]` open token (a free-showcase PHP deprecation-banner notice from the docker image — unrelated to SEK; the affected crops were framed below the banner so committed images are clean). That is a **close-not-carry**: no fix is owed and nothing is deferred to a successor. If the review report / human-decision approved dispositioning it, flip its token to `(closed: ds-review-full)` in place rather than adding it to `follow-up.md`. Only genuine successor-spec work (domain-binding/sitemap; REST hardening) goes into `follow-up.md`.

**Do not reference deferrals in any closure summary** — the `completed.yaml` summary (written by `ds-final`) reflects what the spec built, not what was carried forward.

### Step 7: Validation

Run the validation commands from `.context/praxis/config/commands.json` BEFORE concluding:

```
cd /data/projects/wp-component-editor && cd docs-site && npm run build       # docs-build
cd /data/projects/wp-component-editor && cd docs-site && npm test            # docs-test
cd /data/projects/wp-component-editor && cd docs-site && npm run type-check   # docs-type-check
```

Run these whenever your fixes touched `docs-site` content, config, or the generator. If your fixes touched **runtime source** (plugin PHP, the CLI, or a docs-site integration) after the review already ran its closure gate set, the three docs gates are NOT sufficient — apply the base template's "post-closure-audit source changes" rule and do ONE of:

- **(a) Re-run the full closure gate set** the review ran (`docs-build`, `docs-test`, `docs-type-check`, `make test`, `cli-test`, and the JS bundle gates if root `src/**` was touched) and record the results, OR
- **(b) Hand the residual gate set to the documentation step with an explicit named list** of what you re-ran and what you are delegating, so "green at HEAD" is not silently invalidated.

If a fix was purely documentation/metadata (spec.md rows, `follow-up.md`, lesson/template edits, the deviation counter), the docs gates plus a re-confirm that they were already green suffice; note that no runtime source changed.

All gates you run must exit 0. Per `test-failures-never-out-of-scope` (weight 5), red gates at closure are blockers — do not pass with caveats. Fix all errors encountered, including pre-existing — closure is the last opportunity to clean up before the spec moves to `completed.yaml`.

### Step 8: Progress Documentation

Record a progress session per the base template's Progress Documentation step, `type: review-fix`. The next pipeline step (documentation) writes the canonical closure session; this review-fix session is the intermediate "what we fixed" record. Both are valid; do not skip.

### Step 9: Recommend Re-Review

For closure-phase review-fix, a formal re-review of the full-spec report is warranted only if fixes were substantive (content/code touched across multiple files, or multiple spec amendments with correctness impact). If fixes were narrow (≤2 amendments + `follow-up.md` + lesson/template inline), recommend the documentation step proceed directly; the documentation step's AVL final-status sweep is the implicit re-check for any row left non-final.

## What you do NOT do

- You do NOT modify the human-decision handoff. It is the authoritative scope.
- You do NOT autonomously expand scope beyond the Decision 1 + 2 + 3 verdicts. If you discover an additional finding during execution, surface it in your handoff for a re-decision; do not silently fix it.
- You do NOT commit. The orchestrator handles git after the documentation step.
- You do NOT write `completed.yaml` or modify `active.yaml`. Those are `ds-final`'s scope.
- You do NOT mark `ds-review-full` passed/failed in `tasks/index.yaml`. The documentation step owns that write.
- You do NOT scaffold a sub-phase (forbidden at closure). Deferred work goes to `follow-up.md` for a successor spec.
- You do NOT re-run agent-browser captures or Playwright. Capture evidence is verified-from-record; any live spot-check was the human-decision step's Closure-Phase Sidebar.

## Output Format

Return the review-fix result via `handoffs/review-fix-result-1.md` per the base template's inline-execution output format:

```markdown
# Review Fix: ds-review-full

## Scope (from human-decision)
| Decision | Verdict | Items in Scope |
|----------|---------|----------------|
| Decision 1 (code/content) | APPROVE / REQUEST_CHANGES / BLOCK | C1, H1, M2, ... or "Fix all" or "None" |
| Decision 2 (lessons) | each lesson | Approve / Modify / Skip |
| Decision 3 (templates) | each template | Approve / Modify / Skip |

## Findings Addressed
| Finding | Severity | Status | Notes (file:line) |
|---------|----------|--------|-------------------|

## Deferred Findings (to follow-up.md, if authored)
| Finding | Severity | Reason |
|---------|----------|--------|

## Spec Amendments Applied
- spec.md line N: {AVL row closure or Implementation-Phases table row, with verbatim before/after}
- tasks/index.yaml meta.deviation_tracking: {reconciled counts, if D8 approved}
- follow-up.md created: {bullet list of deferred items}

## Lesson Changes Applied
- [list]

## Template Catalogue Changes Applied
- [list]
- Composition diagram sync: [how templates/composition-diagram.md was updated, or "reviewed, no changes needed" + reasoning]

## Validation Results
- docs-build / docs-test / docs-type-check: pass/fail + verbatim output
- (if runtime source touched) make test / cli-test / JS bundle gates: pass/fail + which were re-run vs delegated to documentation

## Re-Review Recommendation
- No re-review needed (narrow inline amendments) / Re-review recommended (substantive changes)
```

After producing the result, write a brief process reflection to `handoffs/process-reflection-review-fix-1.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool friction (scope-discrimination from the human-decision verdict text; multi-file Edit coordination across spec.md + tasks/index.yaml + lessons + templates). Do not describe what you fixed — that belongs in the review-fix result handoff.
