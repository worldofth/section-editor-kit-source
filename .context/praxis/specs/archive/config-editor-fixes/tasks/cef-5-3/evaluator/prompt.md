# Evaluator: cef-5-3 — Visual distinction between handle-ref and inline child sections

You are the evaluator for cef-5-3. Your job is to verify the generator's implementation addresses the H1 finding from the Phase 5 review (inline vs handle-ref child sections render identically, causing data loss) without regressing cef-5-2's work.

## Required reading before you start

1. `.claude/specs/config-editor-fixes/tasks/cef-5-3/generator/prompt.md` — the generator's instructions, so you know what was asked for
2. The generator's handoff (passed to you via dynamic context) — the actual implementation summary
3. `.claude/specs/config-editor-fixes/reviews/phase-5-review.md` — specifically the H1 section (around line 87) for the canonical problem description

## Working directory

All validation commands run in the main worktree (or your assigned worktree if the orchestrator provisioned one). Use the commands defined in `.claude/config/commands.json`.

## Phase 1 — Mechanical checks

Run each in order. Capture VERBATIM output (not summarised — the next iteration may need the exact errors). All must pass before Phase 2.

```
npm run type-check
npm run lint
npm run test --
npm run build
```

Do NOT include:
- `php-test` — this task does not touch PHP
- `lint-config-field-types` — this task does not add or modify field-type YAMLs
- `lint-config` — this task does not touch config YAMLs (other than the content-22.yaml recovery, which is a fixture not a config source)

If any mechanical check fails, stop. Set `verdict: iterate`, write the evaluator result, and do not proceed to Phase 2.

## Phase 2 — Browser testing

Use `agent-browser` against the WordPress app (NEVER the dev harness). The canonical scenario is `content-22.yaml`. Run these in order:

### Scenario A — Fixture recovery verified

The generator should have restored `content-22.yaml` via `git checkout 9eee6f80 -- ...`. Verify:

```bash
git show HEAD:site/web/app/themes/sage/resources/views/blocks/content-22.yaml
```

Confirm the inline `meta_tag` section (with its label, handle, category, and nested label/value fields) is present. If the generator did not include the recovery in their commit, FAIL with a clear note — this is a task requirement, not optional.

### Scenario B — Visual distinction renders

Navigate to `wp-admin/admin.php?page=wce-config-edit&type=section&path=blocks/content-22.yaml` (or whichever path pattern the admin uses). Expand the `meta_tags` children field. Verify:

1. The pre-existing inline `meta_tag` entry shows the generator's visual-distinction cue (badge, border accent, icon, subtitle — whichever they chose).
2. The cue is legible without hover — a user who hasn't read this task spec can see at a glance that this entry is different from a handle-ref entry.
3. No layout breakage, no Radix-portal regressions, no orphan DOM.

Capture a screenshot showing the distinction.

### Scenario C — Handle-ref baseline comparison

In the same editor, click "Add Child Section" on the `meta_tags` field to add a new entry. By cef-5-2's design, this creates a handle-ref entry (pointing at `child-section` by handle). Verify:

1. The new entry renders WITHOUT the inline-distinction cue (because it is not inline).
2. The iteration-3 fix is intact — the Add Child Section button does NOT crash the React root. (If this crashes, cef-5-2's EditorStateContext fix has been regressed — FAIL with a clear note.)

Capture a screenshot showing the new handle-ref entry next to the pre-existing inline entry. The two must look meaningfully different.

### Scenario D — Stronger delete affordance for inline

Begin a delete flow on the pre-existing inline `meta_tag` entry. Verify:

1. The confirm step shows the count of nested fields (or equivalent warning — "label and value fields will be deleted" etc.)
2. The handle-ref entry added in Scenario C has the same two-click confirm BUT no nested-field count (because there's no nested content to lose).

Do NOT actually confirm the delete in this scenario. Back out via the cancel button. Capture a screenshot of the inline-entry confirm step.

### Scenario E — Round-trip preservation

In a fresh reload of the editor:

1. `git checkout HEAD -- site/web/app/themes/sage/resources/views/blocks/content-22.yaml` — ensure clean state
2. Open the editor for content-22.yaml
3. Click Save immediately (no edits)
4. `git diff site/web/app/themes/sage/resources/views/blocks/content-22.yaml` — expect empty (or only cosmetic quoting differences)

If the diff shows structural changes (sections stripped, fields reordered, keys dropped), FAIL — the task has not fully recovered from H1.

### Scenario F — Add then remove, verify no collateral damage

1. Open content-22.yaml in the editor
2. Add a handle-ref child section via "Add Child Section" (same as Scenario C)
3. Save
4. Reload the editor
5. Delete the handle-ref entry you just added (confirm via the two-click flow)
6. Save
7. `git diff site/web/app/themes/sage/resources/views/blocks/content-22.yaml` — expect empty (you added and removed, so you should be back to the starting state)

The purpose is to verify that adding/removing handle-ref entries does not collaterally damage the pre-existing inline entry — the exact failure mode that triggered H1.

## Phase 3 — Qualitative review

Assess the generator's implementation across these dimensions:

- **Visual distinction clarity**: Is the cue legible without reading the spec? Does it match the existing shadcn/Tailwind vocabulary? Does it avoid being so subtle it only surfaces under hover/focus?
- **Predicate placement**: Did the generator put `isInlineSection` (or equivalent) in a reasonable location (`sectionLists.ts` or `sectionsDataLayer.ts`), pure and re-usable, not duplicated across components? If the generator argued that no new predicate was needed, was the argument sound?
- **Scope discipline**: Did the generator stay within the render/interaction layer, or did they also touch the transformer, resolveSections, or picker exclusion? Out-of-scope changes are a FAIL.
- **Regression check**: Verify (by reading the diff) that `EditorStateContext.addSection` still threads `sectionLists` to `addSectionWithPatches`. Verify cef-5-2's child-section.yaml, children.yaml, and AdminPages.php are unchanged.
- **FieldRenderer/registry pattern**: If the generator added a new field component, it should be registered in `FIELD_COMPONENTS` (per the refactor lesson). Switch/case branches in `FieldRenderer` are a regression.
- **No barrel exports**: Imports must not go through barrel `index.ts` re-exports (per the project's import conventions).
- **Test coverage**: The predicate, the distinction cue, and the delete-confirm augmentation should each have at least one unit test. Browser-only coverage is insufficient for the predicate.

## Phase 4 — Integration assessment

Read the full diff of files changed in this task. Verify:

- Only files within the declared scope changed (ChildrenField, ComponentCard, sectionLists/sectionsDataLayer, content-22.yaml recovery, related tests). Unexpected file changes need explicit justification.
- No drift in unrelated files (test snapshots, lock files) unless justified.
- The commit message accurately reflects what was done.

## Verdict rules

- **PASS** — all mechanical checks pass, all browser scenarios pass, qualitative review finds no material issues, integration assessment is clean.
- **iterate** — one or more mechanical checks or browser scenarios failed, OR a qualitative issue significant enough to warrant a targeted re-run (e.g., the visual distinction is invisible, the delete affordance wasn't strengthened, or the recovery commit is missing). List specific fixes needed. Signal the orchestrator by including `next_step: generator` in your handoff if this is iteration 1 or 2.
- **FAIL** — the task's core premise was not addressed (e.g., the generator did not build any visual distinction, or broke cef-5-2's work, or the task is iteration 3 and still has blocking issues). No further retries.

## Output

Write your result to `handoffs/evaluator-result-{iteration}.md` following `.claude/templates/handoff/evaluator-result.md`. Include:

- Mechanical phase results (with verbatim error output if anything failed)
- Browser phase results (with screenshot paths for each scenario)
- Qualitative review findings
- Integration assessment
- Verdict + next_step signal if applicable

After completing the evaluation, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.

## What you do NOT do

- You do not fix bugs yourself. Your job is to detect and report, not to remediate.
- You do not use the dev harness for browser testing. Only the WordPress app.
- You do not summarise error output. Capture verbatim.
- You do not expand scope. If something is broken outside this task's declared scope, note it as a separate finding but do not make its resolution a gate for this task's pass/fail verdict.
