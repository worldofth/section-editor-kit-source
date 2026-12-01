# Task Creation Result — ffr-7-1

## Task overview

ffr-7-1 — "Rework the init route SKILL — scaffold the altitude structure + Astro
playground project; update the drift-guarded inline infra mirrors (Files 1–5)". Phase 7
(init Route Rework), depends on ffr-1-review (Astro foundation) and ffr-3-review (pin-schema
graph migration), both passed. It is the phase's single implementation task.

The `init` route is the bridge that bootstraps a new build target into the `frontend`
framework. Every downstream route (content-hierarchy, wireframe, design, library) reads
and writes into the state `init` scaffolds — and through Phases 4/5/6 those routes each
created their altitude folders (`pages/{page}/`, `sections/{section}/`, `design/…`) ad hoc
"pending Phase 7's init rework". ffr-7-1 discharges that standing debt: it makes `init`
scaffold the altitude collection folders (`pages/`/`sections/`/`elements/`) and the Astro
build-then-serve playground, and it relocks the SKILL's inline infra mirrors — which still
describe the retired plain-Vite / `.html` model — to byte-match the real Phase 1 Astro
files. Without this, a fresh adopter running `/frontend init` gets a stale scaffold that
cannot build.

## Template catalogue patterns referenced

Generator: `generator/praxis-route-update.md` (the route is an existing SKILL with
embedded infra; this is a targeted-edit-at-scale rework). Applied its Static Context File
Strategy directly — a two-file scaffolding of `generator/sections-to-touch.md` (scope
discipline: sections-to-touch / not-to-touch, cold-read pre-flight) and
`generator/mirror-parity-anchors.md` (verbatim mirror set, real source paths, drift-guard
reciprocity, coordination-note closures, diff commands). Also carried the template's
predecessor-runtime-read, surgical-diff scope-containment, path-reference preflight, and
Cold-Read Pre-Flight disciplines into the prompt. **Authorised override**: the template
forbids frontmatter change, but the substrate genuinely changed (plain-Vite/.html →
Astro), and the live `description` advertises the retired model — so a `description`
rewrite is required and recorded as a pre-approved deviation (the same override ffr-5-1 and
ffr-6-1 took when their routes' natures changed).

Evaluator: `evaluator/prompt-markdown-only.md`, because `validations: []`. The load-bearing
phase is a **mirror-parity audit** (extract each inline mirror, byte-diff its body against
the real committed source, confirm reciprocal drift-guards both ways) — a specialisation of
Phase P. Phase Po skipped (project-bound praxis content, with the nuance that init's
absent-then-lay-down branch legitimately carries this project's infra bodies verbatim). A
`npm run test -- scripts/` no-regression guard is folded in as Phase 0 because the task
touches comment headers in real `.mjs`/config files and deletes one — the single-trivial-
gate composition the markdown-only template sanctions.

Documentation: `documentation/deviation.md` — the task settles multiple pre-approved
planner divergences (frontmatter rewrite, file-count reshaping, vite.config.ts deletion,
unstyled-index acceptance, altitude scaffold shape) and closes two coordination notes.

## Validations rationale

`validations: []`. The deliverable is markdown (the SKILL) plus comment-only reciprocal
drift-guard touches on real infra files and one file deletion — no automated type-check,
lint, or build applies. Confirmed against `.context/praxis/config/commands.json` (no
markdown/SKILL gate exists). The `npm run test -- scripts/` no-regression guard is folded
into the evaluator prompt (not the `validations` array) per `test-failures-never-out-of-
scope`, since the task edits comment headers in `scripts/generate-playground-nav.mjs` and
deletes `playground/vite.config.ts`. No `browser` gate: unlike wireframe/design, `init` is
a deterministic file-producer, and the mirror-parity contract is a static read (running
`/frontend init` live would create `.context/frontend` + playground trees needing
cleanup). No `[browser]`-road-test variant is warranted.

## Prompt design choices

The generator prompt is optimised for holding a **substrate migration across many surfaces
at once** without losing the route's preserved identity: the frontmatter, Step 2
directories, and Step 3 mirror set all change substrate, while the subject/target
resolution and Step-1 idempotence logic are preserved verbatim (with one carved-out
path-token update inside the refusal message). The two static context files carry the
scope and parity detail so the prompt body stays lean and the anchors survive the iterate
loop. The prompt deliberately routes the generator to runtime-read every real infra file
and reproduce its live body into the mirror rather than trusting a body cache — reproducing
bodies from the anchor file would create a third drift-prone copy, the exact anti-pattern
the governing lesson warns against, so the anchor file gives paths + diff commands, not
bodies. The three human decisions settled at task creation (accept unstyled index + close
note; delete inert vite.config.ts; retire flat dirs for altitude collection folders) are
stated explicitly so the generator does not re-litigate them.

Context files chosen: `sections-to-touch.md` (the generator cannot infer surgical scope
from the SKILL alone — it needs the touch/not-touch checklist the evaluator also greps
against) and `mirror-parity-anchors.md` (the new mirror set, real paths, drift-guard
reciprocity, and coordination-note dispositions are the load-bearing detail that would
bloat the prompt body). composition-model.md is referenced as a runtime read, not embedded,
because it is a live reference that ffr-2-1 authored and that this route consumes directly.

## Post-authoring review fixes (ffr-7 task-authoring review)

The phase-authoring review (Ready-for-execution; one Medium + three Low, no Critical/High)
prompted a "fix all" pass, applied to the prompts and reflected above:

1. **(Medium) Pre-deletion reference grep for `vite.config.ts`** — the generator prompt now
   requires grepping for any live reference (`package.json`, `scripts/`, `playground/`,
   `.frameworks/`) before deleting the inert file, surfacing a finding and stopping if a
   live consumer is found, rather than deleting blind.
2. **(Low) Shared-vs-per-target split** — `sections-to-touch.md` now marks which new Astro
   directories are shared/first-target-only (`playground/`, `src/`, `src/pages/`,
   `src/components/`) vs per-target (`src/pages/{target}/…` + the altitude collection
   folders), removing the inference the generator would otherwise make from the live SKILL.
3. **(Low) Deletion mechanism** — the generator prompt clarifies deletion via `rm`/`git rm`
   is fine but the commit stays the orchestrator's (`agent-git-discipline`).
4. **(Low) Analogical schema-generation-invariant** — the generator prompt notes the lesson
   is applied by analogy (`dist/index.html` is gitignored + carries no freshness test,
   unlike the schema/token artefacts the lesson is grounded in), so the handoff records the
   "run the generator, never hand-edit" core rather than a freshness-gate citation.

## Concerns and risks

- **Mirror bodies drift by dispatch time.** The mirrors must match the real files as they
  are at execution, not as read at authoring. The prompt's runtime-read discipline and the
  evaluator's mirror-parity audit both guard this, but if a later Phase-7 fix touches a
  real infra file, the mirror must move in lockstep — which is precisely the discipline
  being (re)installed.
- **Real-file touches blur the markdown-only framing.** The task edits comment headers in
  real `.astro`/`.mjs`/config files and deletes `vite.config.ts`. These are comment/
  deletion only (no logic), so `validations: []` holds and the Phase 0 test guard confirms
  no regression — but the evaluator must distinguish a permitted comment/drift-guard hunk
  from an illicit logic change, which Phase S makes explicit.
- **Coordination-note closure fidelity.** Two `(open)` notes close here; the documentation
  step must reproduce their origin descriptions faithfully (Carry-Forward Integrity Check)
  rather than paraphrasing — ffr-3-review M1 was exactly a paraphrased-note miss on this
  same DRIFT-GUARD note family, so the risk is live and named.
- **PlaceholderCard.astro drift-guard placement.** The reciprocal drift-guard on the
  component must sit inside the `---` frontmatter fence (a `//` comment), not as an HTML
  comment that would render into built output — a substrate constraint the prompt and
  evaluator both call out.
- **Model choice.** Generator + evaluator sonnet (matches `default_model: sonnet`; the
  work is mechanical substrate reconciliation against read-and-reproduce anchors, not novel
  design), documentation haiku. Opus is the escalation if the mirror-parity reconciliation
  proves heavier than a sonnet generator handles cleanly.
