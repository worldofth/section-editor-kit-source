# Cross-Source Schema-Parity Table: audit-5-2 Phase 7 + Phase 8 Procedures

Per `cross-source-schema-parity` (weight 5): when N≥2 sources describe the same on-disk shape, cross-check parity at authoring time and re-grep at evaluator time.

The Phase 7 + Phase 8 prose in SKILL.md must agree with audit-pipeline.yaml + spec.md + audit-synthesis-review-decision.md + audit-overview.md + phase-review.md on every identifier below.

`rg -Fc` counts matching **lines**, not occurrences.

## Parity surface — 14 SKILL identifiers (6 Phase 7 + 8 Phase 8)

### Phase 7 identifiers (SKILL.md)

| # | Identifier | Canonical source | Verbatim string |
|---|---|---|---|
| 1 | Step ID | audit-pipeline.yaml | `step: synthesis-review` |
| 2 | Type (human, no model) | audit-pipeline.yaml | `type: human` |
| 3 | Gate template path | audit-pipeline.yaml | `review/audit-synthesis-review-decision.md` |
| 4 | Handoff path | audit-pipeline.yaml | `audit/{date}-{n}/gates/synthesis-review.md` |
| 5 | Manifest field — gates | spec.md § Data Models | `gates:` (or `gates[]` reference) |
| 6 | Gate-name in manifest entry | spec.md § Data Models | `gate: synthesis-review` |

### Phase 8 identifiers (SKILL.md)

| # | Identifier | Canonical source | Verbatim string |
|---|---|---|---|
| 7 | Step ID | audit-pipeline.yaml | `step: overview` |
| 8 | Model | audit-pipeline.yaml | `model: sonnet` (must appear in Phase 8 section specifically) |
| 9 | Prompt path | audit-pipeline.yaml | `generator/audit-overview.md` |
| 10 | Handoff path | audit-pipeline.yaml | `audit/{date}-{n}/overview.md` |
| 11 | Vertical-synthesis input (read by subagent) | audit-pipeline.yaml | `audit/{date}-{n}/syntheses/vertical/{area}.md` (referenced in Phase 8 prose as the overview subagent's input) |
| 12 | Horizontal-synthesis input | audit-pipeline.yaml | `audit/{date}-{n}/syntheses/horizontal/{category}.md` (referenced in Phase 8 prose) |
| 13 | Three-section spine reference | templates/review/phase-review.md | `templates/review/phase-review.md` (Phase 8 prose names this file as the three-section spine contract source) |
| 14 | Agent ID for overview | spec.md § Data Models | `agent_id: overview` |

## Self-check grep block (run before publishing SKILL.md Phase 7 + Phase 8 prose)

```bash
cd /data/projects/wp-component-editor/
echo "=== Phase 7 SKILL.md parity self-check ==="
rg -F 'step: synthesis-review' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'type: human' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'review/audit-synthesis-review-decision.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/gates/synthesis-review.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'gate: synthesis-review' .frameworks/praxis/routes/audit/SKILL.md
echo ""
echo "=== Phase 8 SKILL.md parity self-check ==="
rg -F 'step: overview' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'generator/audit-overview.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/overview.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/syntheses/vertical/{area}.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/syntheses/horizontal/{category}.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'templates/review/phase-review.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'agent_id: overview' .frameworks/praxis/routes/audit/SKILL.md
```

Each command should return ≥1 hit within its respective phase section. Row 8 (`model: sonnet`) was already in Phases 1, 3, 4, 5, 6 prose — Phase 8 must also contain this string in its section. Rows 11, 12 (synthesis input paths) appear in Phases 5/6; Phase 8 must reference them again as the subagent's input.

Zero hits on any row = parity violation; fix before publishing.

## Three-section spine compliance check (Phase 8 specific)

Phase 8 prose must reference the three-section spine. The contract source is `templates/review/phase-review.md`. The spine headings (which appear verbatim in `audit-overview.md`'s Output Format) are:

```bash
cd /data/projects/wp-component-editor/
rg -F 'Section 1: Code Findings' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'Section 2: Lesson Recommendations' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'Section 3: Template Catalogue Recommendations' .frameworks/praxis/routes/audit/SKILL.md
```

Phase 8 prose may reference these headings to illustrate the spine. Optional — the contract is enforced by `audit-overview.md` at the agent level. If Phase 8 prose chooses to enumerate the spine, all three headings should appear; partial enumeration is misleading.

## Reality-test observation grep block

Not applicable. This task has no reality-test.

## Acceptance Reasoning enumeration shape

Your `handoffs/generator-result-1.md` Acceptance Reasoning section should enumerate parity claims per-cluster:

- **Cluster A — Phase 7 audit-pipeline.yaml parity (4 claims)**: step ID, `type: human` (no `model` field by design), gate template path, handoff path.
- **Cluster B — Phase 7 manifest schema parity (2 claims)**: `gates:` field, `gate: synthesis-review` entry.
- **Cluster C — Phase 7 three-option decision shape (1 claim)**: prose names PROCEED, REQUEST_REVISION, and CANCEL as the three options.
- **Cluster D — Phase 7 status mapping (1 claim)**: prose names the mapping from decision-template options to manifest `status` values (PROCEED → approved; REQUEST_REVISION → revised; CANCEL → cancelled — or the equivalent reconciliation between template language and manifest schema).
- **Cluster E — Phase 8 audit-pipeline.yaml parity (4 claims)**: step ID, `model: sonnet` (in Phase 8 section specifically), prompt path, handoff path.
- **Cluster F — Phase 8 synthesis input paths (2 claims)**: vertical-synthesis path referenced as input; horizontal-synthesis path referenced as input.
- **Cluster G — Phase 8 three-section spine reference (1 claim)**: Phase 8 prose names `templates/review/phase-review.md` as the spine contract source.
- **Cluster H — Phase 8 manifest schema parity (1 claim)**: `agent_id: overview` entry shape.

Plus structural claims:

- **Cluster I — discipline citations (2 claims)**: wave-based dispatch anchor cited in Phase 7 or Phase 8 prose (or both); paths-not-content anchor cited in Phase 7 AND Phase 8 prose (both phases enforce paths-not-content).
- **Cluster J — Phase 2 precedent acknowledgement (1 claim)**: Phase 7 prose references the Phase 2 (step-2 gate) section as the canonical `type: human` precedent in the route.
- **Cluster K — stub replacement (2 claims)**: the Phase 7 stub's "Full procedure: see `audit-5-2`" forward reference is gone; the Phase 8 stub's "Full procedure: see `audit-5-2`" forward reference is also gone.
- **Cluster L — audit completion (1 claim)**: Phase 8 prose names the manifest's `status: complete` update at audit close.

Boilerplate ("all parity verified") = Phase A finding. Enumerate explicitly per cluster with quoted evidence.
