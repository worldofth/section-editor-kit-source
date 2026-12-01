# Task Creation Result — mf-1-3

## Task overview

mf-1-3 (Phase 1, 4hr, opus) authors `.frameworks/marketing/routes/init/SKILL.md` — the project-scoped bootstrap route and, more importantly, the spec's canonical-schema surface. Every schema the spec's Data Models section defines (registry entry with the new `repeatable` flag, framework-definition shape, the six-key session appendix with `assumption-tags` and the two-namespace provenance vocabulary, cycle.yaml, kpis.yaml, calendar-piece frontmatter, log entry, both review files, plan, preferences, plus the corpus-shape templates) is realised exactly once here, inside ~14 inline "File N of 14" blocks. Phases 2–7 restate these schemas and are parity-audited against this task's output, which is why single authorship in one task was the human-approved plan decision despite the session length it implies.

## Template catalogue patterns referenced

The generator prompt adapts `generator/skill-implementation.md` on the bcf-1-3 archetype: brand's init anatomy (Pre-Flight Idempotence → Create Directories → Write Scaffold Files with inline File blocks + recursive copy → Verification and Success Report) is the structural template, read in full at runtime as the donor. Kept from the template: the runtime-read discipline, count-from-the-list-not-the-heading, self-containment verification, the Acceptance Reasoning enumeration spec with pre-publish re-greps, the Cross-Source Schema Parity directive (realised as a nine-row identifier table), and the predecessor-output runtime-read protocol (mf-1-1's route ids and mf-1-2's category files must agree with the SKILL's prose and copy-ops). Stripped: paired-phase Edit, manifest-append, lesson-deletion variants. The static-context-file strategy is applied with one file rather than two: `generator/schema-file-map.md` carries both the scope inventory (14-file table) and the verbatim anchors (spec Data Models quotes), since the two concerns interleave per file here.

The evaluator adapts `evaluator/prompt-markdown-only.md` with the full conditional stack: S/P/Po/Q plus Phase A (two-pass acceptance — one Acceptance Reasoning sub-block per file, independently re-verified) and Phase E (inventory-independent enumeration of the spec's Data Models schemas and tree paths, reconciled row-by-row against File blocks, copy-ops, or documented deferral to init-subject/new-cycle). The parity greps run per-identifier with `rg -F`, paired with fifteen underscored-variant and replaced-brand-key anti-finding greps. The negative-assertion-grep collision on the replaced brand appendix key is pre-empted on the generator side: the prompt forbids naming the old key at all, so the evaluator's zero-hit grep is clean by construction.

Documentation adapts `documentation/deviation.md` — the plan's Deviation Budget pre-identifies mf-1-3's inline-file count as a likely deviation site, and the variant carries the task+meta recording machinery with the canonical entry shape. The prompt frames the expected dispositions (file-count change: pre-approved; registry-id proposals: in-scope authoring, not deviations).

## Validations rationale

`validations: []` — one markdown deliverable. No command in `.context/praxis/config/commands.json` applies. Uniform markdown-only evaluator decision per plan.

## Prompt design choices

The prompt is optimised for schema fidelity under a wide surface. Three structural choices carry that: (1) the static schema map quotes every Data Models bullet verbatim so the generator drafts against quoted canonical text rather than memory (parity layer 2), with the live-spec-wins override; (2) the prompt's parity table (layer 1) enumerates the nine identifier sets with their canonical sources and requires per-identifier self-greps before publishing; (3) the Acceptance Reasoning contract forces one enumerable sub-block per file, which is what makes the evaluator's Phase A a confirmation rather than a first detection.

The registry-id decision was the task's one genuine ambiguity, resolved at task-creation time (human-approved): File 1 seeds all 17 entries — spec-anchored ids pinned, remainder proposed — with an explicit backport contract naming mf-2-1/mf-3-1 as authoritative for final ids within the fixed 5/4/1/4/1/2 counts. The alternative (a shape-only registry with no seeded entries) would have broken brand-donor parity and left init unable to scaffold a working registry.

Context: one static file (schema map), rest runtime-read — the 720-line brand donor, the brand session template and registry (the two schema surfaces being modified/extended), the live spec, and both predecessor handoff sets. The predecessor reads are load-bearing: mf-1-3 depends on mf-1-1 and mf-1-2, and its prose must agree with what they actually landed, not what the plan predicted.

## Concerns and risks

This is the largest single authoring surface in the spec (~14 inline files, likely 700+ lines). The three-failures guardrail covers overrun, and the plan explicitly accepts the session-length trade for schema coherence — but if the generator runs out of quality mid-file, the evaluator's Phase E reconcile is designed to catch missing blocks mechanically.

The proposed registry ids (11 of 17 are generator-proposed) are the highest-uncertainty content. The backport contract contains the risk but does not eliminate it: if mf-2-1/mf-3-1 rename several ids, File 1 accrues edits across three tasks, and the parity audit surface grows. The Phase 1 review should sanity-check the proposed ids against the spec's category descriptions before Phase 2 builds on them.

The session-appendix order check and the monthly-vs-quarterly `## Decisions` distinction are Read-based (not grep-able), so they depend on the evaluator actually reading those blocks; both are named as explicit Read instructions rather than left to the general re-read.

Three revisions applied across the phase-authoring review's fix loop: on the re-review's finding N1, the schema-file-map's characterisation of the spec's Data Models tree comment was updated to match the now-expanded comment (it previously quoted the pre-fix abbreviated form and called it an abbreviation — the live comment now enumerates the full templates/ set and agrees with inventory rows 2–13). From the first pass (findings 2 and 3): the provenance terminology is now standardised as "three citation key prefixes" with a one-time gloss in each file tying it to the spec's "two-namespace citation schema" (two upstream namespaces realised as three prefixes — the prefix set is the parity contract), and the documentation step's model was raised from the pipeline-default haiku to sonnet because this task's doc step carries the phase's heaviest documentation workload (deviation-array population, meta-counter increment with rg verification, variant branching, AVL walk). Both are recorded in the manifest customisations.
