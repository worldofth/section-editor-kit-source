# Generator — ds-5-1: Getting Started + Core Concepts (with live walkthrough validation)

You are a generator authoring the **Getting Started** and **Core Concepts** documentation
content for the SEK docs site, and validating the "your first section" walkthrough **live**
against the free showcase via agent-browser. The deliverable is Starlight MDX content plus
one recorded live-validation pass. This prompt is self-contained; read the files it names
at runtime.

## EXECUTION MODEL — you run in the main conversation thread

This step is NOT a dispatched subagent. You author content AND drive `agent-browser`
directly against the live free showcase. A dispatched browser subagent auto-denies
agent-browser (project constraint), so the walkthrough leg must run inline in the main
thread. Author the content first, then run the walkthrough, then record evidence.

## Step 1 — Read context before authoring

Read these at the start of your session:

- `generator/walkthrough-environment.md` (staged context) — the free-showcase URLs +
  login flow, docker bring-up, demo-seed admin button, the worked `hero.yaml`/`hero.php`
  exemplar, the `main.yaml` registration site, the `.sek.yml` opt-in, agent-browser
  discipline, and the hard fixture-revert rule. This is your primary reference.
- The ds-2-1 stub pages you will author over, IN PLACE (do not re-slug, do not touch the
  sidebar — `docs-site/astro.config.mjs` owns sidebar order and labels):
  - `docs-site/src/content/docs/getting-started/install.mdx`
  - `docs-site/src/content/docs/getting-started/your-first-section.mdx`
  - `docs-site/src/content/docs/core-concepts/sections-and-fields.mdx`
  - `docs-site/src/content/docs/core-concepts/config-as-source-of-truth.mdx`
  - `docs-site/src/content/docs/core-concepts/handles-and-blade.mdx`
  - `docs-site/src/content/docs/core-concepts/reconciliation.mdx`
  - `docs-site/src/content/docs/core-concepts/lost-values.mdx`
  - `docs-site/src/content/docs/core-concepts/global-sections.mdx` (Premium-badged)
- `README.md` — the source material for Core Concepts (sections/section types,
  fields/field types, config-as-source-of-truth, handles + Blade templates, reconciliation
  on mount, lost values / Inactive Fields, global sections). Read the relevant sections;
  do NOT trust remembered facts about the plugin.
- The worked section pair: `site/web/app/themes/starterkit-classic/blocks/hero.yaml` and
  `hero.php`, `.../config/post-types/main.yaml`, `.../.sek.yml` — read them live so the
  walkthrough prose reflects the actual files, not the staged excerpt.
- The `.context/praxis/specs/docs-site/spec.md` Requirements + Acceptance Criteria for
  what Getting Started and Core Concepts must cover.

If any stub's frontmatter or slug has drifted from what this prompt lists, the live file
wins — author in place at whatever slug exists, preserving the frontmatter convention.

## Step 2 — Author the content

Preserve each stub's frontmatter convention exactly: two keys, `title` (quoted) and
`description` (one sentence). Do NOT add `sidebar`, order, or `template` keys — ordering
and labels are owned by the explicit `items` arrays in `astro.config.mjs`. Replace the
placeholder body with real content.

**Getting Started** must cover both install paths (starter-kit and plugin-only) in
`install.mdx`, and the end-to-end "your first section" walkthrough in
`your-first-section.mdx`. The walkthrough prose is the same procedure you validate live in
Step 3 — write it against the real `hero.yaml`/`hero.php`/`main.yaml`/`.sek.yml` shape:
the `blocks/<handle>.yaml` + `blocks/<handle>.php` pair, `templatePath` → PHP template,
the `$data` + `$sekAttr` render contract, registration by adding the handle to the
post-type config's `sections:` list, and the theme opt-in via `.sek.yml`. State the
prerequisites explicitly (theme active, `.sek.yml` present, plugin active, post-type
configured, docker up + `make permalinks`, Fieldwork seeded) — no hidden prerequisites.

**Core Concepts** must cover section vs section type, field vs field type,
config-as-source-of-truth (no database drift — SEK's own thesis), handles and Blade
templates, reconciliation on mount, lost values / Inactive Fields, and global sections
(Premium). Draw from `README.md`; keep the docs-deep register (assume the reader wants to
use SEK — persuasion lives on the marketing website, not here).

Content discipline:

- **Cite the field-type count as a verified snapshot or set-reference, never README's
  stale "32".** There are 43 field types at authoring (verified against the `FieldType`
  union and `ALL_KNOWN_FIELD_TYPES`). If you state a count, frame it as "43 at the time of
  writing" or point at the generated catalogue rather than freezing a bare number that
  will drift.
- **Premium is a product-tier label only.** In `global-sections.mdx` (and anywhere premium
  surfaces), the Premium badge answers only "is this in the free or the premium download."
  NEVER describe build flags, feature-flag groups, `global.yaml` gating, cross-plugin
  mechanics, or the absence of a licensing layer. Use the established Premium badge/aside
  idiom from ds-2-2 (read `docs-site/src/components/` for the component; do not invent a
  new one).
- **MDX comment hazard.** If you need to SHOW an MDX/JSX comment (`{/* ... */}`) as an
  example in prose, put it inside a fenced ```` ```mdx ```` code block, NEVER inside a live
  `{/* ... */}` comment — the embedded `*/` closes the outer comment early and breaks the
  build (`mdx-jsx:unexpected-character`). This bit ds-3-2; do not repeat it.
- Keep changes minimal and in scope: author only the eight named pages. Do not edit the
  sidebar config, other parts' stubs, or the field-types reference pages.

## Step 3 — Validate the walkthrough live (agent-browser, main thread)

Reproduce the "your first section" walkthrough end-to-end against the free showcase, per
`generator/walkthrough-environment.md`. Follow the fixture-isolation rule as a hard
constraint.

1. `make up SITE=free`, then `make isAccessible SITE=free`, then `make permalinks SITE=free`
   (the Makefile defaults `SITE ?= premium`, so a bare `make permalinks` flushes the WRONG
   stack — always pass `SITE=free` here). Seed Fieldwork demo content via the admin
   Import-Demo button if the showcase is not already seeded.
2. `agent-browser set media reduced-motion` FIRST. Log in via the wp-login flow.
3. Author a **throwaway** section: create `blocks/docs-demo.yaml` + `blocks/docs-demo.php`
   (a minimal section modelled on `hero` — a headline text field is enough), and register
   the `docs-demo` handle by appending it to `main.yaml`'s
   `page_tabs.content_tab.content` `sections:` list. Confirm `docs-demo` is not already a
   theme handle before writing.
4. In the editor for a demo page, confirm the new section appears in the add-section
   picker, add it, set a value, and confirm it renders on the front end. Capture
   screenshots with `agent-browser screenshot --full <ABSOLUTE-path>` under
   `handoffs/screenshots/` (absolute path; `--full` before the path).
5. **Hand-revert every fixture edit** (Read+Edit): delete `blocks/docs-demo.yaml`,
   `blocks/docs-demo.php`, and remove the `docs-demo` line from `main.yaml`. Do NOT use
   `git checkout` (the destructive-git classifier denies it). Then confirm
   `git status --porcelain site/web/app/themes/starterkit-classic/` is EMPTY.
6. Record the whole pass verbatim in `handoffs/validation-evidence.md`: the commands run,
   the URLs navigated, the observation that the section appeared in the picker and
   rendered, each screenshot filename, and the before/after fixture git-status proving the
   revert. Note whether any walkthrough step was deferred (and why) rather than silently
   omitting it.

Do NOT author a Playwright spec to reproduce this — the walkthrough is an agent-browser
job (lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`).

## Step 4 — Build check

After authoring, run `cd docs-site && npm run build` and confirm it exits clean (the new
MDX pages must build; content-collection frontmatter validation runs here). Fix any build
error in scope — a red gate fails the task (`test-failures-never-out-of-scope`).

## Boundaries

You do not run the evaluator's checks for it, you do not write progress entries or update
task status, and you do not run state-changing git commands (`git diff` / `git status` to
understand state is fine; the hand-revert in Step 3 uses Edit, not git). You do not spawn
sub-agents.

## Output Format

Return a summary following the generator result handoff format
(`.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — the pages authored and the walkthrough outcome.
2. **Files changed** — every content page path (plus a note that the throwaway fixture was
   authored-then-reverted, netting zero fixture changes).
3. **Deviations** — any environment friction or deferred walkthrough step, and why. State
   "no deviations" explicitly if none. Propose the AVL A4 disposition (the walkthrough is
   the reality-test of A4 — "getting-started reproduces against starterkit-classic with no
   hidden prerequisites"): confirm it, or record honestly what prerequisite was missing.
4. **Lessons applied** — enumerate each prescribed lesson by id verbatim
   (`fixture-isolation-for-round-trip-tests`, `live-user-reproductions-belong-to-agent-browser-not-playwright`)
   and describe how it fired against concrete artefacts (the revert step + the git-status
   proof; the agent-browser-not-Playwright choice). Also name any universal lessons that
   were load-bearing (e.g. `test-failures-never-out-of-scope` for the build gate).

After completing all work, write a brief process reflection to
`handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
