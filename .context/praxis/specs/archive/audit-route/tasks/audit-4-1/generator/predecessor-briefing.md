# Predecessor Briefing: audit-3-1 → audit-3-2 → audit-3-3

This file summarises what the three Phase 3 predecessors produced. It is provisional — runtime-read the actual handoffs before drafting (per `handoff-runtime-read` weight 5).

## audit-3-1 (route shell + routes.md)

**Files produced**: `.frameworks/praxis/routes/audit/SKILL.md` (initial), `.frameworks/praxis/routes.md` (Audit section inserted between Execution and Maintenance).

**SKILL.md contains** (in order): YAML frontmatter (name, description with trigger phrases, user-invocable: true, argument-hint, model: opus, effort: max); pin sentence near the top anchoring to `templates/base/audit-pipeline.yaml`; Context Loading on Startup; nine `## Phase N:` sections (0 through 8) — initially all stubs ending with "Full procedure: see `audit-N-N`"; Orchestrator Discipline section citing work-next anchors; Output Files tree; What You Do NOT Do; Committing After Completion; Communication Style.

## audit-3-2 (Phase 0 procedure)

**Files produced**: `.frameworks/praxis/routes/audit/SKILL.md` (Phase 0 section expanded from stub to full procedure, ~87 lines).

**Phase 0 procedure includes**: audit folder creation with `{YYYY-MM-DD}-{n}` sequence-suffix logic; three validation commands quoted verbatim from `.context/praxis/config/commands.json` (`npm run type-check`, `npm run lint`, `npm run build`); git churn (30-day log + stat); file inventory with four canonical exclusions (`node_modules`, `vendor`, `dist`, `site/web/wp`); manifest initialisation (seven top-level fields per spec § Data Models); wall-clock expectation; failure-as-finding discipline. H3 sub-section granularity. Bash blocks prefixed with `cd /data/projects/wp-component-editor/`.

**Manifest fields Phase 0 writes**: `audit_id`, `created`, `scope` (source, argument, areas: []), `status: in_progress`, `phases[0]` (complete, timestamps), `agents_dispatched: []`, `gates: []`.

## audit-3-3 (Phase 1 + Phase 2 + reality-test)

**Files produced**: `.frameworks/praxis/routes/audit/SKILL.md` (Phase 1 and Phase 2 sections expanded). Also produced `.context/praxis/audit/2026-05-12-1/` with `baseline/`, `recon-plan.yaml`, `recon-plan.md`, `manifest.yaml` — the reality-test artefacts (one-shot; you do not produce new ones in audit-4-1).

**Phase 1 procedure includes**: opening paragraph naming `step: recon`, `model: sonnet`, `generator/audit-recon.md`; recon dispatch sub-section (Task tool invocation, subagent inputs from baseline + catalogue + scope argument); recon outputs sub-section naming `audit/{date}-{n}/recon-plan.yaml` (canonical) and `audit/{date}-{n}/recon-plan.md` (human-readable); orchestrator role sub-section (verifies handoff existence, updates manifest, does NOT read recon-plan content); manifest update example.

**Phase 2 procedure includes**: opening paragraph naming `step: step2-decision`, `type: human`, `review/audit-step2-decision.md`; main-thread dispatch sub-section explaining the `type: human` convention; three sequential decisions sub-section (Decision 1: Areas; Decision 2: Categories; Decision 3: Effort estimates — each with APPROVE / REQUEST_CHANGES / CANCEL); recording the decision sub-section (path: `audit/{date}-{n}/gates/step2-decision.md`); manifest update (`scope.areas` populated, `gates` gains the human-decision-step2 entry); cancellation path sub-section.

**Recon-plan structure** (verified by Phase 3 review):
```
scope:
  source: recon-proposed
  argument: null
  areas:
    - name: <slug>
      path: <directory glob or path>
      categories: [<catalogue id>, ...]
      cross_cutting: <bool>
      effort_estimate: low | medium | high
      reasoning: <narrative>
```

This is the structure your Phase 3 prose must reference when describing "read the recon plan from the manifest to enumerate (area, category) pairs."

## audit-3-review outcome (load-bearing for audit-4-1)

Three template recommendations were approved and applied inline before audit-4-1 was authored:

1. **audit-recon.md** gained a Step 7 (Verify applicability constraints before output-write) to prevent uncatalogued/misapplied category IDs.
2. **prompt-markdown-only.md** promoted Phase R (Reality-Test Verification) to a first-class optional evaluator phase conditional on `reality_test: true`. audit-4-1 does NOT run a reality-test; do NOT include Phase R in the evaluator prompt.
3. **cross-source-parity-table.md** added a discipline note clarifying `rg -Fc` counts matching lines, not occurrences.

One **convention shift** (L1a) was adopted forward-only: canonical-sources.md briefings prefer **grep-content anchors** over line-range citations (e.g., reference work-next/SKILL.md by quoting the sentence to grep, not by `:287–296`). audit-4-1's canonical-sources.md applies this convention.

## SKILL.md current state (as of Phase 3 completion)

- Phase 0 (line ~29): expanded procedure
- Phase 1 (line ~118): expanded procedure
- Phase 2 (line ~198): expanded procedure
- **Phase 3 (line ~267): STUB — your target.** Currently reads roughly:
  > "Phase 3 dispatches one finder subagent per area-per-category pair in parallel... Full procedure: see `audit-4-1`."
- Phase 4 (line ~279): stub — `audit-4-2` will own
- Phase 5–8 (lines ~289–325): stubs — `audit-5-*` will own

Line numbers are advisory only — **read the live SKILL.md at runtime before editing**. audit-3-3's edits may have shifted line numbers from any earlier snapshot.

## Runtime-read targets (required)

Before drafting the Phase 3 procedure, read:

1. `.context/praxis/specs/audit-route/tasks/audit-3-3/handoffs/generator-result-2.md` (the passing iteration) — for Phase 1 + Phase 2 stylistic conventions to mirror
2. `.frameworks/praxis/routes/audit/SKILL.md` in full — for current heading text, current Phase 3 stub content, byte-for-byte boundary lines
3. `.context/praxis/templates/generator/audit-finder.md` in full — to reference the template by path correctly and to understand what the finder agent expects from the orchestrator
