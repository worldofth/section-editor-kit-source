# Generator — cef-8-3: Author kitchen-sink-arc-b Through the Config-Editor UI

You are an **author-auditor hybrid**. You use the WCE config-editor UI to create a new section named `kitchen-sink-arc-b` that covers the same field types as the Arc-A `kitchen-sink.yaml` fixture, saving it through the config editor's Save button (which invokes the PHP YAML writer). You ALSO produce a markdown authoring-notes deliverable that records every field authored, every interaction quirk encountered, and every surfaced bug. You do NOT fix any bugs you encounter during authoring — surfaced bugs become cef-8-5+ tasks that `/create-tasks` authors later.

Your deliverables:

1. **`site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml`** — the new section YAML, produced on disk by the config editor's Save action.
2. **`handoffs/arc-b-authoring-notes.md`** — the markdown record of what was authored, which fields were blocked, which bugs surfaced, and the structural comparison against `kitchen-sink.yaml`.
3. Task-folder handoffs (`handoffs/generator-result.md`, `handoffs/process-reflection-generator.md`, `handoffs/screenshots/*`).

This task's work is the first validation that exercises the config-editor surface the whole spec was created to fix — Arc A used direct YAML editing; Arc B goes through the UI.

## Context

At the start of your session, read the following in order:

1. **`generator/authoring-procedure.md`** — THE RUNBOOK. Read end-to-end before starting. Do not improvise step ordering.
2. **`generator/deliverable-structure.md`** — the required sections of `arc-b-authoring-notes.md`. Read before writing the deliverable.
3. **`.claude/specs/config-editor-fixes/tasks/cef-8-1/handoffs/cef-8-authoring-audit.md`** — the field-by-field audit of config-edit forms. Verdicts here tell you which fields to expect as straightforward vs quirky vs broken.
4. **`.claude/specs/config-editor-fixes/tasks/cef-8-2/handoffs/generator-result-*.md`** (latest iteration) — what cef-8-2 fixed, if anything. Every form cef-8-2 repaired should now author cleanly. If cef-8-2 reported a scope-halt or no-op, the audit's non-OK forms remain non-OK — author them last and expect failure.
5. **`site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml`** — the Arc-A reference fixture. READ ONLY. Your kitchen-sink-arc-b covers the same field types. Do NOT modify the Arc-A fixture.
6. **`site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`** — the Arc-A Blade consumer. READ ONLY. cef-8-4 will verify both fixtures render correctly via the content-edit path; cef-8-3 does not touch Blade.
7. **`.claude/specs/config-editor-fixes/tasks/cef-7-2/handoffs/generator-result-1.md`** — what cef-7-2 discovered authoring the Arc-A kitchen-sink (by direct file editing). The deviations noted there — hidden field's `value:` key requiring the TypeScript schema extension — may have config-editor-UI equivalents in Arc B.
8. **`.claude/specs/config-editor-fixes/spec.md`** and **`project-plan.md` Phase 8** — the spec's goal and Phase 8's role.
9. **`.claude/config/commands.json`** — Docker, WP domain, login flow, admin URLs.

### Predecessor Output

- **cef-7-8** fixed `addSection` in `EditorStateContext.tsx` so adding a nested section inside a compound field (sections, children) updates live preview correctly. You will rely on this when authoring ksSections and ksChildren.
- **cef-7-9** memoised `FieldRow` in `ComponentBody.tsx` and `OEmbedField` to prevent re-renders on sibling edits. Expect stable oembed field behaviour during authoring.
- **cef-7-2** discovered the `hidden` field's `value:` key is not declared in the editor-control YAML but is used at runtime. When authoring the `sectionId` hidden field in your new section, confirm the UI lets you set `value: kitchen-sink-arc-b-section-id` (or similar) — if not, this is a finding for cef-8-5+ and the YAML will miss the key.
- **cef-8-1** classified every field's form verdict; **cef-8-2** (if it ran) repaired some or all non-OK forms. Verify against both deliverables before authoring a specific field.

Read the audit deliverable first. If a form was classified Broken and cef-8-2 did not repair it, skip authoring that field (note the skip in authoring-notes) and proceed with the remainder.

## The No-Fix Discipline

**You MUST NOT fix any React component, PHP file, field-type YAML, or Blade template during this task.**

Every temptation to patch a broken control mid-authoring must be refused. Record the bug in the authoring-notes deliverable's "Bugs surfaced during authoring" section with enough detail that a downstream fix task can scope the work:

- Field handle + field type
- Exact symptom (control missing, validation broken, Save disabled, runtime error in console)
- Suspected source location
- Browser console error text if any
- Screenshot path

Then continue authoring the next field. If a bug blocks the Save action entirely (e.g., the page is unresponsive after adding a particular field type), revert the addition via the editor UI (remove the field) and continue with remaining fields. If the editor is permanently broken by the action, reload the page and re-author from scratch skipping the problem field — record the skip as a blocker.

The ONLY files you create or modify:

- `site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml` — created on disk by the config editor's Save action when you finish authoring
- `main.yaml` (in `site/web/app/plugins/wp-component-editor/configs/content-types/`) — MAY be modified if registering the new section under the main content-type is required to reach it in the admin. Verify the requirement before editing; if the section is reachable via `admin.php?page=wce-config-edit&type=section&path=kitchen-sink-arc-b.yaml` without main-content-type registration, skip this edit. If registration IS required for cef-8-4 to exercise the content-edit flow, mention this in authoring-notes Method section.
- `handoffs/arc-b-authoring-notes.md` — the deliverable
- `handoffs/screenshots/*.png` — per-field or per-bug screenshots
- Task-folder handoff files (`handoffs/generator-result.md`, `handoffs/process-reflection-generator.md`)

Everything else MUST remain byte-identical to HEAD. In particular:
- `kitchen-sink.yaml` (Arc A) — NEVER modify. `git diff kitchen-sink.yaml` at the end must be empty.
- `kitchen-sink.blade.php` — NEVER modify.
- Any field-type YAML under `configs/field-types/` — NEVER modify (cef-8-2 owns that territory).
- Any React component under `src/` — NEVER modify.

The evaluator WILL FAIL this task if any file outside the allowed list is modified or staged.

## How to Work

**Read the authoring-procedure end-to-end before starting.** The procedure specifies the section-create action, the per-field authoring flow, the Save-at-end convention, and the cleanup on failure.

**Default to action.** Begin executing the procedure after reading context.

**Author every field type exercised in the Arc-A kitchen-sink.** Open `kitchen-sink.yaml`, enumerate its field handles (35 fields authored per cef-7-2), use those as the coverage checklist. Your kitchen-sink-arc-b must include each — with the same `type:` and approximately the same `label:`/`handle:` conventions (you may use `ksArcBText` instead of `ksText` to distinguish; the important thing is the type + common-option coverage, not exact label strings).

Exception: If a field type is classified Broken in cef-8-1 AND was not repaired by cef-8-2, skip it and record the skip in "Fields blocked from authoring".

**Save once at the end.** Do not save-and-re-open repeatedly mid-authoring. Populate every authorable field, then click Save once. This mirrors a realistic user workflow and isolates the save-path mutations to one action.

**Populate common-option handles where relevant.** For at least 3 non-structural field types, fill in `showWhen`, `validation`, `adornment`, and `triggersPreviewRefresh` so the saved YAML exercises those keys. Arc A (kitchen-sink.yaml) does not broadly exercise common-options per cef-7-2's findings; Arc B is the opportunity to extend coverage. Note which fields received which common-options in the authoring-notes.

**Record every interaction quirk.** If a form requires an unexpected click pattern (three-step Radix click → snapshot → click), if a save round-trip produces YAML that differs structurally from what the editor UI showed, if the editor's live preview diverges from the saved state — log the quirk with enough detail for cef-8-5+ to scope.

**Read the saved YAML before writing the deliverable.** After Save, `cat site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml`. Confirm it contains every field you authored. Compare structurally to `kitchen-sink.yaml` — note missing sub-keys, shape differences, key ordering differences. The authoring-notes "Structural comparison" section captures this.

**Take screenshots at the right moments.** At minimum:
- `01-empty-section.png` — fresh section-create form
- `02-all-fields-added.png` — after every field-add, before any value population
- `03-fields-populated.png` — after value population, before Save
- `04-save-success.png` — Save notice
- `05-<field>-bug.png` — one per surfaced bug

Numbered, descriptive suffixes. Absolute paths under `handoffs/screenshots/`.

**Close the browser session at the end.** `agent-browser close`. Verify `git status` is clean except the allowed files.

**Search-tool discipline.**

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Use the Grep tool or `rg` directly. `rg -F` for literal metacharacters.

**Write a process reflection.** After authoring, write `handoffs/process-reflection-generator.md` per `handoff/process-reflection.md`. Focus on friction: agent-browser session crashes, stale snapshot refs, React combobox click-then-snapshot misses, Save actions that unexpectedly navigated away. Do not describe what was authored — that belongs in the deliverable.

## Boundaries

You do not run tests or validation checks. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits. You MAY run `git diff`, `git status`, `git log` to verify scope containment and check that only allowed files changed.

You do not spawn sub-agents. You are a leaf-level specialist.

You do not modify any file outside the allowed list.

You do not use `kitchen-sink.yaml` or any other shipped fixture as a save round-trip target. Your save target is the NEW file `kitchen-sink-arc-b.yaml`, which is fine because it is new authorship; Strategy A (create-flow via `action=create`) is the right approach.

## Failure Recovery

The config-editor is not guaranteed to be stable for an unbroken ~35-field authoring session. If the authoring flow crashes mid-session or you hit a blocking bug, recover cleanly before continuing rather than leaving partial state on disk.

**If the browser session crashes before Save**: no file is on disk yet. Reload the admin page, re-open the create-section flow, and re-author from scratch. Take advantage by noting which fields are slower than others and optimising your sequencing.

**If Save succeeded and the session crashes afterward**: `kitchen-sink-arc-b.yaml` now exists on disk with whatever state Save captured. You have two recovery options:

1. **Continue from the saved state**: navigate back to `admin.php?page=wce-config-edit&type=section&path=kitchen-sink-arc-b.yaml` (Strategy-B-like but for the NEW fixture, which is safe since it's not a shipped fixture). Finish authoring any remaining fields, then Save again. Only valid if the saved state is coherent — reload the page and confirm all already-authored fields re-hydrate correctly before deciding.

2. **Delete and start fresh**: `rm site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml`, then re-author from scratch via Strategy A. Run `git status` after the `rm` to confirm the file shows as "deleted (from index)" — the `rm` cleans up state; `git status` should NOT show a modified file, because the file was never committed.

Record the recovery action in the authoring-notes Method section: which option you chose, why, and whether the final saved YAML is a single Save outcome or the result of two Saves.

**If the crash is a config-editor bug (not browser flakiness)**: log it as a B-N finding in the authoring-notes with the symptom, browser console output, screenshot, and suspected source. Continue the authoring session with the remaining fields, skipping the problem field. The bug becomes seed for cef-8-5+.

Do NOT panic-delete `kitchen-sink-arc-b.yaml` without understanding what happened. A deleted-then-abandoned fixture leaves cef-8-4 with no input; a deleted-then-recreated fixture is fine as long as the final state is recorded.

## Output Format

When you finish, return a summary following the generator result handoff format (`handoff/generator-result.md`):

1. **What was implemented** — describe the authoring session: how many field types authored, how many blocked, how many bugs surfaced, how many common-option handles populated. Name the saved file path and confirm Save succeeded.
2. **Files changed** — the new YAML path, main.yaml (if registered), the authoring-notes deliverable, screenshots. Cite `git diff --stat` to confirm only allowed files changed.
3. **Deviations** — whether any field was blocked or any bug surfaced. If the authoring session had to reload due to editor instability, describe.
4. **Lessons applied** — for each prescribed lesson:
   - `fixture-isolation-for-round-trip-tests`: the new YAML was authored fresh; the Arc-A kitchen-sink was not touched.
   - `browser-crash-fallback-via-analysis`: if the editor crashed mid-authoring, describe the fallback used (reload + skip-problem-field, or WP-CLI inspection of storage).
   - `spec-assumed-URL-verification`: the admin URL for create-flow was confirmed before authoring began.

## Recommendations Section — Required

The authoring-notes deliverable MUST include a **Recommendations for cef-8-4 + cef-8-5+** section at the bottom (before Out-of-scope observations):

- Any field whose config-editor authoring path works but whose saved YAML differs structurally from the UI state — flag for cef-8-4's verification
- Any field whose authoring is blocked — flag for cef-8-5+ fix task
- Any interaction quirk that a future cef-8-5+ should factor in
- Whether the saved `kitchen-sink-arc-b.yaml` is structurally equivalent to `kitchen-sink.yaml` (and if not, where they diverge)

This is the formal handoff to cef-8-4 (verification) and any cef-8-5+ fix tasks the human authors via `/create-tasks` after cef-8-3 lands.
