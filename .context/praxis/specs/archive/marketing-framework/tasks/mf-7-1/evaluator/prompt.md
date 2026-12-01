# Evaluator Prompt — mf-7-1: `category-retrospective` route SKILL

You are evaluating a markdown-only deliverable: `.frameworks/marketing/routes/category-retrospective/SKILL.md`, a marketing-framework corpus-evolution route adapted from the brand donor. Adapt `.context/praxis/templates/evaluator/prompt-markdown-only.md`; this prompt names the phases that run and the task-specific checks within each.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

The task's `validations` array is `[]` — confirm this in `tasks/index.yaml` and run no mechanical checks (no Phase 0). The task's `lessons` array is `[cross-category-schema-parity-via-predecessor-read]` — this prescribes no conditional phase (C and A do not run; `reality_test` is absent so Phase R does not run). **Run Phases S, P, Po, Q.**

Read the generator's handoff at `handoffs/generator-result-*.md` (latest iteration) first — in particular its Acceptance Reasoning section and its adaptation-completeness `brand`-census, which several Phase P checks reconcile against.

## Phase S — Structural Verification

1. `ls .frameworks/marketing/routes/category-retrospective/SKILL.md` — the single deliverable exists.
2. `git status` — the only new/modified files are the deliverable plus task-folder bookkeeping (handoffs, process reflections, `tasks/index.yaml` entry). No `.ts`/`.tsx`/`.php` or any `.context/marketing/` runtime file may appear — this route is authored under `.frameworks/`; it writes nothing at authoring time.
3. Confirm YAML frontmatter carries `name: category-retrospective`, `description` (with trigger phrases), `argument-hint: <subject-id> <category>`, `user-invocable: true`, `model: opus`, `effort: max`.
4. Confirm the heading spine is present and in order: `## Philosophy and Lifecycle Role`, `## Context Loading on Startup`, `## Pre-init Refusal`, `## Phase-Gated Retrospective Flow`, `## The Four-Element Contract` (with four H3 sub-sections), `## Per-Category Facilitator Notes`, `## Boundaries`, `## What This Route Does NOT Do`.

## Phase P — Pattern-Parity

The canonical schema sources are the brand donor (`.frameworks/brand/routes/category-retrospective/SKILL.md`) for shape and the marketing init File blocks + runner for every schema this route reads/writes. Run each check with the grep semantic named.

1. **Five synthesis H2 section names — UNANCHORED grep (absence is a finding).** This deliverable is THE canonical worked example in the template's "Anchored-vs-Unanchored Pattern Selection" rubric: the five names appear inside Element 3's prose, NOT as actual H2 headings in the SKILL. Use the unanchored form:
   `rg -n 'Tensions held|Cross-framework patterns|Weight-promotion candidates|Emerging questions|Session citations' .frameworks/marketing/routes/category-retrospective/SKILL.md`
   Expect all five present. An H2-anchored `rg -n '^## Tensions held'` returning zero is a false-failure — do not use it.
2. **Six appendix keys, verbatim (absence is a finding).** `rg -F -e 'questions-deployed' -e 'lenses-touched' -e 'assumption-tags' -e 'provenance-citations' -e 'session-retrospective-notes' -e 're-entry-markers'` — all six present, and `assumption-tags` is the third-position key (marketing's re-keying of the brand donor's tag key). Confirm the deliverable does NOT carry `logic-treatment-tags` (the donor's key) as a live appendix key.
3. **Three provenance prefixes, verbatim (absence is a finding).** `rg -F -e 'foundation-section:' -e 'discovery-session:' -e 'brand-artefact:'` — all three present in the Element 1 provenance-coverage structure.
4. **Instance-grammar parity — BRACKETED form (per the template's "Optional-Segment Filename-Grammar Parity Greps" rubric).** Grep the bracketed literal, not the bare form: `rg -F -c '{framework-id}[--{instance-id}]-v' .frameworks/marketing/routes/category-retrospective/SKILL.md`. Expect ≥1. A bare `{framework-id}--{instance-id}-v{n}.md` grep is a guaranteed false-zero against a correct deliverable.
5. **Cycle-scoped synthesis path + H1.** Confirm the synthesis write-path is cycle-scoped: `rg -F 'cycles/{cycle-id}/syntheses/{category}.md'` returns ≥1, and the synthesis H1 is `# Synthesis: {category} — {subject-id} — {cycle-id}` (`rg -F '# Synthesis: {category} — {subject-id} — {cycle-id}'`). A subject-scoped `subjects/{subject-id}/syntheses/{category}.md` (brand's shape, no cycle segment) is a finding.
6. **Three phase gates — count exactly three real gate *instructions*, definitional-reference and negation-prose aware (per the template's "Negation-Prose Disambiguation" rubric).** This is a genuinely gated route, so exactly three real gate instructions are expected (Phase 1→2, Phase 2→3, close). Use the two-pattern check with the **case-insensitive** positive literal (the `-i` mandate is load-bearing): positive `rg -Fi -- 'wait for user to explicitly approve moving forward'`; negation-prose `rg -ni '(there are no|not .*gated|no .*gate sentences).*wait for user'`. **Then subtract definitional references before comparing to 3.** The brand donor's Phase-Gated-Retrospective-Flow intro quotes the gating language as a definition of the gate form, not as an instruction — the canonical shape is an ellipsis-terminated partial quote such as `*"Wait for user to explicitly approve moving forward..."*` (note the trailing `...` inside the quote, and the absence of a `then proceed to Phase N` continuation or a close-sentence). A faithful adaptation may carry one such definitional reference. Count it with `rg -ni -- 'wait for user to explicitly approve moving forward\.\.\.'` (ellipsis form) or by reading each positive hit in context. Acceptance: `(positive-hits) − (negation-hits) − (definitional-reference-hits) = 3`, where a definitional reference is an ellipsis/partial quote in the flow preamble that lacks a `then proceed to Phase N` continuation and is not itself a phase-ending instruction. A full-form gate sentence beyond the three, not accounted for by negation prose or a definitional reference, is a finding; fewer than three real gate instructions is a finding.
7. **Registry / questions-index schema parity.** Confirm the mutation-target schema matches init File 5: hyphenated `coverage-lenses` (not underscored), per-entry `{id, weight, lens, status, summary, file}`, status enum `active | retired` with `merged-into` as the merge extension, and an explicit no-`total_questions` note. `rg -n 'total_questions' .frameworks/marketing/routes/category-retrospective/SKILL.md` — any hit that is NOT a negation ("does NOT carry a total_questions") is a finding.
8. **Underscored-variant anti-greps (presence is a finding).** `rg -F -e 'coverage_lenses' -e 'provenance_citations' -e 'assumption_tags' -e 'cycle_id' .frameworks/marketing/routes/category-retrospective/SKILL.md` — expect zero.
9. **Brand corpus-residue anti-greps (presence is a finding, with carve-outs).** `rg -F -e 'logic-treatment-tags' -e 'voice.yaml' -e 'aaker' -e 'Vignelli' .frameworks/marketing/routes/category-retrospective/SKILL.md` — expect zero (these are brand-corpus-specific and have no marketing analogue).

### Adaptation-completeness `brand` grep (plan-prescribed)

Run `rg -n 'brand' .frameworks/marketing/routes/category-retrospective/SKILL.md`. **Residual donor vocabulary is a finding**, but this deliverable legitimately carries `brand` in three classes: (a) the `brand-artefact:` provenance-namespace prefix; (b) soft-gate consumption references to brand artefacts the provenance-coverage reads (Requirement 9's warn-and-degrade posture); (c) `.frameworks/brand/…` donor paths named only inside schema-parity pin sentences. The generator's handoff carries a surviving-occurrence census (count + each occurrence's legitimacy class). Reconcile the live grep against that census: every occurrence must fall into class (a), (b), or (c). Any occurrence outside those classes — a stray "brand category", "brand session", "brand framework", "brand corpus" carried from the donor — is a residual-vocabulary finding. If the live count differs from the handoff census count, flag the drift and adjudicate each unlisted occurrence.

## Phase Po — Portability Grep (ACTIVE)

This deliverable ships across projects (the marketing framework is explicitly project-portable — the plan's Evaluator Selection section states Phase Po is ACTIVE for `.frameworks/marketing/` deliverables, and the seventeen-recurrence praxis-content default-skip does NOT apply here). Run the grep against the deliverable:

```
cd /data/projects/wp-component-editor/ && rg -i 'wp-component-editor|section-editor-kit|\bsek\b|tom-hopkins|wp-admin|npm run|make up|make down|make ps|docker|site/web/app' .frameworks/marketing/routes/category-retrospective/SKILL.md
```

Expected: zero matches. A match inside the diff is a portability leak → `iterate`. (`.context/marketing/` consumes-paths are project state by design and are not a leak, but this deliverable lives under `.frameworks/` and should carry only `{subject-id}` / `{cycle-id}` / `{category}` placeholders and generic channel examples.)

## Phase Q — Qualitative Review

Re-read the full SKILL (use `Read` on iteration 1 — the file is untracked; `git diff` on later iterations). Confirm:

- **Refusal chain — five branches**, in the settled ordering (discovery foundation → marketing tree → subject not bootstrapped → no active cycle → active cycle has no sessions in the scoped category), each writing nothing, naming a recovery action, and closing with "No artefact was written." The foundation check precedes the tree check.
- **The two re-keyings are genuinely re-keyed, not verbatim brand.** Element 1's assumption-tag inventory aggregates `{decision, basis: evidence|assumption, revisit}` (evidence-vs-assumption, not logic-vs-treatment); the provenance-coverage structure spans all three namespaces (foundation-section / discovery-session / brand-artefact), not foundation-only. A retrospective that still describes a "Logic-Treatment tag inventory" or a foundation-only coverage structure is a finding.
- **History-entry mandate preserved.** Every Phase 3 mutation type (weight change / new question / retirement / merge retiring+surviving / framework-definition adjustment) carries a history-entry shape, and the provenance marker is re-keyed to name the subject, category, AND cycle. "No mutation without a history entry" is stated.
- **Per-Category Facilitator Notes — six paragraphs**, one per marketing category (situation-objectives, strategy, channel-plans, content-system, campaigns, measurement), each naming a category-specific retrospective rhythm — not brand's Verbal/Visual/System notes.
- **Boundaries + What-This-Route-Does-NOT-Do** both present with the required statements (main-thread/no-subagents; three gates required; one subject + one category + active cycle scope; does not run init or sessions; three narrow write paths; sessions immutable; registry not a mutation target; commits narrowly; no `.claude/`/`.frameworks/` writes; no cross-category/cross-subject synthesis; no synthesis sections beyond the five).
- **Communication style** — flowing prose per `.frameworks/marketing/references/communication-style.md`; lists reserved for genuinely enumerable surfaces.

## Verdict

Pass only if S, P, Po, Q all pass. Findings → `iterate` (iteration <3) or `fail` (iteration 3). Write the result to the handoff path per `.context/praxis/templates/handoff/evaluator-result.md`, then a process reflection to `handoffs/process-reflection-evaluator.md`.
