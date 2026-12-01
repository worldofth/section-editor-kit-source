# Evaluator — ffr-7-1 (markdown-only deliverable + comment-only real-file touches)

You are the evaluator for ffr-7-1, whose deliverable is a rework of
`.frameworks/frontend/routes/init/SKILL.md` plus comment-only reciprocal drift-guard
touches on the real playground infra files. The task's `validations` array is `[]`, so
this is the markdown-only evaluator shape adapted from
`.context/praxis/templates/evaluator/prompt-markdown-only.md`: Phase 1 (Mechanical
Checks) is dropped; Structural, Mirror-Parity, and Qualitative verification are
first-class. One mechanical guard is folded in as Phase 0 (below) because the task
touches comment headers in real `.mjs`/config files and deletes one.

Working directory: `/data/projects/wp-component-editor/`. Prefix ALL Bash commands with
`cd /data/projects/wp-component-editor && …`. `grep` is aliased to `rp` — use the Grep
tool or call `rg` directly.

Read the generator's handoff at `handoffs/generator-result-*.md` (latest iteration) and
the task's static context files (`generator/sections-to-touch.md`,
`generator/mirror-parity-anchors.md`) before beginning. Confirm `validations: []` in
`tasks/index.yaml`.

Verdict: `pass`, `iterate`, or `fail` (fail only on iteration 3).

## Fast-path for targeted-fix iterations

If iteration N>1 and the generator reports only targeted fixes, verify the named fixes
plus re-run the mirror-parity audit (Phase P). Re-verify all phases only on structural
changes.

## Phase 0 — No-regression mechanical guard (folded single-gate)

The task edits comment headers in `scripts/generate-playground-nav.mjs` and deletes
`playground/vite.config.ts`. Confirm no script test regressed:

```
cd /data/projects/wp-component-editor && npm run test -- scripts/ > /tmp/ffr71-scripts.log 2>&1; echo "exit=$?"
```

Read the logfile; confirm exit 0 and the nav-generator / floor / motion script suites
stay green. A red suite is a finding (per `test-failures-never-out-of-scope` — a
comment-only edit that reddens a test means something real broke; do not pass it).

## Phase S — Structural Verification

1. `git status` — the modified/new files should be: `init/SKILL.md`; the real infra
   files that received reciprocal drift-guards (`playground/astro.config.mjs`,
   `playground/src/components/PlaceholderCard.astro`, `playground/.gitignore`); the
   coordination-note closures in `scripts/generate-playground-nav.mjs`; the DELETION of
   `playground/vite.config.ts`; and task-folder bookkeeping. Any executable-logic change
   to a real infra file (a non-comment diff hunk in astro.config.mjs, the nav generator's
   functions, the CSS rules, or package.json beyond the `design:*` keys) is a finding —
   the real-file touches are comment/drift-guard only (plus the vite.config.ts deletion).
2. Confirm `playground/vite.config.ts` no longer exists (`git status` shows it deleted;
   `ls playground/vite.config.ts` fails). Run the deletion probe as a STANDALONE command,
   never `&&`-chained ahead of other checks.
3. Confirm the drift-guard headers were ADDED to the three real files that lacked them
   (`rg -n 'DRIFT-GUARD' playground/astro.config.mjs playground/src/components/PlaceholderCard.astro playground/.gitignore` — each returns ≥1 hit), and that `PlaceholderCard.astro`'s
   drift-guard sits INSIDE the `---` frontmatter fence (a `//` comment, not an HTML
   comment that would render).
4. Confirm the two `COORDINATION-NOTE (open)` blocks in the nav generator are now
   `(closed: ffr-7-1 …)` (`rg -n 'COORDINATION-NOTE' scripts/generate-playground-nav.mjs`
   returns zero `(open)` and two `(closed: ffr-7-1` hits).

## Phase P — Mirror-Parity Audit (load-bearing)

This is the task's core contract (`inline-embedded-infra-copy-drifts-without-a-seed-
directory`). For each shared-infra mirror in the reworked SKILL, extract its inline code
block and confirm the body a fresh adopter would receive is functionally identical to the
real committed source, per `generator/mirror-parity-anchors.md` § "Diff commands":

- `playground/astro.config.mjs`, `playground/playground.css`, `playground/determinism.css`,
  `scripts/generate-playground-nav.mjs`, `playground/.gitignore`,
  `playground/src/components/PlaceholderCard.astro` — mirror body vs real source.
- The permitted divergences are exactly: the reciprocal drift-guard header (each side
  names the other's location — confirm BOTH directions exist, do not flag the difference);
  the two spec-internal coordination-note blocks in the nav generator (mirror may omit
  them); and the documented tokens-CSS path genericisation note in playground.css. Any
  OTHER functional divergence is a drift finding — a fresh adopter would get a stale
  scaffold, which is precisely what this task exists to prevent.
- Confirm the `.astro` placeholder mirror matches the real
  `playground/src/pages/website/placeholder-page/placeholder-variant.astro` with only the
  `{target}`-for-`website` substitution and the fixed relative import paths.
- Confirm the `design:*` block carries all FOUR keys with the exact values from the real
  `package.json`, and the dependency-install step names `astro` + `@tailwindcss/vite`
  (not the retired `@vitejs/plugin-react`).

## Phase Po — Skipped

Praxis-framework markdown task authored AT this project FOR this project's `frontend`
workflow; skip-by-default per `templates/evaluator/prompt-markdown-only.md` Phase Po
codification. The standard grep would surface project-bound paths (`playground/`,
`../src/styles/tokens.generated.css`), `npm run` invocations, and the project's own
identifiers — these are the project's own, not portability leakage. Note the nuance: the
`init` route's absent-then-lay-down branch IS meant to bootstrap a fresh adopter, so the
inline mirrors legitimately carry this project's infra bodies verbatim (the lesson
explicitly accepts project-bound inline mirrors when single-file scope forbids a seed
directory). Task exempt from `three-layered-portability-discipline`.

## Phase Q — Qualitative Review

Read the reworked SKILL in full (`git diff` for tracked hunks; Read for the whole file).
Confirm:

- **Surgical-diff scope-containment**: `git diff .frameworks/frontend/routes/init/SKILL.md`
  shows hunks only against the Sections-to-TOUCH headings from `sections-to-touch.md`.
  A hunk against a NOT-to-touch section (the subject/target resolution rules; the Step-1
  idempotence logic beyond the carved-out refusal-message path tokens) is a finding.
- **Frontmatter rewrite**: `description` reworked to the Astro/altitude substrate;
  `name` / `argument-hint` / `user-invocable` / `model: sonnet` / `effort: max` preserved
  verbatim.
- **Altitude scaffold**: Step 2 creates empty `pages/` / `sections/` / `elements/`
  collection folders (flat `wireframes/`/`library/` retired) and the Astro
  `src/pages/{target}/…` + `src/components/` tree, consistent with composition-model.md.
  The per-instance subfolders are NOT created by init.
- **Cold-read carve-outs**: the Step-1 refusal-message path references were updated to the
  Astro tree (path tokens only, logic preserved), and the retired `page-scaffold.md`
  entry was dropped from Lifecycle Role.
- **Lessons embedded**: the `schema-generation-invariant` framing (regenerate `dist/`
  via `design:build`/`design:nav`, never hand-edit) is present and reframed for
  build-then-serve; the `inline-embedded-infra-copy-drifts` lockstep note names the
  current mirror set.
- **Unstyled-index acceptance** is recorded in the SKILL prose (the nav is functional;
  links resolve) matching the coordination-note closure.

## What you do NOT do

You do not commit, do not modify the deliverable, do not run the `/frontend init` route
live (it would create `.context/frontend` + playground trees needing cleanup — the
mirror-parity audit is a static read, which is the designed verification). Set verdict
and capture verbatim evidence for every finding.

## Output

Return the evaluator-result handoff per
`.context/praxis/templates/handoff/evaluator-result.md`, with the mirror-parity table
(per file: body-match / drift-guard-both-ways / verdict) as the load-bearing evidence.
Write a process reflection to `handoffs/process-reflection-evaluator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
