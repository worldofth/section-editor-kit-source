# Generator — fr-3-1: `.frameworks/frontend/routes/init/SKILL.md` (the `init` scaffold route)

You are a generator authoring the `frontend` framework's `init` route — the deterministic scaffold SKILL that a user runs once (`/frontend init <target>`) to stand up a project's `.context/frontend/` tree and instantiate a playground for an initial target. This is the first route SKILL in the `frontend` tree; the `routes/` directory does not exist yet and you create it. `init` is subject-agnostic, per-target, and refuses on a non-empty tree.

Read `.context/praxis/specs/frontend-framework/spec.md` (Requirements, Architecture Overview, and especially the **Data Models** section — the `.context/frontend/` per-target state layout and the `playground/{target}/` served-surface layout) and `.context/praxis/specs/frontend-framework/project-plan.md` (Phase 3, task fr-3-1, including its Gotchas) before you begin.

## Deliverable

One file: `.frameworks/frontend/routes/init/SKILL.md` — a deterministic scaffold route SKILL following the sibling `init` archetype. Nothing else. You create the `routes/init/` directory as part of writing this file.

## The archetype you mirror (read it live — it is authoritative over any excerpt here)

`.frameworks/brand/routes/init/SKILL.md` (720 lines) is the proven scaffold archetype. Read it in full and mirror its shape, adapting the scaffolded content to `frontend`'s Data Models. Its landmarks:

- `## Lifecycle Role` — a short statement of when the route runs and what it produces.
- `## Step 1 — Pre-Flight Idempotence Check` — detect a non-empty target tree and **refuse** with a verbatim refusal block. This is the load-bearing idempotence contract: a second run against an already-scaffolded tree must not clobber existing work.
- `## Step 2 — Create Directories` — the directory skeleton.
- `## Step 3 — Write Scaffold Files and Copy Seed Content` — each scaffolded file inline under a `### File N of M` heading. **Use the four-backtick outer-fence trick** (as the brand archetype does at its File 1 / File 2 boundaries) whenever a scaffolded file body itself contains a triple-backtick fenced block, so the inner fence does not prematurely close the outer one. If any scaffolded content is copied recursively from an existing tree, describe it under a `### Recursive copy operations` subsection.
- `## Step 4 — Verification and Success Report` — a verification table (one row per created artefact: exists? / correct? ) and a verbatim success-report block the route prints on completion.

Give the SKILL the full **user-invocable route** frontmatter — `name`, `description`, `argument-hint: <target>`, `user-invocable: true`, `model`, `effort` — modelled on a user-invocable sibling route such as `.frameworks/brand/routes/check/SKILL.md`. Frontend `init` takes a `<target>` argument and is dispatched via `/frontend init`, so it is user-invocable. Note the deliberate difference from the brand `init` archetype: brand's `init` carries only `name` + `description` in its frontmatter because it takes no argument — mirror the brand init archetype for the **step shape and body**, but take the frontmatter from the user-invocable route convention, not from the brand init frontmatter. Match the frontend framework's `references/communication-style.md` for prose style.

## What `init` scaffolds (byte-match spec Data Models)

Ground every scaffolded path in the spec's **Data Models** section — do not re-derive the layout from memory. Per Data Models:

- The per-target state tree: `.context/frontend/subjects/{subject}/targets/{target}/` containing `sitemap.md`, `wireframes/`, and `library/`. `{subject}` is the brand subject the framework keys context on (one subject → many targets); `{target}` is a build target such as `website` or `starterkit`. Both are parameters supplied to `init`, never hardcoded.
- The served surface: `playground/{target}/` holding the per-target page/variant HTML the nav generator lists.

Confirm the exact directory and file names against Data Models before writing them into the SKILL. The scaffold the SKILL prescribes is checked byte-for-byte against Data Models by the evaluator (Phase D).

## Predecessor Output — the Phase 2 playground infra `init` instantiates against

Phases 1 and 2 are complete (all five dependency tasks passed on iteration 1). `init` depends on the tree Phase 1 authored and the playground infra Phase 2 committed. Read the current state of these files before writing — do not assume contents:

- `.frameworks/frontend/routes.md` (fr-1-1) already lists `init` under its Bootstrap stage as "subject-agnostic, per-target, non-empty-tree refusal". Your SKILL must honour that catalogue description.
- `.frameworks/frontend/references/context-consumption.md` and `.frameworks/frontend/templates/` (fr-1-3) — the design-artefact templates (`sitemap.md`, `priority-guide.md`, `page-scaffold.md`, `pin-rationale.md`, `pin-meta.yaml`) the routes consume. Decide whether `init` copies any of these into the scaffolded `.context/frontend/` tree as seed content, or whether the routes read them in place from `.frameworks/frontend/templates/` (see the design decision below).
- The **committed Phase 2 playground infra** — read these to know what already exists in this project:
  - `playground/vite.config.ts` — a standalone `defineConfig` (`root: __dirname`, `base: './'`, `server.watch.ignored: ['**/site/**']`).
  - `playground/playground.css` — the unscoped stylesheet (`@import "tailwindcss"` + `@import "../src/styles/tokens.generated.css"` + a plain `@theme` map + `@import "./determinism.css"`).
  - `playground/determinism.css` — unconditional animation/transition neutralisation for stable capture.
  - `scripts/generate-playground-nav.mjs` — the nav generator. It is **genuinely per-target and generic**: it scans `playground/`, treating every top-level directory as a target, every dir inside as a page, every `*.html` as a variant, and writes `playground/index.html`. It is NOT hardcoded to `website` — `website` is only the sample fixture fr-2-1 created at `playground/website/home/variant-{a,b}.html`.
  - `package.json` scripts `design:nav` (`node scripts/generate-playground-nav.mjs`) and `design:dev` (`npm run design:nav && vite --config playground/vite.config.ts` — regenerates the nav on every dev-server start).

Because the nav generator is generic and `design:dev` regenerates the nav across all targets, `init` instantiating a `playground/{target}/` subtree only needs to create the per-target directory tree (a `{page}/{variant}.html` scaffold that links `playground/playground.css`); the nav index regenerates automatically on the next `design:dev`. Do NOT re-author or duplicate the shared infra (vite config, stylesheet, nav script) that Phase 2 already committed — unless you resolve the portability decision below in favour of laying it down when absent.

## The design decision to resolve and record (this is why documentation uses the deviation format)

The spec and plan leave one genuinely open decision to you, grounded in the tension between "Phase 2 committed the playground infra in *this* project" and "the `.frameworks/frontend/` tree is portable and a fresh adopter would not have that infra". Resolve it deliberately and record it as a `pre_approved: true`, `budget_counted: false` deviation in your handoff:

**Does `init` lay down the shared playground infra (vite config / unscoped stylesheet / determinism CSS / nav script / `design:*` scripts) when it is absent in the adopting project, or does it assume Phase 2 already committed it and only instantiate the per-target `playground/{target}/` subtree?**

Consider both consumers: in this dogfooding project the infra exists (so a bare per-target instantiation suffices), but a portable framework's `init` that only ever assumes pre-existing infra cannot bootstrap a fresh adopter. A defensible resolution is a present-then-skip / absent-then-lay-down conditional (idempotent for the shared infra, matching the non-empty-tree refusal discipline for the per-target tree). Pick a resolution, state its rationale, and make the SKILL's Step 2/Step 3 reflect it. Related sub-decisions to resolve and record in the same deviation entry: the exact scaffold file set, the seed-content strategy, and whether the design-artefact templates are copied into `.context/frontend/` or read in place.

Whatever you decide, keep the two idempotence behaviours distinct and both present: refuse (do not clobber) a non-empty per-target `.context/frontend/` tree; and handle already-present shared playground infra without duplicating or overwriting it.

## Portability (lesson: three-layered-portability-discipline — load-bearing)

The `.frameworks/frontend/routes/init/SKILL.md` you author ships across projects. The **subject** and **target** are always parameters (`{subject}`, `{target}`), never the literal `wp-component-editor` or a literal `website` baked into the SKILL's scaffold instructions. The SKILL's prose, its scaffolded file bodies, and any example paths must use the parameter forms. Apply the discipline's three layers as they bind on the author side:

- State the constraint in the SKILL itself where it scaffolds paths (subject/target are inputs, shown as `{subject}`/`{target}`).
- Do not copy any project-specific value (a real subject id, this project's npm scripts, Docker/`make` commands, the `sek.dev` domain, `wce-config`, `tom-hopkins`) into the scaffolded content. If the SKILL must reference the playground serve, name the `design:dev` script generically as the framework's playground script, not with project-only tooling around it.
- After writing, run `rg -i "wp-component-editor|wce-config|sek\.dev|tom-hopkins|make up|make down|npm run" .frameworks/frontend/routes/init/SKILL.md` yourself and confirm **zero hits** before handoff. (This is the spec's canonical portable-tree token set, byte-identical to the Phase 1 tasks' sweeps — it is a contract, not a per-task choice. Note the `npm run` token is deliberately included: if the SKILL references the playground serve, name the `design:dev` script by its bare name, not with an `npm run` prefix, so it does not read as this project's tooling.) A sample target used illustratively must be shown as the `{target}` parameter, not a baked literal — if you show `website` as an example, frame it explicitly as "e.g. `website`" illustrating the parameter, and prefer the parameter form in all scaffold instructions.

Note the deliberate asymmetry the evaluator applies: downstream production-stack names (Blade, Sage, etc.) are out of scope for `init` (it is design-only scaffolding), so they should not appear at all; if one does, surface it for a keep-illustrative-vs-genericise disposition rather than silently.

## What you do NOT do

- Do NOT author any other route SKILL (`sitemap`, `wireframe`, `design`, `library`) — those are Phases 4–7. This task authors `init` only.
- Do NOT edit the Phase 1 deliverables (`routes.md`, `communication-style.md`, `docs/README.md`, `context-consumption.md`, the templates) or the Phase 2 playground infra. `init` is a new file that instantiates against them; it does not modify them.
- Do NOT actually run `init` against this project's real `.context/frontend/` tree — you are authoring the SKILL, not executing it. (A structural trace of the steps is the evaluator's job; a live scaffold happens when a user invokes `/frontend init`.)
- Do NOT write into the sibling `.context/{brand,marketing,discovery}/` trees.
- Do NOT run `git add`, `git commit`, or any state-changing git command — the orchestrator owns commits. `git diff` / `git log` are fine.

## Output format

Write your generator-result handoff to `handoffs/generator-result-{iteration}.md` following `.context/praxis/templates/handoff/generator-result.md`. Include an **Acceptance Reasoning** section that: (1) enumerates the scaffolded `.context/frontend/` and `playground/{target}/` paths and locates each in spec Data Models (the byte-match evidence); (2) confirms the idempotence-refusal block is present; (3) confirms the zero-hit portability grep. Record the playground-instantiation resolution and its sub-decisions as a `pre_approved: true`, `budget_counted: false` deviation with your rationale. In "Lessons applied", enumerate `three-layered-portability-discipline` by id with concrete evidence, plus any universal lessons visibly present (`agent-git-discipline`).

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
