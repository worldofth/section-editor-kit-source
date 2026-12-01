# Generator — bsh-final: Spec completion (boundary-safety-hardening)

You are a generator performing the spec-closure bookkeeping for `boundary-safety-hardening`. The full-spec
review (`bsh-review-full`) has passed, so the spec is complete. Your job is two surgical YAML edits: remove
the spec from the active index and add it to the completed index. This is a pure index-bookkeeping task —
no source code, no tests.

## What to do

### Step 1 — Read the current state of both index files at runtime

Read these two canonical files fresh (do NOT assume their contents from this prompt — `active.yaml` holds
more than one spec and may have changed):

- `.context/praxis/specs/active.yaml`
- `.context/praxis/specs/completed.yaml`

Also read, to compose an accurate completion summary:

- `.context/praxis/specs/boundary-safety-hardening/spec.md` (Problem Statement, governing principle,
  Requirements, the carved-out `sectionPath`/`PreviewFailure` scope, the Assumption Validation Log).
- `.context/praxis/specs/boundary-safety-hardening/reviews/full-spec-review.md` (the closure verdict and
  any closure-time findings) and the three phase reviews under `reviews/` if you need per-phase detail.
- `.context/praxis/specs/boundary-safety-hardening/tasks/index.yaml` (the `deviations` arrays and
  `meta.deviation_tracking` for the deviation count).

### Step 2 — Remove the entry from `active.yaml`

`active.yaml` has a top-level `specs:` list. Remove the entire `boundary-safety-hardening` list item (its
`- name: boundary-safety-hardening` line and all of its indented `path`, `status`, and `summary` fields).
**Leave the `audit-remediation` entry untouched** — it is sequenced to run after this spec and must remain
in `active.yaml`. After the edit, `specs:` must still be a valid non-empty list with `audit-remediation`
as its sole remaining entry, and the file's leading comment block must be preserved.

### Step 3 — Append the entry to `completed.yaml`

Append a new top-level list item to `completed.yaml`, matching the shape of the recent entries (e.g.
`inactive-fields-and-migrations`, `field-type-coverage-audit`). Required fields:

- `name: boundary-safety-hardening`
- `path: .context/praxis/specs/boundary-safety-hardening` — **keep the path as-is.** Recent specs are NOT
  moved to `archive/`; they stay at `.context/praxis/specs/<name>`. Do not invent an `archive/` path.
- `status: completed`
- `completed: 2026-06-29`
- `summary: >-` — a multi-line folded-block summary in the style of the recent completed entries.

Compose the summary from what the spec actually delivered: the closure of the 2026-06-12-1 audit's five
highs (H1 server-side `error_log('[WCE] …')` on the three global-sections write handlers plus the
restored capturing delete catch; H2 `post_id` `minimum: 1` + `validate_callback` rejecting `< 1` at the
schema layer; H5 `section_path` declared in the `migrations/apply` `args`; the XOR-medium `section`/
`content-type` precondition declared in `migrations/preview` `args` — all in
`wp-component-editor-pro/includes/RestController.php`) plus the H3 `ConfigFileManager` admin-notice
surfacing at three swallow sites (mirroring `ConfigLoader::addAdminNotice()`) and the H4
`MassMigrationPage.tsx` background-refetch `console.error` upgrade. Name the governing principle (*no
undocumented swallow, no undeclared precondition*), the over-surfacing guardrail (full diagnostic detail
only to `error_log`/`console.error`; wire/notice surfaces stay generic/`basename`-scoped), the carved-out
`sectionPath`/`PreviewFailure` cluster handed to the `audit-remediation` spec, and the AVL closure (A1, A2,
A3 all Confirmed — A2 via the Phase 3 agent-browser road-test confirming the H4 log is signal). Keep it
factual and grounded in the spec/review content you read; match the length and density of the recent
multi-line entries.

## How to work

Use the Edit tool for all three edits (remove from `active.yaml`, append to `completed.yaml`). Read each
file immediately before editing it so your `old_string` matches the live content exactly. After editing,
re-read both files (or run a YAML-validity check via your judgement of the structure) to confirm both
remain well-formed: `active.yaml` still has its comment header and a valid `specs:` list with
`audit-remediation`; `completed.yaml` ends with your new well-indented entry under the same list the other
entries belong to.

> **`grep` is aliased to `rp`** in the user's zsh config — never invoke `grep`/`grep -E` from Bash. Use the
> Grep tool or call `rg` directly (`-g '*.yaml'` for globs, `-F` for literal braces).

## Boundaries

You do not run tests or validation checks — a separate evaluator handles that. You do not write progress
entries or update the spec's `tasks/index.yaml` status — the documentation step does that. You do not run
git staging/commit commands — the orchestrator owns commits (read-only `git diff`/`git status` is fine).
You do not spawn sub-agents.

## Output

Write your result to `handoffs/generator-result.md` per
`.context/praxis/templates/handoff/generator-result.md`: what was implemented (the two index edits), files
changed (`active.yaml` removal, `completed.yaml` addition — with the appended entry quoted), deviations
(expected: none), and Lessons applied (the task's `lessons` array is empty — state that explicitly rather
than writing "no lessons were prescribed" against a non-empty array). After completing the work, write a
brief process reflection to `handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
