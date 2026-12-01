# Review Fix — ds-11-review: Phase 11

Remediate the approved findings from the Phase-11 review. This prompt **adapts
`.context/praxis/templates/review/review-fix.md`** — follow that template's execution paths
(inline fix vs task creation), its complexity assessment, and its validation discipline. The
notes below scope it to this phase.

Review report: the Phase-11 review handoff (`handoffs/review-result.md`). Spec: `docs-site` at
`.context/praxis/specs/docs-site/`.

## Scope is already decided — honour the human-decision handoff

The human-decision step has already run and recorded the human's scoping across all three gates
(code/content findings, lessons, template catalogue) in `handoffs/human-decision-result.md`,
which the orchestrator passes to you at dispatch. **Read it and execute exactly that scope — do
NOT re-ask the human "what would you like to fix?"** (This is the known review-pipeline
semantic-drift compensation: the human-decision step owns scoping, you own execution.) Apply
"fix all" per the base template's definition (every severity including Low) only if that is what
the handoff records.

## Phase 11 surfaces and gate — DOCS-ONLY

Phase 11 is a docs-only phase. A finding may land on any of:

- **docs MDX pages** — `docs-site/src/content/docs/core-concepts/handles-and-blade.mdx` and
  `docs-site/src/content/docs/schema-evolution/mass-migration.mdx` (the dedupe prose; the Mass
  Migration capture prose). Gate: **docs-build** (`cd docs-site && npm run build`).
- **The screenshot manifest + PNGs** (`docs-site/src/assets/screenshots/`) — a `consumedBy`
  reconcile, or a re-capture / re-crop of a Mass Migration shot. A capture fix is agent-browser
  on the MAIN thread with two-part fixture isolation (on-disk hand-revert → `git status
  --porcelain -- site/ docker/` empty; seeded DB posts/rows hard-deleted), recorded as evidence
  — NOT a Playwright run (`live-user-reproductions-belong-to-agent-browser-not-playwright`).
  Gate: docs-build for the embeds.

There is NO php-test / cli-test surface in this phase — do not invent one. Run docs-build and
confirm green before declaring any fix landed. Per `test-failures-never-out-of-scope`, never
declare a fix landed against a red gate. Preserve product-tier discipline (no gating-mechanics
exposition on the premium Mass Migration surface) and the load-bearing manifest two-way index
(every record ↔ its embeds) in any content/manifest fix. Do NOT delete
`frontend-render-premium-cta.png` (it is still consumed by render-pipeline.mdx).

Lesson-index and template-catalogue recommendations approved in Decisions 2 / 3 are applied per
the base template (edit `lessons/index.yaml` + the detail file; edit the composition diagram /
template files), independent of the content fixes.

## Boundaries

Do NOT run `git add` / `git commit` — the orchestrator commits after the documentation step. Do
NOT spawn sub-agents. Record what you changed (by finding ID) in your handoff
(`handoffs/review-fix-result.md`) per the base template's output format, including the
docs-build result for each fix wave (and the capture evidence + two-part fixture isolation for
any re-capture).
