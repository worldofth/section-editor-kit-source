# Cross-Source Schema-Parity Table: audit-5-1 Phase 5 + Phase 6 Procedures

Per `cross-source-schema-parity` (weight 5): when N≥2 sources describe the same on-disk shape, cross-check parity at authoring time and re-grep at evaluator time.

The Phase 5 + Phase 6 prose in SKILL.md must agree with audit-pipeline.yaml + spec.md + audit-synthesis-vertical.md + audit-synthesis-horizontal.md on every identifier below.

`rg -Fc` counts matching **lines**, not occurrences. Two hits on the same line count as 1.

## Parity surface — 16 SKILL identifiers (8 per phase)

### Phase 5 identifiers (SKILL.md)

| # | Identifier | Canonical source | Verbatim string |
|---|---|---|---|
| 1 | Step ID | audit-pipeline.yaml | `step: vertical-synthesis` |
| 2 | Model | audit-pipeline.yaml | `model: sonnet` |
| 3 | Prompt path | audit-pipeline.yaml | `generator/audit-synthesis-vertical.md` |
| 4 | Handoff path | audit-pipeline.yaml | `audit/{date}-{n}/syntheses/vertical/{area}.md` |
| 5 | Verifier handoff input path (input to vertical synthesis) | audit-pipeline.yaml | `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md` |
| 6 | Manifest field — agents_dispatched | spec.md § Data Models | `agents_dispatched` |
| 7 | Agent ID pattern | spec.md § Data Models | `vertical-synthesis-{area}` |
| 8 | Role identifier | spec.md § Data Models | `role: vertical-synthesis` |

### Phase 6 identifiers (SKILL.md)

| # | Identifier | Canonical source | Verbatim string |
|---|---|---|---|
| 9 | Step ID | audit-pipeline.yaml | `step: horizontal-synthesis` |
| 10 | Model | audit-pipeline.yaml | `model: sonnet` (already counted in Phase 5; Phase 6 must also contain this string in its section) |
| 11 | Prompt path | audit-pipeline.yaml | `generator/audit-synthesis-horizontal.md` |
| 12 | Handoff path | audit-pipeline.yaml | `audit/{date}-{n}/syntheses/horizontal/{category}.md` |
| 13 | Vertical-synthesis handoff input path (input to horizontal synthesis) | audit-pipeline.yaml | `audit/{date}-{n}/syntheses/vertical/{area}.md` (same as row 4; Phase 6 must reference this path as its input layer) |
| 14 | Cross-cutting flag | spec.md § Data Models | `cross_cutting: true` |
| 15 | Agent ID pattern | spec.md § Data Models | `horizontal-synthesis-{category}` |
| 16 | Role identifier | spec.md § Data Models | `role: horizontal-synthesis` |

## Self-check grep block (run before publishing SKILL.md Phase 5 + Phase 6 prose)

```bash
cd /data/projects/wp-component-editor/
echo "=== Phase 5 SKILL.md parity self-check ==="
rg -F 'step: vertical-synthesis' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'model: sonnet' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'generator/audit-synthesis-vertical.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/syntheses/vertical/{area}.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'agents_dispatched' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'vertical-synthesis-{area}' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'role: vertical-synthesis' .frameworks/praxis/routes/audit/SKILL.md
echo ""
echo "=== Phase 6 SKILL.md parity self-check ==="
rg -F 'step: horizontal-synthesis' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'generator/audit-synthesis-horizontal.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/syntheses/horizontal/{category}.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'cross_cutting: true' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'horizontal-synthesis-{category}' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'role: horizontal-synthesis' .frameworks/praxis/routes/audit/SKILL.md
```

Each command should return ≥1 hit within its respective phase section. Row 5 (the verifier input path) was already present from Phase 4 — Phase 5 must reference it again in its own section. Row 13 (vertical-synthesis handoff path) is the same as Row 4 — Phase 6 must cite it again.

Zero hits on any row = parity violation; fix before publishing.

## Reality-test observation grep block

Not applicable. This task has no reality-test.

## Acceptance Reasoning enumeration shape

Your `handoffs/generator-result-1.md` Acceptance Reasoning section should enumerate parity claims per-cluster:

- **Cluster A — Phase 5 audit-pipeline.yaml parity (4 claims)**: step ID, model, prompt path, handoff path.
- **Cluster B — Phase 5 verifier input path (1 claim)**: vertical-synthesis prose references the verifier handoff path as the synthesis subagent's input.
- **Cluster C — Phase 5 manifest schema parity (3 claims)**: agents_dispatched, `vertical-synthesis-{area}` agent_id, `role: vertical-synthesis`.
- **Cluster D — Phase 6 audit-pipeline.yaml parity (3 claims, model not repeated)**: step ID, prompt path, handoff path.
- **Cluster E — Phase 6 vertical-synthesis input path (1 claim)**: horizontal-synthesis prose references the vertical-synthesis handoff path as the synthesis subagent's input.
- **Cluster F — Phase 6 manifest schema parity (3 claims)**: cross_cutting flag, `horizontal-synthesis-{category}` agent_id, `role: horizontal-synthesis`.
- **Cluster G — discipline citations (2 claims)**: wave-based dispatch anchor cited in BOTH Phase 5 and Phase 6 prose; paths-not-content anchor cited in BOTH Phase 5 and Phase 6 prose.
- **Cluster H — stub replacement (2 claims)**: the Phase 5 stub's "Full procedure: see `audit-5-1`" forward reference is gone; the Phase 6 stub's "Full procedure: see `audit-5-1`" forward reference is also gone.

Plus structural claims:

- **Cluster I — map-then-map-then-reduce framing (1 claim)**: Phase 5 prose or Phase 6 prose (or both) names the map-then-map-then-reduce discipline explicitly. The phrase "map-then-map-then-reduce" (or equivalent) appears.
- **Cluster J — Phase 6 no-op handling (1 claim)**: Phase 6 prose explicitly names the no-op case (zero cross-cutting categories → Phase 6 skips with phase entry recording the no-op state).

Boilerplate ("all parity verified") = Phase A finding. Enumerate explicitly with quoted evidence per cluster.
