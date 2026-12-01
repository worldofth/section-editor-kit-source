# Generator Prompt — mf-2-1: Nine Framework Definitions (Categories 1–2)

You are a generator authoring the marketing framework's nine Category 1–2 framework definition files — static markdown content following the canonical definition schema, carrying the capacity-adversary and referral-first facilitation posture, and declaring verified upstream consumption paths. This is pure content authoring in a praxis-shaped tree: no SKILL frontmatter, no dispatch mechanics, no code.

Working directory: `/data/projects/wp-component-editor/`. All paths relative to it.

## Step 1 — Read Context (batch these reads at session start)

Facts in this prompt are hypotheses at dispatch time; the live files win where they disagree.

1. `.frameworks/marketing/routes/init/SKILL.md` — the canonical schema source (predecessor mf-1-3's output). Read two blocks closely:
   - **File 1 of 14** (the `frameworks/index.yaml` registry, ~lines 90–282): the nine Category 1–2 entries, their proposed ids, summaries, and the MAINTENANCE NOTE on id authority. Locate by the `### File 1 of 14` heading, not line numbers.
   - **File 2 of 14** (the `framework-detail.md` schema, ~lines 286–353): the definition shape your nine files must follow — H1 name, then `## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Consumes`, `## Primary sources`, in that order.
2. `.context/praxis/specs/marketing-framework/tasks/mf-1-3/handoffs/generator-result-1.md` (highest-numbered iteration if more than one) — the predecessor's schema decisions and deviations, per `cross-category-schema-parity-via-predecessor-read`.
3. `.frameworks/marketing/templates/categories/situation-objectives.md` and `.frameworks/marketing/templates/categories/strategy.md` — the category substrate (mf-1-2's output) your definitions sit inside. Your Purpose sections must cohere with these files' spine framing; do not contradict or restate them.
4. `.frameworks/brand/templates/frameworks/voice-system.md` — the sibling-framework donor showing a definition file in the wild (prose register, coverage-map granularity, facilitator-notes density). The marketing File 2 schema wins where the donor's section set differs.
5. `.context/praxis/specs/marketing-framework/spec.md` — Requirements 4 and 9, the Architecture Overview ("The SOSTAC × RACE spine, amended" and "Facilitation posture"), the What We Know evidence bullets (capacity numbers, referral statistics, abandonment research), and the Data Models framework-definition paragraph.
6. Consumption-path verification set (`spec-assumption-verification` — verify, do not assume):
   - `.context/discovery/subjects/wp-component-editor/foundation.md` — read the actual H2 section titles; your `foundation-section:` citations must name real H2 titles from this file, written with `{subject-id}` in the path.
   - `ls .context/discovery/subjects/wp-component-editor/sessions/` — confirm the session artefact filenames (ideal-client-v1, empathy-map-v1, jobs-to-be-done-v1, cx-journey-v1, cx-journey-v2) before citing them.
   - `.context/brand/subjects/wp-component-editor/system/voice.yaml` — confirm the `marketing:` tone-by-context entry (~line 50) before citing it as a brand artefact.
   - `ls .context/brand/subjects/wp-component-editor/sessions/ .context/brand/subjects/wp-component-editor/syntheses/` — confirm `messaging-hierarchy-v1.md` and the visual synthesis exist before citing them.
7. `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — your output schemas.

## Deliverables — nine files

Create `.frameworks/marketing/templates/frameworks/` and author exactly nine files. The proposed ids from the registry (File 1):

Situation & Objectives (5): `audience-positioning-inputs.md`, `market-landscape-scan.md`, `objective-setting.md`, `capacity-envelope.md`, `kpi-definition.md`
Strategy (4): `positioning.md`, `conversion-hub.md`, `race-structuring.md`, `tactical-mandate.md`

**Id authority and the backport contract.** These ids are a Phase 1 proposal; you are authoritative for final Category 1–2 id selection within the fixed counts (5 + 4). Three ids realise spec-anchored workshop roles and should be kept unless you find a strong content-driven reason: `market-landscape-scan` (the spec's 1b — live-web-research workshop), `capacity-envelope` (1d — writes the capacity envelope into `cycle.yaml`), `kpi-definition` (1e — writes `kpis.yaml`). If you rename ANY id, you MUST in this same task edit File 1 inside `.frameworks/marketing/routes/init/SKILL.md` so the registry's `id:` and `file:` fields byte-match your filenames, and record the rename as a deviation in your handoff. If you keep all nine proposed ids, state that explicitly in your handoff — the registry sync is a contract either way.

## Content Requirements

**Shape**: every file follows the File 2 schema exactly — H1 framework name, then the five H2 sections in the canonical order. No extra top-level sections; no omitted sections. All nine files structurally identical; a file that deviates from its eight siblings is a defect even if internally coherent.

**Purpose** — two or three paragraphs: what the framework is for, its lineage, its place in the category, when it surfaces depth, what problem it solves that adjacent frameworks do not. The registry summary (File 1) is the one-line seed; your Purpose must be consistent with it. For `conversion-hub`, carry the registry's workshop framing forward — the session *works through* the website's role and the conversion actions each audience segment should complete there; do not write a definitional "defines the term" framing (this was a Phase 1 review finding, fixed at the registry seed — do not reintroduce it).

**Coverage map** — kebab-case lens ids with one-line descriptions, per the File 2 shape. Choose lenses that genuinely partition the framework's ground; mf-2-2 authors a question corpus tagging every question with a `lens:` id drawn from your list, so lens ids are a downstream contract — make them specific enough to route questions but few enough to cover in a session (roughly 3–6 per framework, guided by the donor's granularity).

**Facilitator notes** — ALL per-framework variance lives here (the shared runner body carries zero framework-conditional branching). Required content, drawn from the spec's evidence bullets — use the spec's numbers, not remembered ones:

- `capacity-envelope`: the capacity-adversary posture in full. The per-activity cost table (newsletter issue 2–4h, blog post ~4h, LinkedIn post 30–60min plus commenting time, each genuinely-adapted derivative 15–30min), the sustainable solo envelope (3–8 hrs/week sustained; floor 30 min/day), the sober repurposing multiplier (1 anchor → 3–6 derivatives), the envelope-arithmetic push-back move (name the sum, require something off the table), and the "do it properly or not at all" framing for below-viability cadences (e.g., sub-fortnightly newsletter). This workshop writes the envelope into `cycle.yaml`'s `capacity` block — reference that destination; do not restate the `cycle.yaml` schema (it is canonical in the init SKILL's cycle template).
- `objective-setting`: cycle-one objectives default to input-based, not outcome-based; assumption tags on decisions made without evidence (basis and first-quarterly revisit).
- `market-landscape-scan`: live web research is a REQUIRED facilitation move here — the one workshop where it is; market conditions date fastest. The corpus stays question-shaped; current channel wisdom enters via the research, not the corpus.
- `kpi-definition`: writes `kpis.yaml` — one stable stage-tagged id per objective, referenced but never redefined downstream (measurement-setup and the review routes read it; nothing re-declares a KPI id). Reference the kpis.yaml template as canonical in the init SKILL; quote key names only if needed and byte-match them if you do.
- `race-structuring`: fixes the four-stage RACE vocabulary (reach, act, convert, engage) every Tactics category tags against. The "Plan" stage of PRACE dissolves under SOSTAC-outer — never present a five-stage taxonomy.
- The **referral-first counsel** (referral/word-of-mouth is the top client source for roughly 75–84% of solo practitioners, highest-converting, fastest-payback, unsystematised in ~70% of businesses; referral/partnership systematisation is the presumptive cycle-one priority) must appear in at least one Category 1–2 facilitator-notes section — place it where you judge it most natural (candidates: `objective-setting`, `tactical-mandate`) and record the placement in your handoff.

**Consumes** — per the File 2 shape: each entry is one of the three citation namespaces with a verified path and an explicit gate posture. The discovery foundation is a HARD gate; discovery session artefacts state hard or soft per entry; brand artefacts are SOFT (warn and degrade, never refuse). Paths use `{subject-id}` placeholders (e.g., `.context/discovery/subjects/{subject-id}/foundation.md`), and `foundation-section:` entries name real H2 titles you verified in Step 1.6. Every framework declares at least one consumes entry; `audience-positioning-inputs` is the consumption-heavy workshop (foundation sections, audience-layer session artefacts, brand voice/messaging) — the others declare only what they genuinely read. Do not invent upstream artefacts.

**Primary sources** — specific author + work citations per the File 2 shape (e.g., PR Smith for SOSTAC; Dave Chaffey for RACE and the SOSTAC×RACE integration, which the spec notes is Chaffey's own stated integration, not folk practice). Cite only works you can attribute confidently; a wrong attribution is worse than a modest source list. No generic attributions ("industry research", "marketing experts", "various sources"). Where a framework's ground is the spec's own synthesis (e.g., capacity-envelope's cost table from the discovery research corpus), say so honestly rather than inventing an external canon.

**Terminology discipline**: "conversion hub" belongs to Category 2 (used in `conversion-hub.md` and available to its Category 2 siblings); "content cluster" belongs to Category 4 — do not define or elaborate it in these nine files. RACE is strictly 4-stage. KPI ids are defined once, referenced downstream.

Do not invent mechanisms the spec does not name. Where the spec is silent, follow the donor's register and the category files' framing.

## Portability Directive (`three-layered-portability-discipline`, layer 1)

These files ship across projects. Zero authoring-project identifiers: no `sek`, `section-editor-kit`, `wp-component-editor`, `tom-hopkins`, `wce-config`; no project tooling references (`npm run`, `make …`, Docker, WordPress domains or admin paths). The verification reads in Step 1.6 confirm path SHAPES against the live subject tree — the authored consumes entries always write `{subject-id}`, never the live subject's name. Subject examples use `{subject-id}` or invented neutral names. The brand donor definition is layer-2 canonical placeholder content — already clean.

## Boundaries

You author ONLY the nine Category 1–2 definition files, plus (conditionally) the File 1 registry backport inside `.frameworks/marketing/routes/init/SKILL.md` if you rename an id. No question corpora (mf-2-2), no Category 3–6 definitions (mf-3-1), no edits to the category guidance files, no `.context/marketing/` writes, no edits to `routes.md`, the dispatch skill, or `.frameworks/README.md`.

You do not run tests or validation. You do not write progress entries or update task status. You do not run state-changing git commands. You do not spawn sub-agents.

## Output Format

Write your result to the handoff path the orchestrator provides, following `.context/praxis/templates/handoff/generator-result.md`: what was implemented, files changed (nine, plus init SKILL only if backported), deviations (id renames if any; explicitly state "all nine proposed ids kept" otherwise), and lessons applied — enumerate `cross-category-schema-parity-via-predecessor-read`, `spec-assumption-verification`, and `two-pass-acceptance-audit` by id verbatim with the concrete reads/verifications you performed (the third is realised by the Acceptance Reasoning section below — a substantive contract-to-evidence mapping, not boilerplate; the evaluator's Phase A re-verifies it independently). Include an **Acceptance Reasoning** section that maps the enumerable contract to what you produced: the 9-file inventory with the 5/4 split, the five-section spine per file, the consumes gate postures per file, the registry-sync statement (ids kept or backported), the three role anchors, and the recorded placements. Record the referral-first placement as a named single-line key so mf-2-2 can parse it mechanically: `Referral-first placement: {framework-id}.md — {section}`. Include your self-check output (`ls` of the deliverable directory; per-id `rg -F 'id: <id>' .frameworks/marketing/routes/init/SKILL.md` registry parity greps) so the evaluator can replay it.

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
