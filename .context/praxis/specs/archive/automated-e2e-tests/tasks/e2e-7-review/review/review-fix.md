# Review Fix: Phase 7 — Kitchen-Sink Scenario v1

Adapts `.context/praxis/templates/review/review-fix.md` for Phase 7 of `automated-e2e-tests`. The base template's discipline holds verbatim: read the review report, present its findings and lesson recommendations to the human for scoping decisions (the human-decision step has already done this — read its handoff), then execute the approved remediation.

The review-fix subagent runs only when human-decision chose REQUEST_CHANGES. On APPROVE or BLOCK, this step is skipped.

The working directory is `/data/projects/wp-component-editor/`.

## Drift Note (read this first)

There is a known drift between this template (`templates/review/review-fix.md`) and the actual pipeline shape: the template assumes the review-fix step handles its own scoping ("ask the human what to fix"), but Phase 7's pipeline runs the human-decision step BEFORE review-fix as a separate stage. The orchestrator passes the human-decision handoff to this step at dispatch time — read it as authoritative for the scope.

Concretely: when the orchestrator dispatches you, the human has already scoped which Section 1 findings to fix, which Section 2 lesson recommendations to apply, and which Section 3 template catalogue updates to make. Honour those decisions verbatim. Do NOT re-ask the human for scope.

## Context Loading Procedure

1. **Review report**: Read `.context/praxis/specs/automated-e2e-tests/reviews/phase-7-review.md`. Parse findings by severity (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Parse Section 2 (Lesson Recommendations) and Section 3 (Template Catalogue Recommendations).

2. **Human-decision handoff**: Read `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7-review/handoffs/human-decision-result.md`. This names which findings, lessons, and templates the human approved for remediation. Honour its scope.

3. **Lessons index**: Read `.context/praxis/lessons/index.yaml` for current state.

4. **Task index**: Read `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` for current task state, phase information, `meta.total_tasks`, `meta.deviation_tracking`.

5. **Composition diagram**: Read `.context/praxis/templates/composition-diagram.md` if a Section 3 recommendation involves new template files.

6. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

## How to Work

### Step 1 — Honour the Human-Decision Scope

The human-decision handoff names:

- **Decision 1**: APPROVE / REQUEST_CHANGES / BLOCK on code findings, with optional finding scoping (e.g., "REQUEST_CHANGES: fix H1, H2, and all mediums")
- **Decision 2**: per-recommendation Approve / Modify / Skip on lesson recommendations
- **Decision 3**: per-recommendation Approve / Modify / Skip on template catalogue updates

If Decision 1 is APPROVE, do not execute any code fix. The pipeline already routed past this step.
If Decision 1 is BLOCK, do not execute any code fix. The orchestrator marks the relevant task `status: failed` and the documentation step records the blocked state.
If Decision 1 is REQUEST_CHANGES, the scoped findings are the work scope.

If Decision 2 has any Approve / Modify entries, apply them inline (regardless of Decision 1's outcome — lessons are metadata, not code).
If Decision 3 has any Approve / Modify entries, apply them inline (same reasoning).

### Step 2 — Assess Complexity Per the Human's Scope

The base template's three-path assessment (inline / task-creation / sub-phase) applies. Use these thresholds:

**Inline fix** (default for small contained changes):
- Scoped findings affect 5 or fewer files total
- No tests need rewriting
- No architectural changes
- 1-3 findings in scope

**Task creation** (default when inline would be risky or large):
- 4+ findings in scope, OR collectively affect 6+ files
- At least one finding requires rewriting tests or adding new test coverage
- At least one finding requires architectural change
- Fix would push past reasonable context window

**Sub-phase creation** (default when work is too large for a single task):
- Findings decompose into multiple interdependent tasks
- Work spans new functionality beyond the original spec
- Set of tasks warrants its own review cycle

For Phase 7, sub-phases are most relevant when:
- A regression-net gap (A10 missed) requires extending kitchen-sink chains across multiple chains (sub-phase 7.5 with multiple chain-extension tasks + a sub-phase review)
- A wall-clock budget breach requires splitting multiple chains (sub-phase 7.5 with per-chain split tasks)
- Cleanup invariant violations require infrastructure-level fixes (mu-plugin lifecycle changes; out-of-task-scope fixes)

Present the assessment with rationale. The human MAY override (the human-decision step recorded their decision; if the assessment surfaces a sizing they didn't anticipate, surface it inline and ask).

## Phase 7 Examples (illustrative — actual scope is whatever human-decision says)

### Multi-Layer Assertion Gap Fix

**Finding shape**: H{n}: "Chain 4 free has Layer 1 + Layer 3 but Layer 2 (REST post-meta readback) is absent. The chain currently passes when the post is published but does not assert the post-meta payload contains the saved field values; a save handler that drops field data on the way to post_meta would silently pass."

**Inline fix**: add a Layer 2 step between publish and Layer 3:

```typescript
// After publish, before frontend render assertion
const metaResp = await page.request.get(`/wp-json/wp/v2/wce_e2e_test/${createdPostId}`);
expect(metaResp.ok()).toBe(true);
const meta = await metaResp.json();
expect(meta.meta).toMatchObject({
  /* expected field shape per the saved values */
});
```

`replace_all` is NOT applicable — chain-by-chain edit. Each affected chain gets its own targeted Layer 2 add.

### Wall-Clock Budget Over Fix (Chain Split)

**Finding shape**: M{n}: "kitchen-sink-premium wall-clock 312 000 ms / 300 000 ms = 1.04× budget — over ceiling. Chain 5 (globals) dominates with ~85 000 ms; reset-point heuristic identifies natural splits between single-section global creation, multi-section global creation, and post-add+publish."

**Inline fix**: split Chain 5 into chain-5a (globals creation) and chain-5b (post add + publish + frontend render). Each becomes its own `test.describe()` block with `test.describe.configure({ mode: 'serial' })`. Cross-chain state passes via timestamps captured at `beforeAll` (chain-5b's beforeAll re-derives the global handles from the same timestamp seed, OR re-creates fresh globals via REST).

After the split, re-dispatch and verify wall-clock under budget. The split is a deliverable that goes back into the spec body.

### Cross-Source Schema Parity Drift Fix

**Finding shape**: L{n}: "spec body uses `wce_e2e_post` in two places (kitchen-sink-premium.spec.ts:142, kitchen-sink-premium.spec.ts:301) instead of `wce_e2e_test`. The mu-plugin registers `wce_e2e_test`; the drift produces a 404 on the REST POST that the test catches as `expect(resp.ok()).toBe(true)` but the diagnostic is misleading."

**Inline fix**: byte-exact rename via `replace_all` in the affected file(s):

```
Edit tests/e2e/premium/kitchen-sink.spec.ts:
  old_string: "wce_e2e_post"
  new_string: "wce_e2e_test"
  replace_all: true
```

Verify via `rg -F 'wce_e2e_post' tests/` returns zero hits after the edit. `replace_all` is appropriate ONLY when the drift is contained to one file; if multiple files have the drift, individual targeted Edits per file with surrounding-context for unique matching.

### Regression Revert Leaked Into Commit (BLOCK)

**Finding shape**: C{n}: "e2e-7-2 audit's git status shows `site/web/app/plugins/wp-component-editor-pro/src/cms/GlobalSectionReconciliation.ts` modified after handoff. The pa-8.5-2 revert was not restored. The commit would include the regression."

This is a Critical finding; recommendation defaults to BLOCK. The remediation is:

1. **Out of scope for review-fix**: this is restoration of work-tree state, not code change. The orchestrator (or the human) must run `git checkout -- site/web/app/plugins/wp-component-editor-pro/src/cms/GlobalSectionReconciliation.ts` to restore the file.
2. **Then**: re-run `git status` to verify clean tree; re-dispatch kitchen-sink to verify both projects pass against restored tree.
3. **Then**: re-run e2e-7-2's audit (or document that the audit was re-run and the regression was caught + restored cleanly).

The review-fix subagent CANNOT execute step 1 inside its own scope because the file is outside the review-fix's "this is a fix to a code finding" surface. Surface as out-of-scope; recommend BLOCK; the human or a new task scopes the fix.

### Fixture-Isolation Invariant Violated (BLOCK)

**Finding shape**: C{n}: "After kitchen-sink-free dispatch, `git diff site/web/app/themes/sage/resources/views/blocks/content-22.yaml` shows the fixture was modified. The kitchen-sink saved through a committed shipped fixture, violating `lessons/fixture-isolation-for-round-trip-tests`."

This is the cef-5-3 class of regression — the kitchen-sink chain's save path used a committed fixture as round-trip target. Critical finding; recommendation BLOCK.

Remediation: similar to the regression-revert-leak case. Restore the fixture; identify which chain caused the leak; create a new task or sub-phase to fix the chain (use timestamp-suffixed handles; never round-trip against committed fixtures).

### Regression-Net Incomplete (Critical, possibly BLOCK)

**Finding shape**: C{n}: "e2e-7-2 audit chose pa-8.5-2 (global-section CMS-mode data loss); kitchen-sink dispatched against the regressed tree; ALL chains passed. Catch verdict: missed. The Critical finding in `regression-test-evidence.md` scopes the gap: Chain 5 (globals) creates globals via the editor but the multi-section global REST roundtrip does not exercise the CMS-mode reconciliation path that pa-8.5-2 affects. A11 status: invalidated."

Recommendation defaults to BLOCK. Remediation requires extending Chain 5's coverage — likely a sub-phase 7.5 with one task to extend the chain + the chain's review.

## Apply Lesson Recommendation Changes

Per the human-decision Decision 2 verdicts:

- **Weight adjustments**: Edit `.context/praxis/lessons/index.yaml` `weight` field on the relevant entry.
- **Summary rewrites**: Edit `.context/praxis/lessons/index.yaml` `summary` field; edit corresponding `lessons/{id}.md` if needed.
- **Deprecation**: Remove entry from `.context/praxis/lessons/index.yaml`; delete `lessons/{id}.md`; decrement `total_lessons`.
- **New lessons**: Write `lessons/{id}.md` first; then Edit `lessons/index.yaml` to append entry and increment `total_lessons` (two-step pattern).

For Phase 7's candidate new lessons (illustrative — apply only those approved):

- `playwright-serial-chain-discipline.md` — captures the Phase 6 prohibition override at chain granularity
- `kitchen-sink-shape-and-rhythm.md` — codifies the chain ordering pattern
- `regression-test-evidence-shape.md` — captures the audit deliverable's Regression Catch Verdict block as a reusable pattern

Format follows `lessons/data-layer-context-flow.md` (or any existing detail file) for shape: `**What we learned**`, **Origin story**, **When it applies**, **Counter-examples**, **How to verify**, **Validation**.

## Apply Template Catalogue Changes

Per the human-decision Decision 3 verdicts:

- **Pattern additions**: Write the new template file under `.context/praxis/templates/generator/` (or appropriate subdirectory).
- **Pattern modifications**: Edit the existing template; replace the old description entirely.
- **Pattern deprecations**: Remove the file; brief note in surrounding text.

#### Update `templates/composition-diagram.md` for any template file change

`composition-diagram.md` is the catalogue `create-next-task` reads. ANY new/renamed/removed template file under `templates/` requires the catalogue to be updated in the same review-fix pass.

For Phase 7's candidate new template:

- **`generator/playwright-kitchen-sink.md`** (if approved): add a subsection under "Generator Templates" with: what the template contains; what patterns it embeds; what kinds of tasks it suits (serial-chain scenario specs; cross-environment flows); two concrete examples. Update the Selection Guidance block in `playwright-spec-multi-layer.md`'s parent description: "use kitchen-sink variant when the task authors a serial-chain scenario; use the parent (multi-layer) variant when the task authors independent specs". Add a one-line entry to the Template Reference list at the bottom of `composition-diagram.md`.

- **`generator/playwright-deliberate-regression-audit.md`** (if approved): same shape — new subsection, examples, Selection Guidance update under `audit.md`'s parent description ("use deliberate-regression-audit variant when the task validates a regression-net via revert-and-restore; use the parent (audit) variant when the task is a general code-or-config audit").

Verification checklist:
- Every file under `templates/` tracked in git has a subsection in `composition-diagram.md` OR is a sub-component of a template
- Every subsection in `composition-diagram.md` points to a file that exists
- Template Reference list and per-category subsections agree

## Validation

Run validation commands from `.context/praxis/config/commands.json`:

```bash
cd /data/projects/wp-component-editor/ && npm run type-check && npm run lint && npm run test --
```

If any inline code fix landed, also run the relevant build profile (free or premium per the affected chain) and re-dispatch the affected kitchen-sink project to verify green:

```bash
cd /data/projects/wp-component-editor/ && \
  npm run build:free && \
  npx playwright test --project=kitchen-sink-free --output=test-results-kitchen-sink-free
```

Re-verify cleanup invariant after the dispatch:

```bash
cd /data/projects/wp-component-editor/ && \
  git status site/web/app/mu-plugins/ ; \
  git diff site/web/app/themes/ ; \
  ls site/web/app/mu-plugins/
```

If any check fails, fix the errors. Per `lessons/test-failures-never-out-of-scope` and `lessons/fix-all-errors`: fix all validation errors encountered, including pre-existing ones not caused by the current fixes. Goal is a clean validation pass.

## Progress Documentation

The documentation step records the progress session — NOT this step. The review-fix subagent does NOT write a progress session file or update task status; that's the documentation step's responsibility (and is the standard close-out for review tasks per the review pipeline's design).

## Recommend Re-Review

After fixes complete, recommend running a phase review (re-review) to verify the remediation. The orchestrator may dispatch the review subagent again with the re-review scoping (compare against the previous review report; verify previous findings).

## Output Format

The handoff artifact is the set of code/lesson/template changes. Write `handoffs/review-fix-result.md` per the base template's Inline Execution Output format:

```markdown
# Review Fix: Phase 7

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: ... | High | Fixed | what was changed |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| L3: ... | Low | Human chose to skip / out-of-scope for review-fix |

## Lesson Changes Applied
- [list of lesson index changes]

## Template Catalogue Changes Applied
- [list of pattern additions/modifications/deprecations]
- Composition diagram sync: [describe how composition-diagram.md was updated, OR "reviewed, no changes needed" with reasoning]

## Validation
[type-check, lint, test, build profile results; re-dispatch results if applicable; cleanup invariant verification]

## Sub-Phase / Task Creation (if applicable)
- [list of new tasks or sub-phases created with IDs and titles]

## Recommendation for Re-Review
[Yes/no; if yes, which phase to re-review]
```
