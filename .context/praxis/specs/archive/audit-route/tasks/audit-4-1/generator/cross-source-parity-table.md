# Cross-Source Schema-Parity Table: audit-4-1 Phase 3 Procedure

Per `cross-source-schema-parity` (weight 5): when N≥2 sources describe the same on-disk shape, cross-check parity at authoring time and re-grep at evaluator time.

The Phase 3 prose in SKILL.md must agree with audit-pipeline.yaml + spec.md + audit-finder.md + the live recon-plan structure (from manifest.scope.areas) on every identifier below. Each row is a single verbatim-grep target.

**Important discipline note**: `rg -Fc` counts matching **lines**, not occurrences. Two hits on the same line count as 1. When verifying a multi-occurrence identifier, prefer `rg -F | wc -l` or inspect output directly.

## Parity surface — 11 identifiers

| # | Identifier | Canonical source | Verbatim string |
|---|---|---|---|
| 1 | Step ID | audit-pipeline.yaml | `step: finder` |
| 2 | Model | audit-pipeline.yaml | `model: sonnet` |
| 3 | Prompt path | audit-pipeline.yaml | `generator/audit-finder.md` |
| 4 | Handoff path | audit-pipeline.yaml | `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md` |
| 5 | Catalogue entry path | audit-finder.md | `.frameworks/praxis/routes/audit/categories/{category}.md` |
| 6 | Manifest field — agents_dispatched | spec.md § Data Models | `agents_dispatched` |
| 7 | Agent ID pattern | spec.md § Data Models | `finder-{area}-{category}` |
| 8 | Manifest role | spec.md § Data Models | `role: finder` |
| 9 | Recon plan field — areas | spec.md § Data Models | `scope.areas` |
| 10 | Recon area sub-field — path | spec.md § Data Models | `path` (used as `manifest.scope.areas[].path` or equivalent) |
| 11 | Recon area sub-field — categories | spec.md § Data Models | `categories` |

## Self-check grep block (run before publishing)

Author the Phase 3 prose, then run this block. Every identifier should produce ≥1 hit somewhere in `.frameworks/praxis/routes/audit/SKILL.md`'s Phase 3 section. The greps target the whole SKILL.md (some identifiers — manifest field names — appear in Phase 0/1/2 prose already, which is fine; the bar is that they appear in Phase 3 prose too).

```bash
cd /data/projects/wp-component-editor/
echo "=== Phase 3 parity self-check ==="
rg -F 'step: finder' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'model: sonnet' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'generator/audit-finder.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F '.frameworks/praxis/routes/audit/categories/{category}.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'agents_dispatched' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'finder-{area}-{category}' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'role: finder' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'scope.areas' .frameworks/praxis/routes/audit/SKILL.md
```

Each command should return ≥1 line. Zero hits on any row = parity violation; fix before publishing.

For rows 10 and 11 (`path` and `categories`), exact-string greps may produce noise (these words appear throughout SKILL.md). Verify by reading Phase 3 prose directly and confirming the recon-area structure is described with both sub-fields named.

## Acceptance Reasoning enumeration shape

Your `handoffs/generator-result-1.md` Acceptance Reasoning section should enumerate parity claims per-cluster:

- **Cluster A — audit-pipeline.yaml parity (4 claims)**: step ID, model, prompt path, handoff path
- **Cluster B — catalogue path parity (1 claim)**: catalogue entry path
- **Cluster C — manifest schema parity (3 claims)**: agents_dispatched, agent_id pattern, role
- **Cluster D — recon-plan structure parity (3 claims)**: scope.areas reference, area path sub-field, area categories sub-field
- **Cluster E — discipline citations (2 claims)**: work-next anchor for wave-based parallel dispatch present; work-next anchor for paths-not-content discipline present
- **Cluster F — per-area batching (1 claim)**: sequential-across-areas, parallel-within-area discipline named
- **Cluster G — pre-filter delegation (1 claim)**: prose states that the orchestrator does NOT run pre-filter; each finder runs its own
- **Cluster H — empty pre-filter (1 claim)**: prose acknowledges the finder may write `findings: []` and the orchestrator's behaviour is unchanged (verify file exists)
- **Cluster I — stub replacement (1 claim)**: the Phase 3 stub's "Full procedure: see `audit-4-1`" forward reference is gone

Boilerplate ("all parity verified") = Phase A finding. Enumerate explicitly.
