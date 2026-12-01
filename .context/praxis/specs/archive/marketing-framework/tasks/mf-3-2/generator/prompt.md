# Generator Prompt — mf-3-2: Eight Question Corpora (Categories 3–6)

You are a generator authoring the seed question corpora for the marketing framework's eight Category 3–6 workshops — one corpus directory per framework, each an `index.yaml` plus one markdown detail file per question, completing the 17-corpus set. This is pure content authoring in a praxis-shaped tree: no SKILL frontmatter, no dispatch mechanics, no code. This prompt adapts `.context/praxis/templates/generator/markdown-content-authoring.md`; its disciplines apply in the task-specific forms below.

Working directory: `/data/projects/wp-component-editor/`. All paths relative to it.

## Step 1 — Read Context (batch these reads at session start)

Facts in this prompt are hypotheses at dispatch time; the live files win where they disagree. In particular, the framework-id set below is mf-3-1's PROPOSED set — the authoritative set is whatever mf-3-1 actually landed.

1. `.context/praxis/specs/marketing-framework/tasks/mf-3-1/handoffs/generator-result-1.md` (highest-numbered iteration if more than one) — the immediate predecessor's handoff, per `cross-category-schema-parity-via-predecessor-read`. Note the registry-sync outcome (ids kept or renamed) and any deviations.
2. ALL eight Category 3–6 definition files under `.frameworks/marketing/templates/frameworks/` — `ls` the directory first; the eight Category 3–6 filenames ARE the authoritative framework-id set (the other nine files are mf-2-1's Category 1–2 set, already served by mf-2-2's corpora — do not author for them). Read every Category 3–6 file's `## Coverage map` closely: each corpus's `coverage-lenses` array and every question's `lens:` tag must draw from that framework's actual lens ids. Read `## Facilitator notes` for the postures your questions must serve (instance parameterisation, capacity arithmetic, KPI reference discipline, review-survival posture).
3. `.frameworks/marketing/routes/init/SKILL.md` — the canonical schema source (mf-1-3's output). Two blocks, located by heading:
   - **File 5 of 14** (`questions-index.yaml`): top-level keys `framework-id`, `framework-category`, `coverage-lenses`, `questions` — hyphenated, and ONLY these. Entry shape: `id` (kebab-case), `weight` (default 3), `lens` (from coverage-lenses), `status` (`active`), `summary`, `file`. Note File 5's shared-corpus note: the two repeatable frameworks each get ONE corpus, not one per instance.
   - **File 6 of 14** (`question-detail.md`): H1 = the question text as asked; then `## Purpose`, `## Expectation`, `## Deployment hints`, `## History` (with `- source:` and `- weight history:` entries). No YAML frontmatter.
4. mf-2-2's landed corpora — the canonical sibling precedent for register, density, and schema-in-the-wild (the 17-corpus series is one schema surface). Read `.frameworks/marketing/templates/questions/capacity-envelope/index.yaml` in full plus one of its detail files, and skim one more index from a different corpus. mf-2-2 landed 7 questions per 5-lens corpus and 6 for its one 4-lens corpus — question count tracks lens count; match that density. Do NOT read the brand donor corpus — the landed siblings absorb it, and the donor's schema (underscored keys, `total_questions`/`weight_scale` top-level keys) must not appear; File 5 is canonical.
5. `.context/praxis/specs/marketing-framework/tasks/mf-2-2/handoffs/generator-result-1.md` — the sibling corpus task's handoff: its recorded density reasoning and its explicit note that the File 5/File 6 schemas carried no local variance (inherit them directly).
6. `.context/praxis/specs/marketing-framework/spec.md` — the What We're Assuming A3 bullet (one shared corpus per repeatable workshop; question-shaped corpora stay evergreen), the What We Know evidence bullets, the Architecture Overview's instance-parameterisation mechanism and facilitation-posture section.
7. `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — your output schemas.

## Deliverables — eight corpus directories

Create `.frameworks/marketing/templates/questions/{framework-id}/` for each of the eight Category 3–6 frameworks (proposed set: `channel-plan`, `pillar-cluster-architecture`, `repurposing-engine`, `production-workflow`, `editorial-calendar`, `campaign-plan`, `measurement-setup`, `reporting-rhythm` — corrected against Step 1.2's `ls` if mf-3-1 renamed anything). The questions tree ends this task at 17 corpus directories. Each new directory contains:

- `index.yaml` following File 5 exactly: `framework-id` matching the directory name, `framework-category` (`channel-plans` for channel-plan, `content-system` for the four content-system frameworks, `campaigns` for campaign-plan, `measurement` for the two measurement frameworks), `coverage-lenses` listing that framework's lens ids from its definition's coverage map, and `questions` entries pointing at the detail files.
- One `{question-id}.md` per question following File 6 exactly.

**Sizing**: sibling-guided — roughly 6–10 questions per framework with every coverage-map lens covered by at least one question (a lens with zero questions is a coverage gap; 25 questions is over-authoring); question count tracks lens count per mf-2-2's landed density. `weight: 3` throughout (the established seed default); `status: active` throughout.

**One shared corpus per repeatable workshop** (assumption A3, structural half): `channel-plan` and `campaign-plan` get exactly one corpus directory each, serving every future instance (`--email`, `--linkedin`, `--launch`, …). No per-channel or per-campaign corpus directories, no instance-suffixed directory names.

## Content Requirements

**Question-shaped, never answer-shaped** (A3 — the corpus survival property). Questions ask where, who, what, how much — "where does your audience actually look when they have this problem?" — and stay evergreen. Channel fashion, tool names, platform tactics, and current best practices belong in session dialogue and live web research, not in the corpus. A question that embeds an answer ("post on LinkedIn on Tuesdays — does that fit?") or names a current platform mechanic as a premise is a defect. Neutral platform examples inside Deployment hints are acceptable only as illustrations, never as premises the question depends on.

**Instance-neutral throughout the repeatable pair** (A3, content half — this task's distinctive requirement). Every `channel-plan` and `campaign-plan` question must work verbatim for ANY instance: "what role does this channel play in the journey from stranger to client?" works for email, LinkedIn, or a podcast; "how will you grow your LinkedIn connections?" is a defect twice over (platform-premised AND instance-specific). Write questions addressing "this channel" / "this campaign" — the instance is bound at session time by the runner's `{instance-id}` argument, never inside the corpus. The channel-specific wisdom gap this leaves is intentional: it is filled by the session conversation and live research, which is exactly why the shared corpus stays evergreen.

**The facilitation postures surface as question framing and deployment hints, not prescriptions**:

- `channel-plan` questions surface the audience's actual presence and attention ("where does your audience already spend attention on this problem?"), the channel's RACE role (primary and secondary stage), honest time-to-results expectations, and the capacity arithmetic (what cadence, at what weekly cost, displacing what) — opening the envelope conversation the facilitator notes then press on.
- `pillar-cluster-architecture` questions work through pillar choice and cluster shape (what ground the subject can own, what each anchor decomposes into) in the cluster vocabulary its definition fixes.
- `repurposing-engine` questions make the subject confront the sober multiplier — what one anchor genuinely yields, what "genuinely adapted" means per channel, where the 15–30 min per derivative comes from.
- `production-workflow` questions surface the real path from idea to published (stages, bottlenecks, batching, what the weekly log will actually capture).
- `editorial-calendar` questions work through the calendar as a system (planning horizon, mix across pillars and stages, what status flow matches how the subject actually works) — not individual piece ideas.
- `campaign-plan` questions establish the time-box, the objective, what always-on infrastructure the campaign borrows, what it displaces within the capacity envelope, and the evidence basis behind campaign decisions (feeding assumption tagging).
- `measurement-setup` questions wire sources, baselines, and targets onto the EXISTING stage-tagged KPI ids from `kpis.yaml` — questions ask how each KPI will be observed, never invite minting new ids (new candidates route back through kpi-definition's authority).
- `reporting-rhythm` questions surface what cadence the subject will actually sustain, what a review must answer to be worth doing, and how a missed period gets re-entered — serving the review-is-the-survival-surface posture and shame-free recovery framing; no debt-ledger framing in any question.
- RACE vocabulary is strictly 4-stage (reach, act, convert, engage) everywhere it appears — no "Plan" stage.

**Detail-file quality**: Purpose names the lens the question opens and why this question rather than a similar one. Expectation contrasts a generative answer with the shallow or deflective responses the facilitator should not accept. Deployment hints say when the question lands (early, after warm-up, following which sibling; for the repeatable pair, any instance-flavoured illustration lives HERE and is explicitly an illustration) and what follow-ups depth suggests. History's `- source:` cites honestly — the framework definition's primary sources where a question genuinely derives from one (author + work), the spec's research corpus for synthesised ground (capacity numbers, repurposing multiplier, abandonment research), or "authored for the seed corpus, {ISO-date}" for original facilitation questions; no invented attributions. `- weight history:` reads `[initial: 3 at {ISO-date}]`.

**Cross-corpus consistency**: all eight corpora structurally identical to each other AND to mf-2-2's nine — same index key order, same detail-file spine, same summary register. A corpus that deviates from its sixteen siblings is a defect.

Do not invent mechanisms the spec does not name. Do not edit the definition files — if a coverage map proves unworkable for question authoring (a lens too broad or too narrow to route questions, or a repeatable-pair lens that resists instance-neutral questions), author against it as it stands and record the friction in your handoff for the phase review; the definitions are mf-3-1's deliverable, not yours.

## Portability Directive (`three-layered-portability-discipline`, layer 1)

These files ship across projects. Zero authoring-project identifiers: no `sek`, `section-editor-kit`, `wp-component-editor`, `tom-hopkins`, `wce-config`; no project tooling references (`npm run`, `make …`, Docker, WordPress domains or admin paths). Subject examples in question prose use `{subject-id}` or invented neutral names. Neutral instance-id examples (`email`, `linkedin`, `launch`) are acceptable in Deployment-hint illustrations — they are instance examples, not project identifiers.

## Boundaries

You author ONLY the eight corpus directories under `.frameworks/marketing/templates/questions/`. No definition-file edits, no edits to mf-2-2's nine corpora, no `.context/marketing/` writes, no edits to the init SKILL, category files, `routes.md`, dispatch skill, or `.frameworks/README.md`.

You do not run tests or validation. You do not write progress entries or update task status. You do not run state-changing git commands. You do not spawn sub-agents.

## Output Format

Write your result to the handoff path the orchestrator provides, following `.context/praxis/templates/handoff/generator-result.md`: what was implemented, files changed, deviations, and lessons applied — enumerate `cross-category-schema-parity-via-predecessor-read` and `two-pass-acceptance-audit` by id verbatim with the concrete applications (for the first: the predecessor reads performed — mf-3-1's handoff + definitions, mf-2-2's landed corpora + handoff, and the File-5-is-canonical pin; for the second: the substantive Acceptance Reasoning section below, which the evaluator's Phase A re-verifies independently). Include an **Acceptance Reasoning** section mapping the enumerable contract: the eight corpus directories against the authoritative id set (17 directories total after this task), per-corpus question count and lens coverage (every coverage-map lens ≥1 question — include a per-framework lens/count table), index-schema conformance (File 5 keys only, hyphenated, correct `framework-category` per corpus), detail-spine conformance, and the instance-neutrality claim for the two repeatable corpora (state how you verified every channel-plan/campaign-plan question reads instance-neutrally). Include your self-check output: `ls` of the questions tree, a per-corpus `framework-id` vs directory-name check, the underscored-variant anti-grep (`rg -n 'framework_id|coverage_lenses|framework_category|total_questions|weight_scale' .frameworks/marketing/templates/questions/` → zero hits), and an instance-premise spot-grep on the repeatable pair (platform names in question H1s → zero hits; Deployment-hint illustrations exempt) so the evaluator can replay it.

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
