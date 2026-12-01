# Generator — ffr-8-1: Make the `library` route graph-aware (v1)

You are a generator reworking an existing praxis route SKILL. Your deliverable is a targeted
revision of `.frameworks/frontend/routes/library/SKILL.md` so the `library` route READS the
graph pins the `design` route now WRITES into altitude-keyed `design/` folders — closing the
standing `[ffr-6-1] → ffr-8-1` gap — surfaces the reference mechanism at v1, and explicitly
logs the rich browse-across-altitudes UI as deferred.

Working directory: `/data/projects/wp-component-editor/`. Prefix Bash commands with
`cd /data/projects/wp-component-editor && …`. `grep` is aliased to `rp`; use the Grep tool or
call `rg` directly.

## Read first (runtime-read — the plan's line numbers are stale)

1. The live SKILL you are reworking: `.frameworks/frontend/routes/library/SKILL.md`.
2. Your two static context files, which are authoritative for scope and anchors:
   - `generator/sections-to-touch.md` — sections to touch / not to touch, the **hard
     NOT-to-touch boundary on Element 3's eight-key schema block**, and the cold-read pre-flight.
   - `generator/reconciliation-anchors.md` — the retired flat location, the new altitude-keyed
     glob shapes, the reference-mechanism v1 definition, the deferral to log, the coordination
     note to close, and the residue-grep commands.
3. The live `design/SKILL.md` (Phase 4 pin-write section / Element 4) — confirm the live
   altitude-keyed write paths `design` produces, so the read paths you author match reality.
4. `.frameworks/frontend/references/composition-model.md` (§ "Altitude as a folder dimension",
   § "The two-tree split and its link key") — the altitude structure and the render-link binding.

Do not assume any file's contents — read the current state before editing. The live artefact
wins over anything the plan, these prompts, or the static context paraphrase.

## Predecessor output (what Phases 3 and 6 actually built)

- **ffr-3-1 (pin-schema graph migration, Phase 3)**: settled the eight-key pin schema
  (`page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`, `budget-profile`,
  `child-references`, `render-link`) and the altitude vocabulary (`page`/`section`/`element`;
  `layout` retired), byte-symmetric across six parity sources — **one of which is this file's
  Element 3**. You do NOT touch the eight-key block. See the hard boundary in
  `sections-to-touch.md`.
- **ffr-6-1 (design route rework, Phase 6)**: `design` now writes pins into altitude-keyed
  `pages/{page}/design/{pin-id}/`, `sections/{section}/design/{pin-id}/`, and
  `elements/{element}/design/{pin-id}/` under the target tree, each with the durable half
  (`rationale.md` / `content.md` / `meta.yaml`) plus the rendered `.astro` bound by
  `render-link`. It deliberately left `library/SKILL.md`'s read-location flat and deferred the
  reconciliation to this task — the open `[ffr-6-1] → ffr-8-1` coordination note in
  `reconciliation-anchors.md`. **Runtime-read `tasks/ffr-6-1/handoffs/generator-result-*.md`
  and the live `design/SKILL.md` to confirm the exact write paths before drafting the read
  paths.** If they diverge from `reconciliation-anchors.md`, the live file wins — update the
  prose and record the divergence as a deviation.

## Cold-read pre-flight (before applying edits)

Run the residue greps from `reconciliation-anchors.md` § "Residue grep" against the whole live
SKILL and enumerate every flat-`library/`-as-pin-store hit. Classify each as (a) unavoidable
metadata / already-correct, (b) a read-location token needing surgical repoint, or (c) a
structural node whose framing depends on the flat location. Handle (b) and (c) in this same
dispatch. Record the pre-flight table in your handoff's Acceptance Reasoning.

## What to change

Follow `sections-to-touch.md` for the section-by-section scope and `reconciliation-anchors.md`
for the exact anchors. In summary:

- **Context Loading + Element 1 ingestion** — repoint the pin-metadata glob from the flat
  `library/*/meta.yaml` to the three altitude-keyed globs
  (`pages/*/design/*/meta.yaml`, `sections/*/design/*/meta.yaml`,
  `elements/*/design/*/meta.yaml`). **Preserve verbatim** the group-by-`meta.yaml`-`page`-field
  discipline (never parse `pin-id` for page membership) and the bounded-read discipline (read
  `meta.yaml` for every pin; deep-read only the one content-surface pin at startup). Make the
  state-summary inputs altitude-aware across the new locations. **Reconcile the step-5
  empty-state framing**: "zero matches" is now zero matches across the three altitude `design/`
  globs (an initialised target with nothing pinned yet), not zero matches in a flat `library/`
  folder that no longer exists — the empty-library path stays a non-refusing state, only what it
  probes changes.
- **Pre-init Refusal — empty-state tokens only** — the refusal intro and message name "there is
  no `library/` for this route to browse" and "an existing-but-empty `library/`". Reconcile
  these bare-`library/`-as-a-place tokens to the altitude `design/` folders (or "no pinned
  designs to browse"). Do NOT change the refusal TRIGGER (still fires only on an absent target
  tree) or the recovery steps — this is a token carve-out of the empty-state narrative.
- **Element 3 — read-LOCATION prose ONLY** — repoint the "durable half is three files at
  `library/{pin-id}/`" sentence to the altitude-keyed location. **Do NOT touch the eight-key
  schema block** — the eight key definitions, the anchor-split paragraph, and the hyphenation
  paragraph are byte-locked (parity source). Keep the `pin-id` scheme sentence verbatim; only
  the containing folder path changes.
- **Suggestion / Browse-and-Reuse Flow** — repoint the reuse-by-path-reference language
  (priority step 2 region) that names the flat `library/{pin-id}/` `.astro` path to the
  altitude-keyed `render-link` target. Surface the **reference mechanism at v1**: the state
  summary / suggestion may name a pin's composition (via `child-references`) as grounding,
  without building a navigable cross-altitude graph-browse UI.
- **Boundaries** — repoint the read-scope sentence that names
  `.context/frontend/subjects/{subject}/targets/{target}/library/` as what the route reads to the
  altitude `design/` folders (the flat `library/` read-scope is the same stale location).
- **Boundaries / What This Route Does NOT Do** — add the explicit **v1 deferral log**: the
  reference mechanism ships (library reads the graph pins and can name composition edges), but
  the rich browse-across-altitudes UI (walking `child-references` as a navigable surface,
  cross-altitude filtering/traversal) is deferred and logged as deferred. This is the durable
  record AVL A5 is closed against.

## Boundaries — what you do NOT do

- Do NOT edit Element 3's eight-key schema block — it is a byte-symmetric parity source
  (`cross-source-schema-parity`, weight 5). Reconcile only the read-LOCATION prose. Your
  Acceptance Reasoning must confirm zero diff hunks against the key definitions.
- Do NOT change the YAML frontmatter — `name`, `description`, every trigger phrase,
  `argument-hint`, `user-invocable`, `model`, `effort` stay verbatim. Library's nature is
  unchanged; this is NOT a frontmatter-override task. If the edit appears to require a
  frontmatter change, surface it as a Deviation rather than making it.
- Do NOT weaken the zero-write posture — library still writes no file under any path. Do NOT
  change the Pre-init Refusal trigger (still keyed on the target-tree existence).
- Do NOT touch any sibling route SKILL, the pin templates, or the specs' Data Models.
- Do NOT build the rich graph-browse UI — v1 ships the reference mechanism and defers the rest.
- Do NOT run `git commit` — the orchestrator owns commits (`agent-git-discipline`).

## Cross-source schema parity (guardrail, not a migration)

This file holds a byte-symmetric parity source, but you are NOT migrating the schema — you are
reconciling a read location. The discipline here is preservation: confirm, via
`git diff .frameworks/frontend/routes/library/SKILL.md`, that no hunk lands on any of the eight
key definitions or the anchor-split / hyphenation paragraphs. Enumerate this confirmation in
your Acceptance Reasoning as a parity-preservation check (eight keys, zero hunks).

## Path-reference verification (preflight before finishing)

For every altitude-keyed path your reworked SKILL references, confirm the shape is consistent
with what `design/SKILL.md` writes and with `composition-model.md`. The altitude directories
are runtime-created (no committed fixtures to `ls`), so verify by cross-reading the live
`design/SKILL.md` write paths rather than by `ls` — the read glob you author must mirror the
write path `design` uses. Cite the cross-read in your Acceptance Reasoning.

## Output

Write your implementation, then produce the generator-result handoff per
`.context/praxis/templates/handoff/generator-result.md`, with an Acceptance Reasoning section
that includes: the cold-read pre-flight table; the sections-to-touch / sections-not-to-touch
confirmation (surgical-diff scope-containment); the read-location residue-grep result (zero
live flat-`library/` pin-read hits after the repoint); the parity-preservation check (eight
keys, zero diff hunks against the Element 3 schema block); the group-by-`page`-field
discipline preservation confirmation; the reference-mechanism v1 surfacing; the deferral log
(and its relationship to AVL A5); and the frontmatter no-change confirmation. Record the
`[ffr-6-1] → ffr-8-1` note as resolved by this task in a "Coordination notes" section of your
handoff so the documentation step can flip it to `(closed: ffr-8-1 …)`. Do NOT run `git commit`.

Deviations to expect (record each in the handoff's Deviations section): any latitude you settle
that the plan deferred — the v1 depth of reference-mechanism surfacing, and the exact deferral
phrasing — are pre-approved planner divergences (`pre_approved: true`, `budget_counted: false`).
Anything you discover at runtime beyond these gets `pre_approved: false`, `budget_counted: true`.

After completing all implementation work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format defined in
`.context/praxis/templates/handoff/process-reflection.md`.
