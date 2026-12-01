# Task Creation Result — far-6-review

## Task Overview

- **ID**: far-6-review
- **Title**: Phase 6 review — context population
- **Phase**: 6
- **Pipeline**: Review (review → human-decision → review-fix (conditional) → documentation)

Phase 6 is the second major copy-with-path-rewrite phase and the first phase to exercise the archive-preservation carve-out at scale (live completed.yaml contains a large mix of archive and non-archive entries). far-6-review acts as the gate into Phase 7, which authors `frameworks/README.md` and rewrites `.claude/CLAUDE.md` against the populated context tree. A defective Phase 6 output would produce compounding bugs during Phase 7 (broken commands.json pointer, missing lessons in route advisory behaviour). The review exists to catch those defects cheaply.

## Template Catalogue Patterns

- **Review**: `review/phase-review.md` — adapted with Phase 6-specific focus areas. Seven F-areas (F1 scope-manifest file-presence reality audit, F2 path-rewrite completeness sweep at review level, F3 archive-preservation correctness audit, F4 YAML/JSON parse integrity AND stub-overwrite cleanliness, F5 sweep-table-in-handoff discipline audit, F6 two-pass acceptance audit at review level, F7 Phase 7 readiness). The F-areas adapt the reviewer's lens for a 57-file content-copy phase rather than a scaffold or prose deliverable, and set clear expectations for what counts as a path-rewrite miss (High) vs an archive-preservation success (expected and checked by count-equality against source).

- **Human-decision**: `review/human-decision.md` — adapted near-verbatim with Phase 6-specific rationale on each decision option. APPROVE notes Phase 7 entry is gated. REQUEST_CHANGES notes path-rewrite misses are cheaper to fix here than as compound leaks across Phase 7 and Phase 8. BLOCK notes archive-reference corruption as a candidate triggering concern (archived specs physically staying addressable in `.claude/specs/archive/` is a spec invariant). Three-gate structure (code findings, lessons, template catalogue) preserved verbatim.

- **Review-fix**: `review/review-fix.md` — adapted with the same semantic-drift compensation used in far-4-review and far-5-review (human-decision has already scoped; review-fix reads the handoff and does NOT re-ask). Phase 6-specific guardrails: path-rewrite misses fixed in place in the destination file (not by re-running a pipeline), file-presence misses fixed via copy-with-rewrite from source, archive-reference corruption fixed by byte-for-byte restoration from `.claude/specs/completed.yaml`, stub-residue fixed by full re-copy of the source file. Inline-fix path is the expected case even at 57 destination files because individual fixes are small. Source/destination mirroring notes for lesson additions (new lesson must land in both `.claude/lessons/` AND `context/praxis/lessons/`) and template additions (a new framework-generic generator template must land in both `.claude/templates/generator/` AND `frameworks/praxis/templates/generator/`) — these preserve the additive-copy invariant Phase 1 and Phase 6 established.

- **Documentation**: `documentation/review.md` — adapted near-verbatim with this spec's paths and Phase 6 specifics: next_task after pass becomes far-7-1, current_phase advances to 6, diagrams step is skipped (far-6-review has empty `diagrams` array; the project diagrams Phase 6 copied were evaluated by far-6-1's own documentation step).

## Validations Rationale

Validations array is empty (`[]`). Review tasks run validation commands inline as part of review analysis (type-check, lint, test, build for the Validation Results section of the review report), not as orchestrator gates. Phase 6 touches no runtime code, so all four should pass cleanly; any failure is a pre-existing condition, not a Phase 6 regression.

No prescribed lessons on the review task itself (review tasks analyse lessons in the work under review — here, whether far-6-1 genuinely applied its prescribed `fix-all-errors` and `sweep-table-in-handoff` — rather than embedding lessons in their own execution).

## Prompt Design Choices

The review prompt is optimised for independent re-verification at every layer:

- **F1 and F2 re-run the evaluator's Phase A and Phase B checks at review level** — defence in depth against a false-pass by the evaluator. If the evaluator's Phase B said clean but review's F2 finds hits, the finding is doubled: the content bug AND the evaluator rigour concern.
- **F3 makes archive-preservation its own audit** — no earlier phase exercised this carve-out at scale, so it gets a dedicated focus area with a concrete count-equality check.
- **F4 combines parse integrity with stub-overwrite cleanliness** — both are Phase C evaluator concerns, but stub-residue is specifically a risk created by Phase 5 + Phase 6's combined flow, so it gets explicit spot-check guidance with placeholder markers to look for.
- **F5 audits the sweep table structurally** — row count, schema completeness, spot-check verification. Operationalises the `sweep-table-in-handoff` lesson as an auditable pattern.
- **F6 applies two-pass acceptance audit at review level** — pulls the pattern one layer up from the evaluator (which applied it on the generator) to the reviewer (which applies it on the evaluator). Defence in depth against boilerplate Acceptance Reasoning sections.
- **F7 looks forward to Phase 7** — confirms the output is ready for consumption, not just internally consistent. This captures the gate role of the review explicitly.

The human-decision prompt is adapted to surface the specific triggers that matter at Phase 6 — particularly archive-reference corruption, which is Phase-6-unique and consequence-heavy, and the Phase 7 / Phase 8 compound-cost framing for REQUEST_CHANGES.

The review-fix prompt preserves the semantic-drift compensation (human-decision already scoped; review-fix reads the handoff) and codifies four specific fix patterns: path-rewrite miss → in-place edit, file-presence miss → copy-with-rewrite, archive corruption → byte-for-byte restore, stub-residue → full re-copy. Each pattern has an invariant named so the fix can be verified against a rule, not against ad-hoc judgment.

## Concerns and Risks

- **Review workload scale**: 57 files is a lot to re-audit. The F-area structure parcels this into tractable chunks (F1 enumerates, F2 greps, F3 spot-checks, F4 parses, F5 reads the handoff, F6 cross-checks, F7 forward-looks). The reviewer applies discipline per-area rather than file-by-file, which scales.
- **False-pass risk from the evaluator**: The evaluator's four-phase audit is already thorough, so a false-pass is unlikely. The F1–F4 re-verification in this review is insurance against that unlikely case — low probability, high cost if missed.
- **Archive-preservation is the most novel risk**: No prior phase tested this rule at scale. F3's count-equality check and byte-for-byte spot-check are the defences. If the generator's path-rewrite regex was too greedy and caught archive paths, the review catches it; if the regex was correct, F3 passes trivially.
- **Review-fix's source/destination mirroring**: A new lesson authored during remediation must land in BOTH `.claude/lessons/` AND `context/praxis/lessons/`. This is easy to forget. The review-fix prompt explicitly names the mirror step. Same for template additions. Missing the mirror would create drift between source and destination that a future grep would surface but that Phase 6's review should not ship.
- **Phase 7 readiness is partial**: F7 checks structural readiness (commands.json not a stub, specs indexes rewritten, lessons populated), but does not check that the CLAUDE.md rewrite Phase 7 will author will work correctly against the populated tree. That is Phase 7's own concern. The F7 bar is "the content is shaped correctly for Phase 7 to consume", not "Phase 7 will succeed".
