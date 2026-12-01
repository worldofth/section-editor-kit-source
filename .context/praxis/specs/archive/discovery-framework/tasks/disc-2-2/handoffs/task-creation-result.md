# Task Creation Result: disc-2-2

## Task overview

disc-2-2 is the second task of Phase 2 — seeding the question corpus for Category 2, Positioning & Differentiation, which contains three frameworks: dunford-positioning, three-word-brief, and jobs-to-be-done. For each, the generator produces an `index.yaml`, 4-10 question detail files, and a framework-definition markdown file. Total new output is three framework-definition files, three `index.yaml` files, and between 15 and 30 question detail files under `.frameworks/discovery/templates/frameworks/` and `.frameworks/discovery/templates/questions/{framework-id}/`.

The task depends on disc-2-1 (Category 1) — not for functional reasons (the three Category 2 frameworks are semantically independent of Category 1) but for schema-consistency reasons. disc-2-2 mirrors the exact index.yaml shape, detail-file section structure, and framework-definition structure that disc-2-1 produced, so the resulting corpus is uniform across categories. Phase 3's init route will copy the entire templates tree, and Phase 4's session loader will read files across categories — schema drift between categories would compound into those consumers. The task prompt's Predecessor Output section and the evaluator's cross-category schema-parity check are the dual mechanisms that enforce this.

## Template catalogue patterns referenced

**Generator** — adapted from `generator/skill-implementation.md`, same shape as disc-2-1 with three additions:

- A **Predecessor Output section** naming exactly what disc-2-1 produced (four Category 1 framework subdirectories under `questions/`, four framework-definition files under `frameworks/`) and directing the generator to read disc-2-1's latest generator-result handoff at runtime. This replaces a hardcoded shape assumption with a runtime-read against reality — if disc-2-1 deviated from plan (e.g., removed the `.gitkeep` sentinel, landed ikigai at 5 questions rather than 7), disc-2-2 sees reality.
- A **schema-mirroring instruction** directing the generator to read an ikigai index.yaml, detail file, and framework-definition file as canonical shape references. The instruction explicitly says "if disc-2-1's actual output contradicts `category-2-specification.md` in any structural way, the actual output wins for schema shape" — this pins authority on the predecessor's deliverable, not on this task's specification file.
- A **three-word-brief risk callout** acknowledging that this framework has the thinnest primary-source base in the category and permitting under-delivery (fewer than the 4-7 target range) with a flagged deviation — better to land 4 well-cited questions than fabricate to 6.

**Evaluator** — adapted from `evaluator/prompt-markdown-only.md`, same six-phase shape as disc-2-1 plus a **cross-category schema-parity check** in Phase P (Pattern-Parity). This check reads one Category 1 index.yaml as the canonical reference and verifies each Category 2 index.yaml against it: same top-level field set in the same order, same weight_scale literal, same array-entry field set, correct `framework_category` value (`positioning` not `identity`). The check catches schema drift that would otherwise compound into the init route and session loader.

The Phase A (Two-Pass Acceptance Audit) adds a schema-parity claim verification: the handoff must explicitly claim schema parity with Category 1, and the evaluator verifies the claim by diffing Category 2 index.yamls against Category 1 index.yamls. A handoff that skips the schema-parity claim is a finding (the claim is prescribed in the generator's Acceptance Reasoning requirements).

**Documentation** — `documentation/standard.md` adapted to record per-framework final question counts, schema-parity outcome, and any framework-level under-delivery as a structured deviation entry.

**Pipeline base** — `base/standard-pipeline.yaml` (three-step).

## Validations rationale

`validations: []`. Same three reasons as disc-2-1: deliverable is markdown/YAML only; no markdown linter configured; no browser flow. Verification burden sits with the evaluator's six phases.

## Prompt design choices

**Two-file context split preserved** — `generator/prompt.md` carries discipline, `generator/category-2-specification.md` carries per-framework content (coverage maps, source citations, file schemas, filename conventions, what-you-do-not-produce boundaries). Same structure as disc-2-1 for cross-task consistency.

**Explicit three-word-brief-vs-three-word-brief-voice scoping** — the specification file and the prompt both name the distinction and instruct the generator to author `three-word-brief` here with positioning-scoped coverage only. The voice variant is deferred to disc-2-4's human-review gate. The prompt explicitly forbids merging the two frameworks unilaterally — that decision belongs to the gate.

**Research-first sequencing unchanged** — one framework at a time, dunford-positioning → three-word-brief → jobs-to-be-done. Same rationale as disc-2-1: batched research encourages fallback to general knowledge. The three-word-brief risk callout permits re-sequencing (research it first to catch under-delivery early, or last after building citation muscle memory) — the generator's judgement call.

**Self-directed portability grep unchanged** — same grep command targeting `.frameworks/discovery/templates/` subdirectories the task creates. The evaluator's layer-3 grep is the backstop.

**Predecessor handoff at runtime** — the context-references file directs the generator to read disc-2-1's latest generator-result handoff at runtime rather than pre-hardcoding disc-2-1's output into this prompt. This keeps the prompt accurate even if disc-2-1 is re-run with different outcomes, and it mirrors the "read actual current state" pattern the skill-implementation template's Pre-authoring Checks section introduced.

**Context files included**:

- `generator/context-references.md` — runtime reads list including the predecessor handoff path, the shape-reference files under `.frameworks/discovery/templates/questions/ikigai/`, the spec and plan, the research artefact, the four prescribed lesson files, and the two handoff templates (named explicitly per the phase-1 review recommendation).
- `generator/category-2-specification.md` — per-framework coverage maps (dunford's five positioning components; three-word-brief's two lenses; JTBD's three lenses), primary source lists (Dunford; Neumeier / Luhn / Luntz; Christensen / Moesta / Klement / Ulwick), file schemas (deferring authority on shape to disc-2-1's actual output), filename conventions, three-word-brief-voice scoping note, what-you-do-not-produce boundaries.

Context files considered but excluded:

- Static copies of disc-2-1's ikigai files — excluded because runtime reads are more honest. A static copy would become stale if disc-2-1 is re-run.
- A JTBD-specific statement-structure example as static context — excluded because the canonical JTBD statement ("When [situation], I want to [motivation], so I can [outcome]") fits naturally in the category-2-specification.md's coverage-map description.

## Concerns and risks

**three-word-brief source base is genuinely thin.** The framework names "three-word-brief" sits at the intersection of several practices (Neumeier's positioning-word work, Luhn's storytelling approach, Luntz's messaging compression, Ze Frank's brand articulation) with no single canonical owner. The generator's research may find that what sources exist do not cleanly separate the positioning use (Category 2) from the voice use (Category 4), generating pressure to either under-deliver or conflate scopes. The prompt explicitly permits under-delivery with a flagged deviation and forbids unilateral merging; this is the best mitigation available. The phase 2 review will see the deviation and can escalate the scoping question.

**Schema drift risk.** If the generator interprets `category-2-specification.md` literally rather than mirroring disc-2-1's actual shape, schema drift is possible. The prompt's "actual output wins" directive and the evaluator's Phase P cross-category parity check are designed to catch this, but a generator that does not read the ikigai files (skipping the runtime-read step) could still produce schema drift. The Phase S structural check (confirming each index.yaml matches disc-2-1's shape field-for-field) is the final gate.

**Dunford paywall.** "Obviously Awesome" is behind a paywall. Reputable secondary excerpts exist (Dunford's own blog posts, podcast transcripts, conference talk summaries), and several parts of Chapter 2 have been widely quoted with attribution. The generator can cite the book via these secondary sources when the secondary clearly attributes the quote. Same discipline applies to Dunford's "Sales Pitch" and to Christensen's "Competing Against Luck" — the generator's handoff should note in the deviations or lessons-applied section whether it relied on secondaries and which ones.

**JTBD variant confusion.** JTBD has two main schools (Christensen's progress-narrative tradition, Ulwick's outcome-driven-innovation tradition) with overlapping but distinct vocabularies. A question cited to "JTBD community" rather than to a specific author is exactly the failure mode Phase C's generic-attribution grep catches. The prompt's source-citation discipline section names both traditions and requires per-author attribution; this is preventive, but the risk remains.

**Predecessor-unavailability risk.** If disc-2-1 has not run by the time disc-2-2 launches, the predecessor-handoff read fails. The prompt instructs the generator to stop and flag. The orchestrator should not dispatch disc-2-2 before disc-2-1 is complete (the `dependencies: [disc-2-1]` field in tasks/index.yaml enforces this), so the risk is only realised if the orchestrator's dispatch logic is bypassed.
