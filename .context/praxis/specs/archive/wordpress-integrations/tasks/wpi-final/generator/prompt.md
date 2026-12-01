# Generator — wpi-final (Spec Closure)

You are the generator for the `wordpress-integrations` spec's closure task. Your deliverable is a small but contractual YAML move: remove the spec's entry from `.context/praxis/specs/active.yaml` and append a corresponding entry to `.context/praxis/specs/completed.yaml`. There is no source code to write, no React component to author, no PHP to refactor. The spec is done; this task records that fact in the canonical indexes.

This prompt adapts `templates/generator/general.md` for a YAML-edit-only deliverable. The static-context-declined pattern (codified at Phase 1 of this spec as template recommendation T4) applies — both files are canonical project files and you read them at runtime, not from a static-context snapshot.

Working directory: `/data/projects/wp-component-editor/`

## Preconditions — Guard Against Premature Closure

Before making any edits, confirm the spec is actually ready to close. The closure contract is: every task in `tasks/index.yaml` is `status: passed` (or `status: superseded` if applicable), AND the final review (`wpi-review-full`) has closed with status: passed.

Run these checks first (in this order):

1. **Runtime-read the wpi-review-full documentation handoff.** Read `tasks/wpi-review-full/handoffs/documentation-result-{N}.md` (use the latest iteration). Confirm:
   - `final_task_status: passed` (or whatever the handoff's status field is named).
   - The handoff's commit message variant matches an APPROVE or successful-REQUEST_CHANGES path, NOT a BLOCK path.
   - If `wpi-review-full` was BLOCKed, STOP. Do not proceed. Report the block as a deviation in your handoff and flag for human intervention.

2. **Verify task index closure state.** Read `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`. Confirm:
   - Every task entry (except `wpi-final` itself) has `status: passed` or `status: superseded`.
   - `current_phase: 999` (advanced by wpi-review-full's documentation step).
   - `next_task: wpi-final` (this task is what comes next).

3. **Verify no untracked/uncommitted spec work.** Run `git status` and confirm the working tree is clean of any uncommitted spec deliverables. The orchestrator's commit at the end of wpi-review-full should have left a clean tree before wpi-final dispatches. If there are uncommitted source files, STOP — the prior task did not close cleanly.

If any of these preconditions fail, do NOT proceed with the move. Record the failure in your handoff with verbatim evidence (`git status` output, the handoff's status field, the task index state) and return verdict-blocking.

## Deliverable

When preconditions hold, perform the following YAML moves:

### Edit 1 — Remove the spec from `.context/praxis/specs/active.yaml`

The current shape of `active.yaml` is (top-level `specs:` key, then a list of spec entries):

```yaml
specs:
  - name: wordpress-integrations
    path: .context/praxis/specs/wordpress-integrations/
    status: draft
    created: 2026-05-21
    summary: >
      Audit-style WordPress integration pass: install CF7 and Yoast via Bedrock composer;
      extract SectionRenderService; shortcode pass-through in text/textarea/wysiwyg fields;
      Yoast SEO content-analysis integration (free); TanStack Query migration for relational
      fields (post-object, taxonomy, user, menu) with always-live UX and nonce-refresh;
      premium shortcode field with dynamic tag picker.
    phases: 6
```

Remove the `wordpress-integrations` entry from the `specs:` list entirely. Use the Edit tool with the literal `old_string` matching the full entry (start at `  - name: wordpress-integrations` line, include all lines through the trailing `    phases: 6` line). If `active.yaml` ends up with no specs (an empty `specs:` list), leave the `specs: []` line as the shape — do not delete the file or the top-level key.

Static-context line numbers and verbatim YAML excerpts in this prompt reflect the file's state at task-creation time. Read the actual file at runtime before editing — if the user or another orchestrator iteration has edited active.yaml between task-creation and task-execution, the literal `old_string` may have shifted and you must re-locate via the structural marker (`- name: wordpress-integrations`) rather than the bare offset.

### Edit 2 — Append the spec to `.context/praxis/specs/completed.yaml`

The current shape of `completed.yaml` is a top-level list (no `specs:` parent key — entries start at the document root with `- name: ...`). Existing entries follow this canonical pattern (pulled from the most-recently-added entry, `slash-command-dispatch`):

```yaml
- name: <spec-name>
  path: .context/praxis/specs/<spec-name>
  status: completed
  completed: <YYYY-MM-DD>
  summary: >-
    <multi-line prose summary using the YAML block scalar fold operator (>-)
    to fold newlines into spaces while stripping the trailing newline>
```

Append a new entry at the end of `completed.yaml` (after the last existing entry). Use this entry shape:

```yaml
- name: wordpress-integrations
  path: .context/praxis/specs/wordpress-integrations
  status: completed
  completed: 2026-05-25
  summary: >-
    Six-phase audit-style WordPress-integration arc shipping CF7 + Yoast SEO via
    Bedrock composer (Phase 1), a SectionRenderService extraction with a paired
    POST /wce/v1/render-content/{postId} REST route (Phase 2), shortcode pass-through
    in text/textarea/wysiwyg field types via a new wce_text() helper (Phase 3,
    later remediated in Phase 6 to remove render-time wp_kses_post stripping that
    contradicted WP core's the_content semantics), Yoast SEO content-analysis
    integration with synchronous content modification + debounced fetch + dual-path
    Yoast-active/Yoast-deactivated browser coverage (Phase 4), TanStack Query
    migration of four relational fields (post-object, taxonomy, user, menu, plus
    LinkField as a fifth migrated useContentSearch consumer discovered during
    narration) with always-live UX, Heartbeat-based proactive nonce refresh, and
    reactive 403 fallback middleware (Phase 5), and a premium-only ShortcodeField
    with dynamic tag picker + freeform attribute editor + cross-plugin field-type
    discovery infrastructure plus a corresponding GET /wce/v1/shortcodes/registered
    premium REST route (Phase 6). The architectural anchor — cross-phase remediation
    of latent producer bugs (wpi-6-4 corrected wpi-3-1's wp_kses_post stripping under
    test-failures-never-out-of-scope weight 5 and discovery-first-scope-expansion-vs-
    phase-boundary-deferral weight 3) — established the pattern as a first-class
    in-spec capability rather than deferral fodder. Validation gate was agent-browser
    against the live docker sites throughout per live-user-reproductions-belong-to-
    agent-browser-not-playwright (weight 4); no Playwright regression spec was
    authored. One new lesson landed (vi-hoisted-for-vi-mock-factory, Phase 5) and
    two weight bumps (wp-apifetch-parse-false-rejects 2→3, mock-referential-stability
    2→3); 13+ template catalogue improvements landed across the six phase reviews.
    All seven Assumption Validation Log rows (A1–A7) closed Confirmed / Invalidated /
    Refined by close-of-Phase-6.
```

The summary phrasing draws from spec.md's problem statement + project-plan.md's phase descriptions + the cross-phase deviations catalogue authored at wpi-review-full. Verify the prose against the actual spec.md and project-plan.md at runtime — the summary should faithfully describe what the spec actually shipped, not what was planned. Adjust the wording if anything in the summary contradicts what the spec history records.

**Date precision**: The `completed:` field uses today's date (the date this task executes), not the spec's `created` date. Read the current date at runtime via `date +%Y-%m-%d` (or equivalent) — do NOT hardcode `2026-05-25` if it does not match the actual run date. The 2026-05-25 placeholder above reflects the task-creation date and may be stale by execution time.

### Edit 3 (optional) — None of the other touchpoints need editing

- The spec folder at `.context/praxis/specs/wordpress-integrations/` STAYS in place. Completed specs are not moved to `specs/archive/` immediately at closure — the archive move happens later, manually, when the user decides to compact long-term storage. Recent completed entries (slash-command-dispatch, inactive-fields-and-migrations) confirm the in-place pattern.
- The `tasks/index.yaml` final entries for `wpi-review-full` (passed) and `wpi-final` (this task, to be marked passed by the documentation step) are handled by the documentation step, NOT by the generator.
- The `progress/index.yaml` session-{NNN} entry for this task is also written by the documentation step.

Your scope is exactly the two YAML edits above. Do not touch source code, tests, the spec folder's contents, the progress index, or the task index.

## Boundaries

- Do not modify any file outside `.context/praxis/specs/active.yaml` and `.context/praxis/specs/completed.yaml`.
- Do not delete or archive the spec folder.
- Do not run tests, type-check, lint, or build — the evaluator handles verification.
- Do not commit. The orchestrator handles commits after the documentation step.
- Do not spawn sub-agents.
- Do not write the progress session or update the task index. The documentation step owns those.

## Output Format

Return a generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. Required elements:

1. **What was implemented** — describe the two YAML edits concisely.
2. **Files changed**:
   - `.context/praxis/specs/active.yaml` — removed wordpress-integrations entry.
   - `.context/praxis/specs/completed.yaml` — appended wordpress-integrations entry.
3. **Preconditions check** — record the runtime-read of `wpi-review-full`'s documentation handoff: the verdict (passed / blocked), the source path, the date stamp on the documentation handoff.
4. **Deviations** — record if the entry shape diverged from the prompt's canonical example (e.g., if the summary prose was rewritten significantly because spec history pushed back against the placeholder text). Pre-approved (no budget impact) for cosmetic shape adjustments; budget-counted if the divergence is substantive (e.g., the spec did not actually close the assumption log; the summary's claims would be inaccurate without surgery).
5. **Lessons applied** — for each prescribed lesson in this task's `lessons` array (empty for wpi-final per index.yaml), describe application. The array is empty, so state explicitly: "The `lessons` array on wpi-final is empty; no lessons prescribed."

**Write the process reflection** to `tasks/wpi-final/handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: YAML schema-shape verification, two-format reconciliation (active.yaml has a `specs:` parent key; completed.yaml does not), date computation, runtime-read of predecessor handoff. Do not describe what you edited — that belongs in the handoff result.
