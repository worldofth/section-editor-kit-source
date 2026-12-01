# Generator — ffr-8-2: Touch up the `sitemap` route for the altitude `pages/{page}/` keying

You are a generator making a narrow, surgical revision of an existing praxis route SKILL. Your
deliverable is a touch-up of `.frameworks/frontend/routes/sitemap/SKILL.md` so the sitemap
`page` id is named as the key for the new altitude `pages/{page}/` directories, plus a surgical
fix of one stale flat-folder reference in sitemap's own Pre-init Refusal text.

Working directory: `/data/projects/wp-component-editor/`. Prefix Bash commands with
`cd /data/projects/wp-component-editor && …`. `grep` is aliased to `rp`; use the Grep tool or
call `rg` directly. For literal-brace patterns use `rg -F`.

## Read first (runtime-read — the plan's line numbers are stale)

1. The live SKILL you are reworking: `.frameworks/frontend/routes/sitemap/SKILL.md`.
2. Your static context file: `generator/sections-to-touch.md` — sections to touch / not to touch,
   the out-of-scope routes.md note, and the cold-read pre-flight. Authoritative for scope.
3. `.frameworks/frontend/references/composition-model.md` (§ "Altitude as a folder dimension") —
   the `pages/` / `sections/` / `elements/` altitude structure the page id keys into.
4. The live `.frameworks/frontend/routes/library/SKILL.md` as reworked by `ffr-8-1` (its
   predecessor in this phase) — confirm the altitude vocabulary and read-location language
   library now uses, so sitemap's `pages/{page}/` keying prose is consistent with it.

Do not assume any file's contents — read the current state before editing. The live artefact
wins over the plan or this prompt.

## Predecessor output (what Phases 7 and 8 actually built)

- **ffr-7-1 (init route rework, Phase 7)**: `init` now scaffolds the altitude collection folders
  `pages/` / `sections/` / `elements/` under a target, retiring the flat `wireframes/` and
  `library/` folders the sitemap SKILL's Pre-init Refusal recovery text still names. That stale
  reference is the surgical fix in this task.
- **ffr-8-1 (library graph-aware, Phase 8, this phase's predecessor)**: `library` now reads pins
  from the altitude-keyed `pages|sections|elements /design/{pin-id}/` folders and groups by the
  `meta.yaml` `page` field. Runtime-read the live `library/SKILL.md` to keep the altitude
  vocabulary and the `page`-id-as-key framing consistent between the two routes.

## Cold-read pre-flight (before applying edits)

Run the flat-folder-token greps from `sections-to-touch.md` § "Cold-read pre-flight" against the
live sitemap SKILL and enumerate every hit. Classify each as (a) already-correct, (b) a stale
flat-collection token in sitemap's own prose needing surgical repoint (the Pre-init Refusal
recovery text is the known one), or (c) a legitimate sibling-route name reference (fine). Handle
(b) hits in this dispatch. Record the pre-flight table in your Acceptance Reasoning.

## What to change

Follow `sections-to-touch.md` for the section-by-section scope. In summary:

- **Element 4 — the `page` key description** — extend it to state that the sitemap `page` id
  also keys the altitude `pages/{page}/` directory under the target
  (`.context/frontend/subjects/{subject}/targets/{target}/pages/{page}/`) that the downstream
  content-hierarchy / wireframe / design routes descend into — the single key unifying the
  sitemap entry, the altitude directory, and the pin `meta.yaml` `page` field. Keep the existing
  "stable, downstream-referenceable slug, not a display title" guidance and the priority-guide
  `sitemap-ref` / pin `page` cross-reference verbatim; you are ADDING the altitude-directory
  binding, not rewriting the key's contract or the Element 4 file-shape schema.
- **Pre-init Refusal — stale flat-folder fix** — the recovery text describes what `init` creates
  using the literal phrase `(wireframes/ and library/)` (the live file carries no backticks
  around those tokens — match it byte-for-byte when locating it). Repoint it to the current
  altitude structure (`pages/` / `sections/` / `elements/` collection folders). Token/phrase
  carve-out only — do not rewrite the refusal message or its recovery steps.

## Boundaries — what you do NOT do

- Do NOT change the YAML frontmatter — `name`, `description`, every trigger phrase,
  `argument-hint`, `user-invocable`, `model`, `effort` stay verbatim. Sitemap's nature is
  unchanged; this is NOT a frontmatter-override task. If the edit appears to require a
  frontmatter change, surface it as a Deviation rather than making it.
- Do NOT add, drop, or reorder any Element 4 YAML-block key, and do NOT reopen the
  artefact-weight question fr-1-3 settled (light Markdown + one YAML block per page). You revise
  the prose describing the `page` key's role only.
- Do NOT edit `routes.md`. Its stale `init` catalogue entry (the same flat-folder drift, in a
  different file) is out of scope — surface it as a `COORDINATION-NOTE (open)` deferred to
  Phase 9, do not fix it here.
- Do NOT touch any sibling route SKILL, the sitemap template, or the specs' Data Models.
- Do NOT run `git commit` — the orchestrator owns commits (`agent-git-discipline`).

## Path-reference verification (preflight before finishing)

Confirm the altitude-directory path shape you cite
(`.context/frontend/subjects/{subject}/targets/{target}/pages/{page}/`) matches
`composition-model.md` and the live `library/SKILL.md` altitude vocabulary. The directory is
runtime-created (no committed fixture to `ls`), so verify by cross-reading the composition model
and library's live prose. Cite the cross-read in your Acceptance Reasoning.

## Output

Write your implementation, then produce the generator-result handoff per
`.context/praxis/templates/handoff/generator-result.md`, with an Acceptance Reasoning section
that includes: the cold-read pre-flight table; the sections-to-touch / sections-not-to-touch
confirmation (surgical-diff scope-containment); the Element 4 `page`-key extension (page id keys
the altitude `pages/{page}/` directory) with confirmation the file-shape schema and the existing
cross-reference guidance are unchanged; the Pre-init Refusal stale-folder fix; the consistency
cross-read against the live `library/SKILL.md` altitude vocabulary; and the frontmatter no-change
confirmation. Record the out-of-scope `routes.md` stale init-entry as a `COORDINATION-NOTE (open)`
in your handoff's "Coordination notes" section so the documentation step carries it forward.
Do NOT run `git commit`.

Deviations to expect (record each in the handoff's Deviations section): the bundled Pre-init
Refusal stale-folder fix (beyond the literal "page ids key pages/{page}/" scope, but squarely
part of reconciling sitemap to the altitude structure) and any page-id-keying language the plan
left unlocked are pre-approved planner divergences (`pre_approved: true`, `budget_counted: false`).
Anything discovered at runtime beyond these gets `pre_approved: false`, `budget_counted: true`.

After completing all implementation work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format defined in
`.context/praxis/templates/handoff/process-reflection.md`.
