# Predecessor Briefing: audit-3-* → audit-4-1 → audit-4-2 → audit-5-1 → audit-5-2

This file summarises the predecessor chain. Runtime-read the actual handoffs before drafting (per `handoff-runtime-read` weight 5).

## audit-3-* + audit-4-* (carry-forward summary)

See `tasks/audit-5-1/generator/predecessor-briefing.md` for the full Phase 3-4 summary. Salient carry-forwards for audit-5-2:

- SKILL.md has fully-expanded Phase 0/1/2/3/4 procedures.
- The **Phase 2 (step-2 gate) section is the canonical `type: human` precedent** in current SKILL.md — read it closely as your structural reference for Phase 7. Phase 2 was authored by audit-3-3.
- L1a convention (grep-content anchors over line ranges) established.
- audit-4-2 reality-test populated `.context/praxis/audit/2026-05-12-1/` — read-only for this task.
- Three-section spine (`templates/review/phase-review.md`) is the downstream-consumer contract for Phase 8's overview output.

## audit-5-1 (Phase 5 + Phase 6 procedures)

**Files produced**: `.frameworks/praxis/routes/audit/SKILL.md` — Phase 5 and Phase 6 sections expanded (paired-phase Edit pattern; two Edits in one task).

**Phase 5 + Phase 6 procedure shape** (read the live SKILL.md for exact content):
- Phase 5 dispatches one vertical-synthesis subagent per area; reads verifier outputs; writes per-area syntheses.
- Phase 6 dispatches one horizontal-synthesis subagent per cross-cutting category; reads relevant sections of vertical syntheses; writes per-category syntheses; explicit no-op handling for zero cross-cutting categories.
- Map-then-map-then-reduce discipline named explicitly.
- H3 sub-section granularity (5-7 per phase), grep-content anchor convention, concrete-after-abstract YAML examples.

**Paired-phase Edit pattern**: audit-5-1 was the first task in the spec to author TWO phase sections in one dispatch. The pattern requires:
- Two distinct Edits (one per phase boundary), not one combined Edit.
- Parity table organised per phase (not combined).
- Each phase ends with a transition sentence to the next.
- Phase Q in the evaluator checks both sections independently plus the transition.

**Your task (audit-5-2) is the second instance of the paired-phase pattern**. Mirror audit-5-1's two-Edit structure for Phase 7 + Phase 8.

## Phase 2 gate as the canonical `type: human` precedent (CRITICAL)

The current SKILL.md `## Phase 2: Step-2 Human-Decision Gate` section (audit-3-3 territory) is the canonical reference for Phase 7's shape. Read it CLOSELY before authoring Phase 7.

**What Phase 2 establishes**:
- `type: human` means no subagent dispatch — the orchestrator runs the gate in the main conversation thread.
- The gate template (Phase 2 uses `templates/review/audit-step2-decision.md`; Phase 7 uses `templates/review/audit-synthesis-review-decision.md`) is read by the orchestrator and presented to the human with placeholders substituted.
- The orchestrator records the decision at a `gates/<gate-name>.md` file (Phase 2 → `gates/step2-decision.md`; Phase 7 → `gates/synthesis-review.md`).
- The manifest gains a `gates[]` entry with `status: approved | revised | cancelled` (Phase 2 uses slightly different terminology; Phase 7 uses PROCEED / REQUEST_REVISION / CANCEL per the synthesis-review decision template).
- Revision paths re-dispatch the relevant pre-gate phases (Phase 2 may re-dispatch recon; Phase 7 may re-dispatch synthesis agents).
- Cancellation paths set `status: aborted` in the manifest and stop the pipeline.

**Differences between Phase 2 and Phase 7**:
- Gate template path (different files).
- Decision options:
  - Phase 2: APPROVE | REQUEST_CHANGES | CANCEL (or similar; read the live prose).
  - Phase 7: PROCEED | REQUEST_REVISION | CANCEL (per `audit-synthesis-review-decision.md`).
- What gets re-dispatched on revision:
  - Phase 2: the recon agent (Phase 1).
  - Phase 7: named synthesis agents (Phase 5 or Phase 6 step types).
- Post-decision flow:
  - Phase 2: advance to Phase 3 (finder wave).
  - Phase 7: advance to Phase 8 (overview).

Mirror Phase 2's orchestrator-side mechanics; specialise the gate-specific details.

## Phase 8 — single-agent dispatch, three-section spine consumer-contract

Phase 8 dispatches ONE overview subagent against `templates/generator/audit-overview.md`. This is structurally simpler than Phases 3-6 (which are parallel fan-out) but has a critical downstream-consumer contract: the overview's three-section spine must match `templates/review/phase-review.md` byte-for-byte so the existing `review-fix.md` section parser can consume it without translation.

**The contract** (mirrored in `audit-overview.md`'s Output Format):
- `## Section 1: Code Findings`
- `## Section 2: Lesson Recommendations`
- `## Section 3: Template Catalogue Recommendations`
- `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`

Phase 8 prose names this contract and references `templates/review/phase-review.md` as the contract source. The agent-side enforcement is in `audit-overview.md`; the orchestrator-side discipline is path verification only (the orchestrator does NOT read overview content).

## Sequential SKILL.md edits — line numbers drift

audit-5-1 added roughly ~150-200 lines (Phase 5 + Phase 6 expansions). Combined with prior phases, the file is now substantial. Any line-range reference into SKILL.md authored before audit-5-1 is stale. Grep-content anchors (L1a convention) replace line-range citations.

audit-5-2's two Edits will add roughly another ~100-150 lines (Phase 7 + Phase 8). audit-5-3 will face the same cumulative drift; its briefing will tell it to runtime-read the full chain.

## Cleanup invariant (load-bearing)

`git status` after audit-5-2's generator completes must show changes ONLY in:
- `.frameworks/praxis/routes/audit/SKILL.md` (your two Edits — Phase 7 and Phase 8 sections)
- `.context/praxis/specs/audit-route/tasks/audit-5-2/handoffs/` (task bookkeeping)

NO modifications to: audit folder, spec.md, templates, catalogue entries, routes.md, audit-pipeline.yaml, composition-diagram.md, or any source code file.

## Runtime-read targets (required)

Before drafting Phase 7 + Phase 8 procedures:

1. `.context/praxis/specs/audit-route/tasks/audit-5-1/handoffs/generator-result-*.md` (latest passing iteration) — paired-phase Edit stylistic reference.
2. `.context/praxis/specs/audit-route/tasks/audit-4-1/handoffs/generator-result-*.md` AND `.context/praxis/specs/audit-route/tasks/audit-4-2/handoffs/generator-result-*.md` — H3 granularity, grep-content anchor, concrete-after-abstract YAML conventions.
3. `.frameworks/praxis/routes/audit/SKILL.md` in full — current heading text, current Phase 7/8 stub content, the Phase 2 section in particular for `type: human` shape.
4. `.context/praxis/templates/review/audit-synthesis-review-decision.md` in full — to reference the gate template by path correctly and understand the three-option decision shape (PROCEED / REQUEST_REVISION / CANCEL).
5. `.context/praxis/templates/generator/audit-overview.md` in full — to reference the overview prompt by path and understand the three-section spine.
6. `.context/praxis/templates/review/phase-review.md` — the three-section spine contract source.
7. `.context/praxis/templates/base/audit-pipeline.yaml` — confirm synthesis-review (`type: human`) and overview step blocks.

## What audit-5-2 does NOT do

- Phase 0-6 edits (predecessor territory).
- Reality-test execution (audit-5-3's territory).
- spec.md assumption-validation log Edits (audit-5-3's documentation step).
- audit folder mutations.
- Phase 2 prose modifications (audit-3-3 territory; you read Phase 2 as a reference, you do not edit it).
- Subagent dispatch.
- Git commits.
