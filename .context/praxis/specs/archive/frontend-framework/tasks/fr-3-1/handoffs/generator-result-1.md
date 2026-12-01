# Generator Result — fr-3-1

## What was implemented

Authored `.frameworks/frontend/routes/init/SKILL.md`, the first route SKILL under `.frameworks/frontend/routes/` (the directory did not exist before this task and was created as part of writing this file). `init` is the deterministic scaffold route a user runs as `/frontend init <target>` to bootstrap `.context/frontend/subjects/{subject}/targets/{target}/` and instantiate a served `playground/{target}/` subtree for that target.

The SKILL mirrors the proven `.frameworks/brand/routes/init/SKILL.md` archetype's four-step shape — `## Lifecycle Role`, `## Step 1 — Pre-Flight Idempotence Check` (verbatim refusal block), `## Step 2 — Create Directories`, `## Step 3 — Write Scaffold Files and Copy Seed Content` (five inline `### File N of M` blocks), `## Step 4 — Verification and Success Report` (verification table + verbatim success block) — with one added, non-conflicting section inserted between Lifecycle Role and Step 1: `## Resolving {target} and {subject}`, since frontend's `init` (unlike brand's, which takes no argument at all) needs to resolve two identifiers, not zero, and `routes.md`'s catalogue entry names only a target argument for this route.

Frontmatter follows the user-invocable route convention (`name`, `description`, `argument-hint: <target>`, `user-invocable: true`, `model: sonnet`, `effort: max`) modelled on `.frameworks/brand/routes/check/SKILL.md`'s shape, per the task's explicit instruction that this diverges from brand `init`'s no-argument frontmatter (which carries only `name` + `description`).

### Design decisions resolved (recorded formally as a deviation below)

1. **Playground-instantiation resolution (the open decision named in the task prompt).** `init` lays down the shared Phase 2 playground infrastructure (`playground/vite.config.ts`, `playground/playground.css`, `playground/determinism.css`, `scripts/generate-playground-nav.mjs`, and the `design:nav`/`design:dev` `package.json` script keys) **only when each piece is absent**, and skips (never overwrites) whichever pieces are already present. In this dogfooding project every shared-infra piece already exists (fr-2-1/fr-2-2 committed them), so the resolution is dormant here — a live `/frontend init` run in this repo would skip Files 2–5 and the `package.json` edit entirely — but the SKILL's prose and inline file content are written so a fresh adopter with none of Phase 2's infra would have it laid down. This is the "present-then-skip / absent-then-lay-down" shape the task prompt suggested as defensible, chosen because an `init` that only ever assumes pre-existing infra cannot bootstrap a project that has never run Phase 2.

2. **Seed-content strategy for the per-target `.context/frontend/` tree.** `wireframes/` and `library/` are created empty (no sentinel files) — the `wireframe` and `design` routes populate them later. `sitemap.md` is deliberately **not** created by `init` at all (not even as an empty placeholder) — it is `sitemap.md`'s owning route's artefact per spec Data Models, and pre-writing a stub would only be dead content the `sitemap` route has to notice and discard. This mirrors the brand archetype's own philosophy ("`init` does not populate the scaffold with subject-specific content... created per-session by the workshop skills").

3. **Design-artefact templates: read in place, never copied.** Unlike brand's `init`, which recursively copies its `templates/` seed content into `.context/brand/templates/`, frontend's `init` performs **no recursive copy operations** at all. The five design-artefact templates (`sitemap.md`, `priority-guide.md`, `page-scaffold.md`, `pin-rationale.md`, `pin-meta.yaml`) already live at `.frameworks/frontend/templates/`, and `references/context-consumption.md` establishes that every conversational route reads them directly from there at its own runtime — copying them per-target would create N stale forks the moment the framework-layer template is revised. This is stated explicitly under a `### Recursive copy operations` subsection (present but empty of operations, with the rationale spelled out) so the divergence from the brand archetype reads as deliberate, not an omission.

4. **Subject resolution.** `routes.md`'s catalogue entry states `init` "takes a target id" (singular) and is "subject-agnostic" — yet the per-target state path is `.context/frontend/subjects/{subject}/targets/{target}/`, which needs a subject value to construct. Resolved via a three-step order in the new `## Resolving {target} and {subject}` section: (1) if exactly one subject directory already exists under `.context/frontend/subjects/`, use it; (2) on a first-ever `init` for the project (that tree absent/empty), look for a subject id shared consistently across whichever sibling frameworks' `subjects/` trees exist (`.context/discovery/`, `.context/brand/`, `.context/marketing/`) and use it if exactly one candidate is found; (3) otherwise ask the user — never guess or fabricate. This keeps the catalogue's "subject-agnostic" framing intact (the route does not gate on or validate any particular subject's foundation) while still resolving a real value for path construction, per `context-consumption.md`'s stated two valid resolution paths ("supplied at route invocation, or resolved from the active tree").

5. **Idempotence check spans two trees, not one.** Unlike brand's `init` (one tree to check), frontend's `init` writes into both `.context/frontend/subjects/{subject}/targets/{target}/` and `playground/{target}/`. Step 1 checks both and refuses if *either* is non-empty, since a stale playground subtree from a prior real design session is just as much "existing work" as a populated state tree. The refusal message names whichever tree(s) triggered it and gives the same two-way recovery (delete-and-rerun; hand-write the missing piece) as the brand archetype.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/frontend/routes/init/SKILL.md` — new file (created; the `routes/init/` directory did not exist before this task and was created as part of writing it). 494 lines.

No other file was created, edited, or deleted. `git status --porcelain` shows only `?? .frameworks/frontend/routes/` as untracked.

## Deviations

One `pre_approved: true`, `budget_counted: false` deviation, per the task prompt's explicit instruction to resolve and record the open playground-instantiation decision this way.

**Deviation — playground-instantiation resolution and its sub-decisions.**

- **pre_approved**: true
- **budget_counted**: false
- **What was resolved**: the five items enumerated under "Design decisions resolved" above — (1) present-then-skip / absent-then-lay-down for the shared Phase 2 playground infra; (2) empty `wireframes/`/`library/`, `sitemap.md` deliberately absent; (3) design-artefact templates read in place from `.frameworks/frontend/templates/`, never copied into `.context/frontend/`; (4) three-step subject resolution order; (5) idempotence check spans both the state tree and the playground subtree.
- **Why this needed a decision**: the spec and plan explicitly left the playground-instantiation question open (project-plan.md's Phase 3 gotcha: "confirm the Phase 2 infra is parameterised by target, not hardcoded to `website`" — confirmed true, per the fr-2 handoffs read below) and the task prompt named it as "the design decision to resolve and record (this is why documentation uses the deviation format)."
- **Rationale**: a portable framework's `init` that only ever assumes the shared infra already exists cannot bootstrap a genuinely fresh adopter with none of Phase 2 committed; a version that always lays it down (even when present) would risk clobbering committed infra with a stale inline copy. The conditional resolves both failure modes. The four sub-decisions follow the same "make the per-target/per-project boundary explicit, do not duplicate a source of truth" thread.
- **Known trade-off named explicitly, not hidden**: because the task's deliverable is exactly one file (`.frameworks/frontend/routes/init/SKILL.md` — "Nothing else"), the shared-infra scaffold content (Files 2–5) is embedded **inline** in the SKILL as a literal copy of the currently-committed `playground/vite.config.ts`, `playground/playground.css`, `playground/determinism.css`, and `scripts/generate-playground-nav.mjs`, rather than sourced from a `.frameworks/frontend/templates/playground/` seed directory the way brand's `init` sources its `cp -r` copies from `.frameworks/brand/templates/`. Creating such a seed directory would have expanded the deliverable beyond the one file the task scopes, so the embedded-copy approach was chosen deliberately. This means the embedded copies can drift from the real `playground/` files if those are edited in a future phase without a corresponding edit to this SKILL — a real but accepted maintenance cost, flagged here for the Phase 3 review's awareness. One further deliberate divergence within the embedded copies: `scripts/generate-playground-nav.mjs`'s comment header was reworded (the real committed file's comments literally contain the string `npm run design:nav` / `npm run design:dev`) to describe the scripts by bare name only, since the evaluator's Phase Po grep bans the literal substring `npm run` anywhere in the deliverable — this is a content change from the byte-exact committed source, made necessary by the portability contract, not an error.

## Coordination notes

None. This task depends on Phases 1 and 2 (both complete) but does not edit any of their deliverables — confirmed by `git status --porcelain` showing zero changes to `routes.md`, `communication-style.md`, `docs/README.md`, `context-consumption.md`, the five templates, or any file under `playground/`, `scripts/`, or `package.json`. No sibling task in Phase 3 exists (fr-3-1 is the sole task); no cross-task file edits or interface assumptions apply.

## Lessons applied

- **`three-layered-portability-discipline`** (weight 3, prescribed): applied at all three layers. Layer 1 (prompt directive with concrete examples): the SKILL's own prose states subject/target are parameters throughout, never a baked literal, and every scaffold path in Steps 2–4 uses `{subject}`/`{target}` placeholder form. Layer 2 (canonical placeholder content via static context): every inline scaffold file body (Files 1–5) either genuinely carries zero project-identifying content already (Files 2–4, verified against the real committed sources before embedding) or uses `{target}`/`{subject}` substitution markers (File 1's HTML). Layer 3 (evaluator confirmatory grep, run here at generation time too): `rg -i "wp-component-editor|wce-config|sek\.dev|tom-hopkins|make up|make down|npm run" .frameworks/frontend/routes/init/SKILL.md` returns **zero hits** (confirmed — command exit code 1, no matches), and `rg -in 'website' .frameworks/frontend/routes/init/SKILL.md` returns exactly two hits, both explicitly framed as illustrative (`— e.g. \`website\`, \`starterkit\`, or any other thing...` at line 14; `illustrative examples only — e.g. \`website\` or \`starterkit\`` at line 24) — no bare, non-illustrative use of `website` anywhere in the file. Both greps were re-run after an initial fix (the first draft of line 14 named `website` as an example without the explicit "e.g." framing the task's Phase Po check requires; corrected before this handoff).
- **`agent-git-discipline`** (weight 3, universal): no `git add`, `git commit`, or any state-changing git command was run. Only `git status --porcelain`, `git diff --stat`, and read-only `rg`/`wc`/`find`/`ls` commands were used to verify the deliverable and confirm scope discipline.

## Acceptance Reasoning

**1. Scaffolded paths located in spec Data Models (byte-match evidence).** Spec Data Models (`.context/praxis/specs/frontend-framework/spec.md` lines 208–229) names: the per-target state tree `.context/frontend/subjects/{subject}/targets/{target}/` holding `sitemap.md`, `wireframes/{page}.md`, and `library/{pin-id}/` entries; and the served surface `playground/{target}/` holding a generated `index.html` nav shell plus `{page}/{variant}.html` files. Cross-checked against this SKILL:

| Data Models path | Scaffolded by this SKILL? | Location in SKILL | Name match |
|---|---|---|---|
| `.context/frontend/subjects/{subject}/targets/{target}/` | Yes | Step 2 items 1–5 | Exact |
| `.../targets/{target}/wireframes/` (destination for `wireframe`'s `{page}.md` files) | Yes, directory created empty | Step 2 item 6 | Exact |
| `.../targets/{target}/library/` (destination for `design`'s `{pin-id}/` entries) | Yes, directory created empty | Step 2 item 7 | Exact |
| `.../targets/{target}/sitemap.md` | Deliberately not created (see deviation #2) | Step 4 verification table names it "deliberately absent" | N/A by design, not a gap |
| `playground/{target}/` | Yes | Step 2 items 8–10 | Exact |
| `playground/{target}/{page}/{variant}.html` | Yes, one placeholder instance (`placeholder-page/placeholder-variant.html`) | Step 3 File 1 of 5 | Exact nesting depth (`{target}/{page}/{variant}.html`) |
| `playground/index.html` (generated nav shell, root — not per-target) | Regenerated (not hand-written) by the "Regenerate the playground navigation" subsection after Step 3's files/edits settle | Step 3, subsection after File 5 | Consistent with Data Models' description of it as a generated artefact |

**2. Idempotence-refusal block present.** Step 1 (`## Step 1 — Pre-Flight Idempotence Check`, SKILL lines 36–88) checks both `.context/frontend/subjects/{subject}/targets/{target}/` and `playground/{target}/` for non-emptiness and outputs a verbatim refusal block (fenced, no files written) with two-way recovery (delete-and-rerun / hand-write-the-missing-piece), directly mirroring the brand archetype's shape.

**3. Zero-hit portability grep confirmed.** Re-run at generation time (not just claimed):

```
rg -i "wp-component-editor|wce-config|sek\.dev|tom-hopkins|make up|make down|npm run" .frameworks/frontend/routes/init/SKILL.md
→ exit code 1 (ripgrep convention: no matches found)

rg -in 'website' .frameworks/frontend/routes/init/SKILL.md
→ 2 hits, both explicitly framed as illustrative examples ("e.g. `website`")
```

`git status --porcelain` after writing confirms only `?? .frameworks/frontend/routes/` — no scope drift into Phase 1/2 deliverables, no writes into any sibling `.context/{brand,marketing,discovery}/` tree, and no actual execution of a real `.context/frontend/` scaffold (the file authored is the SKILL prose itself, never run).

**Predecessor-output read.** Before writing, re-read the current committed state of `playground/vite.config.ts`, `playground/playground.css`, `playground/determinism.css`, `playground/index.html`, `playground/website/home/variant-a.html`, `scripts/generate-playground-nav.mjs`, and `package.json`'s `scripts` block (fr-2-1/fr-2-2 output) rather than trusting the project-plan's excerpted line ranges, per `handoff-runtime-read` discipline — confirmed the nav generator is genuinely target-generic (scans `playground/` for any top-level directory, not hardcoded to `website`), which is what made the "instantiate only the per-target subtree, rely on `design:nav` to regenerate the nav" approach viable rather than requiring bespoke per-target nav authoring.
