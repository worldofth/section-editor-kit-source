# Task Creation Result — mf-1-1

## Task overview

mf-1-1 is the first task of the marketing-framework spec (Phase 1, Foundations & init). It authors the framework's dispatch and catalogue surface: the `/marketing` dispatch skill at `.claude/skills/marketing/SKILL.md`, the 11-route grouped catalogue at `.frameworks/marketing/routes.md`, the framework docs README, the communication-style reference adapted near-verbatim from brand, and the framework-registry registration in `.frameworks/README.md` — which also carries the human-approved backfill of the missing `### brand` entry (brand shipped unregistered; the registry currently lists only praxis and discovery). The task establishes the addressable surface every later route lands into: the catalogue's route ids are the same ids mf-1-3, mf-1-4, and Phases 4–7 author SKILL files for.

## Template catalogue patterns referenced

The generator prompt adapts `generator/skill-implementation.md` — the bcf-1-1 archetype run for the third sibling framework. Kept from the template: the runtime-read context discipline (including the two handoff-template reads), the search-tool discipline, YAML-frontmatter-by-donor-read, self-containment verification, the predecessor-artefact existence check (applied intra-task: routes.md must exist before the registry entry links to it), and the codebase-facts-are-hypotheses framing. Stripped: session-skill machinery, paired-phase Edit pattern, manifest-append checklists, and the acceptance-reasoning enumeration spec (no acceptance-criteria lesson is prescribed). Added task-specific: the deterministic-dispatch lesson embed (dispatch skill carries zero route logic — the load-bearing structural constraint), the 11-route cross-source parity table pinned to the spec's Data Models enumeration with per-id `rg -F` self-checks, the Status-section accuracy requirement (no route SKILLs exist at write time), and the authoring-order rule (framework files before the registry edit).

The evaluator prompt adapts `evaluator/prompt-markdown-only.md` with Phases S / P / Po / Q. Phase Po is ACTIVE — the marketing framework is explicitly project-portable, so the seventeen-recurrence default-skip precedent for praxis/discovery framework content does not apply. The Po grep targets the authoring-project identifiers from the plan (`wp-component-editor`, `section-editor-kit`, `tom-hopkins`, `wce-config`, word-bounded `sek`, plus project-tooling strings), scoped to `.frameworks/marketing/` with the two project-surface files exempt. Phases C and A are dropped (their prescribing lessons are not in the task's array). Phase S carries the plan's two verification greps (route-entry count = 11; both registry registrations present) plus negative checks that no route directories and no `.context/marketing/` tree were created.

The documentation prompt adapts `documentation/standard.md` — the generator has a well-specified deliverable list with clear constraints, so the standard (non-deviation) variant applies. Adaptations: diagrams step skipped (empty array), the AVL audit notes rows A1–A7 are unlikely to move on this task but must still be walked as a checklist, first-session bootstrapping guidance for the progress index (this is the spec's first executed task), and `docs` named as the expected commit type per the selector.

## Validations rationale

`validations: []`. All five deliverables are markdown; no npm, PHP, or browser gate applies. Confirmed against `.context/praxis/config/commands.json`: every command there exercises source code or WordPress surfaces this task does not touch. This matches the plan's uniform Evaluator Selection decision (2026-07-20): markdown-only evaluator variant across the whole spec.

## Prompt design choices

The prompt is optimised for two things. First, contract fidelity in the dispatch skill: the deterministic-dispatch lesson is embedded as a structural rule ("zero route-specific logic; if a sentence describes what a route does beyond catalogue presentation, move it or delete it") rather than as background reading, and the praxis dispatch skill is pinned as the strictest donor for the unknown-route fail-fast wording. Second, catalogue correctness: the 11 route ids are presented in a parity table whose canonical source is the spec's Data Models enumeration, with instructions to draft against the spec text and self-verify per id — the same three-layer shape the cross-source-schema-parity discipline prescribes, applied to a route inventory.

Context is provided as a runtime-read list rather than staged static files. The donors (brand/praxis dispatch skills, brand routes.md, brand communication-style, brand docs README, the registry itself) ARE the canonical placeholder content for the portability discipline's layer 2 — staging copies would only let them go stale, and all eight paths were verified on disk at task-creation time. The spec read is scoped to Requirements 1 and 11, Data Models, and the Architecture Overview to keep the load proportionate.

Considered and excluded: a static context file quoting the brand registry-entry shape verbatim (the live `.frameworks/README.md` is one read away and the generator edits it anyway); a full route-by-route description brief (the spec's Requirements section already carries per-route contracts, and duplicating them risks drift).

## Concerns and risks

The routes.md descriptions are the one surface where the generator writes substantive new prose about routes that do not exist yet; the risk is inventing mechanisms the spec does not name. The prompt counters this with the per-requirement grounding map (route → Requirement number) and the evaluator's Requirements-grounding check, but a subtle contradiction (e.g., describing the orchestrator as writing state) could survive both — the Phase 1 review's requirement-coverage pass is the backstop.

The `\bsek\b` portability grep is word-bounded to avoid false positives on substrings, which means a leak embedded in a compound word (e.g., a hypothetical `sek-launch` example) would still be caught by the hyphen-adjacent boundary, but prose mentioning SEK obliquely without the string would not — acceptable residual risk given layer 1's explicit placeholder instruction.

The brand registry backfill asks the generator to summarise a framework it is not otherwise reading deeply. The prompt directs it at brand's routes.md preamble and docs README for vocabulary; a shallow-but-accurate paragraph is the expected outcome and is sufficient for a registry entry.
