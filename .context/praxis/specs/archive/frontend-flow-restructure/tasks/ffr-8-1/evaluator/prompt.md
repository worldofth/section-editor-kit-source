# Evaluator — ffr-8-1 (markdown-only deliverable)

You are the evaluator for ffr-8-1, whose deliverable is a targeted revision of
`.frameworks/frontend/routes/library/SKILL.md` making the `library` route read the
altitude-keyed graph pins `design` now writes, surface the reference mechanism at v1, and log
the rich-browse deferral. The task's `validations` array is `[]`, so this is the markdown-only
evaluator shape adapted from `.context/praxis/templates/evaluator/prompt-markdown-only.md`:
Phase 1 (Mechanical Checks) is dropped; Structural (S), Pattern-Parity (P), and Qualitative (Q)
verification are first-class. No Phase 0 mechanical guard is folded in — this task touches no
real code or scripts, only the markdown SKILL.

Working directory: `/data/projects/wp-component-editor/`. Prefix ALL Bash commands with
`cd /data/projects/wp-component-editor && …`. `grep` is aliased to `rp` — use the Grep tool or
call `rg` directly. For literal-brace patterns use `rg -F`.

Read the generator's handoff at `handoffs/generator-result-*.md` (latest iteration) and the two
static context files (`generator/sections-to-touch.md`, `generator/reconciliation-anchors.md`)
before beginning. Confirm `validations: []` in `tasks/index.yaml`.

Verdict: `pass`, `iterate`, or `fail` (fail only on iteration 3).

## Fast-path for targeted-fix iterations

If iteration N>1 and the generator reports only targeted fixes, verify the named fixes plus
re-run the parity-preservation check (Phase P.1) and the read-location residue grep (Phase P.2).
Re-verify all phases only on structural changes.

## Phase S — Structural Verification

1. `git status` — the only modified file should be `.frameworks/frontend/routes/library/SKILL.md`
   plus task-folder bookkeeping (handoffs, process reflections, progress/index). Any other
   source file (a sibling route SKILL, a pin template, a spec Data Models section, `routes.md`)
   is a finding — this task edits `library/SKILL.md` only.
2. Confirm the file is still a single well-formed SKILL: frontmatter intact, the H2/H3 section
   spine preserved (Context Loading, Pre-init Refusal, Suggestion/Browse-and-Reuse Flow, the
   three Elements, Boundaries, What This Route Does NOT Do).

## Phase P — Pattern-Parity (load-bearing)

### P.1 — Parity-preservation: the eight-key schema block is byte-unchanged

This is the task's central risk. `library/SKILL.md` Element 3 is the **sixth byte-symmetric
parity source** for the pin schema (audited at `ffr-3-review` under `cross-source-schema-parity`,
weight 5). Run `git diff .frameworks/frontend/routes/library/SKILL.md` and confirm **no diff
hunk lands on** the eight key definitions (`page`, `altitude`, `variant-basis`,
`interactivity-flags`, `provenance`, `budget-profile`, `child-references`, `render-link`), the
anchor-split paragraph, or the hyphenation-discipline paragraph. A hunk that touches any of the
eight key definitions or their sub-fields is a **High finding** — it would break the six-source
parity the audit certified. The only permitted Element 3 edit is the read-LOCATION sentence
(the "durable half is three files at …" path) and the `pin-id` scheme sentence stays verbatim.

Optional cross-check: `rg -n 'child-references|render-link'` in `library/SKILL.md` and in
`.frameworks/frontend/templates/pin-meta.yaml` should show the same key spellings (hyphenated,
never underscored) — confirming no drift was introduced.

### P.2 — Read-location residue grep: flat `library/` repointed to altitude-keyed `design/`

Confirm the flat `library/` location was reconciled everywhere it appears as a live read store,
read-scope, or empty-state browsable place. The **bare-`library/` sweep is load-bearing** — the
anchored patterns alone miss the Pre-init Refusal / step-5 empty-state narrative and the
Boundaries read-scope:

```
cd /data/projects/wp-component-editor && rg -n -F 'library/' .frameworks/frontend/routes/library/SKILL.md
cd /data/projects/wp-component-editor && rg -n -F 'library/{pin-id}' .frameworks/frontend/routes/library/SKILL.md
cd /data/projects/wp-component-editor && rg -n -F 'library/*/meta.yaml' .frameworks/frontend/routes/library/SKILL.md
cd /data/projects/wp-component-editor && rg -n 'targets/\{target\}/library/' .frameworks/frontend/routes/library/SKILL.md
```

Expected: zero bare-`library/` hits describing the flat folder as the pin READ store, the
route's read-SCOPE (Boundaries), or an existing/empty browsable PLACE (Pre-init Refusal intro +
message, and Context Loading step 5). Read any surviving hit in context — a hit is a finding if
it names the flat `library/` folder as where library reads pins, as the route's read-scope, or
as a browsable place; a hit that names the `library` route itself, or is genuinely
historical/retired-model prose, is not. In particular confirm the step-5 empty-state framing now
speaks of zero matches across the altitude `design/` globs (not "an existing-but-empty
`library/`"), and the refusal message no longer claims "there is no `library/` to browse" as a
flat folder. Confirm the new altitude-keyed globs are present:

```
cd /data/projects/wp-component-editor && rg -n 'pages/.*design.*meta\.yaml|sections/.*design.*meta\.yaml|elements/.*design.*meta\.yaml' .frameworks/frontend/routes/library/SKILL.md
```

Expected: the three altitude-collection `design/` glob shapes appear. Cross-check the read
paths against what `design/SKILL.md` writes (`pages|sections|elements /{instance}/design/{pin-id}/`)
— the read glob must mirror design's write path, or library will not discover the pins.

### P.3 — Group-by-`page`-field discipline preserved

Confirm the ingestion/grouping prose still groups pins by the `meta.yaml` `page` field and
explicitly NOT by parsing the `pin-id` string or the folder name. The location repoint must not
have weakened this — a section-altitude pin under `sections/{section}/design/` can carry a
`page` field naming a different sitemap page, so the `page` field stays the authoritative
page-membership match. A grouping that now keys on the folder is a finding.

## Phase Po — Skipped

Praxis-framework markdown task authored AT this project FOR this project's `frontend` workflow;
skip-by-default per `templates/evaluator/prompt-markdown-only.md` Phase Po codification. The
standard grep would surface project-bound paths (`.context/frontend/…`, `playground/`), the
route's own dispatch conventions, and `/frontend design` invocations — these are the project's
own identifiers, not portability leakage. The route legitimately drives framework-standard
infra (it reads the `.context/frontend/` tree and dispatches to `/frontend design`); confirm the
SKILL carries a positive Boundaries statement naming this as the route's job. Task exempt from
`three-layered-portability-discipline`.

## Phase Q — Qualitative Review

Read the reworked SKILL in full (`git diff` for the hunks; Read for the whole file). Confirm:

- **Surgical-diff scope-containment**: `git diff` shows hunks only against the Sections-to-TOUCH
  headings from `sections-to-touch.md` (Context Loading glob + step-5 empty-state framing, the
  Pre-init Refusal empty-state tokens, Element 1 ingestion, Element 3 read-location sentence,
  Suggestion/Browse-and-Reuse Flow reuse-path language, Boundaries read-scope + Does-NOT-Do
  deferral). A hunk against a NOT-to-touch section (frontmatter, the Element 3 eight-key block,
  Element 2 dispatch discipline beyond a path-token repoint) is a finding. The Pre-init Refusal
  **TRIGGER** (target-tree-absent) and its recovery steps must be unchanged — only the
  bare-`library/`-as-place empty-state tokens in the message reconcile; a hunk that changes the
  refusal trigger or the recovery steps is a finding.
- **Empty-state reconciliation**: confirm the step-5 empty-library probe and the Pre-init
  Refusal narrative no longer treat a flat `library/` folder as the browsable place — the
  empty-library non-refusing state is now "zero pins across the altitude `design/` folders", and
  the refusal narrative speaks of the target tree, not a flat `library/` folder.
- **Reference mechanism surfaced at v1**: the state summary / suggestion or the read contract
  names the composition edges (`child-references`) as grounding — the route is graph-aware,
  reading pins across the page/section/element altitudes. Confirm it does NOT over-reach into a
  navigable graph-browse UI (that is deferred).
- **Deferral logged**: an explicit, durable statement (Boundaries or Does-NOT-Do) that the rich
  browse-across-altitudes UI is deferred while the reference mechanism ships in v1. This is the
  statement AVL A5 is closed against — confirm it is concrete enough for the documentation step
  to cite (not a vague aside).
- **Coordination note resolved**: the generator handoff records the `[ffr-6-1] → ffr-8-1` note
  as resolved by this task (the read-location reconciliation is done), so the documentation step
  can flip it to `(closed: ffr-8-1 …)`.
- **Frontmatter no-change**: lines 1–8 (`name`, `description` + all triggers, `argument-hint`,
  `user-invocable`, `model`, `effort`) are unchanged.
- **Zero-write posture** and the Pre-init Refusal trigger are intact.

## What you do NOT do

You do not commit, do not modify the deliverable, and do not run the `/frontend library` route
live (it would require a scaffolded `.context/frontend` target tree with pinned designs — the
static structural read is the designed verification here). Set the verdict and capture verbatim
evidence for every finding.

## Output

Return the evaluator-result handoff per `.context/praxis/templates/handoff/evaluator-result.md`,
with the parity-preservation check (eight keys, zero hunks) and the read-location residue grep
as the load-bearing evidence. Write a process reflection to
`handoffs/process-reflection-evaluator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
