# Generator — ds-4-1: Screenshot manifest schema + reproducible-recipe doc

You are a generator authoring the two small contracts that make the SEK docs site's screenshots a
first-class, drift-resistant deliverable: a capture **manifest** (a two-way index between each image
and the docs pages that consume it) and a reproducible **recipe** (the exact procedure to reshoot any
capture). This is YAML + markdown authoring — no application code, no captures taken here (ds-4-2 runs
the first capture pass against this manifest).

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## What this task accomplishes

The spec's centre of gravity is drift-resistance. Screenshots are treated as shared, reusable assets
with a manifest so a global reshoot (a brand-skin or editor-chrome change — the dominant recapture
trigger) is mechanical and stale shots are traceable to the pages they break. This task authors the
manifest schema and the reproducible recipe; ds-4-2 consumes the manifest as its authoritative capture
list and produces the actual PNGs; the content phases (ds-5-1, ds-6-1, ds-7-1, ds-8-1) reference the
manifest's `consumedBy` index to know which shots each page embeds. You author the manifest structure
and the draft entry set plus the recipe — you do NOT capture any images.

## Deliverables

1. **`docs-site/src/assets/screenshots/manifest.yaml`** — a list of capture records. `docs-site/src/`
   currently has no `assets/` directory; create `docs-site/src/assets/screenshots/`. The assets live
   OUTSIDE the routed `docs-site/src/content/docs/` collection (they are imported assets, not routed
   pages).

2. **`docs-site/src/assets/screenshots/RECIPE.md`** — the reproducible capture procedure that sits
   beside the manifest, so the shots are reproducible on redesign.

## The manifest record schema (per the spec's Data Models)

Each capture record MUST carry these fields (spec §Data Models — "The screenshot manifest is a list of
capture records"):

- `id` — a stable, kebab-case identifier (e.g. `editor-empty-state`, `live-preview-split-pane`). The
  id is the join key the `consumedBy` and future page includes reference; it must not change casually.
- `description` — a plain-text description of what the image shows (a reader who cannot see the image
  understands what it depicts).
- `source` — how the image is produced, so it is reproducible: a mapping of
  - `url` — the exact page URL (use the showcase URLs: free at `https://free.sek.dev.tom-hopkins.com/…`,
    premium at `https://sek.dev.tom-hopkins.com/…`; the premium live showcase editor is post id 4 at
    `/starterkit-showcase/`).
  - `viewport` — width × height the shot is taken at (e.g. `1920x1080`); pick and record a consistent
    default and note any per-shot exceptions.
  - `selector` — the CSS selector the capture is scoped to, or `full` for a full-page shot.
  - `reducedMotion` — `true` for every capture (the determinism rule requires `set media
    reduced-motion` first); carry the field explicitly so the recipe and the shot agree.
- `path` — the on-disk path of the captured PNG, relative to the repo root, under
  `docs-site/src/assets/screenshots/` (e.g. `docs-site/src/assets/screenshots/editor-empty-state.png`).
  ds-4-2 writes the file here; ds-4-1 records the intended path.
- `consumedBy` — a list of the docs pages that embed this capture (by their content path or route,
  e.g. `editing/composing-pages`, `getting-started/your-first-section`). This is the two-way index:
  each capture knows which pages break if it goes stale. It is acceptable for a draft entry to carry an
  empty or best-guess `consumedBy` where the consuming page is authored in a later phase — but state
  the convention in the recipe so later phases keep it current when they wire a shot in.

Choose a clean top-level shape (e.g. a top-level `captures:` list). Keep the YAML lint-clean and
parseable. Document the schema itself briefly at the top of the recipe so a future author can add a
record without reverse-engineering it.

## The draft capture set — enumerate every family

Enumerate the manifest's draft entries from the plan's draft set and the confirmed premium surfaces.
**Read these at runtime** rather than trusting this list — they are authoritative:

- `plans/docs-site/plan.md` §6 (the "Screenshots" deliverable, roughly lines 124–152) — the named draft
  capture set: editor states (empty state; section list with several sections; a section expanded
  showing fields; drag handle / reorder; duplicate/remove confirm; add-section picker), nesting
  (children / tabs / repeater in the editor), field UX (a representative shot per rich field type for
  the reference), lost values (the Inactive Fields panel), the source (JSON) view, the undo/redo
  toolbar, live preview (the split-pane rendering a Fieldwork page), the Config Editor admin UI
  (section list; Content/Options field-editor tabs), premium admin surfaces, and a couple of frontend
  Fieldwork sections rendered live for the concepts pages.
- `.context/praxis/research/docs-site-research.md` §2 — the confirmed premium admin surfaces to include
  (the manifest draft's "if confirmed present" caveat is resolved YES): **Section Usage**
  (`#sek-section-usage-list`), **Mass Migration** (`#sek-mass-migration-admin`), and **Global
  Sections** — capture these from the premium showcase.
- `.context/praxis/specs/docs-site/spec.md` §Data Models — the manifest contract restated above.

Cover every family named above as at least one concrete manifest entry with a real `id`,
`description`, and `source`. Where the plan says "a representative shot per rich field type", you do not
need 43 entries — record a small representative set (e.g. a compound/post-object field, a rich-text
field, a select) and note in the recipe that the field-UX shots are topped up per-type as the reference
pages (ds-6-1/ds-8-1) need them, so the top-up is mechanical rather than a silent omission.

## The recipe (RECIPE.md)

Author the reproducible capture procedure. It must be specific enough that a future author (or ds-4-2)
can reshoot any manifest entry from its recorded `source` without re-deriving the mechanics. Include:

- **The determinism rule, first and load-bearing**: `agent-browser set media reduced-motion` BEFORE
  navigating/interacting, so motion-gated UI is deterministic. This is non-negotiable per the project's
  determinism convention.
- **Absolute output paths**: `agent-browser screenshot --full <ABSOLUTE path>` — the `--full` (alias
  `-f`) flag comes BEFORE the path; a repo-relative path fails silently (no file written); `--full-page`
  is NOT a valid flag (silent failure). Cite `.context/praxis/config/commands.json`
  `browser-testing.screenshot` as the source of truth rather than re-deriving the flags.
- **Interaction discipline**: `snapshot -i` before interacting; scope wysiwyg snapshots with `-s`
  (per the project's TinyMCE snapshot-scoping note).
- **One stack at a time**: bring up and capture from a single showcase stack at a time to avoid the
  shared-docker race; name the stacks (free vs premium) and their URLs.
- **The manifest schema doc**: how to add a new capture record (the field list above), and the
  `consumedBy` convention (later phases keep it current when they embed a shot).
- Point at `.context/praxis/config/commands.json` and the agent-browser reference
  (`.claude/skills/agent-browser/references/commands.md`) for the canonical command surface rather than
  duplicating every flag — the recipe orients, it does not fork the reference.

Do NOT restate the docker bring-up / demo-seed / premium-build mechanics in exhaustive detail here —
that operational detail is ds-4-2's concern and will be staged for it; the recipe's job is the capture
procedure (determinism, paths, scoping, reproducibility from a record's `source`), plus the manifest
schema. A one-line pointer to "bring the relevant showcase stack up (see ds-4-2 / commands.json)" is
enough.

## Tier discipline

If any manifest entry or recipe prose references a premium surface (Section Usage, Mass Migration,
Global Sections), its premium marker is a **product-tier label only** — the `description` says what the
image shows and that it is a premium-download surface; it does NOT explain build flags, feature-flag
groups, `global.yaml` gating, cross-plugin mechanics, or a licensing layer (spec Requirements).

## How to work

- **Read before writing.** Read `plans/docs-site/plan.md` §6, `.context/praxis/research/docs-site-research.md`
  §2, and `.context/praxis/specs/docs-site/spec.md` §Data Models for the draft set and the schema.
- **Confirm the assets path is net-new.** `docs-site/src/assets/` does not exist yet; create
  `docs-site/src/assets/screenshots/` and author both files there.
- **Keep the YAML parseable.** Before declaring done, parse `manifest.yaml` (e.g.
  `cd /data/projects/wp-component-editor/ && node -e "const y=require('docs-site/node_modules/yaml');y.parse(require('fs').readFileSync('docs-site/src/assets/screenshots/manifest.yaml','utf8'));console.log('OK')"`
  — or any available YAML parser; if none is at hand, a strict-indentation review is the fallback). A
  manifest that does not parse is not done.
- **Keep the diff single-purpose.** The two new files under `docs-site/src/assets/screenshots/` only.
  No captures, no page edits, no sidebar/skin changes, nothing under `docs-site/node_modules/` or
  `docs-site/dist/`.
- `grep` is aliased to `rp`; never invoke `grep`/`grep -E` from Bash. Use the Grep tool or `rg`.

## Acceptance-gate self-checks (run before declaring done)

1. `docs-site/src/assets/screenshots/manifest.yaml` exists, parses as YAML, and each record carries all
   six fields (`id`, `description`, `source{url,viewport,selector,reducedMotion}`, `path`, `consumedBy`).
2. Every draft-set capture family (editor states, nesting, field UX, lost values, source view,
   undo/redo, live preview, config editor, premium admin surfaces, frontend render) is represented by at
   least one concrete manifest entry.
3. The three confirmed premium admin surfaces (Section Usage, Mass Migration, Global Sections) each have
   an entry, sourced from the premium showcase, with a product-tier-label-only description.
4. `RECIPE.md` states the determinism rule first, the absolute-path/`--full` flag discipline,
   `snapshot -i` / `-s` scoping, one-stack-at-a-time, and how to add a manifest record (the schema).
5. `git status` shows only the two new files under `docs-site/src/assets/screenshots/` — nothing else.

## Boundaries

You do not capture any screenshots (that is ds-4-2). You do not bring up docker, seed demo content, or
build the premium theme. You do not edit any docs page, the sidebar, the skin, or the generator. You do
not run the root project's type-check/lint/test/php-test/build/browser gates (none cover this
markdown/YAML deliverable) or `docs-build`/`docs-test` (the build does not consume the manifest). You do
not write progress entries, update task status, or run git staging/commit commands. You do not spawn
sub-agents.

## Process reflection

After completing the work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format in
`.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (locating the
draft set, YAML-parse verification, the premium-surface selectors), not on what you built.

## Output format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the manifest (record count + families covered) and the recipe.
2. **Files changed** — the two paths with a one-line description each.
3. **Deviations** — "None" is the expected outcome (the schema + draft set are well-specified). Record
   any genuine divergence (e.g. a draft-set family you could not map to a concrete entry, or a schema
   field you shaped differently and why).
4. **Lessons applied** — the task's prescribed `lessons` array is empty; state that explicitly, then
   name any load-bearing universal that shaped the work (e.g. `test-failures-never-out-of-scope` if the
   YAML-parse check gated your done-state).
