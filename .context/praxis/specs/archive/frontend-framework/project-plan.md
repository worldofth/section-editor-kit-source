# Implementation Plan: Frontend Design-Exploration Framework (`frontend`)

**Spec**: `.context/praxis/specs/frontend-framework/spec.md`
**Created**: 2026-08-04
**Complexity**: ~20hr across 9 generator tasks (7 phases)

## Approach

We build `frontend` as the fifth sibling framework by mirroring the `brand` framework's on-disk
shape and route archetypes, diverging only where `frontend` is a production/design framework rather
than a question-corpus facilitation framework. Brand is the structural template because it is the
closest analogue: a from-scratch sibling with an `init` scaffold route, conversational
phase-gated workshop routes, a `routes.md` catalogue, a host dispatch skill, and a registry entry —
every artefact `frontend` needs, already worked once.

We're mirroring `brand` rather than inventing structure because:
- The house style is fixed and enforced by review (`.frameworks/README.md` registry convention at
  line 7; the three-section dispatch skill at `.claude/skills/brand/SKILL.md`).
- The two SKILL archetypes are already proven: the deterministic scaffold
  (`.frameworks/brand/routes/init/SKILL.md`) and the conversational workshop with verbatim phase
  gates (`.frameworks/brand/routes/brand-framework/SKILL.md`).
- Portability is a solved discipline here (`three-layered-portability-discipline`), and brand's
  tree carries zero project identifiers to copy from cleanly.

The framework is **design-only**: it stops at a pinned raw-Tailwind-HTML reference plus rationale
and content. The Blade/SEK theme build is a separate downstream praxis spec and is out of scope.

### Alternatives Considered

- **Author from praxis conventions directly instead of mirroring brand**: Rejected — brand already
  encodes the sibling house style; re-deriving it risks drift the phase-review would catch anyway.
- **Reuse `src/index.css` for the playground stylesheet**: Rejected — its `@tailwind utilities` and
  shadcn `@theme inline` mappings are scoped to `.sek-editor, .sek-admin` (`src/index.css:6-8`,
  `18-124`), so raw Tailwind classes would not resolve on a plain playground `<body>`. The playground
  gets its own unscoped stylesheet (see Phase 2 gotcha).
- **`session-skill.md` for the `library` route**: Rejected — library is a lightweight
  suggestion-driven browse/reuse surface, not a phase-gated workshop; `skill-implementation.md` fits
  (composition-diagram selection guidance for suggestion-driven routes).

**Recursive descent contract**: Not applicable. `frontend` consumes sibling *framework context*
(`.context/{brand,marketing,discovery}/`), not SEK section-instance data, so the `reconcileFields`
recursive-descent mirror does not bind (see spec Architecture Overview). The cross-source contract
that *does* bind is the pin schema, addressed in Phases 6–7.

## Implementation Phases

### Phase 1: Skeleton & Registration

**Goal**: Stand up the portable `.frameworks/frontend/` tree, its route catalogue, references and
docs, register it, and wire the host dispatch skill.
**Complexity**: 2.5hr
**Dependencies**: None

**Tasks**:

1. **fr-1-1**: Author the `.frameworks/frontend/` tree — `routes.md` catalogue, `references/communication-style.md`, `docs/README.md`.
   - Files: create `.frameworks/frontend/routes.md`, `.frameworks/frontend/references/communication-style.md`, `.frameworks/frontend/docs/README.md`.
   - Pattern: Follow `.frameworks/brand/routes.md` — preamble (lines 1-5), `## Status` (7-9), routes grouped under `##` stage headings each `### [route](routes/<route>/SKILL.md)` + one dense paragraph ending in `Trigger phrases:` (Workshop group 17-25 is the two-entry mirror). Group `frontend`'s five routes as Bootstrap (`init`), Planning (`sitemap`, `wireframe`), Design (`design`), Support (`library`). Copy `communication-style.md` verbatim from `.frameworks/brand/references/communication-style.md` (12 lines). Follow `.frameworks/brand/docs/README.md` (7 lines) for the docs overview.
   - Validation: structural evaluation (`evaluator/prompt.md` markdown mode) — route catalogue shape, portability grep; no runtime gate.
   - Generator template: `generator/skill-implementation.md` — primary output is markdown prompt/catalogue content under `.frameworks/`.
   - Evaluator template: `evaluator/prompt.md` — single evaluator; markdown-structural for `.md` deliverables.
   - Context files:
     - `.frameworks/brand/routes.md` — catalogue shape to mirror (preamble / Status / grouped routes)
     - `.frameworks/brand/references/communication-style.md` — copy source (project-agnostic)
     - `.frameworks/brand/docs/README.md` — docs overview shape
     - `.context/praxis/specs/frontend-framework/spec.md` — requirements + the five-route surface

2. **fr-1-2**: Registration + host dispatch skill.
   - Files: edit `.frameworks/README.md` (append `### frontend` entry); create `.claude/skills/frontend/SKILL.md`.
   - Pattern: Mirror the `### brand` registry entry at `.frameworks/README.md:21-25` (heading + `Routes index:` line + one description paragraph); append after the `### marketing` entry (27-31), preserving the `## Framework and Context Convention` block (33-37). Mirror `.claude/skills/brand/SKILL.md` (35 lines) three-section dispatcher: `## Dispatch` (6, resolve `.frameworks/frontend/routes/<arg1>/SKILL.md`, the three "Do not…" directives 16-18), `## Empty Arg` (20), `## Unknown Route` (28, fail-fast, no autocomplete). Swap name/paths to `frontend`.
   - Validation: structural evaluation; confirm `/frontend` resolves the dispatcher shape.
   - Generator template: `generator/skill-implementation.md` — markdown skill + registry edit.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.claude/skills/brand/SKILL.md` — the three-section dispatcher to mirror (frontmatter 1-4)
     - `.frameworks/README.md` — registry convention (line 7) + `### brand` entry (21-25) to mirror
     - `.frameworks/marketing/routes.md` — a second dispatcher/catalogue precedent

3. **fr-1-3**: `references/context-consumption.md` + design-artefact templates.
   - Files: create `.frameworks/frontend/references/context-consumption.md`; create `.frameworks/frontend/templates/` design-artefact templates (`sitemap.md`, `priority-guide.md`, `page-scaffold.md`, `pin-rationale.md`, `pin-meta.yaml`).
   - Pattern: `context-consumption.md` documents how routes resolve sibling context by subject id and which artefacts to read — grounded in the real paths in `.context/praxis/research/frontend-framework-research.md` §1 (brand `system/tokens.json`/`voice.yaml`/`rules.json`; discovery `foundation.md`; marketing `cycles/{cycle-id}/sessions/conversion-hub-v1.md`). Follow the template-file convention shape of `.frameworks/brand/templates/categories/verbal.md` (H1 + structured sections). The `pin-meta.yaml` / `pin-rationale.md` templates must match the pin schema in spec Data Models exactly (`cross-source-schema-parity` seed — this is the first of the four parity sources).
   - Validation: structural evaluation; portability grep (no `wp-component-editor` hardcoded in the *reference*'s instructions — subject id is a parameter; note the research doc names the real subject, which is expected in context, not in the portable reference).
   - Generator template: `generator/skill-implementation.md` — markdown/YAML template content.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.context/praxis/research/frontend-framework-research.md` — the exact sibling-artefact paths and shapes to consume
     - `.frameworks/brand/templates/categories/verbal.md` — template-file convention (H1 + sections)
     - `.context/praxis/specs/frontend-framework/spec.md` — Data Models (pin schema the pin templates must mirror)
     - `.context/brand/subjects/wp-component-editor/system/voice.yaml` — a real consumed artefact (shape reference)

**Gotchas**:
- Portability: the `.frameworks/frontend/` tree must carry zero `wp-component-editor` identifiers — subject id is always a parameter. `context-consumption.md` describes *how* to resolve, using the research doc (which names the real subject) only as context, never baking the subject into the portable reference. Mitigation: `three-layered-portability-discipline` prescribed; evaluator portability grep.

### Phase 2: Playground Infrastructure

**Goal**: Build the isolated root-level Vite design playground (render surface + nav device) that
serves raw-Tailwind-HTML variants with `--sek-*` tokens, reality-testing the render surface before
any route depends on it.
**Complexity**: 6hr
**Dependencies**: None (independent of Phase 1; `init` in Phase 3 depends on both)

**Tasks**:

4. **fr-2-1**: Playground render surface.
   - Files: create `playground/` at repo root — a dedicated `playground/vite.config.ts` (or a `vite.config.playground.ts`), a playground entry `index.html`, a playground stylesheet `playground/playground.css`, a sample `playground/website/` target with two dummy variant HTML pages; add a `design:dev` script to `package.json:6-23`.
   - Pattern: Follow the root `vite.config.ts` plugin form (`react()`/`tailwindcss()` at 25-29) but strip the multi-entry library build (`build.rollupOptions.input` 85-116), the `featureFlagsPlugin` (build-only, 28), and the `define` block (30-66) — the playground is a plain dev server (`vite`), not the plugin's manifest build. Keep `server.watch.ignored: ['**/site/**']` (71) to avoid the ELOOP. The playground stylesheet is **new and unscoped** (see gotcha): `@import "tailwindcss";` (global utilities) + `@import "../src/styles/tokens.generated.css";` (the `--sek-*` custom properties, declared at `:root` — `src/styles/tokens.generated.css:2`) + a small `@theme` block mapping `--sek-*` into Tailwind so brand-colored utilities exist. Do NOT import `src/index.css` (its utilities are scoped to `.sek-editor`/`.sek-admin`, `src/index.css:6-8`).
   - Validation: `npm run type-check && npm run lint && npm run build` (playground must not break the existing library build), then agent-browser road-test: `npm run design:dev`, navigate to a variant, assert a `--sek-color-*` custom property resolves on `<body>` and a raw Tailwind utility (e.g. `p-4`) applies.
   - Generator template: `generator/general.md` — Vite config + HTML/CSS/TS, no JSX component work.
   - Evaluator template: `evaluator/prompt.md` — runs full suite for code changes + browser scenario.
   - Context files:
     - `vite.config.ts` — plugin form (25-29), server.watch.ignored (67-73), what to strip (build 79-129, define 30-66)
     - `package.json` — scripts block (6-23) where `design:dev` is added; devDeps already have `vite`/`tailwindcss`/`@vitejs/plugin-react` (67, 81, 86)
     - `src/styles/tokens.generated.css` — `:root` token declarations (line 2) the playground imports
     - `src/index.css` — the scoping to AVOID reusing (`.sek-editor, .sek-admin { @tailwind utilities }` at 6-8; `@theme inline` at 18-124)
     - `site/web/app/themes/sage/vite.config.js` — contrast: a working `dev: vite` theme pipeline
     - `.context/praxis/research/frontend-framework-research.md` — §2 render-surface reality + §3 determinism hygiene

5. **fr-2-2**: Navigation device.
   - Files: create the nav-shell generator + generated `playground/index.html` nav listing target → page → variant; determinism config (fixed viewport meta, an `@media (prefers-reduced-motion)` / animation-disable stylesheet for capture stability).
   - Pattern: A static generated index that both a human roams and `agent-browser` navigates deterministically (one artefact, two consumers — spec A3). Deterministic render targets per the research doc §3 (fixed viewport, disabled animations, seeded content). Reuse the Phase-2-1 playground serve.
   - Validation: agent-browser road-test — from the nav index, navigate to each dummy variant deterministically; assert stable screenshot capture (animations disabled).
   - Generator template: `generator/general.md`.
   - Evaluator template: `evaluator/prompt.md` — browser scenario for the nav flow.
   - Context files:
     - `playground/vite.config.ts` and `playground/index.html` — fr-2-1 output (the serve to extend)
     - `.context/praxis/research/frontend-framework-research.md` — §3 agent-browser determinism + nav-as-render-registry

**Gotchas**:
- **Tailwind scoping (load-bearing)**: `--sek-*` primitives are at `:root` (`src/styles/tokens.generated.css:2`) and inherit onto a plain body, BUT `@tailwind utilities` and the shadcn `@theme inline` mappings in `src/index.css` are scoped to `.sek-editor, .sek-admin` (`src/index.css:6-8`, `18-124`). A plain playground body importing `src/index.css` renders **unstyled** for raw Tailwind classes. Mitigation: the playground uses its own unscoped `@import "tailwindcss"` stylesheet + imported tokens + `@theme` brand mapping (approved decision). This is the phase's primary reality-test.
- Token source of truth is `.context/brand/subjects/wp-component-editor/system/tokens.json` → `src/styles/tokens.generated.css` via `scripts/generate-tokens.mjs` (source 15-18, output 19, `:root` push at 373). The playground consumes the *generated CSS*, not the JSON; do not re-implement token resolution.
- The playground must not perturb the plugin's `vite build` (manifest) output — keep it a separate config/entry so `npm run build` is unaffected.

### Phase 3: `init` Route

**Goal**: A deterministic scaffold route that creates `.context/frontend/` and instantiates a
playground for an initial target, refusing on a non-empty tree.
**Complexity**: 2hr
**Dependencies**: Phase 1 (tree exists), Phase 2 (playground infra to instantiate)

**Tasks**:

6. **fr-3-1**: Author `.frameworks/frontend/routes/init/SKILL.md`.
   - Files: create `.frameworks/frontend/routes/init/SKILL.md`.
   - Pattern: Follow `.frameworks/brand/routes/init/SKILL.md` (720 lines): `## Lifecycle Role` (8), `## Step 1 — Pre-Flight Idempotence Check` (20) with a verbatim refusal block (37-62), `## Step 2 — Create Directories` (66), `## Step 3 — Write Scaffold Files and Copy Seed Content` (82) with each inline file under a `### File N of M` heading (use the four-backtick outer fence trick at 301/362 when a file body itself contains a triple-backtick block), `### Recursive copy operations` (627), `## Step 4 — Verification and Success Report` (659) with a verification table (665-673) and verbatim success block (681-720). Scaffold `.context/frontend/` per spec Data Models: `subjects/{subject}/targets/{target}/{sitemap.md, wireframes/, library/}`, plus instantiate a `playground/{target}/` from the Phase 2 infra. `init` is subject-agnostic and refuses on a non-empty tree.
   - Validation: structural evaluation; a dry reality-test that `init` scaffolds a fresh `.context/frontend/` and refuses a second run.
   - Generator template: `generator/skill-implementation.md` — deterministic scaffold SKILL (markdown).
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.frameworks/brand/routes/init/SKILL.md` — the scaffold archetype (4-step shape, inline files, recursive copies, success report)
     - `.context/praxis/specs/frontend-framework/spec.md` — Data Models (`.context/frontend/` + `playground/{target}/` layout to scaffold)
     - the fr-2 handoffs — the playground infra `init` instantiates per target

**Gotchas**:
- Portability: scaffolded files must be project-agnostic (subject/target are parameters). Mitigation: `three-layered-portability-discipline`; evaluator portability grep on the SKILL.
- The `init` here must instantiate a playground per target — confirm the Phase 2 infra is parameterised by target, not hardcoded to `website`.

### Phase 4: `sitemap` Route

**Goal**: A conversational route that authors whole-site IA from sibling context.
**Complexity**: 2hr
**Dependencies**: Phase 1 (references), Phase 3 (init scaffolds the target state it writes into)

**Tasks**:

7. **fr-4-1**: Author `.frameworks/frontend/routes/sitemap/SKILL.md`.
   - Files: create `.frameworks/frontend/routes/sitemap/SKILL.md`.
   - Pattern: Follow the conversational archetype `.frameworks/brand/routes/brand-framework/SKILL.md` (243 lines): full frontmatter (name 2, description 3, `argument-hint` 4, `user-invocable: true` 5, `model: opus` 6, `effort: max` 7); `## Philosophy and Lifecycle Role` (12), `## Context Loading on Startup` (20, ordered load list 26-34), `## Pre-init Refusal` (38), `## Phase-Gated Session Flow` (83) with verbatim gate sentences (the canonical form at line 93: "Wait for user to explicitly approve moving forward, then proceed to Phase N"), a per-artefact contract, `## Boundaries` (213), `## What This Route Does NOT Do` (229). Context Loading reads sibling context per `context-consumption.md` (fr-1-3) and must instruct a **runtime re-read** of the live sibling artefacts (`spec-assumption-verification` two-level sub-pattern), not trust a frozen snapshot. Output: `targets/{target}/sitemap.md` — pages with purpose/intent/primary-CTA/user-flow, owning the whole-site map while ingesting marketing page-ideas.
   - Validation: main-thread behavioural validation (`conversational-skill-validation-discipline`) — not subagent dispatch; record verbatim SKILL responses for a fresh-target scenario reaching the first sitemap gate.
   - Generator template: `generator/session-skill.md` — conversational phase-gated route with accumulated-state load.
   - Evaluator template: `evaluator/prompt.md` — conversational behavioural validation (Phase Behavioural-S re-read).
   - Context files:
     - `.frameworks/brand/routes/brand-framework/SKILL.md` — conversational archetype (frontmatter + phase gates + contract)
     - `.frameworks/frontend/references/context-consumption.md` — how to resolve + read sibling context (fr-1-3)
     - `.context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/conversion-hub-v1.md` — the real page-idea input shape
     - `.context/discovery/subjects/wp-component-editor/foundation.md` — grounding for page intent
     - `.context/praxis/specs/frontend-framework/spec.md` — the sitemap route requirements

### Phase 5: `wireframe` Route

**Goal**: A conversational route running the taste-free Priority-Guide content stage, then
layout/grouping-variant exploration.
**Complexity**: 2hr
**Dependencies**: Phase 1, Phase 3

**Tasks**:

8. **fr-5-1**: Author `.frameworks/frontend/routes/wireframe/SKILL.md`.
   - Files: create `.frameworks/frontend/routes/wireframe/SKILL.md`.
   - Pattern: Same conversational archetype as fr-4-1 (`.frameworks/brand/routes/brand-framework/SKILL.md`). Two-stage phase flow: the Priority-Guide B&W content stage (content sorted by hierarchy, no colour/layout — "if it starts looking designed, stop") then the layout/grouping variant stage (fan out layout variants). Copy grounded in `voice.yaml` + derived messaging (SB7 as a default marketing-page skeleton per research §4). Output: `targets/{target}/wireframes/{page}.md`.
   - Validation: main-thread behavioural validation (`conversational-skill-validation-discipline`).
   - Generator template: `generator/session-skill.md`.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.frameworks/brand/routes/brand-framework/SKILL.md` — conversational archetype
     - `.frameworks/frontend/references/context-consumption.md` — sibling context resolution (fr-1-3)
     - `.context/brand/subjects/wp-component-editor/system/voice.yaml` — voice grounding for copy
     - `.context/praxis/research/frontend-framework-research.md` — §4 Priority-Guide + SB7 + content-first
     - `.context/praxis/specs/frontend-framework/spec.md` — the wireframe route requirements

### Phase 6: `design` Route

**Goal**: The core loop — variant fan-out into the playground, machine recommendation, agent-browser
visual gate, pin to library. Owns the pin schema.
**Complexity**: 4hr
**Dependencies**: Phase 2 (playground + nav), Phase 3 (target state), Phase 5 (wireframe input)

**Tasks**:

9. **fr-6-1**: Author `.frameworks/frontend/routes/design/SKILL.md`.
   - Files: create `.frameworks/frontend/routes/design/SKILL.md`.
   - Pattern: Conversational archetype (`.frameworks/brand/routes/brand-framework/SKILL.md`) with the core loop as its phase flow: fan out N raw-Tailwind-HTML variants into `playground/{target}/{page}/`, attach a machine-written recommendation, run the model-judged `agent-browser` visual gate (screenshot → compare to the human-selected reference → list diffs → fix), and pin the chosen variant to `library/{pin-id}/` as `{index.html, rationale.md, content.md, meta.yaml}`. Two authoring guardrails from research §3 embedded as SKILL constraints: only complete literal Tailwind class strings (no interpolated fragments), and JS interactivity flagged in `meta.yaml` as re-authored downstream. The pin schema here must be byte-symmetric with the pin templates (fr-1-3) and spec Data Models (`cross-source-schema-parity` — third source).
   - Validation: main-thread behavioural validation for the conversational surface + agent-browser road-test of the render→screenshot→pin loop against the Phase 2 playground.
   - Generator template: `generator/session-skill.md`.
   - Evaluator template: `evaluator/prompt.md` — conversational + browser.
   - Context files:
     - `.frameworks/brand/routes/brand-framework/SKILL.md` — conversational archetype
     - `.frameworks/frontend/templates/pin-meta.yaml` + `pin-rationale.md` — the pin schema to match (fr-1-3)
     - `playground/` fr-2 output — the render surface + nav the loop drives
     - `.context/praxis/research/frontend-framework-research.md` — §3 medium guardrails, curation, visual gate
     - `.context/praxis/specs/frontend-framework/spec.md` — Data Models (pin schema) + design route requirements

### Phase 7: `library` Route & Close

**Goal**: A browse/reuse route for the brownfield path; then the pin-schema parity audit and
full-spec review.
**Complexity**: 2hr
**Dependencies**: Phase 6 (pins + schema)

**Tasks**:

10. **fr-7-1**: Author `.frameworks/frontend/routes/library/SKILL.md`.
    - Files: create `.frameworks/frontend/routes/library/SKILL.md`.
    - Pattern: Lightweight suggestion-driven browse/reuse (not a phase-gated workshop) — follow the brand orchestrator `.frameworks/brand/routes/brand/SKILL.md` suggestion-driven shape rather than the workshop archetype. Reads `library/{pin-id}/` entries, surfaces them for the brownfield assemble-from-existing path, reuses pins into new pages. Must read the pin schema (`meta.yaml`) exactly as `design` writes it (`cross-source-schema-parity` — fourth source; the audit reconciles design SKILL / library SKILL / pin template / spec Data Models).
    - Validation: structural + light behavioural (suggestion surface).
    - Generator template: `generator/skill-implementation.md` — suggestion-driven route (no phase gates).
    - Evaluator template: `evaluator/prompt.md`.
    - Context files:
      - `.frameworks/brand/routes/brand/SKILL.md` — suggestion-driven orchestrator shape
      - `.frameworks/frontend/routes/design/SKILL.md` — the pin producer whose schema library consumes (fr-6-1)
      - `.frameworks/frontend/templates/pin-meta.yaml` — the pin schema (fr-1-3)
      - `.context/praxis/specs/frontend-framework/spec.md` — Data Models (pin schema) + library requirements

- The **pin-schema cross-source parity audit** and the **full-spec review** are review-pipeline
  tasks that `create-tasks` adds at the Phase 7 boundary (review → human-decision → review-fix), not
  generator tasks. The full-spec review includes a portability-residue sweep confirming
  `.frameworks/frontend/` carries no `wp-component-editor` identifiers, and an `update-status` of the
  prescriptive diagram to `implemented`.

## Diagram Impact

- `.context/praxis/diagrams/architecture/frontend-framework-flow.md` (prescriptive): the framework's
  whole-flow diagram. No per-task edits expected mid-build; at Phase 7 close, `update-status` to
  `implemented`. If the design loop or pin schema changes materially during Phases 2/6, `update` the
  diagram in the same task that changes it.

## Lesson Suggestions

- **Phase 1**: `three-layered-portability-discipline` — the `.frameworks/frontend/` tree, references,
  and templates ship across projects; enforce no-project-identifier bleed via prompt directive +
  canonical placeholder + evaluator grep. `deterministic-dispatch-vs-dynamic-execution` (fr-1-2) —
  keep the dispatch decision (`.claude/skills/frontend/`) separate from the dynamic route execution.
- **Phase 2**: None as a full-detail lesson; the load-bearing risk is the Tailwind-scoping gotcha
  (documented above) and `test-failures-never-out-of-scope` (global) — the playground must not turn
  `npm run build` red.
- **Phase 3**: `three-layered-portability-discipline` — `init`'s scaffolded files must be
  project-agnostic (subject/target parameters, not `wp-component-editor`).
- **Phases 4–6**: `conversational-skill-validation-discipline` (weight 4) — the route SKILLs are
  conversational runtimes; validation is main-thread behavioural recording, not subagent dispatch.
  `spec-assumption-verification` — the routes consume sibling context; embed a runtime re-read
  instruction so they re-check live artefacts rather than trusting frozen snapshots.
- **Phases 6–7**: `cross-source-schema-parity` (weight 5) — the pin schema must be byte-symmetric
  across the pin template (fr-1-3), the `design` SKILL (fr-6-1), the `library` SKILL (fr-7-1), and
  spec Data Models; audited at the Phase 7 boundary.
- **All phases**: `agent-git-discipline` — subagents must not `git commit`; the orchestrator owns git.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase — brand route/skill/registry
  anchors and the vite/tokens/index.css anchors are cited with line numbers throughout.
- [x] No placeholders or TODOs in implementation steps — every task names concrete create/edit paths.
- [x] Every task has an executable validation command or a named validation mode — `npm run
  type-check && npm run lint && npm run build` + agent-browser for Phase 2; main-thread behavioural
  validation for Phases 4–6; structural evaluation for markdown-only tasks.
- [x] Integration points mapped to specific files — `.frameworks/README.md:21-25` (registry),
  `package.json:6-23` (scripts), `src/styles/tokens.generated.css:2` (token `:root`).
- [x] Gotchas documented with mitigation — Tailwind scoping, portability bleed, build perturbation.
- [x] External dependencies have versions specified — no new deps; `vite`/`tailwindcss`/
  `@vitejs/plugin-react` already in `package.json` devDeps (67, 81, 86). Sage theme uses `vite ^6`
  (`site/web/app/themes/sage/package.json:26`) — the playground uses the root `vite` (v7).
- [x] Edge cases listed with test approaches — `init` idempotence refusal; playground must not break
  `npm run build`; playground body renders raw Tailwind (scoping test).
- [x] Template selections have rationale — each task names generator + evaluator with a reason.
- [x] Context files reference actual codebase paths — all context files are real paths.

## Codebase Patterns Identified

- **Framework house style**: `routes.md` (preamble/Status/grouped routes), `init` scaffold
  (4-step, inline files, recursive copies, success report — `.frameworks/brand/routes/init/SKILL.md`),
  conversational workshop (frontmatter + phase gates + contract —
  `.frameworks/brand/routes/brand-framework/SKILL.md`), three-section dispatch skill
  (`.claude/skills/brand/SKILL.md`), registry entry (`.frameworks/README.md:21-25`).
- **Design tokens**: brand `tokens.json` → `src/styles/tokens.generated.css` (`:root`, line 2) via
  `scripts/generate-tokens.mjs` (source 15-18, output 19); `@theme inline` mapping scoped to
  `.sek-editor`/`.sek-admin` in `src/index.css:18-124`.
- **Vite build**: multi-entry *library* build with feature-flag plugin (build-only) and no dev
  server (`vite.config.ts:79-129`, `package.json:6-23`); `server.watch.ignored: ['**/site/**']`
  (`vite.config.ts:71`).

## Deviation Budget

**Expected deviations**: 2–3 across 9 tasks.
**Reasoning**: Seven of nine tasks are markdown/YAML skill-authoring against a proven sibling
template (low deviation risk). The concentration is Phase 2 (fr-2-1/fr-2-2): a net-new render
surface with the Tailwind-scoping unknown and the "don't perturb the plugin build" constraint — the
one place empirical reality is likely to force a course-correction. fr-6-1's agent-browser
visual-gate orchestration is the second-most-likely source.

## Dependencies & Integration Points

**External dependencies**: none new. Playground reuses root `vite`, `@vitejs/plugin-react`,
`tailwindcss` (v4) already present.

**Integration points**:
- `.frameworks/README.md:21-31` — append the `### frontend` registry entry.
- `.claude/skills/frontend/SKILL.md` — new host dispatch skill (mirrors brand's).
- `package.json:6-23` — add the `design:dev` script.
- `src/styles/tokens.generated.css:2` — the `:root` `--sek-*` tokens the playground imports.
- `.context/{brand,marketing,discovery}/subjects/wp-component-editor/…` — read-only sibling context.

## Risk Assessment

**High risk areas**:
- Playground Tailwind scoping (Phase 2) — a plain body importing `src/index.css` renders unstyled;
  mitigation is a dedicated unscoped playground stylesheet (approved). This is Phase 2's core
  reality-test.
- Playground perturbing `npm run build` — keep the playground Vite config fully separate from the
  plugin manifest build.

**Unknown complexity**:
- The agent-browser visual-gate loop (fr-6-1) — model-judged diff orchestration against the
  playground; resolved empirically during authoring, model-judged first per research §3.
- Artefact weight for sitemap/wireframe (Phases 4–5) — light Markdown assumed; the first real run
  tells us if heavier structure is needed (spec open question).

## Success Criteria

- [ ] `/frontend` dispatches; catalogue on empty-arg; fail-fast on unknown route.
- [ ] `/frontend init` scaffolds `.context/frontend/` + a playground for a target; refuses non-empty.
- [ ] Playground serves via `design:dev`; nav roams target → page → variant; `--sek-*` tokens load;
  agent-browser navigates + screenshots deterministically.
- [ ] Each conversational route loads sibling context by subject, runs phase-gated, writes its
  artefact per the four-element contract.
- [ ] `design` fans out variants, runs the agent-browser visual gate, pins a committed artefact.
- [ ] `frontend` registered; dispatch skill present; house-style conformant; portability-clean.
- [ ] Pin schema byte-symmetric across design SKILL / library SKILL / pin template / Data Models.
- [ ] All validations passing; no regression in `npm run build`.
