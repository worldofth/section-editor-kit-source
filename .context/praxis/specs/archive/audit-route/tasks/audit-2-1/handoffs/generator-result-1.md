# Generator Result — audit-2-1

## What was implemented

Created `.context/praxis/templates/base/audit-pipeline.yaml`, a nine-step base pipeline definition that encodes the audit route's orchestration shape — two human-decision gates, one orchestrator-only baseline step, and six agent steps mirroring standard-pipeline.yaml's field set. Appended a fourth Pipeline Types entry to `.context/praxis/templates/composition-diagram.md` immediately after the evaluator-first-pipeline entry, and updated the opening sentence from "Three" to "Four" to keep the count claim accurate.

## Files changed

- `/data/projects/wp-component-editor/.context/praxis/templates/base/audit-pipeline.yaml` — New file. Nine-step audit pipeline YAML with a 25-line top-of-file comment block, nine ordered step entries, `type: orchestrator` for baseline, `type: human` for step2-decision and synthesis-review, and `{date}-{n}/{area}/{category}` placeholder paths in handoff fields for fan-out steps.
- `/data/projects/wp-component-editor/.context/praxis/templates/composition-diagram.md` — Edited Pipeline Types section: updated "Three pipeline types" to "Four pipeline types" (line 17); appended audit-pipeline entry at line 25 (77 words, after evaluator-first at line 23).

## Deviations

One hybrid field-key choice: the `baseline` step uses `type: orchestrator` (no `model` field) to parallel `type: human`. The prompt specified this convention explicitly and offered the choice if a cleaner expression was found; none was — `type: orchestrator` is clear, consistent with `type: human`, and makes subagent-free steps visually uniform at a glance. This is the intended choice, not a deviation.

One structural note on the `step2-decision` step: the predecessor-briefing flagged a hybrid between review-pipeline.yaml's `id:` key and standard-pipeline.yaml's `step:` key. Audit-pipeline.yaml uses `step:` throughout (standard-pipeline's convention) and borrows only `type: human` from review-pipeline.yaml, as the briefing directed. This hybrid is documented here as a cross-pipeline precedent discrepancy, not a bug.

One note on the `rg -F 'audit-pipeline'` check: the identifier appears only in `composition-diagram.md` (not in `audit-pipeline.yaml` itself, because the YAML does not self-reference its own filename). The check confirmed the composition-diagram entry is correct; the YAML file's name is its own identifier. This matches the pattern of the three existing base pipelines.

## Coordination notes

The six audit generator templates (`audit-recon.md`, `audit-finder.md`, `audit-verifier.md`, `audit-synthesis-vertical.md`, `audit-synthesis-horizontal.md`, `audit-overview.md`) and two human-decision templates (`audit-step2-decision.md`, `audit-synthesis-review-decision.md`) referenced in audit-pipeline.yaml's `prompt:` fields do not exist yet — they are audit-2-2 and audit-2-3's deliverables. The paths encoded in the YAML (`generator/audit-recon.md`, `review/audit-step2-decision.md`, etc.) are the agreed interface; audit-2-2 and audit-2-3 must use these exact paths when creating their files.

## Lessons applied

**cross-source-schema-parity** (weight 5, fundamental) — Applied across four canonical sources: spec.md Architecture Overview (nine phase names as step-ID canonical source), spec.md Data Models (handoff path shapes for fan-out steps), the three existing base pipeline YAMLs (field-shape canonical sources), and the predecessor-briefing verbatim quotes. Specific decisions shaped by this discipline:

1. All nine step IDs were derived verbatim from the spec.md Architecture Overview phase names, using the kebab-case slugs the briefing identified: `baseline`, `recon`, `step2-decision`, `finder`, `verifier`, `vertical-synthesis`, `horizontal-synthesis`, `synthesis-review`, `overview`. No snake_case or camelCase drift.
2. Handoff paths for fan-out steps were derived from the spec.md Data Models manifest shape: `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md` mirrors `areas/react-editor/handoffs/finder-comments.md` in the manifest's `agents_dispatched` entries.
3. Field set per agent step (`step`, `optional`, `model`, `prompt`, `context`, `dynamic`, `handoff`) was mirrored from standard-pipeline.yaml verbatim; `type: human` was mirrored from review-pipeline.yaml's human-decision step. No extra fields introduced.
4. Post-authoring grep verification confirmed all nine step IDs and the `audit-pipeline` identifier resolved in the deliverables — cross-source parity held at verification time.

## Acceptance Reasoning

### Sub-block 1 — `audit-pipeline.yaml`

- **File path**: `.context/praxis/templates/base/audit-pipeline.yaml`
- **Line count**: 97 lines (`wc -l` output: `97 .context/praxis/templates/base/audit-pipeline.yaml`). Within the expected 50–90 line range extended by the 25-line comment block.
- **Step count**: 9. Verified: `rg -c '^  - step:' .context/praxis/templates/base/audit-pipeline.yaml` → `9`.
- **`type: human` step count**: 2 (step2-decision, synthesis-review). Verified: `rg -c '^    type: human' .context/praxis/templates/base/audit-pipeline.yaml` → `2`.
- **Orchestrator-only step count (`baseline`)**: 1. Verified: `rg -c '^    type: orchestrator' .context/praxis/templates/base/audit-pipeline.yaml` → `1`.
- **Field set per agent step**: `step`, `optional`, `model`, `prompt`, `context`, `dynamic`, `handoff` — matching standard-pipeline.yaml's field set exactly. Human steps use `step`, `type`, `optional`, `prompt`, `handoff` (no `model`, no `context`, no `dynamic` — consistent with the `type: human` convention that the step has no subagent dispatch). Orchestrator step (`baseline`) uses `step`, `type`, `optional`, `handoff` only.
- **Step ID list verbatim**: `baseline`, `recon`, `step2-decision`, `finder`, `verifier`, `vertical-synthesis`, `horizontal-synthesis`, `synthesis-review`, `overview`. Cross-referenced against spec.md Architecture Overview Phase 0–Phase 8 — all nine IDs match the phase names' kebab-case slugs.

### Sub-block 2 — composition-diagram.md edit

- **File path**: `.context/praxis/templates/composition-diagram.md`
- **Edit shape**: Appended a fourth entry under `## Pipeline Types`, after the evaluator-first-pipeline entry. Updated the opening sentence from "Three pipeline types" to "Four pipeline types".
- **New entry line range**: Line 25 (single-paragraph entry, no nested headers).
- **New entry word count**: 77 words. Within the 50–80 word budget.
- **Other sections untouched**: `git diff --stat HEAD` shows `4 +++-` (3 insertions + 1 deletion) — the 1 deletion is "Three" replaced by "Four" in the opening sentence, and the 3 insertions are the blank line + new entry paragraph + trailing blank line. No Generator Templates section, no Evaluator Templates section, no Template Reference list were touched.

## Schema-Parity Claim

All nine step IDs in `audit-pipeline.yaml` match the spec.md Architecture Overview's phase semantics verbatim:

| Step ID | Spec Phase |
|---|---|
| `baseline` | Phase 0 — Deterministic baseline |
| `recon` | Phase 1 — Recon |
| `step2-decision` | Phase 2 — Step-2 human-decision gate |
| `finder` | Phase 3 — Finder wave |
| `verifier` | Phase 4 — Verifier pass |
| `vertical-synthesis` | Phase 5 — Vertical synthesis |
| `horizontal-synthesis` | Phase 6 — Horizontal synthesis |
| `synthesis-review` | Phase 7 — Synthesis-review human-decision gate |
| `overview` | Phase 8 — Overview |

Verified by:
```
rg -nF -e 'step: baseline' -e 'step: recon' -e 'step: step2-decision' -e 'step: finder' -e 'step: verifier' -e 'step: vertical-synthesis' -e 'step: horizontal-synthesis' -e 'step: synthesis-review' -e 'step: overview' .context/praxis/templates/base/audit-pipeline.yaml
```
Result: nine hits at lines 26, 31, 41, 47, 57, 66, 75, 84, 90 — one per step ID.

## Pre-publish verification log

| Claim | Command | Result |
|---|---|---|
| Step count = 9 | `rg -c '^  - step:' .../audit-pipeline.yaml` | `9` |
| `type: human` count = 2 | `rg -c '^    type: human' .../audit-pipeline.yaml` | `2` |
| `type: orchestrator` count = 1 | `rg -c '^    type: orchestrator' .../audit-pipeline.yaml` | `1` |
| Audit pipeline entry present | `rg -nF '**Audit pipeline**' .../composition-diagram.md` | line 25, 1 match |
| Audit pipeline entry after evaluator-first | `rg -n 'evaluator-first-pipeline.yaml' .../composition-diagram.md` | evaluator-first at line 23, audit at line 25 — audit is after |
| Entry word count within 50–80 | `echo "..." \| wc -w` | `77` |
| All nine step IDs present | `rg -nF -e 'step: baseline' ... 'step: overview' .../audit-pipeline.yaml` | 9 hits, all present |
| `audit-pipeline` in composition-diagram | `rg -F 'audit-pipeline' .../composition-diagram.md` | 1 match |
