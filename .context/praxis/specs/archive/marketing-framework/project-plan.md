# Implementation Plan: Marketing Framework

## Approach

We are authoring the marketing framework as a direct sibling copy of the brand framework's skeleton, exactly the move brand made against discovery. The donor anatomy is verified on disk: eight route SKILLs sharing the `## Philosophy → ## Context Loading on Startup → ## Pre-init Refusal → flow section → N-Element Contract → ## Boundaries → ## What This Route Does NOT Do` heading spine (`.frameworks/brand/routes/*/SKILL.md`), an init route that embeds schema/template files inline as "File N of 8" blocks and recursive-copies the seed corpus from `.frameworks/brand/templates/` (`.frameworks/brand/routes/init/SKILL.md:82-658`), a zero-write suggestion-driven orchestrator (`.frameworks/brand/routes/brand/SKILL.md:96` Lazy-Walk Suggestion Flow), and a single shared runner handling all 24 frameworks with zero category-conditional branching (`.frameworks/brand/routes/brand-framework/SKILL.md`). The marketing framework reuses this skeleton for its 11 routes and adds exactly three mechanisms with no brand analogue: instance parameterisation on the runner (repeatable channel-plan / campaign-plan workshops), living documents (piece-per-file calendar, month-file logs, period-named reviews), and cadence machinery (pull-based overdue computation from period-string filename comparison against `cycle.yaml`).

Phase ordering follows the spec's dependency chain: foundations and canonical schemas first (every later phase restates schemas authored in Phase 1, so `cross-source-schema-parity` anchors there), then the 17 definitions and corpora (static content the machinery walks), then the orchestrator/runner pair, then the living-document and cycle routes that assume the runner's artefact grammar, then the trailing evolution routes adapted from brand, and finally main-thread behavioural validation per `conversational-skill-validation-discipline`.

### Alternatives Considered

- **Cycle subtrees vs in-place plan mutation**: cycle-scoped `subjects/{id}/cycles/{cycle-id}/` subtrees chosen — immutable history, clean rollover, git-friendly (spec Architecture Overview).
- **Instance parameter on one runner vs dynamically-registered per-channel frameworks**: static registry with `repeatable: true` flags chosen — the discovery v1→v2 collapse lesson applied prospectively; the registry never mutates at runtime.
- **Pull-based temporal awareness vs daemon/cron**: pull chosen for v1 — overdue computation happens only at invocation time; v2 may add push via external tooling.
- **Single `review` route with tier argument vs three separate routes**: single route chosen — the pre-fill machinery (facts from logs + calendar) is shared; only the judgment-question sets differ.
- **Hard-gating both upstreams vs hard discovery / soft brand**: hard discovery foundation gate, soft (warn-and-degrade) brand gate chosen — the framework must function before a subject's brand corpus completes.
- **Fresh authoring vs brand adaptation for evolution routes**: mechanical adaptation with predecessor runtime-read chosen for Phase 7 — brand's `category-retrospective` and `review-questions` transfer with vocabulary substitution only.

## Evaluator Selection (applies to every task)

Every deliverable in this spec is markdown/YAML with `validations: []` — no npm/PHP gate applies. Per human decision at plan time (2026-07-20), the evaluator is **`evaluator/prompt-markdown-only.md` uniformly**, superseding the create-plan route's blanket `evaluator/prompt.md` default and the brand-spec precedent (which predates the variant's maturity). Conditional phases activate per task: Phase A (two-pass acceptance audit) where `acceptance-criteria`/`two-pass-acceptance-audit` is prescribed, Phase C (source-citation spot-check) where `spec-assumption-verification` is prescribed, Phase E (completeness-contract enumeration) for registry-shape claims, and Phase Behavioural-S for the Phase 8 validation task. Phase Po (portability grep) runs — this framework is explicitly project-portable, so the seventeen-recurrence default-skip rationale for praxis-framework content does NOT apply; the grep targets authoring-project identifiers (sek, section-editor-kit, wp-component-editor, tom-hopkins) against `.frameworks/marketing/` deliverables, with `.context/marketing/` consumes-paths exempt (they are project state by design).

## Implementation Phases

### Phase 1: Foundations & init

Canonical-schema phase: every schema the spec's Data Models section defines (registry entry, framework definition, six-key session appendix with `assumption-tags` and two-namespace provenance, cycle.yaml, kpis.yaml, calendar-piece frontmatter, log entry, review files, plan) is authored here exactly once, inside the init route's inline template blocks. All later phases restate these schemas and are parity-audited against this phase's output.

**mf-1-1 — Dispatch skill, routes catalogue, docs, communication-style, framework registration** (1hr)

Author `.claude/skills/marketing/SKILL.md` (deterministic dispatch: resolve `/marketing <route>` to `.frameworks/marketing/routes/<route>/SKILL.md`, empty-arg catalogue presentation, unknown-route fail-fast), `.frameworks/marketing/routes.md` (grouped catalogue with 11 routes: Bootstrap → init, init-subject; Workshop → marketing, marketing-framework; Living Documents → log, review; Cycle → new-cycle; Synthesis → synthesise-plan; Ad-hoc → check; Evolution → category-retrospective, review-questions), `.frameworks/marketing/docs/README.md`, `.frameworks/marketing/references/communication-style.md`, and register the framework in `.frameworks/README.md` under `## Framework Registry`. **Scope addition (human-approved at plan time): backfill the missing `### brand` registry entry in the same edit** — the registry currently lists only praxis (line 9) and discovery (line 15); brand shipped unregistered.

- Generator: `generator/skill-implementation.md` — dispatch SKILL + route-catalogue markdown, the bcf-1-1 archetype (30min there; 1hr here for the 11-route catalogue plus the brand backfill).
- Evaluator: `evaluator/prompt-markdown-only.md` — Phases S/P/Po/Q; verification greps: `rg -c '^### ' .frameworks/marketing/routes.md` (route entries present), `rg -n '^### marketing|^### brand' .frameworks/README.md` (both registrations land).
- Context files:
  - `.claude/skills/brand/SKILL.md` — dispatch-skill pattern to mirror
  - `.claude/skills/praxis/SKILL.md` — dispatch/empty-arg/unknown-route contract wording
  - `.frameworks/brand/routes.md` — grouped catalogue format
  - `.frameworks/README.md` — registry entry shape (discovery entry, line 15) and the framework/context pairing convention
  - `.frameworks/brand/references/communication-style.md` — file to adapt near-verbatim
  - `.context/praxis/specs/marketing-framework/spec.md` — Requirements 1 and 11, Data Models route inventory

**mf-1-2 — Six category guidance files** (1hr)

Author `.frameworks/marketing/templates/categories/{situation-objectives,strategy,channel-plans,content-system,campaigns,measurement}.md` following the brand category-file shape. Content encodes the SOSTAC×RACE spine amendments: the Tactics three-way split boundary rules (channels = always-on stage-tagged activity; content system = cluster/repurposing engine; campaigns = time-boxed bursts), Action-stage-is-homeless note, and terminology discipline ("conversion hub" for the website's role, "content cluster" for the repurposing pattern).

- Generator: `generator/general.md` — static markdown data files, the bcf-1-2 archetype (no SKILL frontmatter, no dispatch mechanics).
- Evaluator: `evaluator/prompt-markdown-only.md` — Phases S/P/Po/Q; verification: six files exist, category names match the registry's canonical order.
- Context files:
  - `.frameworks/brand/templates/categories/verbal.md` and `.frameworks/brand/templates/categories/system.md` — category-file shape
  - `.context/praxis/specs/marketing-framework/spec.md` — Architecture Overview "SOSTAC × RACE spine, amended" section

**mf-1-3 — init route SKILL** (4hr, opus)

Author `.frameworks/marketing/routes/init/SKILL.md` following brand's init anatomy (`.frameworks/brand/routes/init/SKILL.md`: Pre-Flight Idempotence Check → Create Directories → Write Scaffold Files → Verification and Success Report). The inline "File N of M" surface is larger than brand's 8: frameworks index, questions index, question-detail, framework-detail, session artefact (six-key appendix: `questions-deployed`, `lenses-touched`, `assumption-tags` replacing brand's `logic-treatment-tags`, `provenance-citations` with the `foundation-section:` / `discovery-session:` / `brand-artefact:` two-namespace vocabulary, `session-retrospective-notes`, `re-entry-markers`), category-synthesis, cycle.yaml, kpis.yaml, calendar-piece, log, review-monthly, review-quarterly, plan, preferences — roughly 14 inline files, kept in one task because schema parity argues for single authorship (human-approved at plan time). Recursive copy operations bring in the 17 definitions, corpora, and 6 category files from `.frameworks/marketing/templates/` — these directories are filled by Phases 2–3, which is fine: the init SKILL references the paths; it runs at project-bootstrap time, not at authoring time (same shape as brand, whose bcf-1-3 init preceded its corpus phases). Refusal is idempotence-only (`.context/marketing/` exists and is non-empty → two-way delete-or-hand-write message); no subject argument, no discovery reads — the per-subject gate lives in init-subject.

- Generator: `generator/skill-implementation.md` — praxis-shaped route authoring with inline YAML/markdown template content, the bcf-1-3 archetype (2hr there; 4hr here for ~14 inline files vs 8).
- Evaluator: `evaluator/prompt-markdown-only.md` — Phases S/P/Po/Q plus Phase A (enumerable contract: every Data Models schema maps to an inline file block) and Phase E (file-block completeness: `rg -c '^### File ' .frameworks/marketing/routes/init/SKILL.md` count reconciled against the Data Models tree). Parity greps: `rg -n 'assumption-tags|foundation-section:|discovery-session:|brand-artefact:' .frameworks/marketing/routes/init/SKILL.md` against spec Data Models.
- Context files:
  - `.frameworks/brand/routes/init/SKILL.md` — full donor anatomy (720 lines; four-step structure, File-N inline blocks, recursive copy section, verification table)
  - `.context/brand/templates/session.md` — the six-key appendix this spec's session template modifies (lines ~42-60)
  - `.context/brand/frameworks/index.yaml` — registry entry shape to extend with `repeatable`
  - `.context/praxis/specs/marketing-framework/spec.md` — Data Models section verbatim (the canonical schema source this task realises)

**mf-1-4 — init-subject route SKILL** (1hr)

Author `.frameworks/marketing/routes/init-subject/SKILL.md`: creates `subjects/{subject-id}/` with `check/` and `cycles/` skeleton; refuses when `.context/discovery/subjects/{subject-id}/foundation.md` is absent (the hard discovery gate — this refusal text becomes the pattern every subject-scoped route repeats). No brand analogue exists as a standalone route (brand's subject dirs materialise on first workshop); the pre-init refusal pattern transfers from any brand route's `## Pre-init Refusal` section.

- Generator: `generator/skill-implementation.md` — new lightweight route, no phase gates.
- Evaluator: `evaluator/prompt-markdown-only.md` — Phases S/P/Po/Q; verification: refusal names the verified foundation path shape; Boundaries + NOT-Do sections present.
- Context files:
  - `.frameworks/brand/routes/brand/SKILL.md` — `## Pre-init Refusal` section (line 47) as refusal-shape pattern
  - `.context/discovery/subjects/wp-component-editor/foundation.md` — live example of the gate target (existence check pattern, not content)
  - `.context/praxis/specs/marketing-framework/spec.md` — Requirement 1 (init-subject clause), Acceptance Criterion 2

### Phase 2: Categories 1–2 definitions & corpora

**mf-2-1 — Nine framework definitions: situation-objectives (5) + strategy (4)** (2hr)

Author `.frameworks/marketing/templates/frameworks/{id}.md` for the nine Category 1–2 frameworks with the definition shape from spec Data Models (H1 + Purpose + Coverage map + Facilitator notes + Consumes + Primary sources). All per-framework variance lives in Facilitator notes: the capacity-adversary per-activity cost table and thresholds (newsletter 2–4h, blog ~4h, LinkedIn 30–60min, derivative 15–30min; envelope arithmetic push-back), referral-first cycle-one counsel, workshop 1b's live-web-research affordance, workshop 1e writing `kpis.yaml`. `Consumes:` declarations use the verified upstream paths (see Dependencies below) with hard/soft gate posture per entry.

- Generator: `generator/general.md` — static markdown data files, the bcf-2-1 archetype.
- Evaluator: `evaluator/prompt-markdown-only.md` — Phases S/P/Po/Q plus Phase C (`spec-assumption-verification` prescribed: Primary sources cite specific authors/works — Chaffey for SOSTAC/RACE integration — not generic attribution) and Phase A.
- Context files:
  - `.frameworks/brand/templates/frameworks/voice-system.md` (or any two brand definitions) — definition-file shape
  - `.frameworks/marketing/routes/init/SKILL.md` — framework-detail inline template from mf-1-3 (runtime-read the predecessor output, not this plan's description of it)
  - `.context/praxis/specs/marketing-framework/spec.md` — What We Know capacity/referral evidence bullets; Requirement 9 consumption contract
  - `.context/brand/subjects/wp-component-editor/system/voice.yaml` — verify the `marketing:` tone entry (line 50) cited by consumes declarations

**mf-2-2 — Nine question corpora for Categories 1–2** (4hr)

Author `.frameworks/marketing/templates/questions/{framework-id}/index.yaml` + per-question detail files for the nine frameworks. Corpora stay question-shaped ("where does your audience actually look?") not answer-shaped, per assumption A3 — channel-specific wisdom lives in session artefacts and live research, so corpora do not rot.

- Generator: `generator/general.md` — the bcf-2-2 archetype (4hr for nine corpora there too).
- Evaluator: `evaluator/prompt-markdown-only.md` — Phases S/P/Po/Q plus Phase A; parity: corpus index schema matches the questions-index template inside mf-1-3's init SKILL.
- Context files:
  - `.frameworks/brand/templates/questions/voice-system/index.yaml` + one question detail file — corpus shape
  - `.frameworks/marketing/routes/init/SKILL.md` — questions-index and question-detail inline templates (predecessor runtime-read)
  - `.frameworks/marketing/templates/frameworks/` — the nine mf-2-1 definitions (coverage lenses anchor the question sets)

### Phase 3: Categories 3–6 definitions & corpora

**mf-3-1 — Eight framework definitions: channel-plan (repeatable), content-system (4), campaign-plan (repeatable), measurement (2)** (2hr)

Same shape as mf-2-1. Registry-visible variance: channel-plan and campaign-plan are the only two `repeatable: true` frameworks. Facilitator notes carry the RACE 4-stage tagging rules, KPI-reference-never-redefine discipline (6a references `kpis.yaml` written by 1e), and hub/cluster terminology discipline.

- Generator: `generator/general.md` — same archetype; predecessor-read mf-2-1's definitions for schema parity (latest predecessor wins).
- Evaluator: `evaluator/prompt-markdown-only.md` — Phases S/P/Po/Q, Phase C, Phase A; registry-shape check deferred to runtime (init writes the registry) but definition count verified: 8 files, exactly 2 declaring repeatable.
- Context files:
  - `.frameworks/marketing/templates/frameworks/` — mf-2-1 output (immediate predecessor pattern)
  - `.frameworks/marketing/routes/init/SKILL.md` — frameworks-index inline template (`repeatable` key shape)
  - `.context/praxis/specs/marketing-framework/spec.md` — Architecture Overview spine section (RACE tags, kpis.yaml contract, terminology discipline)

**mf-3-2 — Eight question corpora for Categories 3–6** (4hr)

Same shape as mf-2-2. The channel-plan and campaign-plan corpora are written once and shared across instances (assumption A3) — no per-channel corpus files.

- Generator: `generator/general.md`; predecessor-read mf-2-2 corpora.
- Evaluator: `evaluator/prompt-markdown-only.md` — Phases S/P/Po/Q, Phase A.
- Context files: same set as mf-2-2 with mf-3-1's definitions substituted.

Spec review trigger fires after this phase: re-check the 17-count and category boundaries against A2 before machinery is built on top.

### Phase 4: Workshop machinery

**mf-4-1 — `marketing` orchestrator with pull-based temporal awareness** (4hr, opus)

Author `.frameworks/marketing/routes/marketing/SKILL.md` on the brand orchestrator spine (`.frameworks/brand/routes/brand/SKILL.md`: single-response, zero-write, lazy loading, no acknowledge-gate, dispatch only on explicit acceptance) with the two marketing extensions: (1) cadence status — compute due/overdue/approaching by comparing expected period strings against existing review filenames in `reviews/monthly/` and `reviews/quarterly/` using `cycle.yaml` cadences + grace days (lexicographic = chronological by construction; `completed:` frontmatter distinguishes filled review from stub); (2) completeness model — per-instance for repeatable frameworks ("email: done; linkedin: pending"), done-or-pending for singular ones, parsing the `{framework-id}--{instance-id}-v{n}.md` grammar (assumption A1 gets its first reality test here). Overdue reviews outrank pending workshops in the suggested-next walk and always pair with a cheap catch-up offer — never a debt ledger.

- Generator: `generator/skill-implementation.md` — suggestion-driven orchestrator; the composition catalogue's session-skill selection guidance explicitly routes suggestion-driven single-response SKILLs to the parent template (bcf-5-1 precedent, four-instance non-phase-gated branch).
- Evaluator: `evaluator/prompt-markdown-only.md` — Phases S/P/Po/Q, Phase A (contract: state summary + one excerpt + cadence status + exactly one suggestion; zero-write; read ceiling). Grammar-parity grep: `rg -n '\-\-.*-v\{n\}|--\{instance-id\}' .frameworks/marketing/routes/marketing/SKILL.md` reconciled against mf-1-3's session filename grammar and spec Data Models.
- Context files:
  - `.frameworks/brand/routes/brand/SKILL.md` — full donor (Lazy-Walk Suggestion Flow line 96, Three-Element Contract line 116)
  - `.frameworks/discovery/routes/discovery/SKILL.md` — the original lazy-walk source (line 66) for wording lineage where brand diverged
  - `.frameworks/marketing/routes/init/SKILL.md` — cycle.yaml inline template (cadences + grace-days keys) and review-file templates (`completed:` key)
  - `.context/praxis/specs/marketing-framework/spec.md` — Requirement 2, Acceptance Criterion 3, Architecture Overview cadence-machinery mechanism

**mf-4-2 — `marketing-framework` shared runner with instance parameterisation** (4hr, opus)

Author `.frameworks/marketing/routes/marketing-framework/SKILL.md` on the brand runner spine (`.frameworks/brand/routes/brand-framework/SKILL.md`: three gated phases — re-entry probe, conversational workshop loop, artefact close with provenance capture and one narrow commit; Four-Element Contract) with the argument-contract extension: optional third positional `{instance-id}`, accepted only when the registry flags the framework `repeatable: true` and required for those. Re-entry globs and artefact writes use `cycles/{cycle-id}/sessions/{framework-id}[--{instance-id}]-v{n}.md` in the subject's single active cycle. The shared-runner gateway pattern applies verbatim: the runner reads ONE dispatched framework's definition at context-load and surfaces Facilitator notes as conversational guidance; zero category- or framework-conditional branching in the runner body — the three zero-branching greps (`rg -n "if category"`, `rg -n "category =="`, `rg -n "switch.*category"`, plus framework-conditional equivalents) must return zero executable matches. Capacity enforcement (Requirement 4) rides in via the dispatched definition's Facilitator notes, not runner branching.

- Generator: `generator/session-skill.md` — conversational phase-gated runner, the bcf-5-2 canonical archetype including the shared-runner-gateway sub-discipline.
- Evaluator: `evaluator/prompt-markdown-only.md` — Phases S/P/Po/Q, Phase A; zero-branching greps above; six-key appendix parity grep against mf-1-3's session template and spec Data Models (`cross-source-schema-parity` three-touchpoint audit: spec ↔ init template ↔ runner prose).
- Context files:
  - `.frameworks/brand/routes/brand-framework/SKILL.md` — full donor (Phase-Gated Session Flow line 83, Four-Element Contract line 127)
  - `.frameworks/marketing/routes/init/SKILL.md` — session-artefact inline template (the parity source for the appendix the runner writes)
  - `.context/brand/subjects/wp-component-editor/sessions/three-word-brief-v1.md` — a real session artefact showing the appendix in the wild
  - `.context/praxis/specs/marketing-framework/spec.md` — Requirements 3–4, Acceptance Criterion 4, instance-parameterisation mechanism

Spec review trigger fires after this phase: if the instance grammar proved awkward in the completeness model, revisit A1 before Phase 5 assumes it.

### Phase 5: Living-document routes

**mf-5-1 — `log` route** (1hr)

Author `.frameworks/marketing/routes/log/SKILL.md`: sub-two-minute conversational append of dated one-line entries (`## YYYY-MM-DD` heading + `- key: text` records) to the active cycle's `logs/{YYYY-MM}.md`; one bullet is a valid entry; one narrow commit per exchange. Refuses on missing foundation (subject gate) and warns/creates when the month file is absent.

- Generator: `generator/skill-implementation.md` — lightweight no-phase-gates ad-hoc route (≤10 exchanges; the bcf-6-2 `check` selection branch — adding phase gates would break the sub-two-minute contract).
- Evaluator: `evaluator/prompt-markdown-only.md` — Phases S/P/Po/Q; log-entry schema parity grep against mf-1-3's log template.
- Context files:
  - `.frameworks/brand/routes/check/SKILL.md` — lightweight ad-hoc route shape (Three-Element Contract, optional-artefact commit discipline)
  - `.frameworks/marketing/routes/init/SKILL.md` — log inline template
  - `.context/praxis/specs/marketing-framework/spec.md` — Requirement 5 log clauses, Acceptance Criterion 5

**mf-5-2 — `review` route with tier argument** (4hr, opus)

Author `.frameworks/marketing/routes/review/SKILL.md`: `{monthly|quarterly}` tier argument; creates the period-named review file from the matching template; agent pre-fills `## Facts` from logs + calendar pieces; interviews the human for at most five judgment questions plus one numeric rating; monthly close makes the month's log immutable; quarterly ends in explicit double-down/adjust/stop decisions per channel and pillar, structured to answer Category 1's questions directly (the new-cycle pre-seed consumer). Recovery path is first-class: after a gap, offer the three-line gap summary catch-up, never a debt ledger — shame-free re-entry is a design requirement, not tone garnish.

- Generator: `generator/session-skill.md` — phase-gated conversational flow (load/pre-fill → gated human interview → write/close/commit) with accumulated-state read; the tier argument parallels bcf-5-4's operation-scoping.
- Evaluator: `evaluator/prompt-markdown-only.md` — Phases S/P/Po/Q, Phase A (contract: ≤5 questions + 1 rating; pre-fill reads; close semantics; decisions schema). Review-file schema parity grep (`period`, `completed`, `rating`, section headings) against mf-1-3's two review templates.
- Context files:
  - `.frameworks/brand/routes/category-retrospective/SKILL.md` — nearest donor for agent-prefills-then-human-judges flow (Phase-Gated Retrospective Flow line 85)
  - `.frameworks/marketing/routes/init/SKILL.md` — review-monthly and review-quarterly inline templates
  - `.context/praxis/specs/marketing-framework/spec.md` — Requirement 5, Acceptance Criterion 5, What We Know abandonment-research bullets (the recovery-design evidence)

### Phase 6: Cycle & synthesis routes

**mf-6-1 — `new-cycle` route** (2hr)

Author `.frameworks/marketing/routes/new-cycle/SKILL.md`: asks horizon (6 or 12 months), derives cycle-id (`{YYYY}-{h1|h2}` or `{YYYY}`), creates the cycle skeleton (`cycle.yaml`, `kpis.yaml` stub, sessions/, syntheses/, calendar/pieces/, logs/, reviews/{monthly,quarterly}/), enforces at-most-one-active-cycle, and when a prior cycle exists pre-seeds the situation input from its quarterly reviews' `## Decisions` sections and flips it to `status: closed`. Cycle-one decisions carry assumption tags.

- Generator: `generator/skill-implementation.md` — short conversational bootstrap route (one question, then mechanical scaffold + pre-seed; no phase gates).
- Evaluator: `evaluator/prompt-markdown-only.md` — Phases S/P/Po/Q, Phase A (cycle-id derivation table, one-active-cycle refusal, pre-seed provenance). cycle.yaml key parity grep against mf-1-3.
- Context files:
  - `.frameworks/marketing/routes/init-subject/SKILL.md` — skeleton-creation + refusal shape (predecessor)
  - `.frameworks/marketing/routes/init/SKILL.md` — cycle.yaml and kpis.yaml inline templates
  - `.frameworks/marketing/routes/review/SKILL.md` — quarterly `## Decisions` schema the pre-seed consumes (producer-consumer pair; quote verbatim)
  - `.context/praxis/specs/marketing-framework/spec.md` — Requirement 6, Acceptance Criterion 7

**mf-6-2 — `synthesise-plan` route** (2hr)

Author `.frameworks/marketing/routes/synthesise-plan/SKILL.md`: mechanically derives `cycles/{cycle-id}/plan.md` (~2 pages: objectives, strategy summary, channel roles, quarterly themes, campaign calendar, capacity allocation, review schedule) from session artefacts and category syntheses. Regenerated, never hand-edited; provenance headers walkable back to sessions; Transform-Not-Author discipline.

- Generator: `generator/session-skill.md` — synthesis route with Load → Draft Proposal → Human Acceptance + Write flow, the bcf-6-1 selection branch (single-file scope halves the complexity: 2hr vs bcf-6-1's 4hr).
- Evaluator: `evaluator/prompt-markdown-only.md` — Phases S/P/Po/Q, Phase A; plan-section parity against mf-1-3's plan template and spec Requirement 7.
- Context files:
  - `.frameworks/brand/routes/synthesise-system/SKILL.md` — donor (Five-Element Contract line 148, Transform-Not-Author element)
  - `.frameworks/marketing/routes/init/SKILL.md` — plan inline template
  - `.context/praxis/specs/marketing-framework/spec.md` — Requirement 7, Acceptance Criterion 8

**mf-6-3 — `check` route** (1hr)

Author `.frameworks/marketing/routes/check/SKILL.md`: evaluates an idea against the active plan (channel roles, pillars, capacity envelope, "explicitly not doing" list) in a short conversation; optional note artefact at `subjects/{id}/check/{date}-{slug}.md`, committed when produced.

- Generator: `generator/skill-implementation.md` — lightweight ad-hoc, near-verbatim adaptation of brand's check (bcf-6-2 archetype, same 1hr).
- Evaluator: `evaluator/prompt-markdown-only.md` — Phases S/P/Po/Q.
- Context files:
  - `.frameworks/brand/routes/check/SKILL.md` — donor route (Three-Outcome Assessment contract)
  - `.context/praxis/specs/marketing-framework/spec.md` — Requirement 8

### Phase 7: Corpus evolution (trailing)

**mf-7-1 — `category-retrospective` route** (1hr) and **mf-7-2 — `review-questions` route** (1hr)

Mechanical adaptations of brand's evolution routes with minimal change: vocabulary substitution (brand→marketing paths, six marketing categories, cycle-scoped session globs), the human-approval gate and history-entry mandate preserved verbatim. Two tasks (human-approved at plan time) to keep per-route commit discipline clean, each with a predecessor runtime-read of the brand donor as the authoritative shape.

- Generator: `generator/session-skill.md` for both — the donors are phase-gated conversational routes (bcf-5-3 and bcf-5-4 used the same template).
- Evaluator: `evaluator/prompt-markdown-only.md` — Phases S/P/Po/Q; adaptation-completeness grep: `rg -n 'brand' .frameworks/marketing/routes/category-retrospective/SKILL.md` (and review-questions) — residual donor vocabulary is a finding except where citing the brand artefact namespace.
- Context files (each task):
  - `.frameworks/brand/routes/category-retrospective/SKILL.md` / `.frameworks/brand/routes/review-questions/SKILL.md` — donors (Four-Element / Three-Element Contracts)
  - `.frameworks/marketing/routes/marketing-framework/SKILL.md` — the session-artefact globs and appendix keys the retrospective aggregates (cycle-scoped, instance-aware)
  - `.frameworks/marketing/routes/init/SKILL.md` — questions-index / question-detail / category-synthesis templates

### Phase 8: Behavioural validation

**mf-8-1 — Five-scenario main-thread behavioural validation** (4hr, opus)

Execute the five spec scenarios per `conversational-skill-validation-discipline`: (a) overdue detection at a pinned date against a fixture cycle tree; (b) recovery after a simulated two-month gap — asserting the catch-up offer and absence of debt-ledger framing; (c) capacity push-back when a scripted plan exceeds a scripted envelope — asserting the arithmetic is named; (d) instanced dispatch (`channel-plan --email`) including re-entry against an existing instance artefact; (e) cycle rollover pre-seeding. All date logic runs against pinned dates in scenario fixtures, never the live clock. Simulated user input uses the canonical vocabulary (short affirmatives, named decline paths); recordings are verbatim-from-SKILL-prose. Test fixtures are throwaway subject trees cleaned up at scenario close.

**Execution constraint: this generator MUST run in the main conversation thread — the generator IS the SKILLs' runtime. It cannot be dispatched as a subagent.** The task folder must state this in the prompt, and work-next must honour it (bcf-7-1 precedent).

- Generator: `generator/general.md` — the df2-6-1 worked example; general.md carries the Conversational-vs-Autonomous Validation section codifying the three load-bearing disciplines (main-thread execution / verbatim-recording / simulated-input vocabulary). Chosen over bcf-7-1's skill-implementation because the catalogue guidance postdates and supersedes that precedent.
- Evaluator: `evaluator/prompt-markdown-only.md` **with Phase Behavioural-S** — the five sub-checks (quote-source verification, content-surface source-artefact verification via `stat --format='%y %n'`, routing-sort verification, AVL grounded-citation verification, cleanup verification), composed with always-on S/P/Q. The evaluator also updates the spec's Assumption Validation Log rows A1–A7 with grounded verdicts and counterexample-quoting for any Refined/Invalidated outcome.
- Context files:
  - All 11 `.frameworks/marketing/routes/*/SKILL.md` files (the SKILLs under test — runtime-read, not excerpted)
  - `.context/praxis/specs/marketing-framework/spec.md` — Testing Strategy behavioural scenarios (a)–(e), Acceptance Criterion 10, AVL table
  - `.context/praxis/lessons/conversational-skill-validation-discipline.md` — full lesson detail (three-layer cross-check, severity scheme, canonical vocabulary)

Each phase closes with a `review/phase-review.md` task (mf-N-review, 1hr, opus, human-decision gated) and the spec closes with `review/full-spec-review.md` (mf-review-full, 2hr) + mf-final (15min) — 28 tasks total: 18 authoring, 8 phase reviews, 2 closure.

## Diagram Impact

No existing diagram is affected. All ten diagrams under `.context/praxis/diagrams/{architecture,preview}/` document the WordPress editor product surface (context providers, reconciliation, validation, live preview, REST bridge); the marketing framework lives entirely at `.frameworks/marketing/` + `.context/marketing/` and touches none of those flows — the same conclusion the brand plan reached for its scope. Optional new diagrams, deferred and non-blocking (brand's precedent: proposed, never authored, no harm): `.context/praxis/diagrams/marketing/cycle-lifecycle.md` (flowchart: new-cycle → workshops → living documents → quarterly review → rollover pre-seed) and `.context/praxis/diagrams/marketing/cadence-machinery.md` (flowchart: period-string comparison → due/overdue/approaching → suggested-next walk). If authored, `create-tasks` may attach them to mf-4-1 and mf-6-1 documentation steps.

## Lesson Suggestions

- **Phase 1**: `cross-source-schema-parity` (w5, process) — mf-1-3 authors the canonical schemas every later phase restates; the init SKILL is the N=1 source all parity audits anchor to. `three-layered-portability-discipline` (w3, process) — the framework ships with no default subject and must run in other projects; prompt directive + placeholder content + evaluator grep on all four Phase-1 tasks. `deterministic-dispatch-vs-dynamic-execution` (w3, platform) — mf-1-1's dispatch skill is deterministic dispatch; route logic stays in route files. `two-pass-acceptance-audit` (w3, process) — mf-1-3's enumerable inline-file contract.
- **Phases 2–3**: `cross-category-schema-parity-via-predecessor-read` (w4, process) — definitions/corpora are sibling-shaped artefacts; each successor runtime-reads the immediate predecessor's output plus mf-1-3's templates. `spec-assumption-verification` (w3, process) — Primary sources and `consumes:` paths must be verified against real files/works, not assumed (Phase C activates). `two-pass-acceptance-audit` (w3, process) — added to all four authoring tasks (mf-2-1, mf-2-2, mf-3-1, mf-3-2) at the Phase 2 task-folder review fix (2026-07-20): each carries an enumerable contract (N-file inventory × section spine × registry-sync / lens-reconciliation), so Phase A's activation condition is met via the prescribed lesson rather than plan fiat; the generator's Acceptance Reasoning realises Pass 1 and the evaluator's Phase A re-verifies independently.
- **Phase 4**: `cross-source-schema-parity` (w5) — runner appendix ↔ init session template ↔ spec Data Models; grammar `--{instance-id}` across runner + orchestrator. `conversational-vs-autonomous` (w4, platform) — both SKILLs are main-thread conversational; instructions embed directly, no subagent nesting.
- **Phase 5**: `cross-source-schema-parity` (w5) — log/review schemas restated by routes vs init templates. `conversational-vs-autonomous` (w4) — same rationale.
- **Phase 6**: `cross-source-schema-parity` (w5, producer-consumer sub-shape) — mf-6-1 consumes mf-5-2's quarterly `## Decisions` schema (quote producer verbatim per the bcf-6-3 codification); mf-6-2's plan derivation reads session/synthesis schemas.
- **Phase 7**: `cross-category-schema-parity-via-predecessor-read` (w4) — the brand donors are the authoritative shape; runtime-read them, not memory of them.
- **Phase 8**: `conversational-skill-validation-discipline` (w4, process) — the spec names it as the test shape; all three disciplines + three-layer cross-check apply. `out-of-scope-validation` (w5, process) — any scenario blocked by an out-of-scope defect fails and waits for direction; no pass-with-caveats.

Not prescribed anywhere: React/PHP/Playwright lessons (no runtime surface), `refactors-replace` (nothing is replaced; Phase 7 is adaptation into new files), `section-callsites-must-mirror-reconciliations-recursive-descent` (checked per the create-plan route contract: this spec consumes no section data — not applicable).

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from the actual codebase — donor anatomy cited throughout: `.frameworks/brand/routes/init/SKILL.md:82-658` (inline File-N blocks), `.frameworks/brand/routes/brand/SKILL.md:96,116` (lazy-walk + contract), `.frameworks/brand/routes/brand-framework/SKILL.md:83,127`, `.frameworks/brand/routes/synthesise-system/SKILL.md:148`, `.frameworks/discovery/routes/discovery/SKILL.md:66`, `.context/brand/templates/session.md` appendix, `.context/brand/subjects/wp-component-editor/system/voice.yaml:50`.
- [x] No placeholders or TODOs in implementation steps — every task names its deliverable paths and donor sources; framework ids beyond the named anchors (1b, 1d, 1e, 6a, channel-plan, campaign-plan) are finalised by mf-2-1/mf-3-1 within the fixed 5/4/1/4/1/2 counts, which is content authoring inside a fully-specified shape, not a placeholder.
- [x] Every task has executable validation — per-task greps specified (zero-branching greps for mf-4-2, `rg -c '^### File '` count for mf-1-3, registration grep for mf-1-1, residual-vocabulary grep for Phase 7, Boundaries-section count `rg -c '^## Boundaries' .frameworks/marketing/routes/*/SKILL.md` → 11 at spec close); Phase 8 validates via pinned-date scenario fixtures with three-layer cross-check.
- [x] Integration points mapped to specific files — `.frameworks/README.md` registry (marketing entry + brand backfill), `.claude/skills/marketing/SKILL.md` dispatch, consumes paths under Dependencies below.
- [x] Gotchas documented with mitigation — init's copy-ops reference Phase 2–3 template dirs (runs at bootstrap, not authoring time); Phase Po runs (portability) unlike praxis-internal markdown tasks; mf-8-1 is main-thread-only; lexicographic period-string comparison holds by construction; `completed:` frontmatter distinguishes stub from filled review.
- [x] External dependencies have versions specified — none; the deliverable is markdown/YAML with no package installs.
- [x] Edge cases listed with test approaches — Phase 8 scenarios cover pinned-date overdue detection, two-month gap recovery, capacity overflow, instanced re-entry, rollover pre-seed; refusal paths (idempotence, missing foundation, one-active-cycle, instance-arg on singular framework) are per-task Phase A contract rows.
- [x] Lesson suggestions target genuine risk patterns — phases 2–3 carry only the schema-parity/citation lessons (static content); the heavy prescriptions sit where schemas are restated (1, 4, 5, 6) and where the validation shape is novel (8).
- [x] Template selections have rationale — every task names its generator template with the bcf/df2 archetype it mirrors and why the selection branch applies.
- [x] Context files reference actual codebase paths — all context entries verified on disk during planning (donor SKILLs, brand/discovery subject artefacts, spec sections).

## Codebase Patterns Identified

- Sibling-framework skeleton, twice proven: `.frameworks/discovery/` (6 routes) → `.frameworks/brand/` (8 routes); marketing is the third sibling (11 routes). Route heading spine and paired Boundaries/NOT-Do sections are uniform across all donor routes.
- Init pattern: inline schema/template blocks + recursive corpus copy + idempotence refusal + verification table (`.frameworks/brand/routes/init/SKILL.md`).
- Orchestrator pattern: single-response zero-write lazy-walk with excerpt surfacing (`.frameworks/brand/routes/brand/SKILL.md`, lineage `.frameworks/discovery/routes/discovery/SKILL.md`).
- Shared-runner gateway: one runner, N frameworks, zero conditional branching, facilitation variance in per-framework definition files (bcf-5-2 codification in the composition catalogue's session-skill entry).
- Registry/corpus schemas: `.context/brand/frameworks/index.yaml` entry shape `{id, category, status, weight, summary, file}` (+ `repeatable` here); `questions/{id}/index.yaml` with `coverage_lenses`.
- Dispatch skills live at `.claude/skills/{name}/SKILL.md` in directory form (praxis, discovery, brand all present).
- Plan-document and task-composition patterns: `brand-creation-framework` spec (26 tasks, `tasks/index.yaml`) is the direct precedent for phase→task granularity, model assignments (opus for init/runner/orchestrator/validation, sonnet elsewhere), and review cadence.

## Deviation Budget

18 authoring tasks: 4–7 deviations expected as healthy exploration (2–4 per 10 tasks). Likely deviation sites, pre-identified: mf-1-3's inline-file count may shift as the Data Models section meets authoring reality; mf-4-1's completeness-model prose may need a second pass if the instance grammar reads awkwardly (A1 — a review trigger, not silent scope creep); Phase 8 scenario fixtures may surface refusal-path wording gaps that route back as small SKILL edits. Deviations touching the schema surface must update the spec's AVL rows in the same session.

## Dependencies & Integration Points

- `.frameworks/README.md` — add `### marketing` registry entry; backfill `### brand` (mf-1-1, human-approved).
- `.claude/skills/marketing/SKILL.md` — new dispatch skill (mf-1-1).
- Hard-gate upstream (verified on disk): `.context/discovery/subjects/{subject-id}/foundation.md` — live example `.context/discovery/subjects/wp-component-editor/foundation.md`; foundation's 8 H2 sections are the `foundation-section:` citation namespace.
- Soft-gate upstream (verified on disk): `.context/brand/subjects/wp-component-editor/system/voice.yaml` (`marketing:` tone entry, line 50); `.context/brand/subjects/wp-component-editor/sessions/messaging-hierarchy-v1.md`; `.context/brand/subjects/wp-component-editor/syntheses/visual.md`. Missing brand artefacts warn and degrade, never refuse.
- Discovery session-artefact namespace (verified): `.context/discovery/subjects/wp-component-editor/sessions/{ideal-client-v1,empathy-map-v1,jobs-to-be-done-v1,cx-journey-v1,cx-journey-v2}.md`.
- No product-code integration: nothing under `src/`, `site/`, `cli/`, or any npm/PHP validation gate is touched.

## Risk Assessment

- **A1 (instance grammar)** — first exercised in mf-4-1/mf-4-2, stress-tested in scenario (d); spec review trigger after Phase 4 is the containment.
- **A2 (17 definitions right-sized)** — review trigger after Phase 3, before machinery builds on the count.
- **mf-1-3 size** — largest single authoring surface (~14 inline files); single-task decision trades session length for schema coherence; the three-failures guardrail and pre-identified deviation site cover overrun.
- **Phase 8 main-thread constraint** — if dispatched as a subagent by mistake, the validation is void (the generator is the runtime); the task prompt carries the constraint in bold and work-next must honour it.
- **Portability bleed** — authoring happens inside the SEK project; Phase Po's grep on every `.frameworks/marketing/` deliverable is the systematic net, backed by the three-layer discipline on Phase 1.
- **Corpus rot** — mitigated by design (question-shaped corpora, A3); the real test is SEK's first cycle, outside this spec's scope.

## Success Criteria

The spec's ten acceptance criteria, mapped: criteria 1–2 close with Phase 1 (init/init-subject refusal behaviour), 3–4 with Phase 4 (orchestrator contract, runner argument/instance behaviour), 5–6 with Phase 5 (log/review contracts, capacity push-back via runner + definitions), 7–8 with Phase 6 (new-cycle derivation and pre-seed, synthesise-plan regeneration), 9 continuously via per-task evaluator greps and finally at mf-review-full (schema parity, zero-branching, registry shape 6 categories / 5-4-1-4-1-2 / two repeatable flags, README registration, Boundaries sections ×11, hyphenated keys), and 10 with Phase 8's five scenarios reconciled across the three layers. The plan is complete when all 28 tasks pass, the AVL rows A1–A7 carry grounded verdicts, and the spec moves to `completed.yaml`.
