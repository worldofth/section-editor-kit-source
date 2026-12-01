# Cross-Source Schema Parity Table — audit-3-3

Layer 1 for audit-3-3. The identifier table the generator drafts against and the evaluator confirms.

audit-3-3 edits one file (`.frameworks/praxis/routes/audit/SKILL.md`) — expanding Phase 1 and Phase 2 stubs into procedures — plus runs a reality-test that produces `.context/praxis/audit/{YYYY-MM-DD}-1/` artefacts (an allowed scope output).

## Parity table

The cross-source-schema-parity surface spans **four** canonical sources: audit-pipeline.yaml (step IDs + handoff paths + dispatch types), audit-recon.md (template path), audit-step2-decision.md (template path + three decision names), spec.md § Architecture Overview / Acceptance Criteria (architectural claims).

| # | Identifier | Canonical source | Where it appears in Phase 1/2 prose |
|---|---|---|---|
| 1 | `step: recon` | `audit-pipeline.yaml:31` | Phase 1 opening paragraph |
| 2 | `step: step2-decision` | `audit-pipeline.yaml:41` | Phase 2 opening paragraph |
| 3 | `generator/audit-recon.md` (template path) | `audit-pipeline.yaml:34` AND template file path | Phase 1 dispatch prose |
| 4 | `review/audit-step2-decision.md` (template path) | `audit-pipeline.yaml:44` AND template file path | Phase 2 dispatch prose |
| 5 | `audit/{date}-{n}/recon-plan.yaml` (handoff path) | `audit-pipeline.yaml:39` | Phase 1 output prose |
| 6 | `audit/{date}-{n}/recon-plan.md` (companion md output) | spec § Architecture Overview Phase 1 (markdown rendering) | Phase 1 output prose |
| 7 | `audit/{date}-{n}/gates/step2-decision.md` (handoff path) | `audit-pipeline.yaml:45` | Phase 2 output prose |
| 8 | `type: human` (Phase 2 dispatch marker) | `audit-pipeline.yaml:42` | Phase 2 opening paragraph |
| 9 | Decision 1 name: `Areas` | `audit-step2-decision.md` § `## Decision 1:` | Phase 2 three-decision prose |
| 10 | Decision 2 name: `Categories` | `audit-step2-decision.md` § `## Decision 2:` | Phase 2 three-decision prose |
| 11 | Decision 3 name: `Effort estimates` | `audit-step2-decision.md` § `## Decision 3:` | Phase 2 three-decision prose |
| 12 | Manifest field `agents_dispatched` | `spec.md` § Data Models (preserved by audit-3-2) | Phase 1 manifest-update prose |
| 13 | Manifest field `gates` | `spec.md` § Data Models | Phase 2 manifest-update prose |
| 14 | Manifest field `scope.areas` | `spec.md` § Data Models | Phase 2 manifest-update prose (populated by Decision 1 + 2 outcomes) |
| 15 | Manifest field `phases` | `spec.md` § Data Models | Phase 1 + Phase 2 manifest-update prose (adding `phase: 1` + `phase: 2` entries) |
| 16 | Cancellation path: `manifest.status: aborted` | spec § Architecture Overview Phase 2 (implicit) | Phase 2 cancellation-path prose |

## Discipline

After authoring the Phase 1 + Phase 2 procedures, run the self-check:

```bash
cd /data/projects/wp-component-editor/

# Step IDs (2)
rg -F 'step: recon' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'step: step2-decision' .frameworks/praxis/routes/audit/SKILL.md

# Template paths (2)
rg -F 'generator/audit-recon.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'review/audit-step2-decision.md' .frameworks/praxis/routes/audit/SKILL.md

# Handoff paths (3)
rg -F 'audit/{date}-{n}/recon-plan.yaml' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/recon-plan.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/gates/step2-decision.md' .frameworks/praxis/routes/audit/SKILL.md

# Dispatch marker
rg -F 'type: human' .frameworks/praxis/routes/audit/SKILL.md

# Decision names (3) — indicative, but the three names should appear in Phase 2 prose
rg -i 'areas?' .frameworks/praxis/routes/audit/SKILL.md | head -10
rg -i 'categor' .frameworks/praxis/routes/audit/SKILL.md | head -10
rg -i 'effort' .frameworks/praxis/routes/audit/SKILL.md | head -10

# Manifest field references (4)
for f in agents_dispatched gates 'scope.areas\|scope:' phases; do
  echo "$f: $(rg -Fc "$f" .frameworks/praxis/routes/audit/SKILL.md)"
done

# Cancellation path
rg -i 'aborted\|cancel' .frameworks/praxis/routes/audit/SKILL.md | head -5
```

Any zero-count for a verbatim-grep identifier (steps, templates, handoff paths, type-marker) is a finding. Indicative-keyword greps (decision names, cancellation) inform reading, not contract-check.

**`rg -Fc` line-vs-occurrence discipline.** `rg -Fc <pattern> <file>` returns the count of MATCHING LINES, not the count of pattern occurrences. A line containing the pattern twice counts as 1. When the parity claim is phrased as an occurrence count (e.g., "Phase 0 paragraph ×2, Phase 1 prose ×1 = 3 hits") and the self-check uses `rg -Fc`, the two numbers can legitimately disagree without the claim being wrong; the discrepancy is a bookkeeping artefact of the counting tool, not a content defect. To count occurrences, use a per-claim location list (cite each occurrence's line range) rather than a single `-Fc` total, or use `rg -F <pattern> <file> | wc -l` after confirming the matches are single-occurrence lines. When in doubt, fall back to the location list — it is unambiguous and auditable.

## Acceptance Reasoning enumeration shape

Your `handoffs/generator-result-1.md` Acceptance Reasoning section enumerates per-cluster parity claims plus the reality-test outcome:

- **Step IDs (2 claims)**: `step: recon`, `step: step2-decision` — each named with SKILL section and grep count
- **Template paths (2 claims)**: `generator/audit-recon.md`, `review/audit-step2-decision.md` — each named with location
- **Handoff paths (3 claims)**: the three output paths (recon-plan.yaml, recon-plan.md, gates/step2-decision.md)
- **Dispatch markers (1 claim)**: `type: human` cited for Phase 2
- **Decision names (3 claims)**: each of the three decisions named in Phase 2 prose with location
- **Manifest field references (4 claims)**: `agents_dispatched`, `gates`, `scope.areas`, `phases` each in manifest-update prose
- **Cancellation path (1 claim)**: Phase 2 prose names the cancellation endpoint
- **Predecessor-stub replacement (2 claims)**: confirm both Phase 1 AND Phase 2 stubs were REPLACED (not appended). Phase 1 stub's "Full procedure: see `audit-3-3`" forward reference is GONE; Phase 2 stub's same forward reference is GONE.
- **Reality-test artefact existence (2 claims)**: `.context/praxis/audit/{YYYY-MM-DD}-1/recon-plan.yaml` exists; `.context/praxis/audit/{YYYY-MM-DD}-1/recon-plan.md` exists
- **A5 observation (1 claim)**: the handoff records an explicit A5 observation (recon-plan-quality) — Confirmed / Refined / Invalidated
- **Scope containment (1 claim)**: only SKILL.md was edited; the `.context/praxis/audit/{YYYY-MM-DD}-1/` folder is the expected reality-test output; no other source/markdown files modified

Pin sentence preservation (audit-3-1's) and Phase 0 preservation (audit-3-2's expanded content untouched) are implicit in scope containment.
