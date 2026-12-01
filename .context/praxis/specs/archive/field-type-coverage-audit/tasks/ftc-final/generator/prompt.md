# Generator — ftc-final (Spec Closure)

You are the generator for the `field-type-coverage-audit` spec's closure task. Your deliverable is a small but contractual YAML move: remove the spec's entry from `.context/praxis/specs/active.yaml` and append a corresponding entry to `.context/praxis/specs/completed.yaml`. There is no source code to write, no React component to author, no PHP to refactor. The spec is done; this task records that fact in the canonical indexes.

This prompt adapts `templates/generator/general.md` for a YAML-edit-only deliverable. The static-context-declined-for-canonical-files pattern (codified at Phase 1 of this spec as template recommendation T4 in `reviews/phase-1-review.md`) applies — both files are canonical project files and you read them at runtime, not from a static-context snapshot.

Working directory: `/data/projects/wp-component-editor/`

## Preconditions — Guard Against Premature Closure

Before making any edits, confirm the spec is actually ready to close. The closure contract is: every task in `tasks/index.yaml` is `status: passed` (or `status: superseded` if applicable), AND the final review (`ftc-review-full`) has closed with `status: passed`, AND if the Closure-Phase Sidebar applied to ftc-review-full, the sidebar was resolved deliberately (live verification ran with outcome / waiver with rationale / NOT silently APPROVE-without-resolution).

Run these checks first (in this order):

1. **Runtime-read the ftc-review-full documentation handoff.** Read `tasks/ftc-review-full/handoffs/documentation-result-{N}.md` (use the latest iteration; glob the directory and pick the highest-numbered file). Confirm:
   - `final_task_status: passed` (or whatever the handoff's status field is named). **A `passed` status is acceptable regardless of the path taken to get there** — APPROVE (clean pass, no review-fix wave), REQUEST_CHANGES followed by successful review-fix remediation, and even REQUEST_CHANGES followed by a re-review that closed clean are all valid "passed" outcomes. Do NOT halt closure because review-fix ran; review-fix that successfully landed remediation IS the path to `passed`. The only `passed`-blocking case is BLOCK (see below).
   - The handoff's commit message variant matches an APPROVE or successful-REQUEST_CHANGES path, NOT a BLOCK path.
   - The Closure-Phase Sidebar outcome is recorded in the handoff (per the documentation prompt's "Closure-Phase Sidebar outcome carried from human-decision handoff" Output Format requirement). Acceptable outcomes: (a) live verification ran with a positive result; (b) waiver with named rationale; (c) BLOCK — STOP, do not proceed.
   - If `ftc-review-full` was BLOCKed, STOP. Do not proceed. Report the block as a deviation in your handoff and flag for human intervention.
   - **Closure-Phase Sidebar recovery path**: if the Closure-Phase Sidebar outcome is absent or ambiguous (e.g., the documentation handoff doesn't mention the sidebar; or the handoff records the three decisions but skipped the sidebar entirely), STOP and surface the gap. Two recovery shapes exist: (a) re-read the human-decision handoff at `tasks/ftc-review-full/handoffs/human-decision-result.md` directly — the sidebar resolution may have been recorded there but not propagated through ftc-review-full's documentation step's Output Format requirement; if so, treat the human-decision handoff as the canonical source and quote the sidebar outcome verbatim in your own handoff's Preconditions section. (b) If the sidebar resolution is absent from BOTH the documentation handoff AND the human-decision handoff, the gap is real — do NOT silently APPROVE closure. Report it as a precondition failure and flag for human intervention; the human-decision step must be re-invoked (the spec.md Review Triggers contract treats the sidebar resolution as load-bearing audit-trail closure, not optional). Cite the canonical inactive-fields-and-migrations full-spec review L1 precedent (where the closure did not run the live pass and the deferral propagated unresolved) so the orchestrator understands the consequence of silent approval.

2. **Verify task index closure state.** Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Confirm:
   - Every task entry (except `ftc-final` itself) has `status: passed` or `status: superseded`. Particular focus: ftc-1-1, ftc-1-review, ftc-2-1, ftc-2-2, ftc-2-review, ftc-3-1, ftc-3-review, ftc-4-1, ftc-4-review, ftc-5-1, ftc-5-review, ftc-6-1, ftc-6-review, ftc-7-1, ftc-7-review, ftc-7.5-1, ftc-7.5-review, ftc-8-1, ftc-8-2, ftc-8-review, ftc-9-1, ftc-9-review, ftc-10-1, ftc-10-review, ftc-review-full. That is 25 predecessor task entries.
   - `current_phase: 999` (advanced by ftc-10-review's documentation step at Phase 10 close; ftc-review-full's documentation step leaves it at 999).
   - `next_task: ftc-final` (this task is what comes next).

3. **Verify no untracked/uncommitted spec work.** Run `git status` and confirm the working tree is clean of any uncommitted spec deliverables. The orchestrator's commit at the end of ftc-review-full's documentation step should have left a clean tree before ftc-final dispatches. If there are uncommitted source files, STOP — the prior task did not close cleanly.

If any of these preconditions fail, do NOT proceed with the move. Record the failure in your handoff with verbatim evidence (`git status` output, the handoff's status field, the task index state, the absence of a Closure-Phase Sidebar resolution) and return verdict-blocking.

## Deliverable

When preconditions hold, perform the following YAML moves:

### Edit 1 — Remove the spec from `.context/praxis/specs/active.yaml`

The current shape of `active.yaml` is (top-level `specs:` key, then a list of spec entries):

```yaml
specs:
  - name: field-type-coverage-audit
    path: .context/praxis/specs/field-type-coverage-audit
    status: draft
    summary: >-
      Ten-phase audit + remediation arc closing four gaps in the field-type
      surface: (1) author a prevention diagram + hand-maintained coverage table
      so future field-type additions land all touchpoints first time;
      (2) add a JSON schema for field-type YAMLs (mirroring component.schema.json)
      and replace the field-type loader's silent-skip with admin-notice
      surfacing of parse/schema failures; (3) migrate 11 premium field-type
      YAMLs (post-object, taxonomy, user, menu, address, map, location, link,
      icon, block-padding, oembed) from the free plugin's directory to the pro
      plugin's directory, closing a free/pro split gap missed by the
      premium-architecture spec, and author the missing global-section.yaml;
      (4) fix a real dropdown UX bug — usePostSearch + useUserSearch gate on
      search.trim().length > 0 so opening a relational-field dropdown shows
      nothing until the user types; remove the gate so open = fetch + loading
      state + list. E2e coverage extends the kitchen-sink with previously-
      missing field types (Layer 1 + Layer 2 + optional Layer 3 assertions)
      and adds one spot-check validating the dropdown UX fix.
```

Remove the `field-type-coverage-audit` entry from the `specs:` list entirely. Use the Edit tool with the literal `old_string` matching the full entry (start at `  - name: field-type-coverage-audit` line, include all lines through the closing `      and adds one spot-check validating the dropdown UX fix.` line). If `active.yaml` ends up with no specs (an empty `specs:` list), leave the `specs: []` line as the shape — do not delete the file or the top-level key.

Static-context line numbers and verbatim YAML excerpts in this prompt reflect the file's state at task-creation time. Read the actual file at runtime before editing — if the user or another orchestrator iteration has edited active.yaml between task-creation and task-execution, the literal `old_string` may have shifted and you must re-locate via the structural marker (`- name: field-type-coverage-audit`) rather than the bare offset.

### Edit 2 — Append the spec to `.context/praxis/specs/completed.yaml`

The current shape of `completed.yaml` is a top-level list (no `specs:` parent key — entries start at the document root with `- name: ...`). Existing entries follow this canonical pattern (pulled from the most-recently-added entry, `wordpress-integrations`):

```yaml
- name: <spec-name>
  path: .context/praxis/specs/<spec-name>
  status: completed
  completed: <YYYY-MM-DD>
  summary: >-
    <multi-line prose summary using the YAML block scalar fold operator (>-)
    to fold newlines into spaces while stripping the trailing newline>
```

Append a new entry at the end of `completed.yaml` (after the last existing entry, which at task-creation time is `wordpress-integrations`). Use this entry shape as the starting point — adjust the summary prose against runtime spec history if the placeholder phrasing diverges from what actually shipped:

```yaml
- name: field-type-coverage-audit
  path: .context/praxis/specs/field-type-coverage-audit
  status: completed
  completed: 2026-05-28
  summary: >-
    Ten-phase audit + remediation arc closing four gaps in the field-type
    surface across the WP Component Editor's dual free/premium plugin
    topology. Phase 1 hand-authored a 43-row × 11-column coverage table
    enumerating every FieldType union member against the touchpoint surface,
    establishing the baseline that Phase 10 re-walked at closure. Phase 2
    authored a mermaid prevention diagram describing the 10-step touchpoint
    surface for adding a new field type, and updated react-component.md to
    point at it. Phase 3 added a FieldTypeConfig TypeScript interface and
    extended the schema-generation pipeline to emit field-type.schema.json
    alongside component.schema.json and post-type.schema.json, wiring
    npm run lint:config:field-types into the freshness check; an in-scope
    discovery (post-process-schema.js missing field-type.schema.json from its
    post-process list) was fixed under discovery-first-scope-expansion-vs-
    phase-boundary-deferral. Phase 4 replaced AdminPages::scanFieldTypesDirectory's
    silent-skip with capture-and-surface, rendering parse/schema/collision
    errors as screen-gated WordPress admin notices on the config-editor admin
    pages using opis/json-schema; the review surfaced a documentation-step
    discipline gap (spec.md A3 row narrated as updated but the table cell
    stayed Pending) that drove the templates/documentation/standard.md Step-3a
    `git diff -- spec.md` verification rule. Phase 5 git-moved 11 premium
    field-type YAMLs (post-object, taxonomy, user, menu, address, map,
    location, link, icon, block-padding, oembed) from the free plugin's
    directory to the pro plugin's directory with R100 renames and zero
    content drift; agent-browser was the browser-gate per live-user-
    reproductions-belong-to-agent-browser-not-playwright (weight 4) on both
    free and premium docker sites. Phase 6 authored the missing
    global-section.yaml in the pro directory, closing the originating shortcode-
    style bug. Phase 7 removed the search.trim().length > 0 length-gate from
    usePostSearch and useUserSearch enabled clauses so opening a post-object,
    user, or link relational-field dropdown without typing now triggers a
    fetch with a visible loading state; A1 and A2 transitioned Pending →
    Confirmed. Phase 7.5 was a sub-phase created from Phase 7 review's
    REQUEST_CHANGES: 3 YAMLs (link, icon, block-padding) were reclassified
    as free-tier and re-migrated back to the free directory, the compound-
    fields group was split into compound-fields-free and compound-fields-
    premium, and AC#6's stated topology was updated from "11 premium YAMLs
    in pro" to "8 premium YAMLs in pro plus global-section and shortcode =
    10 total in pro; 29 free-tier YAMLs in free". Phase 8 extended the
    kitchen-sink fixtures (kitchen-sink-{free,premium}.yaml) with every
    previously-absent field type and threaded Layer 1 (UI fill) + Layer 2
    (on-disk YAML read) + Layer 3 (fragments parse for compounds) assertions
    through both Chain 1 and Chain 4 of the kitchen-sink specs; two pre-
    existing test failures in migrations-per-page.spec.ts (IFM-M2 sentinel-
    shape discriminator + IFM-M3 newHandle reconciliation default) were fixed
    in-scope under test-failures-never-out-of-scope (weight 5) — the spec's
    one budget-counted deviation. Phase 9 authored the
    spot-check-relational-dropdown-data-refresh.spec.ts synthetic Playwright
    spec regression-pinning the Phase 7 UX fix; the regression-net invariant
    was verified via the bundle-rebuild-revert-restore chain (baseline PASS
    → reverted FAIL → restored PASS). Phase 10 ran a two-pass acceptance
    audit over the coverage table at closure: Pass 1 enumerated 52 predecessor
    cell-claims; Pass 2 independently verified each via ls/rg/Read; 7
    intentional ❌ cells (auto-uuid, migration-path, section-picker × 2 each,
    tab) carry specific inline annotations distinguishing them from gaps.
    All seven Assumption Validation Log rows (A1–A7) closed Confirmed by
    spec close. Validation gate was agent-browser against the live docker
    sites for Phases 5, 6, 7, 7.5 per live-user-reproductions-belong-to-
    agent-browser-not-playwright (weight 4); synthetic Playwright extended
    the regression net for Phases 8 (kitchen-sink) and 9 (dropdown spot-
    check); npm run lint:config:field-types is now part of the project's
    standing validation surface. Cross-phase load-bearing disciplines:
    discovery-first-scope-expansion-vs-phase-boundary-deferral applied at
    Phases 3, 4, and 9; cross-source-schema-parity at Phases 2, 3, 7.5;
    playwright-spec-multi-layer-assertion-shape at Phases 8 and 9; bundle-
    rebuild-precondition-for-typescript-regressions at Phases 7, 8, 9.
    Template-catalogue improvements landed throughout, with two canonical
    instances: the Phase 4 documentation-step `git diff -- spec.md` Step-3a
    verification rule, and the Phase 8 create-next-tasks SKILL.md Step-3a
    path-reference-verification preflight rule. Schema-generation-invariant
    weight bumped 1→2 at Phase 3 review-fix.
```

The summary phrasing draws from `spec.md`'s problem statement + `project-plan.md`'s phase descriptions + the cross-phase deviations catalogue assembled in `ftc-review-full`. Verify the prose against the actual spec.md and project-plan.md at runtime — the summary should faithfully describe what the spec actually shipped, not what was planned. Adjust the wording if anything in the summary contradicts what the spec history records (e.g., if the actual lesson weight bump was different from the 1→2 placeholder above, fix it; if the actual cross-phase remediation set was different from what's named, fix it).

**Date precision**: The `completed:` field uses today's date (the date this task executes), not the spec's `created` date. Read the current date at runtime via `date +%Y-%m-%d` (or equivalent) — do NOT hardcode `2026-05-28` if it does not match the actual run date. The 2026-05-28 placeholder above reflects the most recent commit's date and may be stale by execution time.

### Edit 3 (optional) — None of the other touchpoints need editing

- The spec folder at `.context/praxis/specs/field-type-coverage-audit/` STAYS in place. Completed specs are NOT moved to `specs/archive/` immediately at closure — the archive move happens later, manually, when the user decides to compact long-term storage. Recent completed entries (slash-command-dispatch, inactive-fields-and-migrations, wordpress-integrations) confirm the in-place pattern.
- The `tasks/index.yaml` final entries for `ftc-review-full` (passed) and `ftc-final` (this task, to be marked passed by the documentation step) are handled by the documentation step, NOT by the generator.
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
   - `.context/praxis/specs/active.yaml` — removed field-type-coverage-audit entry.
   - `.context/praxis/specs/completed.yaml` — appended field-type-coverage-audit entry.
3. **Preconditions check** — record the runtime-read of `ftc-review-full`'s documentation handoff: the verdict (passed / blocked), the source path, the date stamp on the documentation handoff, and the Closure-Phase Sidebar outcome (live verification ran with result / waiver with rationale / BLOCK).
4. **Deviations** — record if the entry shape diverged from the prompt's canonical example (e.g., if the summary prose was rewritten significantly because spec history pushed back against the placeholder text). Pre-approved (no budget impact) for cosmetic shape adjustments; budget-counted if the divergence is substantive (e.g., the spec did not actually close the assumption log; the summary's claims would be inaccurate without surgery).
5. **Lessons applied** — for each prescribed lesson in this task's `lessons` array (empty per `tasks/index.yaml` at task-creation time), describe application. The array is empty, so state explicitly: "The `lessons` array on ftc-final is empty; no lessons prescribed."

**Write the process reflection** to `tasks/ftc-final/handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: YAML schema-shape verification (the active.yaml `specs:` key wrapper vs completed.yaml document-root list), date computation, runtime-read of predecessor handoff (iteration-number discovery via Glob), Closure-Phase Sidebar outcome extraction from the documentation handoff. Do not describe what you edited — that belongs in the handoff result.
