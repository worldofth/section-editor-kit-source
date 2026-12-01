# Cross-Source Schema-Parity Table: audit-4-2 Phase 4 Procedure

Per `cross-source-schema-parity` (weight 5): when N≥2 sources describe the same on-disk shape, cross-check parity at authoring time and re-grep at evaluator time.

The Phase 4 prose in SKILL.md must agree with audit-pipeline.yaml + spec.md + audit-verifier.md on every identifier below. Each row is a single verbatim-grep target.

`rg -Fc` counts matching **lines**, not occurrences. Two hits on the same line count as 1.

## Parity surface — 10 SKILL identifiers + 3 spec rows

### SKILL.md identifiers

| # | Identifier | Canonical source | Verbatim string |
|---|---|---|---|
| 1 | Step ID | audit-pipeline.yaml | `step: verifier` |
| 2 | Model | audit-pipeline.yaml | `model: sonnet` |
| 3 | Prompt path | audit-pipeline.yaml | `generator/audit-verifier.md` |
| 4 | Handoff path | audit-pipeline.yaml | `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md` |
| 5 | Finder handoff input path | audit-pipeline.yaml | `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md` |
| 6 | Verdict — verified | audit-verifier.md, spec.md | `verified` |
| 7 | Verdict — contradicted | audit-verifier.md, spec.md | `contradicted` |
| 8 | Verdict — uncertain | audit-verifier.md, spec.md | `uncertain` |
| 9 | Manifest field — agents_dispatched | spec.md § Data Models | `agents_dispatched` |
| 10 | Agent ID pattern | spec.md § Data Models | `verifier-{area}-{category}` |

### spec.md rows (Edited by documentation step, not generator)

| # | Row | Source |
|---|---|---|
| 11 | A1 row Current Status updated | spec.md § Assumption Validation Log |
| 12 | A2 row Current Status updated | spec.md § Assumption Validation Log |
| 13 | A10 row Current Status updated | spec.md § Assumption Validation Log |

Rows 11–13 are the documentation step's responsibility. The generator's handoff records the verdicts; the documentation step Edits the spec rows.

## Self-check grep block (run before publishing SKILL.md Phase 4 prose)

```bash
cd /data/projects/wp-component-editor/
echo "=== Phase 4 SKILL.md parity self-check ==="
rg -F 'step: verifier' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'model: sonnet' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'generator/audit-verifier.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md' .frameworks/praxis/routes/audit/SKILL.md
rg -wF 'verified' .frameworks/praxis/routes/audit/SKILL.md | head -5
rg -wF 'contradicted' .frameworks/praxis/routes/audit/SKILL.md | head -5
rg -wF 'uncertain' .frameworks/praxis/routes/audit/SKILL.md | head -5
rg -F 'agents_dispatched' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'verifier-{area}-{category}' .frameworks/praxis/routes/audit/SKILL.md
```

Each command should return ≥1 line within the Phase 4 section (rows 9 — `agents_dispatched` — and `model: sonnet` may appear elsewhere; Phase 4 prose must also contain them). Zero hits on any row = parity violation; fix before publishing.

For rows 6/7/8 (verdict words), `rg -wF` requires whole-word match, which avoids matching `unverified` or similar. Verify by reading Phase 4 prose directly.

## Reality-test observation grep block (run after dispatching finder + verifier)

```bash
cd /data/projects/wp-component-editor/
audit_dir=$(ls -d .context/praxis/audit/*-*/ 2>/dev/null | tail -1)
echo "=== Reality-test artefacts ==="
ls "$audit_dir/areas/" 2>/dev/null
ls "$audit_dir/areas/"*/handoffs/ 2>/dev/null
echo "=== Finder + verifier files ==="
find "$audit_dir/areas/" -name 'finder-*.md' 2>/dev/null
find "$audit_dir/areas/" -name 'verifier-*.md' 2>/dev/null
```

Expected: one or more areas under `areas/`; each area's `handoffs/` contains `finder-{category}.md` and `verifier-{category}.md` pairs (one pair per category run for that area).

## Acceptance Reasoning enumeration shape

Your `handoffs/generator-result-1.md` Acceptance Reasoning section should enumerate parity claims per-cluster:

- **Cluster A — audit-pipeline.yaml parity (4 claims)**: step ID, model, prompt path, handoff path
- **Cluster B — input handoff path parity (1 claim)**: finder handoff path referenced as the verifier's input
- **Cluster C — verdict shape parity (3 claims)**: verified, contradicted, uncertain named in Phase 4 prose
- **Cluster D — manifest schema parity (2 claims)**: agents_dispatched, agent_id pattern `verifier-{area}-{category}`
- **Cluster E — discipline citations (2 claims)**: wave-based dispatch anchor; paths-not-content anchor
- **Cluster F — per-finder dispatch (1 claim)**: prose states that dispatch is per-finder (one verifier per completed finder)
- **Cluster G — deterministic-then-source fallback (1 claim)**: prose states that verifier prefers deterministic checks where catalogue supplies them, falls back to source re-reading
- **Cluster H — contradicted-drop discipline (1 claim)**: prose states that contradicted findings are dropped from the verifier output and do not flow forward to synthesis
- **Cluster I — verifier-replaces-finder authoritative (1 claim)**: prose states that the verifier's output replaces the finder's raw output as the area's authoritative findings
- **Cluster J — stub replacement (1 claim)**: the Phase 4 stub's "Full procedure: see `audit-4-2`" forward reference is gone

Plus the reality-test clusters:

- **Cluster R1 — Reality-test artefact existence (variable claims)**: finder + verifier handoff files exist for at least one area; cite per-category counts
- **Cluster R2 — A1 verdict + evidence (1 claim)**: verifier-vs-finder precision observation cited
- **Cluster R3 — A2 verdict + evidence (1 claim)**: deterministic-pre-filter signal-to-noise observation cited
- **Cluster R4 — A10 verdict + evidence (1 claim)**: per-area-per-category dispatch parallelism/manageability observation cited

Boilerplate ("all parity verified" or "reality-test passed") = Phase A finding. Enumerate explicitly with quoted evidence.
