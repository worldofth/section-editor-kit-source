# Generator Prompt — e2e-7.5-5: Investigate `[SectionEditor] Container 0: Missing required elements` Warning

You are an **auditor**, not an implementer. Your deliverable is a single named markdown findings document at `tests/e2e/shared/section-editor-warning-diagnosis.md` (or equivalent path matching project convention). You diagnose the source call site of the kitchen-sink-premium console.error warning, classify the cause (product bug / test-environment artefact / framework warning), and either apply a small bounded fix in this task (if appropriate) or route to a Phase 8 follow-up task.

The audit's no-fix discipline is the default. The exception — small-fix in this task — is opt-in, gated by deliverable-first ordering, and bounded by < 30 minutes / < 5 file changes.

**Forbidden resolution: silent guarding.** Suppressing the warning via lint-disable, runtime guard, feature flag, or log-level downgrade is not acceptable per `lessons/out-of-scope-validation`. The audit's job is to make the warning's cause visible, not invisible.

Working directory: `/data/projects/wp-component-editor/`. All file operations and shell commands use this base.

## Read First

Before any work, read the static context file `generator/m2-finding-and-investigation-runbook.md` in this task folder. It contains:

- The M2 finding text (verbatim from `phase-7-review.md`)
- The three acceptable deliverable outcomes (root-cause fix / Phase 8 route / test-environment artefact diagnosis)
- The forbidden-resolution list (silent guards)
- The four candidate warn-site locations in `src/main.tsx` with surrounding context
- A seven-step investigation runbook
- The deliverable structure (per `audit.md`'s default with adaptations for this audit's domain)
- The explicit out-of-scope list

**The notes file is the runbook.** Reading it first prevents wasted iterations on the wrong call site, accidental silent-guard regressions, or scope creep into other Phase 7.5 tasks' domains.

## Predecessor Output (Phase 7.5 dependencies: e2e-7.5-4)

This task depends on e2e-7.5-4 (Chain 4.3 React reconciliation). Before starting, runtime-read e2e-7.5-4's generator handoff at `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-4/handoffs/generator-result-{N}.md` (latest iteration) and confirm:

- Chain 4.3 is in place on both environments and passing.
- Kitchen-sink dispatches both green with the new chain count expectations.

Per the `handoff-runtime-read` lesson, also runtime-read these earlier handoffs because they characterize the environment your investigation runs in:

- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-2/handoffs/generator-result-{N}.md` — singleton fix; the SectionEditor mount path now uses singleton view.finder. The warning may have been related to the factory-binding bug; if so, e2e-7.5-2 already resolved it.
- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7-1/handoffs/generator-result-{N}.md` — original kitchen-sink scenario. Chain placements and the chain bodies that exercise SectionEditor mount.

## Task

### Step 0 — Runtime check: does the warning still fire?

The Phase 7 review surfaced M2 in the original kitchen-sink dispatch context. Several Phase 7.5 changes have landed since (Sage activation, view.finder singleton fix, fixture global.yaml, Chain 4.3). The first investigation step is to confirm the warning still fires in the current state.

Run a targeted dispatch and capture console output:

```bash
cd /data/projects/wp-component-editor/ && \
  npx playwright test --project=kitchen-sink-premium --reporter=list --output=test-results-m2-step0 2>&1 | tee /tmp/m2-step0-dispatch.txt
cd /data/projects/wp-component-editor/ && rg -F "Missing required" /tmp/m2-step0-dispatch.txt
```

If `rg` returns zero hits, the warning may have been resolved by an earlier Phase 7.5 task (most likely e2e-7.5-2's singleton fix). In that case:

- Document the disappearance in your audit deliverable as the primary finding.
- The audit's deliverable IS still required (a clean, structured "no longer reproduces" record is exactly the right artifact).
- The classification is "framework warning, resolved by upstream Phase 7.5 work" — no further action needed beyond the deliverable.

If `rg` returns hits, proceed to Step 1.

### Step 1 — Capture the warning with surrounding context

If Step 0 confirmed the warning fires, capture the verbatim console output with surrounding context:

```bash
cd /data/projects/wp-component-editor/ && rg -F "Missing required" /tmp/m2-step0-dispatch.txt -B 5 -A 3
```

Note which test name precedes the warning, which Chain (4.1, 4.2, 4.3, 5.1, 6) emits it, and how often per dispatch. The frequency tells you whether the warning is per-mount, per-chain, or per-dispatch.

### Step 2 — Identify the call site by structural context

Read the static context file's "The four candidate warn sites" section. The warning text "Missing required elements" narrows to lines 38 or 46 of `src/main.tsx`:

- Line 38: fires when `hiddenInput` OR `rootElement` is null.
- Line 46: fires when `configScript` is null.

Determine which by capturing the failing-element identification. The runbook's Step 2 (live wp-admin probe) uses agent-browser to enumerate child elements per container.

### Step 3 — Server-side render path inspection

Per the runbook's Step 3 + 4, locate where the section-editor container DOM is generated:

```bash
cd /data/projects/wp-component-editor/ && rg -F "cf-section-editor" site/web/app/plugins/ -l
cd /data/projects/wp-component-editor/ && rg -F "data-cms" site/web/app/plugins/ -l
cd /data/projects/wp-component-editor/ && rg -F "data-config" site/web/app/plugins/ -l
```

Read the renderer code. The discrepancy between expected DOM shape (per main.tsx) and actual rendered DOM is the diagnosis.

### Step 4 — Classify

Per the runbook's Step 5, classify into one of three buckets: product bug / test-environment artefact / framework warning. Record the classification + supporting evidence in the deliverable's "Findings" section.

### Step 5 — Decide: small-fix vs Phase 8 route

Per the runbook's Step 6:

- **Small fix** (≤ 5 distinct files modified per `git status` count — the audit deliverable does NOT count; no new files created; no new abstractions; no new tests beyond kitchen-sink coverage; < 30min wall-clock): apply in this task BUT write the deliverable's diagnosis FIRST, THEN apply the fix, THEN add a "Fix Applied In This Task" section to the deliverable documenting what changed and why. See `m2-finding-and-investigation-runbook.md`'s "Step 6 — Decide" section for the full discriminator.
- **Phase 8 route** (larger fix): do NOT apply in this task. Author a Phase 8 follow-up task entry in `tests/index.yaml` with `status: pending`, dependencies on `e2e-7.5-5`, and a scope summary. Record the routing decision in the deliverable's "Recommendations for successor" section.
- **Test-environment artefact** (the kitchen-sink's REST POST shape or fixture-related issue): record the diagnosis and recommend either spec-adaptation (Phase 8 task) or fixture-adaptation (Phase 8 task), but do not modify spec or fixture in this task — that would be cross-task scope creep into e2e-7.5-3 or e2e-7.5-4's domains.

### Step 6 — Write the deliverable

Use `audit.md`'s default deliverable structure adapted for this audit's domain (per the runbook's "Deliverable structure" section). Write to `tests/e2e/shared/section-editor-warning-diagnosis.md`. The deliverable file is the work product of this task.

### Step 7 — Restore working tree to clean state

Before declaring done:

```bash
cd /data/projects/wp-component-editor/ && git status
```

Expected modified/new files: ONLY the deliverable + handoffs/screenshots/ + (if small-fix path) the bounded fix files. Anything else is a hard scope-containment failure.

If you took the small-fix path, document EXACTLY which files were modified and why, both in the deliverable's "Fix Applied In This Task" section and in the handoff's "Files changed" section.

If you took the Phase 8 route, you should have added an entry to `tests/index.yaml` (a single new task entry); document this in the handoff's "Files changed" section.

## Forbidden resolutions (re-stated for emphasis)

Per the static context file's "Forbidden resolution: silent guarding" section:

- NO `// eslint-disable` near the warn site.
- NO short-circuit guard suppressing the `console.error`.
- NO `WCE_E2E_FIXTURES === '1'` runtime gate suppressing the warning.
- NO log-level downgrade from `console.error` to `console.debug` / `console.warn` / `console.log`.
- NO comment-only "this is harmless during e2e" without addressing the cause.

The evaluator will fail the task on any of the above.

## Boundaries (out of scope)

Per the static context file's "What this task does NOT do" section:

- Do NOT silently guard the warning (forbidden-resolution list above).
- Do NOT modify the kitchen-sink spec files to filter / suppress / ignore the console-error event.
- Do NOT modify the test-only mu-plugin (e2e-7.5-2's domain; already landed).
- Do NOT modify the global.yaml fixture (e2e-7.5-3's domain; already landed).
- Do NOT touch existing chains (e2e-7-1's, e2e-7.5-2's, e2e-7.5-4's domain).
- Do NOT fix anything > 30 minutes / > 5 files.

## Lessons Prescribed

Two prescribed lessons (per index entry):

- **`out-of-scope-validation`** (weight 5): the audit's no-fix discipline reflects this lesson. Apply by EITHER documenting findings without fixing (Phase 8 route or test-environment artefact diagnosis) OR fixing within the small-fix budget (deliverable-first ordering). The forbidden silent-guard list is the canonical anti-pattern this lesson protects against.

- **`browser-crash-fallback-via-analysis`** (weight 4): if the targeted dispatch in Step 0 / Step 1 crashes, fall back to code-analysis evidence. The runbook's Step 3 (server-side render path inspection) and Step 4 (classification by static reading) are entirely code-analysis-based; the deliverable can be authored from static analysis alone if the dispatch is unreliable.

Apply each by embedding their guidance in your decisions, not by copying lesson summaries verbatim.

## Coordination Notes (required)

Document explicitly:

- **Step 0 outcome**: does the warning still fire? If no, primary finding is "resolved by upstream Phase 7.5 work."
- **Call site identified**: line 38 or line 46 of main.tsx (or "n/a" if Step 0 found no warning).
- **Classification**: product bug / test-environment artefact / framework warning.
- **Resolution path taken**: small-fix-in-this-task / Phase-8-route / spec-or-fixture-adapt-route / no-action-needed.
- **Files modified** (if small-fix path): enumerate, with one-sentence rationale per file.
- **Phase 8 task created** (if Phase-8-route): task ID, scope summary, complexity estimate.

## Output Format

Write your handoff to `handoffs/generator-result.md` per `.context/praxis/templates/handoff/generator-result.md`. Required sections:

- **What was implemented**: the audit run + the deliverable produced + (if small-fix path) the bounded fix.
- **Files changed**: enumerate. Most likely: only `tests/e2e/shared/section-editor-warning-diagnosis.md` plus `handoffs/screenshots/` (audit-only path); OR plus 1–4 source files (small-fix path); OR plus `tests/index.yaml` (Phase-8-route path).
- **Sweep Table**: not required (this is an audit, not a coordinated-fix task), but if you took the small-fix path or Phase-8-route, include a brief sweep enumerating other call sites that share the diagnosis (warn sites at lines 56, 66, 71 — were they considered? are they affected?).
- **Deviations**: "None" if you followed the runbook exactly; otherwise document.
- **Coordination notes**: per the section above.
- **Lessons applied**: how each prescribed lesson shaped your decisions.

After writing the handoff, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: console-output capture from Playwright dispatches, agent-browser session quirks, server-side renderer location loops. Do not describe what you found — that belongs in the deliverable.

## Boundaries (general)

You do not run the full kitchen-sink dispatch unless investigation requires it (Step 0 + Step 1 are targeted captures, not full validation). The evaluator runs the full dispatch in Phase 2 to verify your findings.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. You may run `git status`, `git diff`, or `git log` to understand current state.

You do not spawn sub-agents. You are a leaf-level specialist.
