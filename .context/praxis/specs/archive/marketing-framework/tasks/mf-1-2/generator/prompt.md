# Generator Prompt — mf-1-2: Six Category Guidance Files

You are a generator authoring the marketing framework's six category guidance files — static markdown content encoding the SOSTAC×RACE spine, the Tactics three-way boundary rules, and the terminology discipline. This is pure content authoring in a praxis-shaped tree: no SKILL frontmatter, no dispatch mechanics, no code.

Working directory: `/data/projects/wp-component-editor/`. All paths relative to it.

## Step 1 — Read Context (batch these reads at session start)

1. `.context/praxis/specs/marketing-framework/spec.md` — the Architecture Overview section "The SOSTAC × RACE spine, amended" (your primary content source), the Data Models section's registry-entry paragraph (canonical category order and per-category counts), and the Requirements section for cross-checks.
2. `.frameworks/brand/templates/categories/verbal.md` and `.frameworks/brand/templates/categories/system.md` — the category-file shape donors. Mirror their heading structure, section names (modulo domain substitutions), prose density, and length. Read both to see what is convention vs per-category variation.
3. `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — your output schemas.

Facts in this prompt are hypotheses at dispatch time; the spec and donor files win where they disagree.

## Deliverables — six files

Create `.frameworks/marketing/templates/categories/` and author exactly six files, ids byte-identical to the registry's canonical category order (cross-source parity — canonical source: spec Data Models registry-entry paragraph):

1. `situation-objectives.md` — SOSTAC Situation + Objectives; 5 frameworks
2. `strategy.md` — SOSTAC Strategy; 4 frameworks
3. `channel-plans.md` — Tactics (split 1 of 3); 1 repeatable framework
4. `content-system.md` — Tactics (split 2 of 3); 4 frameworks
5. `campaigns.md` — Tactics (split 3 of 3); 1 repeatable framework
6. `measurement.md` — SOSTAC Control; 2 frameworks

After authoring, self-check: `ls .frameworks/marketing/templates/categories/` shows exactly these six names; `rg -F '<id>'` for each id against your own files confirms no spelling drift (e.g., `channel-plan` vs `channel-plans`).

## Content Requirements

**Shape**: each file mirrors the brand category-file donor shape. Within that shape, each file must carry a "place in the spine" opening context: which SOSTAC stage this category maps to, where it sits in the six-category order, and what it hands to the next category.

**The spine, as the spec fixes it** (draft against the spec's Architecture Overview text, not this summary):

- Six ordered categories map SOSTAC: situation-objectives (S+O), strategy (S), then Tactics split three ways across channel-plans / content-system / campaigns, then measurement (Control).
- **Action-stage-homeless note**: SOSTAC's Action stage is deliberately not a category — it is absorbed into the cadence system (the rolling 90-day focus lives in quarterly themes plus monthly calendar entries). This note must appear at least once across the six files, placed in whichever spine section(s) you judge most natural; record the placement in your handoff.
- **RACE tagging**: RACE tags are 4-stage (reach, act, convert, engage — the "Plan" stage of PRACE dissolves under SOSTAC-outer). KPIs tag strictly with stable IDs defined once in `kpis.yaml` (written by the situation-objectives category's KPI workshop, referenced — never redefined — downstream); channels tag primary+secondary stages.

**Tactics three-way boundary rules** — each of the three Tactics files states its own boundary AND names its two siblings' boundaries, so downstream framework definitions inherit consistent edges:

- channel-plans: always-on, stage-tagged activity per channel
- content-system: the cluster/repurposing engine feeding the channels
- campaigns: time-boxed bursts that borrow the always-on infrastructure

**Terminology discipline**:

- "conversion hub" names the website's role — this term belongs to `strategy.md` (Category 2)
- "content cluster" names the repurposing pattern — this term belongs to `content-system.md` (Category 4)
- Do not use "hub" for the repurposing pattern or "cluster" for the website role anywhere in the six files.

**Framework counts**: if a file names its category's framework count, it must match the 5/4/1/4/1/2 registry shape, and channel-plans/campaigns may note their single framework is repeatable (instance-parameterised per channel / per campaign). Do not enumerate individual framework ids beyond the anchors the spec itself names — Phase 2 and 3 author the definitions, and invented ids here would create drift.

Do not invent mechanisms the spec does not name. Where the spec is silent (e.g., facilitation tone within a category), follow the donor files' register.

## Portability Directive (`three-layered-portability-discipline`, layer 1)

These files ship across projects. Zero authoring-project identifiers: no `sek`, `section-editor-kit`, `wp-component-editor`, `tom-hopkins`, `wce-config`; no project tooling references (`npm run`, `make …`, Docker, WordPress domains or admin paths). Subject examples use `{subject-id}` placeholders or invented neutral names. The brand donor files are your layer-2 canonical placeholder content — already clean; adapt from them, never from this project's `.context/` state. The evaluator's layer-3 grep will scan `.frameworks/marketing/`.

## Boundaries

You author ONLY the six category files. No framework definitions, no question corpora, no route SKILLs, no `.context/marketing/` writes, no edits to files mf-1-1 owns (`routes.md`, dispatch skill, `.frameworks/README.md`). This task has no dependencies — do not assume mf-1-1's files exist.

You do not run tests or validation. You do not write progress entries or update task status. You do not run state-changing git commands. You do not spawn sub-agents.

## Output Format

Write your result to the handoff path the orchestrator provides, following `.context/praxis/templates/handoff/generator-result.md`: what was implemented, files changed (six), deviations, and lessons applied — enumerate `three-layered-portability-discipline` by id verbatim and cite the concrete placeholder/strip choices you made. Include your self-check output (the `ls` and the terminology greps) so the evaluator can replay it. Record the Action-note placement.

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
