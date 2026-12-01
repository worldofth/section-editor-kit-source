# Full-Spec Review — ds-review-full

You are conducting the full-spec review for `docs-site`. This is the spec's exit gate — a holistic cross-phase assessment of how all implementation phases fit together as a coherent whole, not a re-litigation of individual phase outcomes (each phase already has its own `reviews/phase-N-review.md`). Your output is the canonical full-spec review report at `.context/praxis/specs/docs-site/reviews/full-spec-review.md`.

This prompt **adapts `.context/praxis/templates/review/full-spec-review.md`**. The base template's methodology — its Context Loading Procedure, its nine holistic analysis dimensions, its severity rubric, and its Output Format — is loaded by reference. Do not re-state it here. Docs-site-specific focus areas appear as an appendix (D1–D9) after Section 3, per the canonical appendix pattern (see `ifm-review-full`'s prompt and Phase 4's review prompt for the worked example of correctly-layered phase-specific dimensions).

## Working directory

`/data/projects/wp-component-editor`

Prefix all shell commands with `cd /data/projects/wp-component-editor && …` so the literal absolute working directory is recorded in your handoff and the orchestrator's audit trail.

## Spec scope

`docs-site` builds a deep, reference-grade documentation site for Section Editor Kit (SEK) on Astro + Starlight, deployed to Netlify, distinct from the marketing website. The engineering spine is small (scaffold + brand skin + deploy; a field-types reference generated from the committed `section.schema.json`; a screenshot manifest + reproducible capture recipe); the bulk is human content authoring across a seven-part IA that forks dev/editor after a shared Core Concepts. The spec's centre of gravity is **drift-resistance** (config-as-source-of-truth: nothing hand-maintained that could be generated), and the one place tiering surfaces is a **product-tier badge** that says only "free or premium download" — never build mechanics.

Phases shipped (Phase 999 is this review's own phase):

- **Phase 1** — Scaffold + skin + deploy (isolated Astro + Starlight sub-package; `--sl-*` → `--sek-*` brand skin over the committed `tokens.generated.css`; Netlify pipeline to a placeholder subdomain, custom domain deferred).
- **Phase 2** — IA + navigation shell (seven-part sidebar + dev/editor fork; reusable `Premium` product-tier badge component).
- **Phase 3** — Field-types reference generator (Astro integration wrapping a pure unit-tested module reading `section.schema.json`'s `oneOf`; emits 43 `_generated` MDX fragments; freshness check; one worked include page).
- **Phase 4** — Screenshot manifest + reproducible recipe + first capture pass against both docker showcase stacks (agent-browser, reduced-motion first, absolute paths).
- **Phase 5** — Content: Getting Started + Core Concepts; the getting-started walkthrough validated live against `starterkit-classic` (fixture reverted).
- **Phase 6** — Content: Defining Sections (dev track) — config/YAML, field-type pages over generated tables, render pipeline, `.sek.yml`, global-sections authoring (Premium), CLI, Config Editor admin UI.
- **Phase 7** — Content: Editing (editor track) — composing pages, editing + conditional visibility, undo/redo + source view + clipboard, lost values, live preview.
- **Phase 8** — Content: Schema Evolution + Reference — safe config change, migration + dotted-path scheme, reconciliation, Mass Migration (Premium), the consolidated reference + generated catalogue.
- **Phase 9** — Changelog + consistency sweep + production deploy verification.
- **Phase 9.5** — Post-review content completion (human-review insertion; eight tasks): CLI packaging/invocation correction, getting-started scope hygiene, Blade/PHP synced code tabs, capture completion, two screenshot-wiring passes, the home landing page, and a source-path/build-internal scrub.
- **Phase 10** — Post-review remediation (human-review insertion; **MIXED** — the only phase that touches product code): ds-10-1 gates the edit-screen takeover on `hasConfig()` (paired ±PHPUnit + agent-browser reproduction); ds-10-2 makes per-post-type opt-in explicit in docs; ds-10-3 global-sections depth + captures; ds-10-4 image lightbox; ds-10-5 recapture pass; ds-10-6 CLI entrypoint rename `bin.js` → `sek-cli.js`; ds-10-7 removes the app-internal REST reference page (security hardening deferred to `plans/rest-security-hardening.md`).
- **Phase 11** — Post-closure content polish: ds-11-1 removes a redundant frontend-render image + manifest reconcile; ds-11-2 adds seeded Mass Migration captures + prose + manifest reconcile.

The review covers all of them. Phase numbering is non-contiguous (9.5, 10, 11 are post-review human insertions, not afterthoughts — each was authored by `create-next-tasks` after a human review surfaced content/asset/product gaps). Do not treat the insertions as out-of-band; they are first-class phases with their own reviews.

## Three-Section Spine — Preserved Verbatim

Your output report MUST use these three section headings, in order, each at equal prominence:

```
## Section 1: Code Findings
## Section 2: Lesson Recommendations
## Section 3: Template Catalogue Recommendations
```

Within Section 1, organise findings under the standard severity buckets `### Critical (C)`, `### High (H)`, `### Medium (M)`, `### Low (L)`, numbered sequentially within each (C1, C2, H1, …). Empty subsections still keep their heading — "No critical findings" is a valid C-bucket outcome but the heading must appear. After the severity buckets, include the base template's seven Section-1 holistic subsections: `### End-to-End Data Flow Analysis`, `### Cross-Phase Consistency`, `### Completeness Check`, `### Component Boundary Analysis`, `### Previous Review Integration`, `### Spec Fidelity`, `### Process Observations` (the last nesting the four sub-subsections the base template names).

After Section 3 closes, add a new **H2-level heading** `## Docs-Site-Specific Analyses` as a peer section to the three above — not nested under Section 3. List dimensions D1–D9 below, each as an H3 (`### Dimension N — …`). Each appendix dimension's findings, if any, route back into Section 1 / 2 / 3 by severity — the appendix is the analysis space, the spine is the routing destination.

After the appendix closes, add `## Recommendation: <APPROVE | REQUEST_CHANGES | BLOCK>` (H2) with a brief justification grounded in D1 + D3 + D5.

Do not collapse the three-section spine into a flat severity-only report. Do not subordinate Section 2 or Section 3 to Section 1. Do not list the section requirements as a flat numbered list of "things the report must include" that erases the spine. The downstream `human-decision.md` drives one decision gate per section, so a report missing Section 2 or Section 3 leaves Decisions 2 and 3 with nothing to populate.

## Context Loading

Load context in the order the base template's §"Context Loading Procedure" prescribes. Load all of it — this is the exit gate, not a phase review. Specifically:

1. **Spec and plan**: `.context/praxis/specs/docs-site/spec.md` and `.context/praxis/specs/docs-site/project-plan.md`. `spec.md` contains an Assumption Validation Log (A1–A5) — read each Current Status as the source of truth for D2.
2. **Task index**: `.context/praxis/specs/docs-site/tasks/index.yaml` — all task entries, statuses, dependencies, `lessons` arrays, phase groupings, and `meta.deviation_tracking`. Each task's `deviations` array is rich (description / pre_approved / budget_counted / rationale / notes) — read them; they are the deviation-budget source for D8.
3. **Task-creation handoffs**: for each task with `handoffs/task-creation-result.md`, read it — the task author's intent for the Section 3 / task-design assessment.
4. **All progress sessions**: `progress/index.yaml` and ALL `progress/session-NNN.md` (44 sessions; do not filter by phase). Read for the full arc — the ds-3-1 completeness correction (43rd field type), the ds-9.5-1 CLI-invocation correction, the ds-10-1 empty-state gate reality-check, the ds-11-2 wrong-theme false-start.
5. **Previous phase reviews**: all twelve `reviews/phase-*-review.md` (phases 1, 2, 3, 4, 5, 6, 7, 8, 9, 9.5, 10, 11). Read each — Section 1's "Previous Review Integration" summarises across them, and D9's dual-write sweep cross-references them against `meta.phases`.
6. **All changed files via git**: from the working directory, find the spec's first commit (`git log --oneline --reverse -- .context/praxis/specs/docs-site/spec.md | head -1`), then `git diff <first-commit>~1..HEAD --name-only` for the full file list, and `--stat` for the Changes Overview table. Read each changed file in its current state — do not skip; the diff is what the spec actually shipped. Note the diff spans `docs-site/`, the plugin PHP touched in Phase 10, the CLI rename, and the `.context/praxis/specs/docs-site/` bookkeeping tree.
7. **Lessons**: `.context/praxis/lessons/index.yaml` for summaries; read the detail files for lessons prescribed across this spec's tasks — especially `schema-generation-invariant`, `enumerate-then-reconcile-for-completeness-contracts`, `spec-assumption-verification`, `fixture-isolation-for-round-trip-tests`, `live-user-reproductions-belong-to-agent-browser-not-playwright`, `capture-evidence-verified-not-re-run-for-asset-gates`, `test-failures-never-out-of-scope`, `config-enablement`, `verify-framework-specifics-against-installed-source`, `astro-underscore-prefix-excludes-pages-routing`.
8. **Config**: `.context/praxis/config/commands.json` for validation commands (note the `docs-*` tokens and the `browser-testing.screenshot` discipline).

## Docs-Site-Specific Analyses (Appendix)

The nine dimensions below extend the base template's holistic dimensions with concerns specific to this spec. Each appendix dimension's findings route into Section 1 / 2 / 3 by severity.

### Dimension 1 — Acceptance-criteria coverage

`spec.md` §"Acceptance Criteria" (a prose paragraph, ~lines 250–259) and `project-plan.md` §"Success Criteria" (a checklist, ~lines 570–583) together enumerate the closure bar. Cross-reference each criterion against shipped state with concrete evidence (file path, test name, build-log line, quoted prose, manifest record) and a per-criterion verdict (Met / Partially Met / Unmet / Out of Scope at Closure):

1. All seven parts present with real content; the dev/editor fork is navigable — verify against the built sidebar + the content tree under `docs-site/src/content/docs/`.
2. Every field type has a reference page whose options table is generated from source and included under hand prose — this is D3's completeness contract; cite the fragment count and the include mechanism.
3. Premium features documented in-context and badged as product tier with no build/implementation exposition — this is D5; cite the anti-grep result.
4. The getting-started walkthrough reproduced live against a showcase theme (fixture reverted) — this is D6 / A4; cite the ds-5-1 live evidence.
5. The screenshot manifest is complete and every capture is reproducible from its recipe — this is D4; cite the manifest audit.
6. The generator has passing unit tests and the site builds clean — cite `docs-test` + `docs-build` at HEAD.
7. The site deploys to Netlify (custom-domain binding deferred) — cite `netlify.toml` + the deploy-verification evidence, and note the deferral is intentional (domain unpurchased).

Aggregate into a coverage table (Criterion | Phase responsible | Evidence | Verdict). A criterion supported only by narrative claim, with no concrete artefact, is a Medium audit-trail finding.

### Dimension 2 — Assumption Validation Log final-status sweep

`spec.md`'s Assumption Validation Log has five rows A1–A5. Every row MUST be in a final state at closure. Walk each as an explicit checklist (the `templates/documentation/standard.md` Step 3a discipline at full-spec scope) and confirm the recorded Current Status against the shipped evidence:

- **A1** (Astro integration beats a prebuild script) — Confirmed at Phase 3 (ds-3-1). 43 fragments emitted; deterministic idempotence; freshness tripwire works.
- **A2** (docs build consumes committed generated artefacts; freshness owned upstream) — Confirmed at Phase 8 (ds-8-1).
- **A3** (relative `tokens.generated.css` import resolves in the Netlify build context) — recorded **Refined** (config authored + local build verified; live Netlify build pending). Confirm the row still reads Refined, not an over-claimed Confirmed; if the production deploy was later verified (ds-9-1), assess whether A3 should advance to Confirmed and propose the row update.
- **A4** (getting-started reproduces against `starterkit-classic` with no hidden prerequisites) — Confirmed at Phase 5 (ds-5-1) via live agent-browser.
- **A5** (`@astrojs/starlight` peer range vs `astro@6.4.8`) — Refined at Phase 1 (ds-1-1): isolated Astro version pinned.

For any row not in a final state, propose a closure status as a Low finding (Medium if the closure has substantive ambiguity, e.g. A3's live-deploy dimension). The actual `spec.md` edits happen in review-fix IF the human approves; the review proposes.

### Dimension 3 — Drift-resistance / field-types generator integrity (LOAD-BEARING)

The spec's thesis is config-as-source-of-truth with no drift; a hand-maintained field-types catalogue would be self-refuting. The field-types generator is the architectural anchor. Verify at HEAD:

1. **Single source, no second catalogue** — the generator reads the committed `section.schema.json` (a `oneOf` union) and the one-entry premium allowlist (`['global-section']`), NOT the editor-form field-type YAML. Confirm no hand-maintained parallel field-type list exists in `docs-site/`.
2. **Completeness contract** (per `enumerate-then-reconcile-for-completeness-contracts`) — run an inventory-independent count of `_generated` fragments and reconcile against the schema's distinct field-type arms. Expected: 43 field-type fragments (the ds-3-1 completeness correction established the 43rd — the bare-`$ref` `tab` arm — yielding zero symmetric difference vs `ALL_KNOWN_FIELD_TYPES`). A mismatch between the schema's arm count and the emitted fragment count is a High finding; a field type with no reference page is a Critical completeness break (AC-2).
3. **Freshness discipline** (per `schema-generation-invariant`) — the `_generated` fragments carry a do-not-edit header and are emitted by the integration, never hand-edited. Grep the git history / current tree for any hand-edit to `_generated` content. Confirm the freshness check (`check:field-reference`) still trips on drift (perturb→exit 1 / restore→exit 0 is recorded in ds-3-1's evidence; verify the script exists and is wired).
4. **Include mechanism** — hand pages import the generated fragment (component-import of `.mdx`, per ds-3-2's resolution) rather than copying its content. Spot-check two field-type pages to confirm the fragment is included, not inlined.

Failures here are Critical/High — this is the spec's primary code-finding surface and the thesis it is built to prove.

### Dimension 4 — Screenshot-manifest two-way index + reproducibility

The manifest (`docs-site/src/assets/screenshots/manifest.yaml`) is a two-way index: each capture carries a description, source recipe (url / viewport / selector / reduced-motion), on-disk path, and `consumedBy` (the pages that embed it). Per `capture-evidence-verified-not-re-run-for-asset-gates`, VERIFY the recorded evidence; do not re-run captures. Verify at HEAD:

1. **Every record resolves to a present, non-empty PNG** at its recorded `path`.
2. **Two-way integrity** — every `consumedBy` entry names a page that exists and actually embeds the shot; every shot embedded in a page has a manifest record with that page in its `consumedBy`. No orphaned records, no unregistered embeds, no stale `consumedBy` routes (the ds-9.5-6 / ds-10-5 / ds-11-1 reconciliations targeted exactly this — confirm they landed).
3. **No shot deferred at closure** — ds-9.5-4 was the capture-completion pass that was meant to leave zero deferred shots; confirm the manifest has no remaining "deferred"/placeholder entries and that the ds-4-2 deferrals (editor-inactive-fields-panel, premium-global-sections-list, populated usage-list) were all discharged.
4. **Recipe reproducibility** — spot-check that `RECIPE.md` + the manifest `source` fields describe a reproducible capture (absolute path + reduced-motion-first discipline), and that the ds-10-5 `selector: viewport` local convention is documented where used.

A broken two-way link or a missing/empty PNG is a High finding; a still-deferred shot at closure is Medium (AC-5 audit-trail).

### Dimension 5 — Product-tier badge discipline (recurring leak surface)

The badge answers only "is this in the free or the premium download" — never build flags, feature-flag groups, `global.yaml` gating, cross-plugin mechanics, or the absence of a licensing layer. This leak recurred and was caught three times (ds-4-2, ds-6-1 iteration-2, ds-10-3) — it is the spec's most reliable regression. Sweep ALL content pages at HEAD:

1. Grep the content tree for gating/mechanism language near Premium surfaces — e.g. `global.yaml`, `build flag`, `feature flag`, `license`, `licensing`, `WCEPro`/`section-editor-kit-pro` internals, `.env`, build-profile gating. Any prose that explains *how* the free/premium split is engineered (rather than *that* a feature is premium) is a finding at the severity its exposure warrants (Medium default; High if it exposes licensing-absence or cross-plugin gating mechanics).
2. Confirm the `Premium` component is used consistently as the tier label across the premium surfaces (global-section field, Global Sections admin, Section Usage, Mass Migration, premium REST endpoints) and that no premium surface is documented without the badge.

### Dimension 6 — Live getting-started validation + fixture isolation (closure live-regression)

Per `live-user-reproductions-belong-to-agent-browser-not-playwright` and `fixture-isolation-for-round-trip-tests`, this spec's live validations ran through agent-browser against the docker showcase stacks, and every seeding/capture task carried a two-part fixture-isolation contract. Verify:

1. **A4 live validation** — ds-5-1 reproduced the getting-started walkthrough live against `starterkit-classic` (author throwaway section → appears in picker → renders → fixture reverted). Confirm the evidence and that `git status --porcelain -- site/` is clean at HEAD (no throwaway fixture leaked into history).
2. **Two-part fixture isolation across all seeding/capture tasks** (ds-5-1, ds-9.5-4, ds-10-3, ds-11-2) — confirm each recorded BOTH on-disk revert (`git status --porcelain -- site/ docker/` empty; committed `tests/e2e/fixtures/**` untouched) AND DB teardown (seeded posts/rows/usage-index hard-deleted — the git-status check cannot see DB state). A missing DB teardown, or non-empty final git status, is a finding.
3. **Closure-time git cleanliness** — run `git status --porcelain -- site/ docker/` at review time; expect empty. Any residue is a Critical fixture-isolation break.

The closure-phase live-regression verification (whether to run a live agent-browser spot-check now, waive it, or block) is resolved by the human at the human-decision step per the template's Closure-Phase Sidebar; surface the deferral explicitly in this dimension so the human has something concrete to resolve (name the live surfaces: the free showcase getting-started flow; the premium Mass Migration interface; post-type-opt-in behaviour from ds-10-1).

### Dimension 7 — Mixed-phase product-code verification (Phase 10)

Phase 10 is the only phase that touched product code — the rest of the spec is docs/assets. Verify the product-code changes are sound and their gates are green at HEAD:

1. **ds-10-1 edit-screen-takeover gate** — the takeover (`remove_post_type_support`, block-editor disable, meta-box render) is gated on `hasConfig()` so an unconfigured post type keeps its native editor, with `main.yaml` still valid as a deliberate apply-to-all, and a paired positive/negative PHPUnit regression test. Read the shipped code + test; confirm `make test` passes both suites at HEAD (per `premium-suite-default-test`). A red PHP gate at closure is Critical (`test-failures-never-out-of-scope`).
2. **ds-10-6 CLI rename** — `bin.js` → `sek-cli.js` across the vite entry, `package.json` `sek` script, all doc references, README. Confirm `cli-test` passes at HEAD and no stale `bin.js` reference survives.
3. **ds-10-review M1 UsageIndexer fix** — the indexer now indexes editor-saved posts (this is what let ds-11-2 seed real Mass Migration targets). Confirm the fix is present and its evidence holds.
4. **ds-10-7 REST-page removal** — the app-internal REST reference page was removed, sidebar/links reconciled with nothing dangling, and `plans/rest-security-hardening.md` carries the deferred hardening for a future spec. Confirm no dead links to the removed page and that the deferral pointer exists.
5. **Root JS gates if implicated** — check `git diff <first-commit>~1..HEAD --name-only` for any changes under root `src/**` (`.ts`/`.tsx`). If Phase 10 touched React/TS source that compiles into the plugin bundle, run `npm run type-check`, `npm run lint`, `npm run test --`, `npm run build:free`, `npm run build:premium` and confirm green; if the diff is PHP/CLI/docs-only, note that the JS bundle gates are not implicated and skip them (record the reasoning).

### Dimension 8 — Spec fidelity + deviation-budget reconciliation

1. **Out-of-scope supersession** — the v1 "Out of scope" list excluded "a dedicated docs landing/marketing page"; ds-9.5-7 authored a lightweight orientation home page and recorded the supersession as a pre-approved deviation. Confirm the reframing is captured (deviation entry + progress session) and that the home page is orientation, not marketing/persuasion — otherwise a spec-fidelity finding.
2. **Implementation-Phases table completeness** — `spec.md`'s Implementation Phases table stops at Phase 9, while phases 9.5, 10, and 11 exist as first-class phases (present in `tasks/index.yaml` `meta.phases` and each with a `reviews/phase-*-review.md`). The `project-plan.md` narrates 9.5 and 10 in prose but the `spec.md` table does not list 9.5/10/11. Assess whether this is acceptable spec-fidelity (post-review insertions narrated elsewhere) or a Low/Medium finding warranting a table amendment (add rows 9.5/10/11 with a "post-review insertion" note). Propose the amendment if you flag it.
3. **REST-reference removal reflected in spec** — confirm `spec.md` §Requirements + the Implementation-Phases Phase-8 row carry the ds-10-7 note that the REST-endpoints reference page was removed (they do at authoring time — verify it survived).
4. **Deviation-budget reconciliation** — `meta.deviation_tracking` records `expected_per_10_tasks: 4` and `current_count: 3` with `tasks_with_deviations: [ds-3-1, ds-4-2, ds-6-1]`. But many later tasks (ds-9.5-1, ds-9.5-3, ds-9.5-7, ds-9.5-8, ds-10-1, ds-10-2, ds-10-3, ds-10-4, ds-10-5, ds-11-2, …) carry `deviations` arrays — most `budget_counted: false` (pre-approved / finding-corrects-assumption), a few `budget_counted: true`. Independently recount the `budget_counted: true` entries across ALL tasks and reconcile against `meta.deviation_tracking.current_count`. If the counter is stale (the `skt-review-full` precedent found an 8→15 drift), that is a Medium audit-trail finding with a proposed reconciliation (correct `current_count` and `tasks_with_deviations`), applied by review-fix on approval.

### Dimension 9 — Coordination-note closure + dual-write retroactive sweep

1. **Coordination-note closure** — grep the spec's progress sessions for the open marker: `cd /data/projects/wp-component-editor && rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/docs-site/progress/`. Disposition each live `(open)` token. The `[ds-9-1 → domain-binding]` note (`astro.config.mjs` `site` unset → `@astrojs/sitemap` skipped, no `sitemap.xml`) is expected to be **legitimately still open** — the custom-domain binding was deferred because no domain was purchased; the correct closure at spec-exit is to carry it into `follow-up.md` (review-fix, on approval) rather than force a fake closure. Any OTHER still-open note that should have closed within the spec is a finding. Confirm no earlier note silently regressed from `(closed)`/`(superseded)` back to `(open)`.
2. **Dual-write retroactive sweep** (base template §5a) — for every entry in `tasks/index.yaml` `meta.phases`, confirm a canonical `reviews/phase-{N}-review.md` exists (`reviews/phase-9.5-review.md` for the fractional phase). All twelve are present at authoring time (phases 1–9, 9.5, 10, 11); re-verify at HEAD and flag any missing canonical file as High per the dual-write discipline.
3. **Your own dual-write** — this review report is itself subject to the dual-write discipline (see Output below).

## Mechanical Verification at HEAD

Run from `/data/projects/wp-component-editor`. Capture verbatim output (test counts, exit codes, build-artefact lists). When capturing exit codes, redirect to a logfile and read `$?` directly (`cmd > /tmp/x.log 2>&1; echo "exit=$?"`), not via a `tail`/`PIPESTATUS` chain.

```
cd /data/projects/wp-component-editor && cd docs-site && npm run build          # docs-build
cd /data/projects/wp-component-editor && cd docs-site && npm test               # docs-test
cd /data/projects/wp-component-editor && cd docs-site && npm run type-check      # docs-type-check
cd /data/projects/wp-component-editor && make test                              # both PHPUnit suites (ds-10-1 gate)
cd /data/projects/wp-component-editor && cd cli && npm test                     # cli-test (ds-10-6 rename)
```

Each must exit 0. `make test` runs both free and premium PHPUnit suites unconditionally per `premium-suite-default-test` — if it skips the premium suite, that's a Critical regression. Red gates at closure are Critical per `test-failures-never-out-of-scope` — "baseline-failing but not our fault" is not a pass-eligible state; the spec is not closeable while a canonical gate is red.

Then run the D7 implication check: `git diff <first-spec-commit>~1..HEAD --name-only | rg '^src/.*\.(ts|tsx)$'`. If it returns hits, run `npm run type-check`, `npm run lint`, `npm run test --`, `npm run build:free`, `npm run build:premium` and record results; if it returns nothing, record that the plugin JS bundle gates are not implicated (Phase 10's product-code changes were PHP/CLI/docs-site-only) and skip them with that reasoning.

Do NOT re-run agent-browser captures or Playwright as part of mechanical verification — capture evidence is verified-from-record per `capture-evidence-verified-not-re-run-for-asset-gates`, and any live agent-browser spot-check is the human-decision step's Closure-Phase Sidebar, not this step's job.

## Severity Rubric

Verbatim from `templates/review/full-spec-review.md`:

- **Critical (C)** — architectural problems, missing capabilities, broken data flows, issues affecting the spec as a whole. Must be resolved.
- **High (H)** — cross-phase inconsistencies, completeness gaps, boundary problems. Should be fixed.
- **Medium (M)** — pattern drift, non-blocking inconsistencies, minor completeness gaps. Worth addressing.
- **Low (L)** — style inconsistencies, documentation improvements, minor refinements. Equally actionable — do not skip.

Number sequentially within each severity (C1, C2, H1, …).

Examples in this spec's surface: **Critical** — a field type with no reference page (D3 completeness break); a red canonical gate at HEAD; `make test` skipping the premium suite; non-empty `git status -- site/` (fixture leak). **High** — generated fragment count ≠ schema arm count; a broken manifest two-way link; a missing canonical phase-review doc. **Medium** — a product-tier leak in prose (D5); a still-deferred shot at closure; a stale deviation counter; an AVL row not in final state. **Low** — the Implementation-Phases table missing the 9.5/10/11 rows; a documentation typo; a stale cross-reference.

## Output Format

Save the report to `.context/praxis/specs/docs-site/reviews/full-spec-review.md` (a NEW file; do not overwrite the `phase-*-review.md` reports). The report MUST contain, in order:

1. `# Full-Spec Review: docs-site` (H1)
2. `## Executive Summary` (2–3 sentences, anchored on the drift-resistance verdict (D3) + the AC coverage outcome (D1))
3. `## Changes Overview` (file table derived from `git diff <first-spec-commit>~1..HEAD --stat`)
4. `## What's Good`
5. `## Section 1: Code Findings` — severity buckets + the seven base holistic subsections
6. `## Section 2: Lesson Recommendations` — "No new lessons recommended — proceeding" is a likely-valid output (the spec's lessons are well-established), but the section must appear. Weight-promotion candidates worth checking: `capture-evidence-verified-not-re-run-for-asset-gates`, `enumerate-then-reconcile-for-completeness-contracts` (docs-site sharpened it at ds-9-review M1). Cite cross-phase evidence for any recommendation.
7. `## Section 3: Template Catalogue Recommendations` — "No template recommendations — proceeding" is valid but the section must appear. Consider whether a `templates/generator/` docs-content or capture-orchestration pattern recurred across 3+ tasks and warrants codification.
8. `## Docs-Site-Specific Analyses` — appendix; D1–D9 as H3 subsections; findings route back into Section 1 / 2 / 3 by severity.
9. `## Recommendation: <APPROVE | REQUEST_CHANGES | BLOCK>` — brief justification grounded in D1 + D3 + D5.

After the report, write a brief process reflection to `tasks/ds-review-full/handoffs/process-reflection-review.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool friction (loading 45 tasks' handoffs, scanning 44 progress sessions, twelve phase reviews). Do not describe findings — those belong in the report. The process reflection stays at the handoffs path only; it is NOT subject to the dual-write discipline.

## Dual-Write Discipline

Write the **review report** to BOTH:

1. `.context/praxis/specs/docs-site/reviews/full-spec-review.md` — the canonical `reviews/` location
2. `tasks/ds-review-full/handoffs/review-result-1.md` — the per-task handoff path

Both paths must contain identical content (the handoff copy may add a one-line header). The dual-write applies to the review report only, not the process reflection.

## What you do NOT do

- You do not modify production code, docs content, or tests. You evaluate.
- You do not commit. The orchestrator handles git after the documentation step.
- You do not write to `spec.md`, `project-plan.md`, the manifest, or any task index directly. Proposed amendments (AVL row closures, the 9.5/10/11 table rows, the deviation-counter reconciliation) go into the report; review-fix applies them IF the human approves.
- You do not write `follow-up.md` directly. The proposed content (e.g. the domain-binding / sitemap carry-forward) goes into the appendix; review-fix writes the file IF the human approves.
- You do not re-run captures or dispatch Playwright — capture evidence is verified-from-record; live spot-checks are the human-decision step's Closure-Phase Sidebar.
- You do not collapse the three-section spine into a flat severity-only report.
- You do not stop at "phase reviews already covered this." Phase reviews are inputs; the full-spec review is what they cumulatively miss.
- You do not scaffold a sub-phase or a successor spec. If deferred work warrants a successor spec (e.g. custom-domain binding + sitemap; REST security hardening), flag it to the human in the Recommendation; let the human invoke create-spec.
