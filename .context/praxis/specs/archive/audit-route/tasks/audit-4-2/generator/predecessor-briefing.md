# Predecessor Briefing: audit-3-1 → audit-3-2 → audit-3-3 → audit-4-1

This file summarises what the Phase 3 and Phase 4 predecessors produced. It is provisional — runtime-read the actual handoffs before drafting (per `handoff-runtime-read` weight 5).

## audit-3-1, audit-3-2, audit-3-3 (Phase 3)

See `tasks/audit-4-1/generator/predecessor-briefing.md` for the full Phase 3 summary. The salient carry-forwards for audit-4-2 are:

- SKILL.md exists with Phase 0/1/2 procedures fully expanded
- The audit folder `.context/praxis/audit/2026-05-12-1/` exists with:
  - `baseline/` (six files from Phase 0)
  - `recon-plan.yaml` (5 areas: react-editor-fields, react-editor-core, php-free-plugin, php-pro-plugin, project-aware)
  - `recon-plan.md` (human-readable rendering)
  - `manifest.yaml` (Phase 0 + Phase 1 complete; Phase 2 not run; `scope.areas: []` empty pending Phase 2)
- A5 (recon-plan-quality) was Confirmed; the recon plan is structurally sound
- audit-recon.md template gained a Step 7 (Verify applicability constraints) at Phase 3 review
- prompt-markdown-only.md gained Phase R (Reality-Test Verification) as a first-class optional phase
- cross-source-parity-table.md added an `rg -Fc` discipline note (counts matching lines, not occurrences)
- The L1a convention shift: canonical-sources.md briefings use grep-content anchors, not line ranges

## audit-4-1 (Phase 3 procedure)

**Files produced**: `.frameworks/praxis/routes/audit/SKILL.md` (Phase 3 section expanded).

**Phase 3 procedure expected to include** (read the live SKILL.md for the actual content):
- Opening paragraph naming `step: finder`, `model: sonnet`, `generator/audit-finder.md`, wave-based parallel dispatch citation
- Recon plan loading from manifest sub-section
- Per-area dispatch wave sub-section (sequential-across-areas, parallel-within-area discipline)
- Pre-filter delegation sub-section (orchestrator does NOT run pre-filter)
- Handoff verification sub-section (verify file exists; do NOT read content; empty pre-filter is unchanged behaviour)
- Manifest update sub-section (one `agents_dispatched` entry per finder, `agent_id: finder-{area}-{category}`)
- Phase 3 → Phase 4 transition sentence

Your Phase 4 procedure must read like audit-4-1's Phase 3 — same H3 sub-section granularity, same bash-block format, comparable paragraph length.

**Single predecessor edit means**: audit-4-1 was the most recent SKILL editor. Line numbers in any older snapshot are stale. Read SKILL.md fresh.

## Reality-test starting point (load-bearing)

audit-3-3's reality-test produced `.context/praxis/audit/2026-05-12-1/`. That folder is on disk with a passing recon plan. You have two options for audit-4-2's reality-test:

**Option A — Reuse the existing audit folder.** Create `.context/praxis/audit/2026-05-12-1/areas/{area}/` for one area chosen from the recon plan. Manually run Phase 2 gate (in your generator role, not in the SKILL prose) to populate `manifest.scope.areas` for that one area. Dispatch finder + verifier subagents for that area's catalogue set. Pros: builds on existing baseline + recon. Cons: the manifest's Phase 2 path was not actually executed via the gate prose; you simulate it.

**Option B — Run a fresh audit folder for today's date.** Compute today's date; if it's still 2026-05-12, the next folder is `2026-05-12-2`; if it's a new day, it's `{new-date}-1`. Run Phase 0 baseline (per audit-3-2's procedure), Phase 1 recon (per audit-3-3's procedure), Phase 2 gate (manually), then Phase 3 + Phase 4 (the new procedures). Pros: end-to-end exercise. Cons: longer; duplicates the prior reality-test.

**Recommendation**: Option A is cheaper and sufficient for validating A1/A2/A10. Pick one area from the existing recon plan (`react-editor-fields` is a focused, smaller area; `project-aware` exercises the lessons-compliance + diagram-drift categories). Document the choice in the generator handoff.

The reality-test scope target (`src/lib/` per project-plan) is approximate guidance — the actual area you pick depends on the recon plan's area list. `react-editor-fields` likely covers `src/components/fields/` and is comparable in size to `src/lib/`.

## Cleanup invariant (load-bearing)

`git status` after the reality-test must show changes ONLY in:
- `.frameworks/praxis/routes/audit/SKILL.md` (your Phase 4 Edit)
- `.context/praxis/audit/{date}-{n}/` (reality-test artefacts)
- `.context/praxis/specs/audit-route/tasks/audit-4-2/handoffs/` (task bookkeeping)
- Any in-scope fix targets named in your handoff's Deviations section

If any other files appear modified, investigate before publishing.

## Runtime-read targets (required)

Before drafting the Phase 4 procedure and running the reality-test:

1. `.context/praxis/specs/audit-route/tasks/audit-3-3/handoffs/generator-result-2.md` — reality-test discipline reference
2. `.context/praxis/specs/audit-route/tasks/audit-4-1/handoffs/generator-result-*.md` (latest passing iteration) — Phase 3 procedure stylistic reference + Phase 3 procedure exact prose (so Phase 4 prose mirrors it)
3. `.frameworks/praxis/routes/audit/SKILL.md` in full — for current heading text, current Phase 4 stub content, byte-for-byte boundary lines
4. `.context/praxis/templates/generator/audit-verifier.md` in full — to reference the template by path correctly and to understand what the verifier agent expects from the orchestrator
5. `.context/praxis/templates/generator/audit-finder.md` (already read by audit-4-1; runtime-re-read if needed for reality-test dispatch)
6. `.context/praxis/audit/2026-05-12-1/recon-plan.yaml` — to pick an area for the reality-test
7. `.context/praxis/audit/2026-05-12-1/manifest.yaml` — current state of the existing audit folder
