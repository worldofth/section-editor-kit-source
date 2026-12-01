# Review Prompt: disc-2-review (Phase 2 Review)

You are conducting a single-phase code review of Phase 2 of the discovery-framework spec — "Seed question corpus authoring". The phase has four implementation tasks (disc-2-1 through disc-2-4) that together produced the seed question corpus for 12 or 13 frameworks across four categories (identity, positioning, audience, messaging). Produce a review report with findings categorised by severity.

This phase's deliverable is entirely markdown and YAML — no runtime code, no tests, no build output. Your review focus: **portability discipline**, **schema parity across four categories**, **source-citation discipline** (spec-assumption-verification applied at corpus scale), **acceptance-criteria + two-pass-acceptance-audit adherence**, **empty-lens coverage**, and **analysis of disc-2-4's Framework-Count Recommendation** — the fourth decision gate's evidence source.

## Context

You are reviewing Phase 2 of the discovery-framework spec. Spec directory: `.context/praxis/specs/discovery-framework`.

### Context Loading Procedure

Load context in this order:

1. **Task index**: Read `.context/praxis/specs/discovery-framework/tasks/index.yaml`. Identify Phase 2 implementation tasks (disc-2-1, disc-2-2, disc-2-3, disc-2-4). Note their IDs, statuses, `lessons` arrays (`spec-assumption-verification`, `three-layered-portability-discipline`, `acceptance-criteria`, `two-pass-acceptance-audit` prescribed for all four), and `deviations`. Note `meta.deviation_tracking.current_count` and `tasks_with_deviations`.

2. **Progress sessions**: Read `.context/praxis/specs/discovery-framework/progress/index.yaml`. Filter for disc-2-* entries. Read every matching session `.md` file for decisions, deviations, retries, reflections.

3. **Task-creation handoffs**: Read the four `task-creation-result.md` files at `tasks/disc-2-{1,2,3,4}/handoffs/task-creation-result.md`. Describe intended prompt design; compare against implementation.

4. **Generator handoffs (load-bearing)**: Read the latest iteration's generator-result handoff per task (`tasks/disc-2-{1,2,3,4}/handoffs/generator-result-{N}.md`). These contain:
   - What each task actually produced (file counts, framework coverage)
   - Acceptance Reasoning sections (for two-pass-acceptance-audit verification)
   - Deviations
   - Lessons applied
   - Critically, disc-2-4's **Framework-Count Recommendation** section — the evidence input for the fourth decision gate

5. **Evaluator handoffs**: Read the latest iteration's evaluator-result handoff per task. Note any findings that the evaluator caught and that the generator addressed on retry.

6. **Previous review check**: Glob `reviews/phase-2-review.md` and `phase-2-re-review.md`. If present, this is a re-review; read prior findings and filter progress for `type: review-fix` sessions.

7. **Git history and diff**: Run `git log --oneline` to find commits covering disc-2-*. Identify phase start and end commits. Run `git diff [phase-start-commit]..HEAD` to see all changes. On re-review, scope to remediation commits only.

8. **Lessons**: Read `.context/praxis/lessons/index.yaml`, then read detail files for all four prescribed lessons (`spec-assumption-verification`, `three-layered-portability-discipline`, `acceptance-criteria`, `two-pass-acceptance-audit`). These define the discipline Phase 2 claims to have applied.

9. **Config**: Read `.context/praxis/config/commands.json`. No runtime validation commands apply to this phase.

## Analysis Dimensions

Phase 2 deliverable is markdown/YAML. Strip runtime dimensions (Security/OWASP, Type safety, Performance, Test coverage). Apply:

### Portability discipline (primary, corpus-wide)

Run the confirmatory grep across the whole Phase 2 deliverable tree:

```
rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/templates/
```

Expected: zero hits. Any hit inside `.frameworks/discovery/templates/**` is a finding. Record file path and line content.

### Schema parity across all four categories

Read one index.yaml from each category (e.g., ikigai, dunford-positioning, empathy-map, storybrand). Diff them structurally:

- Same top-level fields in same order: `total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions`
- Same `weight_scale` literal value across all four
- Same `questions:` entry shape (six fields: `id`, `weight`, `lens`, `status`, `summary`, `file`) in same order
- `framework_category` values correct per category (identity / positioning / audience / messaging)

Any divergence between categories is a finding. Consistency is load-bearing: Phase 3's init route copies the entire tree; Phase 4's session loader reads across categories.

Do the same structural check on detail files (pick one per category) — section headings (`## Purpose`, `## Expectation`, optional `## Deployment hints`, `## History`) and no-YAML-frontmatter discipline.

Do the same on framework-definition files (pick one per category) — section headings (`## Purpose`, `## Coverage map`, `## Primary sources`, optional `## Facilitator notes`).

### Source-citation discipline sweep (spec-assumption-verification)

Spot-check 2-3 question detail files per category. For each:

- Does the citation name a specific author and work?
- Is the citation plausible (work plausibly relates to the question's framework and lens)?
- Is the citation verifiable (the author wrote the named work; the content plausibly exists in the named chapter)?

Aggregate across four categories: 8-12 spot-checks total. 1-2 shaky citations: individual findings. 3+ shaky across multiple categories: pattern finding.

Run the generic-attribution grep across the whole corpus:

```
rg -i "common practice|widely taught|standard .+ questions|general .+ literature|JTBD community|customer research practice|StoryBrand framework\b|tone-?of-?voice best practices" .frameworks/discovery/templates/
```

Expected: zero.

### Empty-lens coverage audit

For every framework, verify every lens in its `coverage_lenses` array is addressed by at least one question (question with `lens: {lens-id}`). Use per-framework `rg "lens: {lens-id}" .frameworks/discovery/templates/questions/{framework-id}/index.yaml` per lens.

Empty lenses are findings regardless of whether the task's evaluator caught them. The structural invariant ("every lens has a question") is load-bearing for the session-loop's coverage-tracking in Phase 4.

### Acceptance-criteria and two-pass-acceptance-audit adherence

For each of disc-2-1, disc-2-2, disc-2-3, disc-2-4:

- Read the generator-result handoff's Acceptance Reasoning section. Is it substantive (maps per-framework lens → question counts) or boilerplate?
- Read the evaluator-result handoff's Phase A verdict. Did the evaluator run the two-pass audit (pass-1 read handoff, pass-2 independent re-read)?
- Any contradictions the evaluator caught between handoff claims and file state?

Substantive-Acceptance-Reasoning is what makes the two-pass-audit lesson earn its keep. A phase where generators produced boilerplate Acceptance Reasoning that evaluators did not catch means the lesson's enforcement mechanism is thin.

### Framework-Count Recommendation analysis

Read disc-2-4's generator-result handoff's `## Framework-Count Recommendation` section. Assess:

- Is the Research summary evidence-based (cites specific sources for whether three-word-brief and three-word-brief-voice are distinguished in primary literature)?
- Are the three options (A/B/C) concretely impactful (name corpus changes per option, not vague "restructure")?
- Is the recommendation unambiguous and tied to research evidence?
- Do the per-option implementation notes give review-fix a scope-able remediation plan?

Summarise the recommendation in your review report so the human-decision gate has it directly in context. Note whether you agree or disagree with the recommendation's reasoning, and why — this is not deciding the fourth gate (the human does that), but providing an informed second opinion.

### Assumption validation log

Spec.md carries the Assumption Validation Log with six assumptions. Phase 2 exercises **A5** ("Web-researched seed questions usable with light adaptation"). The four tasks' experience with primary-source research — did it work broadly, did it struggle for three-word-brief / three-word-brief-voice specifically, did the generators' citation discipline hold — is the evidence. Recommend a status update for A5:

- **Confirmed** — web research broadly produced usable seeds with light adaptation across all frameworks
- **Challenged** — evidence is mixed; some frameworks produced clean seeds, others required heavier adaptation
- **Refined** — the assumption holds with qualification (e.g., "usable for frameworks with strong canonical authors, thinner for composite or voice-adjacent frameworks")
- **Invalidated** — research did not produce usable seeds; heavy fabrication was required across the phase (this would be a serious finding)

The recommendation in the review report should propose the Assumption Validation Log update; review-fix or documentation applies it.

### Scope containment

Run `git status` and `git diff --stat`. Changed files should be limited to:

- `.frameworks/discovery/templates/questions/**` (13 subdirectories, or 12 if three-word-brief-voice was not created — though it should be)
- `.frameworks/discovery/templates/frameworks/**` (13 files, or 12)
- Task-folder bookkeeping under `.context/praxis/specs/discovery-framework/tasks/disc-2-*/`
- Progress sessions under `.context/praxis/specs/discovery-framework/progress/`
- `.context/praxis/specs/discovery-framework/tasks/index.yaml` (status updates)
- Potentially `.context/praxis/specs/discovery-framework/progress/index.yaml`

Any other modified file is a scope-containment finding — particularly any modification to Phase 1 deliverables, any modification to source code (`.ts`, `.tsx`, `.php`), or any writes under `.context/discovery/`.

## Task Design Assessment

For each of disc-2-1, disc-2-2, disc-2-3, disc-2-4:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended? Check file counts, coverage, source-citation discipline, schema parity (for disc-2-2 / 3 / 4 which inherit from predecessors).

2. **Prompt issues**: Were generator struggles traceable to ambiguous or missing instructions? Cite specific friction from process-reflection-generator.md files.

3. **Template catalogue usage**: Did `generator/skill-implementation.md` (adapted for content authoring) and `evaluator/prompt-markdown-only.md` (new variant from phase-1 review) serve these tasks well? The markdown-only variant was created specifically as a post-phase-1 recommendation; disc-2-* are its first real applications. Did the variant hold up, or did tasks re-adapt it substantially? Pattern signal for template evolution.

4. **Validations accuracy**: Each task's validations array is empty. Was that the right call, or did the evaluator's Structural / Pattern-Parity / Portability / Source-Citation / Two-Pass Audit / Qualitative phases miss something a mechanical check would have caught?

5. **Cross-task pattern**: Does the Predecessor Output section mechanism work — did disc-2-2 / 3 / 4 actually read predecessor handoffs and mirror shape at runtime? Or did schema drift appear?

## Process Observations

Aggregate from the twelve `process-reflection-*.md` files (generator + evaluator + documentation for each of the four tasks). Specifically surface:

- Common friction across the four tasks (WebSearch reliability on paywalled sources; three-word-brief and three-word-brief-voice source-thinness patterns; predecessor-handoff read cost)
- Effective patterns worth preserving (parallel batching; self-directed portability grep; single-framework-at-a-time research sequencing)
- Specific prompt-improvement recommendations with citations

## Template Evolution Analysis

Compare each task's `manifest.yaml` customisations:

- Which customisations were identical across disc-2-1 through disc-2-4 (candidate for template-catalogue promotion)?
- Which customisations were task-specific (appropriate per-task adaptation)?
- The `evaluator/prompt-markdown-only.md` variant — did the four tasks extend it with a **Source-Citation Spot-Check phase** consistently? If yes, this is signal to absorb the Source-Citation phase into the variant template itself so future markdown-only tasks with `spec-assumption-verification` prescribed get it first-class.
- The **Acceptance Reasoning section enumeration requirement** in generator prompts — did all four tasks specify it consistently? If yes, absorb into the generator skill-implementation template's content-authoring guidance.

## Lessons Candidates

1. **`spec-assumption-verification` — potential weight signal**. Four tasks prescribed this lesson; did the source-citation discipline hold across the phase? If yes, that is evidence of the lesson working at corpus scale. If no (multiple fabrication or thin-attribution findings), the lesson's prescription is not enough — consider making the self-directed pre-handoff portability grep ALSO check for generic attribution phrasing.

2. **Potential new lesson candidate: "Cross-category schema-parity enforcement"**. The Predecessor Output section mechanism plus the evaluator's cross-category parity check is a reusable pattern whenever a phase has N parallel tasks producing similar-shaped artefacts. Worth codifying if Phase 2 surfaces that the pattern was essential to preventing schema drift.

3. **`three-layered-portability-discipline`** — already promoted weight 2→3 after Phase 1. Phase 2's four tasks applied the same pattern across a much larger surface (~60-127 question detail files). If zero hits on the portability grep across Phase 2, the lesson is holding at scale; no further promotion expected since weight 3 is `established` and promotion to weight 4 (`core`) needs a different kind of validation (applied in a fundamentally different framework type, not just applied at scale).

## Template Catalogue Recommendations

1. **Consider extending `evaluator/prompt-markdown-only.md`** to include a Source-Citation Spot-Check phase as first-class when the task's prescribed lessons include `spec-assumption-verification`. Phase 2 tasks each re-adapted this phase; absorbing it into the variant reduces per-task adaptation burden.

2. **Consider extending `generator/skill-implementation.md`** with an Acceptance Reasoning enumeration requirement section — or a pointer to the two-pass-acceptance-audit lesson for content-authoring tasks — since all four Phase 2 tasks added this instruction identically.

3. **Consider codifying the Predecessor Output runtime-read pattern** in the skill-implementation template as a "when the task depends on a sibling task's output, do X" section. The phase-1 review already noted the predecessor-artefact existence check; Phase 2 extends it to runtime-read of predecessor handoffs for schema-mirroring.

## Overall assessment

One of: ready for execution, minor issues, significant rework needed, or blocked.

Produce the review report at `.context/praxis/specs/discovery-framework/reviews/phase-2-review.md`. Also write the review-result handoff at `handoffs/review-result.md`, using the review-result format. The handoff is a pointer plus summary — the full detailed report lives in reviews/phase-2-review.md.

Write a process reflection to `handoffs/process-reflection-review.md` using the canonical format. Focus on tool-call friction.

## What You Do NOT Do

- Do not modify code, templates, or any deliverable files. You only read and write your review artefacts.
- Do not apply remediation — review-fix handles that.
- Do not lock the framework-count decision — that is the human-decision gate's job.
- Do not run state-modifying git commands.
- Do not summarise error output; paste verbatim.
