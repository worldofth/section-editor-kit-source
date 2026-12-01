# Review Fix — ds-9.5-review: Phase 9.5

Remediate the approved findings from the Phase-9.5 review. This prompt **adapts
`.context/praxis/templates/review/review-fix.md`** — follow that template's execution
paths (inline fix vs task creation), its complexity assessment, and its validation
discipline. Adaptation is minimal; the notes below scope it to this phase.

Review report: the Phase-9.5 review handoff (`handoffs/review-result.md`). Spec:
`docs-site` at `.context/praxis/specs/docs-site/`.

## Scope is already decided — honour the human-decision handoff

The human-decision step has already run and recorded the human's scoping across all three
gates (code findings, lessons, template catalogue) in `handoffs/human-decision-result.md`,
which the orchestrator passes to you at dispatch. **Read it and execute exactly that
scope — do NOT re-ask the human "what would you like to fix?"** (The base template opens
by asking; here the decision is already made. This is the known review-pipeline
semantic-drift compensation: the human-decision step owns scoping, you own execution.)
Apply "fix all" per the base template's definition (every severity including Low) only if
that is what the handoff records.

## Phase 9.5 surfaces and gate

The deliverables you may need to touch are all docs-site / repo-config, not application
code:

- docs MDX pages under `docs-site/src/content/docs/**` (CLI, getting-started, core-concepts,
  defining-sections, reference, schema-evolution, `index.mdx`).
- the screenshot manifest `docs-site/src/assets/screenshots/manifest.yaml` and the PNGs
  beside it.
- the root `package.json` `sek` script.
- the synced-tabs components / imports in the converted pages.

The validation gate is **docs-build** (`cd docs-site && npm run build`) — run it after any
MDX/manifest/component edit and confirm it is green before declaring a fix landed. If a
fix touches a captured asset (a re-shoot), that is agent-browser capture on the MAIN
thread with fixture isolation, recorded as evidence (per the phase's capture lessons) —
not a Playwright run. Preserve product-tier discipline and the load-bearing `_generated`
imports in any content fix.

Lesson-index and template-catalogue recommendations approved in Decisions 2 / 3 are
applied per the base template (edit `lessons/index.yaml` + the detail file; edit the
composition diagram / template files), independent of the code fixes.

## Boundaries

Do NOT run `git add`/`git commit` — the orchestrator commits after the documentation step.
Do NOT spawn sub-agents. Record what you changed (by finding ID) in your handoff
(`handoffs/review-fix-result.md`) per the base template's output format, including the
docs-build result for each fix wave.
