# Task Creation Result: audit-4-1

## Task Overview

- **ID**: audit-4-1
- **Title**: Implement Phase 3 (finder wave dispatch with deterministic pre-filter execution mechanism)
- **Phase**: 4 (Finder Wave + Verifier Pass)
- **What it accomplishes**: Expands the Phase 3 (finder wave) stub in `.frameworks/praxis/routes/audit/SKILL.md` into the full procedure. Names the wave-based parallel dispatch mechanism (sequential-across-areas, parallel-within-area), the pre-filter delegation discipline (each finder runs its own; orchestrator never runs them), the handoff-verification contract (orchestrator verifies existence, never reads content), and the manifest-update pattern (one `agents_dispatched` entry per finder).

## Template Catalogue Patterns Referenced

- **Generator**: `templates/generator/skill-implementation.md` (base, adapted). Mirrors audit-3-3's structural pattern for SKILL.md stub expansion: runtime-read protocol → step-by-step procedure spec → cross-source-parity discipline → pre-publish self-check. Smaller scope than audit-3-3 (one phase, not two), no reality-test (audit-4-2 owns that), so three static context files instead of four (no `reality-test-protocol.md`).
- **Evaluator**: `templates/evaluator/prompt-markdown-only.md` (base, adapted). Phase R (Reality-Test Verification — promoted to first-class optional phase by Phase 3 review) is OMITTED because audit-4-1 has no reality-test. Phase Po SKIPPED with the project-bound-by-design rationale used by audit-3-1/3-2/3-3.
- **Documentation**: `templates/documentation/standard.md` (NOT deviation). No spec-row update, no reality-test outcome, `requires_human_review: false` — standard template fits cleanly.

## Validations Rationale

- `[lint]` — only `npm run lint`. The deliverable is markdown (SKILL.md), and lint is the project's markdown-touching validation gate per `commands.json`. No `type-check`, `build`, or `test` because no TypeScript or PHP files change. No `browser` because there's no UI surface.

Confirmed `lint` command exists in `.context/praxis/config/commands.json` under `validation.lint`.

## Prompt Design Choices

**Generator prompt** optimised for:
- **Single-predecessor runtime-read discipline.** audit-3-3 was the most recent SKILL editor — its handoff is the stylistic reference. The protocol numbers explicit reads (audit-3-3 handoff → live SKILL.md → audit-pipeline.yaml → audit-finder.md → work-next anchors → spec.md → static context → lesson → handoff templates).
- **Grep-content anchor convention** for work-next references (L1a convention adopted at Phase 3 review). Canonical-sources.md quotes the two work-next sentences to grep for; no line-range citations.
- **Parity surface anchored in the canonical-sources.md and parity-table.md files.** 11 identifiers across 9 clusters (A–I). The parity table block is reusable as both an authoring checklist and an evaluator self-check.
- **Boundary discipline tight**: Phase 3 only; Phase 0/1/2 and Phase 4+ stubs are off-limits; no edits to routes.md, audit-pipeline.yaml, audit-finder.md template, spec.md, commands.json, composition-diagram.md.

**Evaluator prompt** optimised for:
- **Independent verification, not handoff-trust.** Phase A Pass 2 re-runs the parity self-check grep block independently. Pass 1 confirms the handoff enumerates the right clusters.
- **Stub-replacement and stub-preservation checks.** Phase S verifies the audit-4-1 forward reference is gone AND the audit-4-2 + audit-5-* forward references are still present (audit-4-1 must not accidentally edit other phases' stubs).
- **Phase 0/1/2 preservation via git diff.** Phase S step 5 diffs SKILL.md against the audit-3-3 commit to confirm only Phase 3 lines changed.

**Documentation prompt** uses the standard template's structure unchanged. Identity-injection: task_id, phase_number, next_task_on_passed: audit-4-2, current_phase remains 4 (Phase 4 has more tasks), commit_type: feat.

**Static context files** (3):
- `predecessor-briefing.md` — summary of audit-3-1/3-2/3-3 deliverables + the Phase 3-review outcome's L1a convention shift + a note that line numbers are advisory (runtime-read takes precedence). Marked load-bearing on audit-3-3.
- `canonical-sources.md` — verbatim quotes of audit-pipeline.yaml's `finder` block; spec.md's Architecture Overview Phase 3, Requirements, Data Models; audit-finder.md's expectations on the orchestrator; work-next's two grep-content anchors; project-plan.md's audit-4-1 task spec including the parallel-dispatch-cap gotcha.
- `cross-source-parity-table.md` — 11-row identifier table + self-check grep block + Acceptance Reasoning enumeration shape (9 clusters A–I). Includes the `rg -Fc` discipline note added at Phase 3 review.

## Concerns and Risks

- **Single-predecessor runtime-read.** audit-3-3 is the only predecessor whose handoff the generator must runtime-read (vs audit-3-3's double-predecessor situation). Risk: the generator may treat the briefing as authoritative and skip the runtime-read. Mitigation: the protocol is numbered and the parity table's self-check would fail if the generator drafted against a stale snapshot.
- **Phase 4 stub preservation.** audit-4-1's edit lives between the `## Phase 3:` and `## Phase 4:` headings. If the Edit `old_string` accidentally captures the `## Phase 4:` heading, the Phase 4 stub gets clobbered. Phase S step 6 explicitly checks the audit-4-2/5-1/5-2 stubs are intact.
- **Parity-table row noise on common words** (`path`, `categories`). The self-check grep block is honest about this — `path` will produce many hits across SKILL.md. The evaluator is instructed to confirm by reading Phase 3 prose, not by grep count alone, for those two rows.
- **No formal cross-source-schema-parity lesson prescription** in the index entry. The task's `lessons` array currently lists only `handoff-runtime-read`. Cross-source-parity is enforced via the parity table + evaluator Phase A but is NOT formally prescribed. This matches audit-3-1's pattern (parity-enforced-but-not-formally-prescribed) and differs from audit-3-2 + audit-3-3 (formally prescribed). If the Phase 4 review wants formal prescription, the index entry can be updated then.
- **Work-next grep-content anchor stability.** If work-next's two anchor sentences are reworded in a future edit, the parity self-check would still pass (it greps SKILL.md, not work-next) but the live reference in SKILL.md would be stale. This is a known limitation of grep-content anchors vs line numbers; the L1a convention chose anchor stability over reference correctness. Phase 4 review may surface this if it becomes an issue.
