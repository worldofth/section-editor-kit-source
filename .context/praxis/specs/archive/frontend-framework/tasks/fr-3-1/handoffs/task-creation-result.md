# Task Creation Result — fr-3-1

## Task overview

fr-3-1 is the sole implementation task of Phase 3 (the `init` route). It authors one portable file, `.frameworks/frontend/routes/init/SKILL.md`, the deterministic scaffold route a user runs once (`/frontend init <target>`) to stand up a project's `.context/frontend/` tree and instantiate a playground for an initial target. It is the first route SKILL in the frontend tree — `routes/` did not exist before this task. In the spec's arc it is the bridge between the Phase 1 skeleton/references/templates and the Phase 4–7 conversational routes: those routes all write into the `.context/frontend/` state `init` scaffolds. Phase 3 depends on Phases 1 and 2, both complete (all five dependency tasks passed on iteration 1).

## Template catalogue patterns referenced

Base pipeline: `standard-pipeline.yaml` (generator → evaluator → documentation).

Generator: `templates/generator/skill-implementation.md`, adapted in content-authoring mode (empty `context[]` + an annotated runtime-read list), mirroring the fr-1-3 precedent. The prompt directs the generator to mirror the sibling scaffold archetype `.frameworks/brand/routes/init/SKILL.md` (the 4-step shape: Lifecycle Role / Pre-Flight Idempotence Check with verbatim refusal / Create Directories / Write Scaffold Files with the four-backtick outer-fence trick / Verification table + verbatim success report), adapting the scaffolded content to frontend's Data Models.

Evaluator: `templates/evaluator/prompt-markdown-only.md`, adapted for the SKILL deliverable. Phases S / P / Po / Q from the markdown-only variant, plus an added **Phase D — Scaffold-Parity vs Data Models** (the load-bearing structural check: the scaffolded `.context/frontend/` + `playground/{target}/` layout byte-matches Data Models, the idempotence-refusal block is present, and the playground-instantiation resolution is reflected in the SKILL). No Phase X (pin-schema parity) — `init` creates an empty `library/` directory and does not author the pin schema, so fr-3-1 is not one of the four cross-source-schema-parity sources.

Documentation: `templates/documentation/deviation.md` (not standard) — the task carries genuine planner-delegated latitude (see Prompt design choices). Documentation step model overridden from the standard-pipeline default (haiku) to sonnet, matching fr-1-3, because the deviation-format doc step is the most procedurally involved in the phase.

Template approach: adapting (each of the three prompts adapts its template with task-specific guidance; none is copied verbatim).

## Validations rationale

`validations: []` (confirmed against `.context/praxis/config/commands.json` and the task index). The deliverable is a markdown SKILL with no source code — there is nothing to type-check, lint, test, or build, and no browser surface (the SKILL is authored, not executed; a live scaffold happens only when a user invokes `/frontend init`). The evaluator's Phase Po (portability grep) and Phase D (scaffold-parity) are the load-bearing gates in place of mechanical checks.

## Prompt design choices

The generator prompt is optimised for two things: faithful mirroring of the proven scaffold archetype, and a clean resolution of the one open design decision. It instructs a live read of the brand init SKILL (authoritative over any excerpt), grounds every scaffolded path in spec Data Models (byte-match, not memory), and carries a Predecessor Output section describing the committed Phase 2 playground infra — crucially that `scripts/generate-playground-nav.mjs` is genuinely per-target and generic (scans `playground/` for target/page/variant; `website` is only a sample fixture), so a per-target instantiation need only create the `playground/{target}/` subtree and rely on `design:dev` to regenerate the nav.

The open decision the generator must resolve and record as a `pre_approved: true` / `budget_counted: false` deviation: whether `init` lays down the shared playground infra (vite config / stylesheet / determinism CSS / nav script / `design:*` scripts) when absent in an adopting project, or assumes Phase 2 committed it and only instantiates the per-target subtree. This is the tension between the dogfooding project (infra exists) and the framework's portability promise (a fresh adopter has no infra). The prompt suggests a present-then-skip / absent-then-lay-down conditional as a defensible resolution but leaves the choice to the generator, and requires both idempotence behaviours to coexist: refuse a non-empty per-target tree, and handle already-present shared infra without duplicating/overwriting. This latitude is why documentation is `deviation.md`.

Portability (`three-layered-portability-discipline`) is threaded as the load-bearing content constraint: the SKILL's scaffolded file bodies must use `{subject}`/`{target}` parameters, never a baked `wp-component-editor` or literal `website`, with a generator self-grep before handoff and a uniform evaluator sweep aligned to the Phase 1 portable-tree tasks. No static context files were created — the prompt's runtime-read list points the generator at live files (archetype, spec, Phase 1/Phase 2 outputs), and a static context file would only restate what those files already carry (the fr-1-3 precedent used the same empty-`context[]` + runtime-read-list shape).

## Concerns and risks

The scaffold-parity check depends on the spec's Data Models staying the authoritative layout source; if the generator drifts from Data Models the evaluator's Phase D catches it, but a Data Models ambiguity (e.g. whether `library/` is created empty or seeded) would surface as an iterate cycle — mitigated by the prompt telling the generator to resolve seed-content strategy explicitly and record it.

The playground-instantiation decision is genuinely open; a generator that resolves it toward "assume infra exists" ships a SKILL that cannot bootstrap a fresh adopter, while "always lay down infra" risks duplicating committed files. The prompt frames both consumers and requires the resolution to be reflected in the SKILL body and cross-checked by the evaluator against the handoff claim, so a mismatch is caught — but the decision's downstream correctness is only fully exercised when a real `/frontend init` runs, which is out of scope for this authoring task and noted for the Phase 3 review.

Thin validation coverage is inherent to a markdown SKILL that is authored-not-executed: there is no runtime gate, so Phase Po and Phase D carry the weight. This matches the Phase 1 precedent (fr-1-1/fr-1-2 dispatch and catalogue files were also structurally-not-runtime evaluated) and is appropriate for the deliverable.
