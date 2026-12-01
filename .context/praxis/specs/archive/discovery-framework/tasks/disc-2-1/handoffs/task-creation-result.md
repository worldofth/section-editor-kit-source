# Task Creation Result: disc-2-1

## Task overview

disc-2-1 is the first task of Phase 2 (Seed question corpus authoring) of the discovery-framework spec. It produces the seed question corpus for Category 1 — Identity & Direction — which contains four frameworks: ikigai, dharma, golden-circle, and archetypes. For each framework, the generator produces an `index.yaml` with 5-10 question entries, a detail `.md` file per question, and a framework-definition markdown file under `.frameworks/discovery/templates/frameworks/{framework-id}.md`. Total output is four framework-definition files, four `index.yaml` files, and between 20 and 40 question detail files — the seed corpus Phase 3's init route will copy into `.context/discovery/` on any project that adopts discovery.

This task is the first genuine content-authoring task in the spec. Phase 1 produced the scaffold; Phase 2 populates it with material drawn from primary sources. The task matters because every subsequent phase depends on this corpus being real, source-attributed, and portable: Phase 3's init route copies these files; Phase 4's discovery-identity skill loads them at session time; Phase 6's category-retrospective promotes weights based on usage against this seed corpus. Fabricated or shallow seeds would compromise the entire workflow.

## Template catalogue patterns referenced

**Generator** — adapted from `generator/skill-implementation.md`. The task produces markdown and YAML prompt-shaped content, which is the generator template's primary domain, but the content is a seed question corpus rather than a SKILL.md. The adaptation strips the "SKILL.md frontmatter requirements" section (question detail files are plain markdown without frontmatter, following `.context/praxis/lessons/*.md` convention) and substitutes sections on source-citation discipline, portability discipline, acceptance-criteria discipline, and file-count discipline. The "Read existing files for conventions" guidance from the template is preserved via the context-references runtime-reads list. The "Keep it minimal" guidance is preserved — no extra schema fields beyond what `category-1-specification.md` names.

**Evaluator** — adapted from `evaluator/prompt-markdown-only.md`. This is the post-phase-1 template variant added specifically for markdown/YAML-only deliverables with `validations: []`. The adaptation adds two new phases beyond the variant's four defaults (Structural, Pattern-Parity, Portability, Qualitative): **Phase C (Source-Citation Spot-Check)** enforcing `spec-assumption-verification` at evaluation time, and **Phase A (Two-Pass Acceptance Audit)** enforcing `acceptance-criteria` and `two-pass-acceptance-audit` via the lesson's pass-1-handoff / pass-2-independent-verify structure. The Structural and Pattern-Parity phases are tuned to the discovery-specific schema (`framework_id`, `framework_category`, `coverage_lenses` as new top-level fields; every lens covered by at least one question as a structural invariant). The Portability grep uses the same command the phase 1 review exercised.

**Documentation** — `documentation/standard.md` adapted minimally. The task has a straightforward happy path — no retry, no deviation likely — but the documentation prompt adds explicit guidance on recording per-framework question counts and flagging framework-level under-delivery as a deviation if the generator's research produces fewer than planned questions for a given framework.

**Pipeline base** — `base/standard-pipeline.yaml` (three-step: generator, evaluator, documentation). Not a review pipeline; this is an implementation task.

## Validations rationale

The `validations` array is `[]`. Three reasons:

1. The deliverable is markdown and YAML only — no TypeScript, no PHP, no React code. The `type-check`, `lint`, `test`, and `build` mechanical checks in `commands.json` do not apply.
2. No markdown linter is configured in the project (confirmed against `.context/praxis/config/commands.json`).
3. No browser flow is involved — the corpus is data for future sessions, not UI.

The verification burden is carried by the evaluator's Structural, Pattern-Parity, Portability, Source-Citation Spot-Check, Two-Pass Acceptance Audit, and Qualitative phases. This is exactly the case the `evaluator/prompt-markdown-only.md` variant was created to serve — the phase 1 review recommended the variant precisely because both Phase 1 tasks reinvented this shape. disc-2-1 is the first Phase 2 application of the variant.

## Prompt design choices

**Two-file context split** — the prompt is split across `generator/prompt.md` (discipline) and `generator/category-1-specification.md` (content). The specification file carries per-framework coverage maps, primary source citations to pursue, file schemas, and filesystem layout. This keeps the prompt readable at ~200 lines and lets the specification grow long (it is ~180 lines) without burying the discipline.

**Research-first sequencing** — the prompt instructs the generator to research each framework one at a time, not batched. Ikigai → dharma → golden-circle → archetypes. The reason: batched research across four frameworks encourages the LLM to fall back on general knowledge when primary-source verification is thin for one framework, contaminating the citations for the whole category. Serialising forces each framework's research to stand alone.

**Self-directed portability grep** — the generator is instructed to run the layer-3 grep (`wp-component-editor|wordpress|npm|docker|...`) against its own output before handing off, matching the phase 1 tasks where both generators did this and the evaluator's grep confirmed zero hits on the first run. This is intended as a self-check loop that catches most leaks before the evaluator's layer-3 pass.

**Explicit anti-fabrication instruction** — the prompt names the concrete failure mode ("if your research on a framework surfaces fewer than 5 viable questions from specific primary sources, pause and broaden the search rather than fabricating to hit a quota") and gives three examples of acceptable and unacceptable source attributions. This is the `spec-assumption-verification` lesson as layer 1 prompt directive.

**Acceptance Reasoning enumeration requirement** — the Output Format section prescribes what the Acceptance Reasoning section must enumerate: per-framework `total_questions`, per-lens question citations, file-count confirmation, source-citation presence. The evaluator's Phase A checks this against the actual files, which is exactly the two-pass audit shape the lesson encodes. A boilerplate Acceptance Reasoning is a finding regardless of whether the files are correct.

**Context files included**:

- `generator/context-references.md` — runtime reads list (spec, plan, research artefact, prior-art, praxis pattern sources, four prescribed lesson files, handoff templates). Following the phase 1 review recommendation, handoff template paths are named explicitly in the runtime-reads list — this was the friction disc-1-1's generator reflected on, so it is pre-empted here.
- `generator/category-1-specification.md` — per-framework coverage maps, primary source citations, file schemas, filesystem layout, filename conventions, what-you-do-not-produce boundaries.

Context files considered but excluded:

- A praxis lesson detail file as a static context — excluded because `context-references.md` directs the generator to read `.context/praxis/lessons/conversational-vs-autonomous.md` at runtime as a shape reference. Copying the detail into a static file would duplicate shape signal without adding task-specific content.

## Concerns and risks

**Research quality is the dominant risk.** If the generator's WebSearch produces shallow or paywalled results for any framework, the citation discipline ("pause and broaden search rather than fabricate") keeps the output honest at the cost of under-delivery. The task budget accommodates this — the plan's 4hr complexity estimate assumes roughly 45min per framework for research + authoring, which is generous but not unlimited. Expect 1-2 frameworks to land at the low end of the 5-10 question target range; flag them as deviations, do not treat as failure.

**Paywalled primary sources.** Mark & Pearson's "The Hero and the Outlaw", Cope's "The Great Work of Your Life", and Sinek's books are behind paywalls. Reputable secondary summaries (reviews, course syllabi, summary blog posts) exist and can be used when they themselves cite the primary clearly — the prompt instructs the generator to note the secondary in the `history` entry. This is explicitly addressed in the prompt, but it is still a risk: the generator may substitute a secondary without noting it, or may treat Wikipedia as a primary source.

**Source-citation spot-check coverage.** The evaluator spot-checks 2-3 citations per framework (8-12 total across the category). A generator that fabricates carefully-chosen-looking citations on the remaining 60-80% of questions could pass the spot-check. This is a real risk, partially mitigated by the `acceptance-criteria` lesson's instruction that handoffs cannot be boilerplate — a fabricated corpus would produce a suspiciously uniform Acceptance Reasoning. The risk decays further at retrospective time in Phase 6 when category-retrospective reads session artefacts against the corpus and evidence-based promotions will not align with fabricated citations. For Phase 2, the spot-check is the available gate; full citation verification would be disproportionate to the phase's goals.

**Under-specification of question adaptation discipline.** The prompt permits "light adaptation" (rephrasing closed to open, softening presupposition, removing jargon) with attribution in the history entry. It does not prescribe a specific rubric for what counts as light vs substantive adaptation. The risk is that "lightly adapted" creeps into paraphrase-away-from-source until the citation loses meaning. This is acceptable for Phase 2 (the retrospective loop corrects drift over time) but is worth flagging in the phase 2 review as a candidate for a more explicit adaptation rubric if multiple citations prove to have drifted.

**Filesystem depth.** The deliverable creates roughly 30+ files across 8 directories. The count verification (Phase S and the generator's self-check) is the primary guard against silent count drift. The phase 1 review's observation that headings can drift from item lists applies directly here — the generator is instructed to count from the specification's filesystem-layout list and compare against `ls` output.

**Evaluator runtime.** The evaluator prompt is longer than Phase 1's (six phases vs four) and the runtime will be correspondingly longer. This is acceptable — evaluator cost is low relative to the value of catching a fabricated corpus before it propagates to Phase 3's init route.
