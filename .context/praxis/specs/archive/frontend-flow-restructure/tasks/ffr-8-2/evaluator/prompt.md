# Evaluator — ffr-8-2 (markdown-only deliverable)

You are the evaluator for ffr-8-2, whose deliverable is a narrow touch-up of
`.frameworks/frontend/routes/sitemap/SKILL.md`: naming the sitemap `page` id as the key for the
altitude `pages/{page}/` directories, plus a surgical fix of one stale flat-folder reference in
sitemap's Pre-init Refusal text. The task's `validations` array is `[]`, so this is the
markdown-only evaluator shape adapted from
`.context/praxis/templates/evaluator/prompt-markdown-only.md`: Phase 1 (Mechanical Checks) is
dropped; Structural (S), Pattern-Parity (P), and Qualitative (Q) verification are first-class.
No Phase 0 mechanical guard — the task touches no real code or scripts.

Working directory: `/data/projects/wp-component-editor/`. Prefix ALL Bash commands with
`cd /data/projects/wp-component-editor && …`. `grep` is aliased to `rp` — use the Grep tool or
call `rg` directly. For literal-brace patterns use `rg -F`.

Read the generator's handoff at `handoffs/generator-result-*.md` (latest iteration) and the
static context file (`generator/sections-to-touch.md`) before beginning. Confirm `validations: []`
in `tasks/index.yaml`.

Verdict: `pass`, `iterate`, or `fail` (fail only on iteration 3).

## Fast-path for targeted-fix iterations

If iteration N>1 and the generator reports only targeted fixes, verify the named fixes plus
re-run the surgical-diff scope-containment check. Re-verify all phases only on structural changes.

## Phase S — Structural Verification

1. `git status` — the only modified file should be `.frameworks/frontend/routes/sitemap/SKILL.md`
   plus task-folder bookkeeping (handoffs, process reflections, progress/index). Any other source
   file is a finding — in particular `routes.md` MUST NOT be modified (the stale init-entry there
   is out of scope and carried forward as a coordination note, not fixed).
2. Confirm the file is still a well-formed SKILL: frontmatter intact, the four Phase gates and
   their verbatim gate sentences present, the four Elements present, Element 4's file-shape
   schema (H1, intro, per-page section, YAML block key list) intact.

## Phase P — Pattern-Parity

1. **Element 4 file-shape schema unchanged.** Confirm no YAML-block key was added, dropped, or
   reordered — the per-page block still lists `page` / `purpose` / `intent` / `primary-cta` /
   `user-flow` (with nested `entry` / `exit`), and the light-Markdown-plus-one-YAML-block shape
   fr-1-3 settled is intact. The permitted Element 4 edit is the *prose describing the `page`
   key's role*, not the schema. A schema-key change is a finding.
2. **Frontmatter unchanged** — lines 1–8 (`name`, `description` + all triggers, `argument-hint`,
   `user-invocable`, `model`, `effort`) show zero diff hunks.

## Phase Po — Skipped

Praxis-framework markdown task authored AT this project FOR this project's `frontend` workflow;
skip-by-default per `templates/evaluator/prompt-markdown-only.md` Phase Po codification. The
standard grep would surface project-bound paths (`.context/frontend/…`) and the route's own
dispatch conventions — the project's own identifiers, not portability leakage. Task exempt from
`three-layered-portability-discipline`.

## Phase Q — Qualitative Review

Read the reworked SKILL (`git diff` for the hunks; Read for whole-file context). Confirm:

- **Surgical-diff scope-containment**: `git diff` shows hunks only against the Sections-to-TOUCH
  entries from `sections-to-touch.md` (Element 4's `page`-key description, the Pre-init Refusal
  recovery text). A hunk against a NOT-to-touch section (frontmatter, Elements 1–3, the Phase
  gates, the Element 4 YAML-block schema, Boundaries) is a finding.
- **Page-id → `pages/{page}/` keying present**: Element 4's `page` bullet now states that the
  sitemap page id keys the altitude `pages/{page}/` directory under the target that the
  downstream content-hierarchy / wireframe / design routes descend into — the single key
  unifying the sitemap entry, the altitude directory, and the pin `meta.yaml` `page` field.
  Confirm the existing "stable slug, not a display title" guidance and the priority-guide
  `sitemap-ref` / pin `page` cross-reference are preserved, not replaced.

  ```
  cd /data/projects/wp-component-editor && rg -n -F 'pages/{page}' .frameworks/frontend/routes/sitemap/SKILL.md
  ```

  Expected: at least one hit binding the `page` id to the altitude `pages/{page}/` directory.
- **Altitude-vocabulary consistency with library**: the `pages/{page}/` framing is consistent
  with how the ffr-8-1 `library/SKILL.md` names the altitude structure (same singular
  `page`/`section`/`element` vocabulary; the `page` field as the authoritative cross-reference).
- **Stale flat-folder ref reconciled**: the Pre-init Refusal recovery text no longer claims
  `init` creates flat `wireframes/`/`library/` collection folders. Confirm:

  ```
  cd /data/projects/wp-component-editor && rg -n -F 'wireframes/ and library/' .frameworks/frontend/routes/sitemap/SKILL.md
  ```

  Expected: zero hits (or the phrase repointed to the altitude structure). Any surviving
  `wireframes/`/`library/` token is acceptable only if it legitimately names a sibling route by
  name, not a claim that `init` lays down flat collection folders (read each hit in context).
- **routes.md carried forward, not fixed**: the generator handoff records a
  `COORDINATION-NOTE (open)` for the `routes.md` init-entry stale-folder drift, deferred to
  Phase 9. Confirm `routes.md` is NOT in `git status`.

## What you do NOT do

You do not commit, do not modify the deliverable, and do not run the `/frontend sitemap` route
live. Set the verdict and capture verbatim evidence for every finding.

## Output

Return the evaluator-result handoff per `.context/praxis/templates/handoff/evaluator-result.md`,
with the surgical-diff scope-containment result and the page-id-keying / stale-ref-reconciliation
checks as the load-bearing evidence. Write a process reflection to
`handoffs/process-reflection-evaluator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
