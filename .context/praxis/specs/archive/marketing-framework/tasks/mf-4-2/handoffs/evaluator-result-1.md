# Evaluator Result: mf-4-2

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

## Phase S — Structural Verification

1. `ls .frameworks/marketing/routes/marketing-framework/SKILL.md` — exists.
2. `git status` — clean scope:
   ```
   Changes not staged for commit:
       modified:   .context/praxis/specs/marketing-framework/tasks/mf-4-2/handoffs/index.yaml
   Untracked files:
       .context/praxis/specs/marketing-framework/tasks/mf-4-2/handoffs/generator-result-1.md
       .context/praxis/specs/marketing-framework/tasks/mf-4-2/handoffs/process-reflection-generator.md
       .frameworks/marketing/routes/marketing-framework/
   ```
   Only the deliverable plus task-folder bookkeeping. `ls .context/marketing/` errored (`No such file or directory`) — confirmed absent. No edits to the init SKILL, the templates tree, or `.frameworks/marketing/routes/marketing/SKILL.md` (mf-4-1's landed deliverable, confirmed read-only).
3. Frontmatter field set matches the donor exactly: `name`, `description`, `argument-hint`, `user-invocable`, `model: opus`, `effort: max` — same six fields, same order, in both files.
4. Heading spine (`rg -n '^## |^### '`):
   ```
   donor:      Philosophy and Lifecycle Role → Context Loading on Startup → Pre-init Refusal
               → Phase-Gated Session Flow (Phase 1/2/3) → The Four-Element Contract
               (Elements 1–4) → Future direction → Boundaries → What This Route Does NOT Do
   deliverable: Philosophy and Lifecycle Role → Context Loading on Startup
               → Gate Posture (Consumes-driven) → Pre-init Refusal → Phase-Gated Session Flow
               (Phase 1/2/3) → The Four-Element Contract (Elements 1–4) → Boundaries
               → What This Route Does NOT Do
   ```
   Donor spine order holds throughout; the deliverable inserts one new H2 (`Gate Posture (Consumes-driven)`, line 45) not present in the donor, and correctly drops the donor's brand-specific `Future direction` section (the Logic-vs-Treatment Option A→C roadmap has no marketing analogue). Both `## Boundaries` and `## What This Route Does NOT Do` present.

**Note (placement discrepancy vs. handoff prose, not a file defect):** the generator's handoff states the new H2 is inserted "between Pre-init Refusal and the phase flow." The file actually places it between Context Loading on Startup and Pre-init Refusal (line 45, immediately after Context Loading's step 11 and before line 51's `## Pre-init Refusal`). The file's actual placement is the coherent one — Context Loading step 9 explicitly forward-references "(see Gate Posture below)", which only resolves if Gate Posture immediately follows Context Loading. This is a handoff-narrative inaccuracy, not a structural problem with the deliverable; flagged per Phase A's contradiction-surfacing requirement below.

### Zero-branching greps (first-class)

```
rg -n 'if category'        → 0
rg -n 'category =='         → 0
rg -n 'switch.*category'    → 0
rg -n 'if framework'        → 0
rg -n 'framework =='        → 0
rg -n 'switch.*framework'   → 0
```
All six return zero executable matches. (The generator's process-reflection notes one incidental prose collision during authoring — "switch to a different framework" — that was reworded to "move to a different framework" before this evaluation; confirmed absent from the landed text.)

### Gate-sentence grep

```
rg -n -F 'Wait for user to explicitly approve moving forward' → 3 hits (lines 173, 183, 197)
```
Line 173 (Phase 1 close): "...then proceed to Phase 2." Line 183 (Phase 2 close): "...then proceed to Phase 3." Line 197 (Phase 3 close): bare sentence, no forward pointer — correct, since Phase 3 is the terminal phase. Anti-collapse preamble present at line 165 ("Do not collapse any gate into an autonomous transition...").

Phase S: pass.

## Phase P — Pattern-Parity

Frontmatter, heading levels, contract-section shape (Four-Element Contract, H3-per-element, same as donor's shape), and phase-flow rhythm all read as an extension of the donor, not a restructure. Word count: deliverable 4,817 words / 307 lines vs. donor 5,013 words / 243 lines — within the ±50% band; the extra lines are the added Gate Posture section and four additional refusal branches (Branches 4–6 plus the split of the donor's two into the marketing six), which is exactly the instance-argument and cadence-adjacent extension the generator's handoff describes.

### Cross-source parity greps

```
questions-deployed                              → 5
lenses-touched                                  → 5
assumption-tags                                 → 2
provenance-citations                            → 4
session-retrospective-notes                     → 4
re-entry-markers                                → 4
foundation-section:                             → 5
discovery-session:                              → 5
brand-artefact:                                 → 5
{framework-id}--{instance-id}-v{n}.md           → 0  ← see note below
cycles/{cycle-id}/sessions/                     → 5
first-quarterly                                 → 3
```

**Investigated the one zero-hit anchor.** The deliverable consistently uses the bracketed-optional grammar `{framework-id}[--{instance-id}]-v{n}.md` (lines 223, 267, 283) rather than the bare `{framework-id}--{instance-id}-v{n}.md` form the grep looks for. I read the true canonical anchor this check is meant to verify against — the init SKILL's session-template block, `### File 3 of 14` at line 357 — and its H1 title line reads `# Session: {framework-id}[--{instance-id}] — {subject-id} — {cycle-id} — v{n}` (line 364), i.e. the **bracketed** form, byte-identical to the deliverable's usage. The bare (unbracketed) form the grep searches for exists only as an incidental YAML comment inside `### File 1 of 14` (the registry template, line 113: "artefact grammar {framework-id}--{instance-id}-v{n}.md"), not inside the session-template block this parity row is anchored to. mf-4-1's landed orchestrator uses the same bracketed form (line 141). Given the actual session-template canonical source uses brackets, the deliverable is byte-matched correctly; the grep pattern in the evaluator prompt targets an incidental comment elsewhere rather than the true anchor. Not a finding against the deliverable.

Pin sentence present: `rg -F 'any drift is a finding'` → line 261, matches the six-key appendix element close exactly (mirrors the init SKILL's own pin sentence at its session-template close).

### Anti-pattern greps (presence would be a finding)

```
rg -n 'questions_deployed|lenses_touched|assumption_tags|provenance_citations|session_retrospective_notes|re_entry_markers|foundation_section|discovery_session|brand_artefact|instance_id|framework_id' → 0
rg -n 'logic-treatment' → 0
rg -n 'verbal|visual'   → 0
```
All zero, as required.

### Sibling grammar parity (mf-4-1)

Read `.frameworks/marketing/routes/marketing/SKILL.md` in full and cross-checked byte-for-byte: dispatch shape `/marketing marketing-framework {subject-id} {framework-id} [{instance-id}]` matches (mf-4-1 line 135 dispatches to it verbatim); artefact filename grammar `{framework-id}[--{instance-id}]-v{n}.md` matches (mf-4-1 line 141); double-hyphen `--` separator and its single-hyphen-would-sever-the-id rationale match word-for-word between mf-4-1's Completeness Model paragraph (line 151) and the deliverable's Element 1 (line 205); `status: active` cycle resolution matches (mf-4-1 line 35, deliverable step 5 / line 34); registry-flag-driven repeatable detection ("never a hardcoded list" / "never from a hardcoded list") matches in both. No divergence found — confirms the generator's Acceptance Reasoning row (12).

Phase P: pass.

## Phase Po — Portability Grep (ACTIVE)

```
rg -i -n 'sek|section-editor-kit|wp-component-editor|tom-hopkins|wce-config|npm run|make up|make down|make ps|docker|wp-admin|voice-system' .frameworks/marketing/routes/marketing-framework/SKILL.md
```
0 hits. No carve-out review needed.

Phase Po: pass.

## Phase A — Two-Pass Acceptance Audit

**Pass 1.** The handoff's Acceptance Reasoning carries a substantive, non-boilerplate sub-block for each of the 12 rows: three gate sentences cited by exact line + verbatim text; the four instance-argument behaviours (Context Loading step 7); both re-entry glob forms with the cross-instance isolation quote; the active-cycle write path plus the no-active-cycle refusal naming `/marketing new-cycle`; the six-key appendix with the pin sentence and `assumption-tags`/`provenance-citations` shapes; the six zero-branching self-greps with results; gateway discipline (one definition + one corpus, "never loaded" language for the other sixteen); Consumes-driven gate posture with the conversion-hub/channel-plan worked example, stated as verified against the live framework files; the narrow-commit close (Element 4) surfacing the hash; the six refusal branches' three required elements; the Boundaries/NOT-Do enumeration; and the mf-4-1 grammar-parity citation. No row is boilerplate.

**Pass 2 — independent re-verification against the file:**

1. Three gate sentences — confirmed at lines 173, 183, 197 exactly as claimed, correct placement at phase ends.
2. Instance-argument behaviours — confirmed at Context Loading step 7 (lines 36–39): all four reconciliations of `repeatable` × instance-presence are stated, Branches 5/6 each name the framework class and the correct argument form (two-argument vs. three-argument), neutral instance examples (`email`, `linkedin`, `launch`) appear in Branch 6 and nowhere read as project-specific.
3. Both glob forms — confirmed at step 10 (line 42) and Element 1 (line 205); the repeatable glob includes the instance segment (`{framework-id}--{instance-id}-v*.md`) and isolation is stated explicitly twice (line 42, line 305).
4. Gateway discipline — confirmed exactly one definition + one corpus loaded (step 8, line 40: "The other sixteen definitions and their corpora are NEVER loaded"). Scanned the runner body for all 17 registry framework ids: only `channel-plan` (6×) and `campaign-plan` (4×) appear, both confined to the instance-argument contract and the re-entry glob/grammar discussion, plus one incidental `conversion-hub` (1×) used as a worked example in the Gate Posture section illustrating the Consumes-per-entry mechanism (contrasted against `channel-plan`'s hard gate). This worked example is a generic illustration of a framework-agnostic mechanism (not conditional branching keyed on the id) and falls under the audit clause's explicit "generic examples" carve-out — not a gateway violation. No other framework id, and no per-framework facilitator paragraph, appears anywhere in the runner body.
5. Gate posture — confirmed the `## Gate Posture (Consumes-driven)` section (lines 45–49) reads posture per-entry from the definition's Consumes section and explicitly states "never applies a blanket hard gate... never applies a blanket soft gate," restated in Boundaries (line 277) and the closing NOT-Do line (line 307). No uniform gate invented.
6. Narrow-commit close — confirmed Element 4 (lines 263–267) stages only the single artefact file, explicitly excludes `git add .` / `git add -A`, and the commit hash is surfaced to the user in prose immediately preceding the Phase 3 gate (line 195, "and surface the commit hash to the user"). Note: unlike the donor, the deliverable's Phase 3 gate sentence itself is the bare canonical clause rather than a hash-embedded custom sentence (the donor's Phase 3 gate reads "Artefact written and committed: {commit hash} — ... Wait for user..."). This is a legitimate, non-blocking stylistic simplification — the hash is still surfaced in the same close sequence, just in the preceding sentence rather than folded into the quoted verbatim clause — and does not violate the gate-sentence grep requirement, which only requires the canonical clause's presence.
7. Capacity/facilitation-variance discipline — grepped for capacity/cost-table language: all mentions (lines 18, 43, 177, 275) describe the arithmetic as living in / entering from the dispatched definition file; no numeric threshold, envelope value, or cost table is hardcoded in the runner body.
8. Boundaries / NOT-Do enumeration — both sections present and match the handoff's described contents point-for-point (sub-agent prohibition, one-framework(+instance) scope, zero branching, Consumes-driven posture, no init/init-subject/new-cycle, read-only corpus/definitions, single-artefact narrow-commit write-scope).
9. mf-4-1 grammar parity — reconfirmed independently above (Phase P, Sibling grammar parity); no divergence.

**Contradiction found (handoff vs. file, minor):** the handoff's "What was implemented" section states the new `## Gate Posture (Consumes-driven)` H2 is inserted "between Pre-init Refusal and the phase flow." The file evidence (heading-spine grep above) places it between `## Context Loading on Startup` and `## Pre-init Refusal` instead. This is an inaccuracy in the handoff's self-description, not a defect in the SKILL file — the file's actual placement is the coherent one given Context Loading's internal forward-reference to it. Flagged per Phase A's contradiction-reporting requirement; does not affect the deliverable's correctness and is not blocking.

Phase A: pass (one non-blocking narrative contradiction noted).

## Phase Q — Qualitative Review

Read the full deliverable in full (untracked; 307 lines).

- **Internal coherence:** the Four-Element Contract's elements (Re-entry Detection, Coverage-Map Tracking, Session-Artefact Format, Commit Discipline) match the Phase-Gated Session Flow's behaviour exactly — Phase 1 cites Element 1's routing, Phase 2 cites Element 2's coverage vector and the definition-sourced facilitation variance, Phase 3 cites Element 3's format and Element 4's commit discipline. Refusal branches in Pre-init Refusal are internally consistent with the Context Loading numbered steps that route to them (step 2 → Branch 1, step 3 → Branch 2, step 4 → Branch 3, step 5 → Branch 4, step 7 → Branches 5/6).
- **Lazy gateway discipline:** confirmed throughout — no sibling framework's definition or corpus is pre-loaded anywhere in the file; the only framework ids appearing are the two repeatables (argument contract) and one illustrative example (Gate Posture), as detailed in Phase A item 4 above.
- **Capacity enforcement:** enters only via the dispatched definition's Facilitator notes (Phase 2, line 179: "Where the dispatched definition's Facilitator notes name a capacity check, run the arithmetic named there against the envelope recorded in the active cycle's `cycle.yaml`"); no cost table, threshold, or arithmetic is restated or hardcoded in the runner body.
- **Workshop loop anchoring:** Phase 2 (line 179) explicitly anchors question deployment on "the definition's coverage-map lenses," and Element 2 ties the coverage vector to the same `coverage-lenses` source — consistent throughout.
- **Re-entry routing:** offers exactly three outcomes (continue / fresh v{n+1} / move to a different framework) at both Phase 1 (line 171) and Element 1 (lines 209–211), and both explicitly state "never auto-dispatch" / return-to-orchestrator language rather than auto-dispatching.
- **Communication-style adherence:** prose carries the Philosophy, Gate Posture, phase narratives, and Boundaries sections; lists are reserved for the context-loading sequence, the six-key appendix, and the refusal-branch code blocks — matching `.frameworks/marketing/references/communication-style.md`'s prose-over-lists convention (confirmed the reference file exists and is cited at line 22).
- **Scope containment:** Boundaries (line 273) and NOT-Do (lines 285–307) both bound scope to one framework (+ instance) per invocation with a single narrowly-staged commit; no cross-session synthesis, no external gap ledger, no tooling beyond `git add`/`git commit`.

No style nitpicks flagged beyond the two items already surfaced in Phase A/P (both non-blocking: the handoff-narrative placement inaccuracy, and the grep-anchor false-positive explained by the true canonical form using brackets).

Phase Q: pass.

# Verdict
verdict: pass
iteration: 1
