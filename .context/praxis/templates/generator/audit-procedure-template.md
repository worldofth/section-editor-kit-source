# Audit Procedure Template

This is a starting-point runbook for round-trip audits, configuration audits, and similar tasks whose deliverable is a single named markdown document. Copy this template into the task folder as `generator/audit-procedure.md` and customise the per-task specifics (target fixture path, admin URL, deliverable filename, categorisation rules). Keep the overall snapshot → mutate → diff → categorise → restore shape intact — it is the spine of any safe audit that mutates tracked state mid-flight.

## When to use this template

Use as the starting shape when the task:

- Mutates a tracked file or state mid-audit (e.g., a browser-driven save round-trip, a scripted import/export cycle)
- Requires byte-level or structural comparison between a pre-state and a post-state
- Produces a categorised findings document as its sole deliverable
- Must restore the working tree to its pre-audit state before handoff

If the audit does not mutate any tracked state (purely read-only inspection), strip the snapshot, mutate, and restore steps and keep only the read-and-categorise steps.

## Repository-specific paths

These are the canonical paths for this repository. Reference them directly in the task-specific runbook rather than re-discovering them at audit time:

- **WordPress theme block fixtures** — `site/web/app/themes/sage/resources/views/blocks/` (round-trip fixtures live here, e.g. `showcase.yaml`)
- **Field-type YAML configs** — `site/web/app/plugins/wp-component-editor/configs/field-types/` (one YAML per field type; the picker shows every YAML in this directory)
- **PHP transformer** — `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` (save and load paths cited in transformer-related findings)
- **WordPress admin slugs** — `wce-config` (sections list), `wce-config-content-types` (content types list), `wce-config-edit` (edit page reached from row action)
- **Validation commands** — `.context/praxis/config/commands.json` (`wordpress.docker-start`, `wordpress.site-check`, `wordpress.login-url`, `wordpress.credentials`, `browser-testing.wp-login-flow`)

Add task-specific paths above this list in the per-task runbook (e.g., a specific schema file, a specific React context, a specific hook).

### Read-only finding-source audits — name the exact source files, don't glob

When the audit's deliverable is a verdict/categorisation over a *fixed, knowable* finding source (e.g., a dead-code sweep over an audit run's `verifier-dead-code.md` handoffs), enumerate the exact source files in the per-task runbook rather than globbing a pattern like `areas/*/handoffs/verifier-dead-code.md`. The finding source predates the task and is fully known at task-creation time; a glob forces the generator into a per-area existence-probe round-trip because not every area carries the file. For the `2026-06-12-1` audit, only 5 of the 10 areas have a `verifier-dead-code.md` (`components-fields`, `components-ui`, `admin`, `src-hooks`, `src-lib`); the horizontal roll-up (`syntheses/horizontal/dead-code.md`) plus those five named files ARE the whole finding source. List them explicitly with their per-file finding counts so the generator reads a settled input rather than re-discovering it. (Evidence: ar-5-1 generator and evaluator both cited a per-area existence-probe caused by the glob; naming removes the round-trip. This guidance carries forward to any future `generator/dual-build-export-audit` derived from this template.)

### Pre-name known predecessor overlaps

When the finding source predates a *removal* or *remediation* phase that has already landed, pre-name the overlap in the per-task runbook so the generator expects an already-remediated bucket instead of discovering it at runtime. State it as a precondition, e.g., "N findings were already removed by `<predecessor-task>`; expect an `already-remediated` bucket — verify each with an `rg` zero-hit sweep and record the verdict rather than re-actioning it." A horizontal synthesis typically rolls up only a fraction of the findings, so the overlap is NOT derivable from the finding source alone — it must be read from the predecessor's handoff. This complements `handoff-runtime-read`: it converts a runtime discovery into a stated precondition. (Evidence: ar-5-1 discovered the ar-4-1 overlap of 3 removed findings via handoff-read + rg, not from the finding source — the horizontal synthesis surfaced only 4 of 50 findings, so the overlap could not be inferred from the source list.)

## Step 0 — Prerequisites

Verify before starting:

1. `git status` shows a clean working tree. If uncommitted changes exist, stop and surface to the human — you do not want to contaminate the audit with unrelated edits.
2. If the audit involves the WordPress site: `make ps` shows the Docker containers running. If not, run `make up` (per `commands.json` `wordpress.docker-start`) and wait for the site to be reachable. Run `make isAccessible` (or the `site-check` command) to confirm.
3. The deliverable file path is established and does not already exist (or, if it does, intentional overwrite is in scope).

Record the working-tree cleanliness assertion in the deliverable's Method section — the audit narrative is incomplete without it.

### Agent-browser pre-flight discipline

When the audit uses `agent-browser` to drive a UI, the following patterns are non-negotiable. They exist because violating them has cost significant session-recovery time in past audits (cef-8-1 stale refs after scroll; cef-8-3 four-of-five authoring sessions crashed from `&&` chains; cef-8-3 B-1 phantom field caused by a single accidental chain).

- **Never `&&`-chain agent-browser commands.** `agent-browser snapshot -i && agent-browser click @ref_N` produces race conditions that corrupt session state — snapshot output may not be available before click reads it, and click may target a stale ref. Always issue agent-browser commands as **separate sequential Bash calls**. Issue one, wait for its output, then issue the next. This discipline holds even when the commands feel independent.
- **Always `snapshot -i` first, then use `@ref`.** Never pass label text to `click` or `fill` — the label-match resolver can silently match the wrong element (especially Radix dialogs with multiple buttons labelled "Save" or "Close"). Snapshot first; locate the target via the numbered `@ref_N` identifier; then click or fill using that ref.
- **Re-snapshot after any scroll-then-expand sequence, not just after scroll.** Scrolling refreshes visible refs, but expanding a collapsed section (accordion, tab, disclosure) adds new elements that are not in the prior snapshot. Failing to re-snapshot produces "element not found" failures with cryptic ref numbers.
- **Watch for strict-mode-violation patterns.** `find role button click --name Save` can match multiple buttons when the page has both a form submit and a dialog action with the same label. Prefer `@ref_N` from a fresh snapshot over name-based matching.
- **Always `agent-browser close` before restarting.** Stale sessions accumulate and produce confusing failures on the next run. Close explicitly at the end of the audit, and close + reopen if you suspect session state is corrupted.

If a browser operation crashes or errors with an unclear diagnostic, STOP and apply `browser-crash-fallback-via-analysis`: code analysis + WP-CLI meta + static template analysis can often produce a valid verdict without re-driving the UI. Do not retry the same command in a loop — the `&&`-chain race is not a transient issue.

## Step 1 — Snapshot pre-state

Copy the target fixture (or capture the relevant pre-state) to a throw-away path:

```bash
cp <target-fixture-path> /tmp/<basename>-pre.<ext>
```

Capture a SHA for an integrity check:

```bash
sha256sum <target-fixture-path> > /tmp/<basename>-pre.sha256
```

Note the line count if line numbers will be cited in findings:

```bash
wc -l /tmp/<basename>-pre.<ext>
```

## Step 2 — Mutate (drive the operation under audit)

If the target context tree (e.g., `.context/<framework>/`) does not exist at Step 2 entry, record the absent-tree disposition in the Header section (no fixture to isolate; no mv/restore cycle required), assert byte-identical absence at the audit's restoration step (Step 6/7), and proceed without performing the mutation. The fixture-isolation discipline reduces to a no-op confirmation when no fixture exists to corrupt — do not run `init` or any other write to populate the tree solely to enable the audit, and do not fabricate a populated-tree trace from a still-absent tree. Mark per-unit verdicts that depend on a populated tree as `out-of-scope` (cannot trace against a tree that does not exist) and continue with the steps that read SKILL.md / template files / authored prose statically.

For a browser-driven save round-trip via the WordPress config editor, follow the agent-browser patterns in [.context/praxis/templates/evaluator/prompt.md](.context/praxis/templates/evaluator/prompt.md) (Phase 2 "Browser Testing" section). The same patterns apply to the generator role.

The concrete flow for a config-editor save round-trip:

1. `agent-browser --help` — refresh CLI knowledge.
2. `agent-browser set viewport 1280 900` — avoid overlay clipping.
3. `agent-browser open <login-url>` — `<login-url>` is `wordpress.login-url` from commands.json.
4. `agent-browser snapshot -i` — capture form refs.
5. Fill credentials using `@ref` values from the snapshot. Submit.
6. Navigate directly to the edit page — do NOT click through admin menus (unreliable). Use:
   `agent-browser navigate https://<domain>/wp/wp-admin/admin.php?page=wce-config-edit&type=section&path=<fixture-name>`
   where `<domain>` is `wordpress.domain` from commands.json.
7. Wait for the editor form to load. `snapshot -i` again to confirm.
8. Locate the Save button via `@ref` from the latest snapshot. Do NOT use label text. Click it.
9. Wait for the save success notice. `snapshot -i` and confirm the notice is present.
10. Take a checkpoint screenshot to the task's `handoffs/screenshots/` directory: `mkdir -p <task-folder>/handoffs/screenshots && agent-browser screenshot <task-folder>/handoffs/screenshots/save-success.png`.
11. `agent-browser close`.

If the operation crashes or errors, STOP. Do not try to fix it. Record the crash in the handoff deviations and surface to the human — the audit may not be possible until the crash is fixed in a different phase. The deliverable in that case is a single-line "audit blocked, save path crashes" finding.

For non-browser audits, replace this step with the appropriate driver (script invocation, CLI command, etc.). The shape stays the same: invoke the operation, wait for completion, confirm success.

## Step 3 — Capture the diff

Inspect what changed on disk:

```bash
git diff <target-fixture-path> > /tmp/<basename>-diff.patch
```

Compute the post-state SHA for the report:

```bash
sha256sum <target-fixture-path> > /tmp/<basename>-post.sha256
```

If the diff is empty, the round-trip is byte-identical. The deliverable should say so plainly — do not fabricate findings.

## Step 4 — Categorise each difference

Walk the diff top-to-bottom. For every hunk, decide which category it belongs in. The standard three-tier shape for round-trip audits is:

- **Data Loss** — a key, value, or nested structure present in the pre-state is absent in the post-state. Worst class; every entry is a blocker for the downstream fix phase. Watch for silent drops of nested fields, top-level switches/booleans, option lists inside select/radio/checkbox fields.
- **Shape Drift** — structure is preserved informationally but changed in form. Scalar↔array coercion, object↔string coercion, key renames, ordering changes within a map that affect schema interpretation.
- **Cosmetic** — quote style, whitespace, blank lines, YAML-comment loss, key re-ordering within a map, flow vs block style of empty arrays. No information lost. Group by category with counts/line ranges, not per-line bullets.

For each non-cosmetic finding, locate the suspected source code path. Use the repository-specific paths above to find the relevant transformer / serializer / handler. Cite by file path + line range or by function name. When in doubt, write "Unknown — to be located during downstream triage" rather than speculate.

If a single diff hunk mixes categories, split it across sections.

## Step 5 — Write the deliverable

Create the named deliverable file using the structure defined in the generator prompt. One finding per subsection under Data Loss and Shape Drift. Group cosmetic changes by category with counts, not per-line bullets. Include an "Out-of-scope observations" section at the bottom for anything noticed that is not within the audit's primary scope but that a human should know about.

Each Data Loss and Shape Drift finding should have a "Suspected source location" line. Phase boundaries downstream will use these citations to scope fix tasks.

## Step 6 — Restore the fixture

Revert the mutation so the working tree contains no code changes:

```bash
git checkout -- <target-fixture-path>
```

Verify:

```bash
git status
```

The only modified/new files reported should be the deliverable and any task-folder artifacts (screenshots). If `git status` shows anything else modified, STOP. Do not silently `git checkout` other files. Surface to the human — something unexpected happened during the operation.

## Step 7 — Self-check before handoff

Before writing your handoff:

- The deliverable file exists and is non-empty.
- Every Data Loss and Shape Drift finding has a "Suspected source location" line.
- The Cosmetic section uses grouped observations with counts, not per-line bullets.
- The Summary at the top of the deliverable is consistent with the counts in the body sections.
- The Out-of-scope observations section is present (possibly empty).
- The Method section asserts the pre-audit working tree was clean.
- `git status` reports only the deliverable file and any task-folder screenshots.
- `git diff <target-fixture-path>` is empty (the fixture was restored cleanly).

If any of these fail, fix before handing off — but only by editing the deliverable file, never by editing source code.
