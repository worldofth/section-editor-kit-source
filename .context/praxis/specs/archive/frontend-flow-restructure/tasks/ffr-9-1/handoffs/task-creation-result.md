# Task Creation Result — ffr-9-1

## Task overview

ffr-9-1 (Phase 9, Diagrams / Cross-Spec Reconciliation & Closure) refreshes the two frontend
architecture flow diagrams so they describe the framework as it is now implemented after Phases 1–8
of `frontend-flow-restructure`. The deliverables are exactly two files:
`.context/praxis/diagrams/architecture/frontend-framework-flow.md` and
`.context/praxis/diagrams/architecture/frontend-quality-floor-flow.md`. Both currently describe the
pre-restructure world — a `sitemap → wireframe(content) → wireframe(layout) → design` descent, raw
Tailwind HTML variants in an isolated Vite playground, a flat four-file `index.html` pin accreting
into a flat `library/{pin-id}/`. The task rewrites each diagram's flow block and reading-notes prose
to the shipped shape (three-stage `content-hierarchy → wireframe → design`, non-enforced bidirectional;
Astro build-then-serve render surface with the gate on built output; the floor/motion/budget/adversarial
apparatus design-only; the altitude folder dimension; the graph two-tree pin with `child-references` +
`render-link`; altitude-keyed library), appends a dated changelog entry, and proves each diagram still
parses as valid Mermaid before handoff. It is the first of Phase 9's two content tasks; ffr-9-2 owns the
governing-spec reconciliation and the `routes.md` init-entry fix.

## Template catalogue patterns referenced

The manifest names `generator/praxis-reference-or-template-authoring.md` as the base, but this is a
**COMBINING + documented DEPART** case, not a straight adaptation. That template explicitly disclaims
Mermaid-diagram deliverables ("If your deliverable IS a Mermaid diagram or a SKILL.md, you are on the
wrong template"), and there is no dedicated diagram-authoring generator template in the catalogue. The
prompt therefore keeps the parts of that template that genuinely fit a targeted two-file edit — the
Sections-to-TOUCH / Sections-NOT-to-TOUCH discipline, the cold-read pre-flight, verbatim-anchor Edits,
and the empty-`context[]` + live-read runtime list — and GRAFTS ON `generator/general.md`'s "Mermaid
parse self-check for diagram-authoring / -refresh tasks" as the load-bearing pre-handoff gate. The
advisory template's cross-source schema-parity machinery (per-identifier byte-parity greps against N
canonical sources) is deliberately STRIPPED: a Mermaid diagram is not one of the pin-schema's six parity
sources, so those greps do not apply here.

The evaluator adapts `evaluator/prompt-markdown-only.md` (validations `[]`) and composes the mermaid-cli
parse as a **Phase 0** mechanical gate under the template's single-trivially-green-gate exception —
there is no `mermaid` command in `config/commands.json`, so the parse check is a generator+evaluator
discipline rather than a `validations` entry. The documentation step adapts `documentation/deviation.md`
because the diagram rewrite carries authoring latitude (node/edge phrasing and the status-field call) and
the task's `diagrams` array is non-empty.

## Validations rationale

`validations: []`. The deliverable is two Markdown-wrapped Mermaid diagrams with no automated runtime
check — no `.ts`/`.tsx`/`.php` source, no scripts, no build output. The mermaid-cli parse is the real
correctness gate and is run at BOTH ends (generator Step 6 self-check; evaluator Phase 0), but it is not
a `config/commands.json` command, so it does not belong in the `validations` array. The load-bearing
evaluator phases are Phase 0 (both diagrams parse clean) and Phase P (a residue sweep proving zero live
Vite / raw-Tailwind-HTML / flat-library / four-file-`index.html`-pin tokens survive, plus a presence
check that the new three-stage/altitude/Astro shape is actually drawn). Phase Po is skipped (project-bound
praxis diagram content).

## Prompt design choices

The prompt is optimised for two things: (1) the reader of each updated diagram sees the shipped shape
and (2) neither diagram ships unrendered. The delta section (Step 2) enumerates every correction from
the shipped implementation so the generator rewrites against reality, not against a paraphrase — and the
runtime-read list points it at `composition-model.md` as the canonical source of the new shape, with an
explicit live-files-win instruction. Step 2's Pipeline-shape paragraph also states what is RETAINED, not
only what changes: `sitemap` remains the upstream whole-site-IA node feeding `content-hierarchy` (not one
of the three per-page stages, not retired) and `init` remains the bootstrap — so the three-stage rewrite
does not leave the generator guessing the fate of the still-live upstream nodes. The Sections-to-TOUCH /
NOT-to-TOUCH split (Step 3) protects the
frontmatter identity keys and prior changelog entries (append-only) while naming exactly which mermaid
block and prose region to rewrite. The status-field question is pinned as a DEFAULT with rationale
(keep `implemented`; the code shipped, so the diagrams describe implemented reality — the reopen is an
edit-for-accuracy, not a demotion) and any departure is pre-approved latitude that must be recorded as a
deviation. The Mermaid lexer discipline (Step 5) and the mandatory parse self-check (Step 6) are grafted
in from `general.md` precisely because the base template has no diagram guidance; they are what keep a
lexer-breaking string (literal `;`, raw `</>`, HTML entities) from shipping unrendered and costing a full
evaluator iteration. No static context files were staged: the two diagrams are the deliverables and the
one canonical source (`composition-model.md`) is read live, so a frozen snapshot would only drift.

## Predecessor deviations reflected

The delta draws on load-bearing deviations from the implementation phases, each of which changes a name,
path, or structure a diagram node references: ffr-5-1 retired `page-scaffold.md` and made wireframe a
rendered stage (durable notes under `pages/{page}/wireframes/`, rendered `.astro` under
`playground/src/pages/...`); ffr-6-1 moved pins to altitude-keyed `pages|sections|elements/{id}/design/{pin-id}/`,
retired the four-file `index.html` pin for the `.astro` + three-durable-file two-tree split, and relocated
the direction-contract to the frontmatter fence; ffr-8-1 repointed library to the altitude-keyed
`design/*/meta.yaml` globs (flat `library/{pin-id}/` retired); ffr-7-1 made the playground Astro
build-then-serve and deleted `playground/vite.config.ts`. These are why the residue grep targets `vite`,
`raw-tailwind`, `library/{`, and `index.html`.

## Concerns and risks

The chief risk is a diagram that parses clean but still reads as the old model in a node the generator
did not fully rewrite — a stale "raw-Tailwind-HTML variants" label or a "wireframe → layout" edge left
in place. The residue grep (run at both ends) plus the Phase P presence check for the new shape are the
backstop; the cold-read pre-flight surfaces the residue set before the edit so nothing is missed. A
second, milder risk is the status-field call reading as ambiguous — the prompt pins a default and makes
any departure a recorded deviation so the evaluator can audit it. A third is a Mermaid lexer break from a
newly-introduced raw `<`/`>` (the existing diagrams already use `<br>` in labels, which is tolerated; the
prompt directs the generator to mirror the existing label style rather than introduce new raw-angle forms)
— the mandatory parse self-check catches any break before handoff.
