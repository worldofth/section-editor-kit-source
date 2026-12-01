# Predecessor Output — bcf-7-1 Context Briefing

This file records the actual public API surface produced by Phase 1–6 of the brand-creation-framework spec, plus any predecessor deviations the Phase 7 generator must work with rather than against. The Phase 7 generator runs three scenarios against the eight SKILLs listed below; this briefing names the load-bearing surfaces of each SKILL so the generator does not need a discovery loop during the scenarios.

The briefing is authoritative over the project-plan or spec where they disagree — the SKILLs as they exist on disk are the runtime under test, not the plan's prediction of them. If a quoted block disagrees with the live SKILL when you read it at runtime, the live file is authoritative and the briefing has drifted.

## Dispatch Surface

The brand framework's dispatch surface is `/brand <route> [args]`, resolved by the dispatcher SKILL at `.claude/skills/brand/SKILL.md` (or wherever the project's dispatcher lives — Phase 7 does not test the dispatcher itself; it dispatches via `/brand <route>` and validates the route execution). The eight routes are:

| Route | Path | Positional args |
|---|---|---|
| `init` | `.frameworks/brand/routes/init/SKILL.md` | `{subject-id}` |
| `brand` (orchestrator) | `.frameworks/brand/routes/brand/SKILL.md` | `[subject-id]` (optional; lists subjects if absent) |
| `brand-framework` (runner) | `.frameworks/brand/routes/brand-framework/SKILL.md` | `{subject-id} {framework-id}` |
| `category-retrospective` | `.frameworks/brand/routes/category-retrospective/SKILL.md` | `{subject-id} {category}` |
| `review-questions` | `.frameworks/brand/routes/review-questions/SKILL.md` | `[framework-id]` (corpus-wide; no subject scope) |
| `synthesise-system` | `.frameworks/brand/routes/synthesise-system/SKILL.md` | `{subject-id} [target=wp]` |
| `check` | `.frameworks/brand/routes/check/SKILL.md` | `{subject-id} {idea}` |
| `foundation-impact` | `.frameworks/brand/routes/foundation-impact/SKILL.md` | `{subject-id}` |

## SKILL One-Line Roles (per Phase 6 review summary)

- **`init`** — Scaffolds `.context/brand/` tree with seven directories, eight scaffold files (24-framework registry, session/synthesis/bundle templates, questions index/detail/framework schemas, preferences stub), three recursive copy operations from `.frameworks/brand/templates/` (frameworks, questions, categories). Pre-init: foundation-absent refusal (Branch 1) precedes brand-tree-absent refusal (Branch 2). 756 lines.
- **`brand` (orchestrator)** — State-aware orchestrator. Loads framework registry + per-subject state surface + ONE content-surface excerpt (across `sessions/`, `syntheses/`, `check/`, `foundation-impact/`) in a single read. Presents state summary + content-surface excerpt + suggested-next-framework in one response (no acknowledge-gate between summary and suggestion). Dispatches on user acceptance. Zero write-scope. Three-Element Contract. 205 lines.
- **`brand-framework` (per-framework runner)** — Three-phase gated session (Subject Load and Re-entry Check → Conversational Workshop Loop → Artefact Close). Writes one session artefact per invocation at `.context/brand/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`. Six-key YAML appendix (schema verbatim below). Four-Element Contract. No category-conditional branching in SKILL body. 243 lines.
- **`category-retrospective`** — Per-category aggregation across session artefacts. Reads five in-memory structures (per-question usage profile, tension-candidate list, coverage-gap list, logic-treatment-tag inventory, provenance-citation coverage). Three-phase gated retrospective (Analysis → Dialogic Review → Execution). Writes `.context/brand/subjects/{subject-id}/syntheses/{category}.md` with five sections (`## Tensions held`, `## Cross-framework patterns`, `## Weight-promotion candidates`, `## Emerging questions`, `## Session citations`). Four-Element Contract. 282 lines.
- **`review-questions`** — Corpus-wide mutation operator (no subject scope). Three operations (add / update / retire-or-merge) with per-operation four-phase gated flow. Mutates question index and framework definition files under `.context/brand/`. 363 lines.
- **`synthesise-system`** — Transforms populated subject's session artefacts and three category syntheses into nine-file portable bundle at `.context/brand/subjects/{subject-id}/system/`. Three-phase gated synthesis flow (Load → Draft Bundle Proposal → Human Acceptance and Write). Five-Element Contract with Transform-Not-Author discipline (Element 5). 293 lines.
- **`check`** — Single-shot conversational test (≤10 exchanges) evaluating one idea against 2–4 relevant framework artefacts. Returns three-outcome verdict (Aligned / Adjustable / Misaligned). Optional note artefact at `.context/brand/subjects/{subject-id}/check/{date}-{slug}.md` with commit-when-produced discipline. User-initiated only; not surfaced by orchestrator lazy-walk. Three-Element Contract. 200 lines.
- **`foundation-impact`** — On-demand discovery-change analysis. Reads current `foundation.md`, each session artefact's `provenance-citations`, retrieves cited sections via git history, classifies changes (Unchanged / Cosmetically edited / Substantively changed), produces per-artefact verdict (accept-as-is / light-edit / full-workshop-rerun). Analysis report at `.context/brand/subjects/{subject-id}/foundation-impact/{date}.md`. User-initiated only; not surfaced by orchestrator lazy-walk. Four-Element Contract. 288 lines.

## Framework Registry Shape (consumed by orchestrator + runner)

`.context/brand/frameworks/index.yaml` — 24 entries across three categories in registry order:

- **Verbal (9)** — `brand-architecture`, `naming`, `aaker-dimensions`, `archetype-expression`, `voice-system`, `terminology-bank`, `do-dont-pairs`, `messaging-hierarchy`, `ai-voice`
- **Visual (9)** — `semiotic-positioning`, `aaker-visual-bridge`, `visual-spectra`, `reference-gathering`, `pattern-surfacing`, `distilled-principles`, `fixed-vs-variable-decomposition`, `sensorial-coherence`, `inclusive-inputs`
- **System (6)** — `token-architecture`, `colour-system`, `typography-system`, `spacing-shape-motion`, `imagery-iconography`, `components-and-rules`

Registry shape per entry: `{id, category, status, weight, summary, file}`. Categories array: `[verbal, visual, system]` in that order. The orchestrator's registry-shape validator enforces these.

## Category Guidance Files (read by orchestrator on category-first dispatch)

- `.context/brand/categories/verbal.md`
- `.context/brand/categories/visual.md`
- `.context/brand/categories/system.md`

Each has a `## Character` paragraph from which the orchestrator extracts a one-sentence excerpt to orient the user when the lazy-walk surfaces the first framework of a new category (orchestrator Element 1 step 3).

## brand orchestrator — Three-Element Contract

- **Element 1 — Lazy-Walk Suggestion Priority**. Six steps in priority order: (1) Re-entry candidates (between-framework handoff context only); (2) Next-pending framework in current category by registry order; (3) First framework of next category by registry order (reads `.context/brand/categories/{category}.md` `## Character` paragraph excerpt to surface alongside); (4) `category-retrospective` for just-completed category; (5) `synthesise-system` when all three syntheses present; (6) Three-options shape at full corpus close (regenerate bundle / deepen via fresh v{n+1} / open new subject). `check` and `foundation-impact` are NOT surfaced by the lazy-walk — they are user-initiated only.
- **Element 2 — Acceptance and Deviation Handling**. Short affirmatives (yes, ok, go, proceed, sure) and explicit naming of the suggested framework constitute acceptance. Deviation = different framework/category/sibling-route named. Questions keep the orchestrator in suggestion state. Two anti-patterns: dispatcher (auto-dispatch on inferred intent) and friction (refusing dispatch after explicit acceptance).
- **Element 3 — Between-Framework Handoff**. On control return from any sibling SKILL, reads the just-written artefact's top prose paragraph, extracts a one-sentence close summary, presents close summary + next suggestion in the same response.

## brand-framework runner — Six-Key YAML Appendix Schema (LOAD-BEARING)

This is the schema Scenario 1 must verify lands correctly. The session artefact at `.context/brand/subjects/{subject-id}/sessions/{framework-id}-v{n}.md` carries:

- H1: `# Session: {framework-id} — {subject-id} — v{n}`
- Prose section (narrative reasoning trail; H2 sub-lens groupings optional; embedded mermaid/HTML/SVG/image references in Visual + System categories per Phase 2's visual-artefact authoring permission)
- Separator `---`
- YAML appendix (fenced ```yaml block) with these six keys in this order:

```yaml
questions-deployed:
  - id: q1
    lens: {lens-id}
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "{string or null}"
lenses-touched:
  - {lens-id}
logic-treatment-tags:
  - artefact-name: "{name of principle/asset/rule}"
    tag: logic            # logic | treatment
    rationale: "{string}"
provenance-citations:
  - foundation-section: "Brand purpose"
  - foundation-section: "Audience"
session-retrospective-notes: "{string or empty}"
re-entry-markers: null    # or {predecessor: "...", continuation-point: "..."}
```

`logic-treatment-tags` and `provenance-citations` are brand-specific additions beyond discovery's schema. They are what AC5 (Logic-vs-Treatment tagging present in every workshop artefact's YAML appendix) and AC11 (provenance citations enabling foundation-impact analysis) validate against.

## brand-framework Four-Element Contract

- **Element 1 — Re-entry Detection**. On dispatch, the runner globs `.context/brand/subjects/{subject-id}/sessions/{framework-id}-v*.md`. If matches exist, presents three options (Continue from highest-v / Fresh v{n+1} / Switch framework). User chooses; runner routes accordingly.
- **Element 2 — Coverage-Map Tracking (Manual, v1)**. Reads `.context/brand/frameworks/{framework-id}.md` `## Coverage map` section and `.context/brand/questions/{framework-id}/index.yaml`. Tracks which lenses have been touched manually through the session. Surfaces gap at break points.
- **Element 3 — Session-Artefact Format**. Schema above (six-key YAML appendix). The schema mirrors `.frameworks/brand/routes/init/SKILL.md`'s session-template scaffolding (File 2 of 8) and the spec's Data Models / Session artefact section byte-for-byte.
- **Element 4 — Commit Discipline**. Per-framework commit at session close. Commit message: `[brand-framework] {framework-id} session for {subject-id} (v{n})`.

## synthesise-system Five-Element Contract — Bundle Schema (LOAD-BEARING)

This is the schema Scenario 3 must verify all nine files produce against. Bundle output at `.context/brand/subjects/{subject-id}/system/`:

**Required (9 files):**
- `index.html` — Rendered, visual-rich. Standalone HTML; CSS inline or single `<style>` block; opens in browser without setup. Embeds inline colour swatches, type samples, mermaid/SVG diagrams.
- `index.md` — Markdown mirror. Same section structure as `index.html`; AI-consumable canonical form.
- `tokens.json` — DTCG v1 format. Three-tier (primitive / semantic / component); lifecycle metadata per token (`$extensions.brand.status`, `$extensions.brand.replacedBy`).
- `voice.yaml` — Schema: `{persona, voice-chart: {concepts, vocabulary, verbosity, grammar, punctuation}, spectra: {...}, tone-by-context: {...}, terminology-bank: {preferred, banned, synonyms}, do-dont-pairs: [...]}`. Mirrors spec.md Data Models verbatim.
- `rules.json` — Zeroheight pattern: `{components: [{id, rules: [{type: do|dont|caution, statement, example}]}]}`.
- `prompts/system-prompt.md` — Compiled brand voice as Claude system prompt.
- `prompts/{content-type}.md` — Six required content types: `hero-headline`, `button`, `error-message`, `onboarding`, `social-post`, `blog-opener`. Each: brand-voice context, must-do/must-not-do, 3–5 on-brand examples, 3–5 anti-examples, primer system prompt.
- `llms.txt` — AI crawler index (target < 5,000 tokens). Names bundle purpose, file list with paths, recommended consumption order.
- `llms-full.txt` — Complete implementation context (foundation + three syntheses + per-framework session-prose summaries + voice chart + rules + prompts).

**Optional (1 file, conditional on `target=wp` arg):**
- `theme.json` — Maps brand tokens to WordPress `theme.json` schema.

## synthesise-system Element 5 — Transform-Not-Author Discipline

Critical for Scenario 3 validation: synthesise-system is a TRANSFORM, not an authoring step. The bundle is derived from session artefacts + category syntheses + foundation; bundle staleness is recoverable by re-running. Drift between sources and bundle is corrected by re-synthesising. The route does not invent voice principles, design tokens, or component rules — it surfaces what the workshops produced.

## check — Three-Element Contract

- **Element 1 — Relevant-Framework Identification**. From the user's idea, identifies 2–4 relevant session artefacts to read (e.g., a tagline check loads `voice-system-v1.md`, `terminology-bank-v1.md`, `do-dont-pairs-v1.md`, `aaker-dimensions-v1.md`).
- **Element 2 — Three-Outcome Assessment Shape**. Single short conversation (≤10 exchanges, no phase gates, no "Wait for user to explicitly approve moving forward" sentences). Three outcomes:
  - **Aligned** — the idea fits the brand work as it stands
  - **Adjustable** — the idea fits with edits; surface specific adjustments
  - **Misaligned** — the idea reveals a brand-work gap; routes back to `/brand brand-framework {subject-id} {framework-id}` for partial rerun on the affected framework
- **Element 3 — Optional Note Artefact and Commit Discipline**. After the verdict, optionally prompt the user whether to record a note artefact. If yes, write to `.context/brand/subjects/{subject-id}/check/{date}-{slug}.md` and commit (commit-when-produced).

## foundation-impact — Four-Element Contract

- **Element 1 — Cited-Section Comparison Logic**. Reads current `.context/discovery/subjects/{subject-id}/foundation.md`. For each session artefact under `.context/brand/subjects/{subject-id}/sessions/`, reads its `provenance-citations` array (six-key YAML appendix). For each cited foundation section, retrieves the historical version via `git log --format='%H %ai' .context/discovery/subjects/{subject-id}/foundation.md` + `git show {hash}:`. Classifies each cited section as **Unchanged / Cosmetically edited / Substantively changed**.
- **Element 2 — Three-Verdict Per-Artefact Shape**. For each artefact: aggregates its cited-section classifications into one of three verdicts — **accept-as-is** (no cited section changed substantively), **light-edit** (one cited section cosmetically changed, light revision recommended), **full-workshop-rerun** (one or more cited sections substantively changed; re-run the framework).
- **Element 3 — Analysis Report Format**. Writes to `.context/brand/subjects/{subject-id}/foundation-impact/{date}.md`. Sections: `## Summary`, `## Per-artefact verdicts` (one entry per session artefact with verdict + concrete delta naming), `## Uncitable artefacts` (sessions whose provenance citations could not be resolved), `## Comparison method note` (git retrieval method, fallback handling).
- **Element 4 — Commit Discipline**. Commit-when-produced.

## Eight Foundation H2 Section Titles (referenced by foundation-impact)

Recorded at `.frameworks/brand/routes/foundation-impact/SKILL.md` line 33: `Brand purpose`, `Positioning statement`, `Audience`, `Core message`, `Brand narrative`, `The three words`, `Next steps`, `Provenance`. The `provenance-citations` field in session artefacts MUST name one of these exact strings as the `foundation-section:` value.

## Predecessor Deviations Phase 7 Must Reckon With

### bcf-6-1 (synthesise-system) — Three Pre-Approved Authoring-Latitude Deviations

These were pre-approved at task-creation time and counted as `budget_counted: false`. They are NOT runtime divergences — they are authoring choices that already inform the synthesise-system SKILL's prose. Phase 7's Scenario 3 validates the SKILL as it stands; these deviations do NOT trigger separate validation.

> Quoted verbatim from bcf-6-1 entry in `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`:
>
> 1. "HTML rendering shape decisions — inline swatches vs SVG, type-sample layout, diagram embedding" — Plan named index.html as 'rendered visual-rich' but did not specify rendering shape. Generator's choices are authoring-latitude; not a runtime divergence.
> 2. "Per-content-type prompts/{content-type}.md structure — example count, system-prompt verbosity, anti-example framing" — Plan named six content types but did not specify per-prompt structure. Authoring-latitude.
> 3. "llms.txt section ordering and token-budget targets" — llms.txt convention is emerging; plan named the convention but did not specify section ordering. Authoring-latitude.

### Other Phase 6 Tasks — None

bcf-6-2 (check) and bcf-6-3 (foundation-impact) both passed evaluator iter-1 with zero deviations. No carry-forward concerns.

### Phase 6 Review Outcome (bcf-6-review)

APPROVE with four findings fixed at template / project-plan level (M1 project-plan precedence drift, M2 model-field documentation gap, L1 ad-hoc route line bound widened, L2 verbatim-grep negation-prose template-level codification). None of these affect Phase 7 scenario outcomes — they are infrastructure improvements rather than SKILL prose changes.

## State of `.context/brand/` Tree At Phase 7 Start

The brand tree is currently ABSENT on disk. The `.context/brand/` directory does not yet exist, so the wp-component-editor subject has not been initialised for brand work. This has TWO implications for Scenario design that diverge from the plan's text:

1. **Scenario 1 (fresh subject `test-brand-fresh`)** — proceeds as planned. The init route is dispatched against `test-brand-fresh` with the wp-component-editor foundation in place. The scaffold is a true first-init experience.
2. **Scenario 2 (populated subject `wp-component-editor`)** — the plan's text assumes wp-component-editor is already populated with brand artefacts. It is not. The generator must first run `/brand init wp-component-editor` against the wp-component-editor foundation, then run at least one workshop session to produce the populated state Scenario 2's orchestrator-state-read assertion requires. This pre-population work is IN-SCOPE for Scenario 2 — record as a setup phase, not as a separate scenario.

Treat this as a **pre-approved deviation**: the plan assumed populated state existed; Phase 7 generator establishes it. Record in deviations array as `pre_approved: true, budget_counted: false` with rationale "plan assumed populated wp-component-editor brand state; tree is currently absent at Phase 7 start; pre-population is in-scope for Scenario 2 setup."

## Live Files Win

If any quoted block above disagrees with the live SKILL when you read it at runtime, the live file is authoritative and this briefing has drifted. Read the SKILL files at runtime (Step 1 of your prompt) and reconcile against the briefing rather than against the spec or plan — the SKILLs are what's actually under test.
