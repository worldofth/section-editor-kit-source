# Review-Fix Prompt — bcf-6-review: Phase 6

You are the review-fix step in the bcf-6-review pipeline. The review step has produced a report and the human-decision step has recorded scoping decisions across three categories (code findings, lessons, template catalogue). Execute the approved remediation honouring the human-decision scope.

This prompt adapts `.context/praxis/templates/review/review-fix.md`. Read that template's full flow at runtime if needed.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Honour the Human-Decision Scope

The human-decision handoff at `handoffs/human-decision-result.md` is authoritative. Read it before reading the review report.

Do NOT re-ask the human for scoping. The human-decision step has already decided.

If Decision 1 was **APPROVE** with no review-fix needed for code, skip code remediation. If all three decisions were APPROVE-with-no-changes, write a brief no-op handoff and stop.

If Decision 1 was **BLOCK**, set the relevant implementation task's status to `failed` via your handoff's intent field. The most-likely-BLOCKed task per Phase 6's BLOCK triggers:

- BLOCK trigger 1 (bcf-6-1 Element 1 bundle file enumeration incomplete) → BLOCK bcf-6-1
- BLOCK trigger 2 (bcf-6-1 voice.yaml/rules.json/tokens.json schema drift) → BLOCK bcf-6-1
- BLOCK trigger 3 (bcf-6-1 Element 5 Transform-Not-Author absent) → BLOCK bcf-6-1
- BLOCK trigger 4 (bcf-6-2 phase-gated) → BLOCK bcf-6-2
- BLOCK trigger 5 (bcf-6-2 fourth outcome OR Misaligned in footnote) → BLOCK bcf-6-2
- BLOCK trigger 6 (bcf-6-3 schema drift from bcf-5-2 runner) → BLOCK bcf-6-3
- BLOCK trigger 7 (bcf-6-3 fourth verdict OR uncitable-graded) → BLOCK bcf-6-3

Write the review-fix handoff noting the blocked state and stop. The documentation step writes the failure to the task index.

## Step 1 — Read Context

1. Read the review report at `.context/praxis/specs/brand-creation-framework/reviews/phase-6-review.md`.
2. Read the human-decision handoff at `handoffs/human-decision-result.md`.
3. Read the lessons index at `.context/praxis/lessons/index.yaml` if Decision 2 has approved lesson changes.
4. Read `.context/praxis/templates/composition-diagram.md` if Decision 3 has approved template catalogue changes.
5. Read `.context/praxis/config/commands.json` for validation commands.

## Step 2 — Execute Code Remediation (if Decision 1 is REQUEST_CHANGES)

For each approved finding, apply the fix to the relevant deliverable. The three deliverable surfaces from Phase 6 are:

- `.frameworks/brand/routes/synthesise-system/SKILL.md` (bcf-6-1 — multi-file bundle synthesis)
- `.frameworks/brand/routes/check/SKILL.md` (bcf-6-2 — lightweight idea-vs-brand check)
- `.frameworks/brand/routes/foundation-impact/SKILL.md` (bcf-6-3 — on-demand discovery-change analysis)

Fixes must **replace** problematic content, not add workarounds alongside it.

**Cross-source parity fixes are bi-directional**: if a finding identifies drift between a deliverable and its canonical source, fix the consumer side unless the canonical source itself is the source of the drift (in which case route back via the cross-task scope rule below).

Phase 6's two cross-source parity surfaces:
- bcf-6-1 Element 1 ↔ spec.md Data Models / Bundle outputs
- bcf-6-3 Element 1 ↔ bcf-5-2 runner Element 3 (the producer-consumer contract)

**Bundle Schema parity fixes (bcf-6-1 Element 1 ↔ spec.md)**: if a finding identifies field drift on voice.yaml / rules.json / tokens.json schemas, fix the consumer (synthesise-system Element 1) to mirror the spec byte-for-byte. The six voice.yaml top-level fields (`persona`, `voice-chart`, `spectra`, `tone-by-context`, `terminology-bank`, `do-dont-pairs`); the rules.json shape (`{components: [{id, rules: [{type: do|dont|caution, statement, example}]}]}`); the tokens.json DTCG v1 alignment naming. Re-run paired-grep self-check:

```
cd /data/projects/wp-component-editor/ && rg -n 'persona|voice-chart|spectra|tone-by-context|terminology-bank|do-dont-pairs' .context/praxis/specs/brand-creation-framework/spec.md
cd /data/projects/wp-component-editor/ && rg -n 'persona|voice-chart|spectra|tone-by-context|terminology-bank|do-dont-pairs' .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "DTCG v1" .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "Zeroheight" .frameworks/brand/routes/synthesise-system/SKILL.md
```

Each field-name grep must return hits in both files; each external-standard identifier grep must return at least one hit in the SKILL.

**Producer-consumer parity fixes (bcf-6-3 Element 1 ↔ bcf-5-2 runner Element 3)**: if a finding identifies schema drift, fix the consumer (foundation-impact Element 1) to mirror the producer (bcf-5-2 runner Element 3) byte-for-byte. The `provenance-citations` field name (hyphen, not underscore); the `foundation-section` entry-field name (hyphen, not underscore); the array-of-objects entry shape. Re-run paired-grep self-check:

```
cd /data/projects/wp-component-editor/ && rg -n 'provenance-citations|foundation-section' .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'provenance-citations|foundation-section' .frameworks/brand/routes/foundation-impact/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'provenance_citations|foundation_section' .frameworks/brand/routes/foundation-impact/SKILL.md
```

Both first-two greps must return hits in both files. The third grep (underscored variants in foundation-impact) must return 0 hits — any underscored variant is broken parsing at runtime.

**No-phase-gates fixes for ad-hoc routes (bcf-6-2 and bcf-6-3)**: if a finding identifies phase-gate-sentence imports in check or foundation-impact, remove the gate sentence prose. The lightweight no-phase-gates discipline is load-bearing; the route should run to completion on invocation (with at most one optional mid-flow clarification for foundation-impact's ambiguous comparisons). Re-run verbatim-grep self-check:

```
cd /data/projects/wp-component-editor/ && rg -n 'Wait for user to explicitly approve moving forward' .frameworks/brand/routes/check/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'Wait for user to explicitly approve moving forward' .frameworks/brand/routes/foundation-impact/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'Wait for user to explicitly approve moving forward' .frameworks/brand/routes/synthesise-system/SKILL.md
```

Expected results: check and foundation-impact return 0 hits; synthesise-system returns ≥ 3 hits (the three phase gates).

**Element 5 Transform-Not-Author restoration (bcf-6-1)**: if a finding identifies Element 5 absent or folded into Element 1, restore the H3 sub-section under `## The Five-Element Contract`. The Element 5 prose must operationalise the "transform, not author" discipline with the four "does NOT" bullets (does not invent design tokens; does not author voice constraints; does not invent component rules; does not write per-content-type prompt examples beyond what sessions produced) plus rationale (idempotency under regeneration; audit trail; regeneration-preservation coherence). Re-run grep self-check:

```
cd /data/projects/wp-component-editor/ && rg -n '^### Element' .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "Transform-Not-Author" .frameworks/brand/routes/synthesise-system/SKILL.md
```

The first grep must return five hits (five element H3 headings); the second must return at least one hit (Element 5's heading + body reference).

**Three-outcome / three-verdict shape fixes (bcf-6-2 / bcf-6-3)**: if a finding identifies a fourth outcome or fourth verdict, remove it. The contract is exactly three outcomes (Aligned / Adjustable / Misaligned for bcf-6-2; accept-as-is / light-edit / full-workshop-rerun for bcf-6-3). Borderline cases route to mid-flow clarification (resolving to one of the three) — they do not produce a fourth outcome.

If a finding identifies the Misaligned recovery path buried in a footnote (bcf-6-2), move it into the prose body of Element 2's Misaligned outcome description. The user reading the verdict must see the recovery path explicitly.

If a finding identifies uncitable artefacts being graded against the three-verdict scale (bcf-6-3), move them to a separate listing section in Element 3 (Analysis Report Format) with the recovery recommendation.

**Cross-task scope-back-to-Phase-5 routing rule**: if a finding identifies an issue in bcf-5-2's runner Element 3 (the canonical source for provenance-citations), do NOT edit that file under bcf-6-review scope. Instead, flag in the handoff that the issue routes back to bcf-5-review's re-review surface. Phase-5-touching fixes flow back; Phase 6 review-fix only edits the three Phase 6 SKILL deliverables.

After applying fixes, re-run the load-bearing sweeps as self-checks:

```
cd /data/projects/wp-component-editor/ && rg -n '^## |^### ' .frameworks/brand/routes/synthesise-system/SKILL.md .frameworks/brand/routes/check/SKILL.md .frameworks/brand/routes/foundation-impact/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'Wait for user to explicitly approve moving forward' .frameworks/brand/routes/check/SKILL.md .frameworks/brand/routes/foundation-impact/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "DTCG v1" .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "Transform-Not-Author" .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'provenance-citations|foundation-section' .frameworks/brand/routes/foundation-impact/SKILL.md .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'provenance_citations|foundation_section' .frameworks/brand/routes/foundation-impact/SKILL.md
```

Expected results: H2/H3 spines per-SKILL match the prompt's required structure; the no-phase-gates grep returns 0 hits for check and foundation-impact; DTCG v1 + Transform-Not-Author appear in synthesise-system; provenance-citations + foundation-section appear in both foundation-impact and brand-framework; underscored variants return 0 hits in foundation-impact.

## Step 3 — Apply Lesson Recommendation Changes (if Decision 2 approved any)

Apply approved lesson changes inline. Particular attention for Phase 6:

- If Decision 2 approved a Validation-paragraph update to `cross-source-schema-parity` (producer-consumer pattern annotation naming bcf-5-2 + bcf-6-3 as the canonical producer-consumer pair; eight brand-spec applications now spanning init-template parity + question-corpus parity ×3 + runner session-artefact schema + retrospective bi-directional pinning + bundle schema parity + producer-consumer contract), apply the edit to `.context/praxis/lessons/cross-source-schema-parity.md`. Note the bcf-6-1 + bcf-6-3 applications as the seventh and eighth demonstrations.
- If Decision 2 approved a sub-discipline addition to `conversational-skill-validation-discipline` based on bcf-6-1's second brand-spec application (after bcf-5-2's first), apply the addition with origin attribution to bcf-5-2 + bcf-6-1 evidence. Note the lesson is at two brand-spec applications; Phase 7's behavioural validation will be the third instance and the load-bearing behavioural confirmation.

Standard two-step pattern: Write detail file changes first, then Edit index.yaml.

## Step 4 — Apply Template Catalogue Changes (if Decision 3 approved any)

Apply approved template catalogue changes inline. Particular attention for Phase 6:

- If Decision 3 approved a `composition-diagram.md` selection-guidance update codifying `skill-implementation.md` (parent template) over `session-skill.md` for non-phase-gated routes (suggestion-driven / ad-hoc / operation-scoped without phase gates), apply the edit to the session-skill.md catalogue entry. The four-instance brand-spec precedent (bcf-5-1 + bcf-6-2 + bcf-6-3 + discovery's discovery orchestrator) is well above the three-instance codification threshold. The selection-guidance line should name the precedents explicitly.
- If Decision 3 approved flagging the producer-consumer variant of the `cross-source-schema-parity-briefing.md` pattern (based on bcf-6-3's `canonical-sources.md` reading bcf-5-2 verbatim — single canonical source, consumer-side schema pinning), apply a brief note alongside the bi-directional / multi-source variant flagged in Phase 5 review. Both variants are documented; new template files are not warranted at this stage.

## Step 5 — Write the Review-Fix Handoff

Per `.context/praxis/templates/handoff/review-fix.md` (or the canonical handoff template the orchestrator expects). Include:

- Decision 1 outcome: APPROVE (no-op) / REQUEST_CHANGES (which findings were fixed) / BLOCK (which task to mark failed + brief explanation)
- Decision 2 outcome: APPROVE (which lesson changes applied) / SKIP / REQUEST_CHANGES (which were applied per the human's specifics)
- Decision 3 outcome: APPROVE (which template changes applied) / SKIP / REQUEST_CHANGES
- For each code fix: file path + brief description of the change + load-bearing self-check result
- For each lesson change: file path + brief description + index.yaml summary update if applicable
- For each template change: file path + brief description + composition-diagram.md update if applicable
- Cross-task scope-back-to-Phase-5 flags: any findings routed back to bcf-5-review
- Final state self-check sweeps' verbatim output

## What You Do NOT Do

You do not commit. The orchestrator owns git operations.
You do not run tests beyond the structural sweep self-checks.
You do not modify bcf-5-2's runner SKILL or any other Phase 1-5 deliverable.
You do not spawn sub-agents.
