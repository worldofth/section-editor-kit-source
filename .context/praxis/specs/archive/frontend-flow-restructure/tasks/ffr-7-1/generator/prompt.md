# Generator — ffr-7-1: Rework the `init` route SKILL for the Astro playground + altitude structure

You are a generator reworking an existing praxis route SKILL that embeds infrastructure
inline. Your deliverable is a rework of `.frameworks/frontend/routes/init/SKILL.md` plus
the paired reciprocal drift-guard touches on the real playground infra files, so that
`/frontend init` scaffolds the new **altitude folder structure** and the **Astro
build-then-serve playground** — and its inline infra mirrors byte-match the real
committed Phase 1 files instead of the retired plain-Vite / `.html` model they still
describe.

Working directory: `/data/projects/wp-component-editor/`. Prefix Bash commands with
`cd /data/projects/wp-component-editor && …`.

## Read first (runtime-read — the plan's line numbers are stale)

1. The live SKILL you are reworking: `.frameworks/frontend/routes/init/SKILL.md`.
2. Your two static context files: `generator/sections-to-touch.md` (scope: what to touch,
   what to preserve, the cold-read pre-flight) and `generator/mirror-parity-anchors.md`
   (the new mirror set, real source paths, drift-guard reciprocity, coordination-note
   closures, diff commands). These are authoritative for scope and parity.
3. The composition model that defines the altitude structure to scaffold:
   `.frameworks/frontend/references/composition-model.md` (§ "Altitude as a folder
   dimension" and § "The Astro static-subset conventions" are load-bearing).
4. Every real infra file your mirrors must match — read each and reproduce its live body:
   `playground/astro.config.mjs`, `playground/src/components/PlaceholderCard.astro`,
   `playground/src/pages/website/placeholder-page/placeholder-variant.astro`,
   `playground/playground.css`, `playground/determinism.css`,
   `scripts/generate-playground-nav.mjs`, `playground/.gitignore`, and the `design:*`
   keys + `astro`/`@tailwindcss/vite` deps in `package.json`. Also read the inert
   `playground/vite.config.ts` (you will delete it).

Do not assume the retired contents — read the current state of these files before
editing. The live artefact wins over anything the plan or this prompt paraphrases.

## Predecessor output (what Phases 1 and 3 actually built)

- **ffr-1-1 / ffr-1-2 (Astro foundation, Phase 1)**: the playground migrated to Astro
  build-then-serve. `astro.config.mjs` (`build.format: 'file'`, port 5173,
  `@tailwindcss/vite({ optimize: false })`, `cssMinify: false`) replaced the plain-Vite
  dev server; `vite.config.ts` was left on disk but is INERT. The placeholder is now a
  `.astro` page under `playground/src/pages/{target}/placeholder-page/` projecting into a
  shared `PlaceholderCard.astro` slot component under `playground/src/components/`. The
  nav generator was reworked to scan the BUILT `playground/dist/` tree with unbounded-
  depth recursion (no fixed target/page/variant ladder). Two ffr-1-2 deviations bear on
  you directly and are quoted in `mirror-parity-anchors.md`: the generated
  `dist/index.html` stylesheet `<link>` was DROPPED (Astro hashes the CSS into an
  `_astro/` bundle with no stable linkable path — the index is functional but unstyled),
  and `design:build` now runs `design:nav` as its final step. A new `playground/.gitignore`
  excludes the generated `dist/`, `.astro/`, and `node_modules/` trees.
- **ffr-3-1 (pin-schema graph migration, Phase 3)**: settled the altitude vocabulary to
  `page` / `section` / `element` (the former `layout` value retired) and made altitude a
  folder dimension. You do NOT touch the pin schema — you scaffold the altitude
  collection folders the composition model defines. Read composition-model.md for the
  `pages/` / `sections/` / `elements/` structure (pages and sections carry
  `wireframes/` + `design/`; elements carry only `design/` — but those per-instance
  subfolders are created at runtime by the downstream routes; init creates only the three
  empty collection folders).

## Cold-read pre-flight (before applying edits)

Run the retired-model token grep from `sections-to-touch.md` § "Cold-read pre-flight"
against the live SKILL and enumerate every hit, classifying each (a) unavoidable
metadata, (b) vestigial text needing surgical carve-out, or (c) structural node needing
scope revision. Handle the two known hits (the Step-1 refusal-message path references —
carve out only the path tokens; and the Lifecycle-Role `page-scaffold.md` entry — drop
it, retired in ffr-5-1) in this same dispatch. Record the pre-flight table in your
handoff's Acceptance Reasoning.

## What to change

Follow `sections-to-touch.md` for the section-by-section scope and
`mirror-parity-anchors.md` for the new mirror set. In summary:

- **Frontmatter `description`** — REWRITE (authorised override; record as a pre-approved
  deviation). Advertise the Astro playground project, the altitude collection folders,
  the `.astro` placeholder + `PlaceholderCard.astro`, the four `design:*` scripts, and the
  `astro`/`@tailwindcss/vite` dependency. Preserve `name`, `argument-hint`,
  `user-invocable`, `model: sonnet`, `effort: max` verbatim.
- **Step 2 directories** — retire flat `wireframes/`/`library/`; create empty `pages/`,
  `sections/`, `elements/` collection folders under the target; rework the playground
  entries to the Astro tree (`playground/src/pages/{target}/placeholder-page/`,
  `playground/src/components/`).
- **Step 3** — replace the retired mirror set with the new one (mirror bodies reproduced
  from the live real files), the four-key `design:*` block, the dependency-install step,
  and the regenerate-the-nav block reworked for `design:build` (recreates `dist/`) →
  `design:nav`. Reframe the "regenerate, never hand-edit" invariant for the build-then-
  serve model per the `schema-generation-invariant` lesson (`dist/index.html` is a
  generated artefact; regenerate via `design:build`/`design:nav`, never hand-edit).
- **Step 4** — verification table + success report name the new artefacts.
- **Lifecycle Role** — revise the "produces" paragraphs; keep the deterministic-route and
  no-`sitemap.md` framing.

### Paired real-file touches (comment-only; keeps validations `[]`)

Per `mirror-parity-anchors.md` § "Drift-guard reciprocity":
- ADD reciprocal drift-guard headers to `playground/astro.config.mjs` (a `//` block after
  `// @ts-check`), `playground/src/components/PlaceholderCard.astro` (a `//` comment
  INSIDE the `---` frontmatter fence, never an HTML comment — it must not render into
  built output), and `playground/.gitignore` (a `# DRIFT-GUARD` line).
- CLOSE the two `COORDINATION-NOTE (open)` blocks in `scripts/generate-playground-nav.mjs`
  per the human-approved dispositions (the `[ffr-1-2]` lockstep note → `(closed: ffr-7-1)`;
  the `[ffr-7-1]` unstyled-index note → `(closed: ffr-7-1 — accepted unstyled; styled
  shell deferred to Phase 8 if reframed)`). Record the unstyled-index acceptance in the
  SKILL prose too.
- DELETE the inert `playground/vite.config.ts` (human-approved) and, with it, its stale
  drift-guard. **Before deleting, grep for any live reference** to confirm nothing still
  consumes it — `rg -F 'vite.config.ts' package.json scripts/ playground/ .frameworks/`
  and `rg -F 'playground/vite.config' .` — a hit outside the file itself and its retired
  drift-guard means the deletion would orphan a live consumer; surface that as a finding
  and stop rather than deleting. (The current `design:*` scripts use `astro`, not this
  file, so a clean grep is expected.) Delete via `rm playground/vite.config.ts` (or
  `git rm`); either is fine — but do NOT `git commit`, the orchestrator owns commits
  (`agent-git-discipline`).
- Update the "(Step 3, File N of 5)" back-references in the already-reciprocal
  `playground.css` / `determinism.css` drift-guards if the mirror numbering changes.

## Lessons to apply

- **inline-embedded-infra-copy-drifts-without-a-seed-directory** (weight 2): this is the
  spine of the task. Every inline mirror must byte-match its real source (modulo the
  reciprocal header) so a fresh adopter never gets a stale scaffold, and every real
  source carries a reciprocal drift-guard pointing back. The lockstep note in Step 3
  stays and must name the current mirror set.
- **schema-generation-invariant** (weight 3): `playground/dist/index.html` is a
  generated artefact under the build-then-serve model. The SKILL must instruct
  regeneration via `design:build` (which recreates `dist/` and runs `design:nav`), never
  hand-editing the generated shell. Keep the "regenerate, never hand-edit" invariant and
  reframe it for `dist/`. Note in your handoff that this is an **analogical** application:
  unlike the schema/token artefacts the lesson is grounded in, `dist/index.html` is
  gitignored and carries no freshness test — the transferred discipline is the
  "run the generator, never hand-edit the artefact" core, not a freshness-gate citation.

## Path-reference verification (preflight before finishing)

For every file path your reworked SKILL references (the real infra source paths, the
`src/pages/{target}/…` and `src/components/…` scaffold targets, `composition-model.md`),
confirm it resolves: `git ls-files | rg -F '<path>'` for committed files, `ls <path>` for
generated/unversioned ones. A stale path forces a runtime discovery loop — catch it now.

## Boundaries — what you do NOT do

- Do NOT touch the pin schema, the pin templates, or any sibling route SKILL.
- Do NOT build the styled `dist/index.html` shell (human-decided: accept the unstyled
  index; Phase 8 owns it if reframed).
- Do NOT change any executable logic in the real infra files — the only real-file touches
  are comment/drift-guard headers, the two coordination-note token flips, and the
  `vite.config.ts` deletion.
- Do NOT create the per-`{page}`/`{section}`/`{element}` subfolders or their
  `wireframes/`/`design/` — those are runtime-created by the downstream routes; init
  creates only the three empty collection folders.

## Output

Write your implementation, then produce the generator-result handoff per
`.context/praxis/templates/handoff/generator-result.md`, with an Acceptance Reasoning
section that includes: the cold-read pre-flight table; the sections-to-touch /
sections-not-to-touch confirmation (surgical-diff scope-containment); the mirror-parity
confirmation per file (each mirror body vs its real source, drift-guard reciprocity both
ways); the coordination-note closures; the `vite.config.ts` deletion; the frontmatter
rewrite (old vs new description, core fields preserved); and the path-reference
verification results. Do NOT run `git commit` — the orchestrator owns commits.

After completing all implementation work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format defined in
`.context/praxis/templates/handoff/process-reflection.md`.
