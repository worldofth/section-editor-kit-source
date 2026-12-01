# Review Fix: audit-2-review (Phase 2: Pipeline Templates)

## Scope

Per `handoffs/human-decision-result-1.md`:

- **Decision 1 (Code Findings) — REQUEST_CHANGES**: fix M1, L2, L4; skip M2, L1, L3.
- **Decision 2 (Lessons) — Approve all recommendations**: weight-bump `handoff-runtime-read` (4 → 5); record L-rec-2 and L-rec-3 as observation/candidate (do NOT promote new lessons); L-rec-4 acknowledged (no new promotions).
- **Decision 3 (Template Catalogue) — Approve all recommendations**: apply T-rec-1 through T-rec-4 inline; record T-rec-5 (`audit-pipeline.yaml` promotion) as deferred observation.

All edits are inline; no Task Creation Path was triggered.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: `tasks/index.yaml:116` and `project-plan.md:114` say "four agent-prompt generator templates" but enumerate five | Medium | Fixed | One-token edit in each file ("four" → "five"). Same edit covers L4. |
| L2: Evaluator-prompt grep patterns assumed bare H3 headings; live `composition-diagram.md` uses backtick-wrapped H3 paths | Low | Fixed | Added a "Backtick-Wrapped H3 Path Convention" section to `.context/praxis/templates/evaluator/prompt-markdown-only.md` prescribing the backtick-aware default patterns (`'^### .generator/...'`, `'^### .evaluator/...'`, `'^### .handoff/...'`, `'^### .review/...'`, `'^### .documentation/...'`). Coordinates with T-rec-3. |
| L4: Project-plan's Phase 2 task-2 bullet header says "four" but body enumerates five | Low | Fixed | Project-plan edit applied as part of the M1 sweep. |

## Deferred Findings

| Finding | Severity | Reason |
|---------|----------|--------|
| M2: `composition-diagram.md` is now 871 lines (size-growth trajectory) | Medium | Human chose to skip — defer to Phase 6 catalogue-evolution decision. |
| L1: `audit-overview.md` three-section spine is expressed as inline backtick strings rather than standalone H2 headings | Low | Human chose to skip — the inline-backtick form is the deliberate, well-motivated resolution preserving eight-H2 parity. |
| L3: `audit-finding.md` is 127 lines vs the 60–100 budget guideline | Low | Human chose to skip — load-bearing overshoot, well under the 280-line hard ceiling. |

## Lesson Changes Applied

- **L-rec-1 (Approved)**: `.context/praxis/lessons/index.yaml` line 109 — `handoff-runtime-read` weight bumped from `4` to `5`. Edited the matching lesson detail file `.context/praxis/lessons/handoff-runtime-read.md` to extend the `**Validation**` paragraph with the fourth-application narrative (audit-2-3's runtime read of `composition-diagram.md` surfaced a *convention* — backtick-wrapped H3 paths — not just shifted line numbers; the override clause's applicability surface expanded from "line numbers drifted" to "the predecessor's output established an authoring convention the briefing failed to encode"). Weight-5 anchoring alongside `cross-source-schema-parity` and `acceptance-criteria` is now in force.

- **L-rec-2 (Approved as observation, do NOT promote)**: `heterogeneous-deliverable-tasks-combine-template-patterns` recorded as a candidate lesson in this handoff. **Not** added to `.context/praxis/lessons/index.yaml`. Revisit after a second application. The audit-2-3 task-creation-result already documents the "combining-patterns" approach in concrete terms (skill-implementation.md as catch-all base + four overlays — one per deliverable surface, each naming the source template the section adapts: `generator/audit.md` for inheritance, `phase-review.md` for the spine, `human-decision.md` for the gates, `generator-result.md` for the handoff shape). Next observation site: audit-route's own Phase 6 if it produces a similar heterogeneous-deliverable task.

- **L-rec-3 (Approved as observation, do NOT promote)**: `forward-dependency-acceptable-when-coordinated-within-phase` recorded as a candidate lesson in this handoff. **Not** added to `.context/praxis/lessons/index.yaml`. Revisit after a second application. The operational shape: when N tasks in the same phase coordinate to land a feature group, forward references between them are intentional intermediate state, and the evaluator does NOT flag them as dangling. audit-route Phase 2's application: audit-2-2's `audit-finder.md` and `audit-verifier.md` referenced `templates/handoff/audit-finding.md` by path before audit-2-3 authored that file; the prompt explicitly licensed the forward dependency; after audit-2-3 landed, the reference resolved cleanly with no dangling state.

- **L-rec-4 (Approved — acknowledged)**: No new lesson promotions warranted from Phase 2 process reflections. The three friction patterns surfaced (backtick-path conventions, H2-count parity tension, line-count expansion loops) all feed Section 3's template-catalogue recommendations, not Section 2's lessons.

## Template Catalogue Changes Applied

- **T-rec-1 (Approved)**: `.context/praxis/templates/generator/coding/catalogue-entry.md` — added an H2-vs-H3 expansion guidance paragraph after the Catalogue Entry Schema's eight-section list. The new paragraph names the parity-surface preservation discipline ("If you need to expand a sibling template or catalogue entry with new expository content, use H3 or lower headings — H2s are part of the byte-identical parity surface across siblings, and adding new H2s breaks cross-template parity") and cites both audit-2-2 and audit-2-3 generator process-reflection friction patterns as evidence. The pin-sentence and `## Do NOT flag` discussions earlier in the file already exercise the discipline implicitly; the new paragraph makes it explicit.

- **T-rec-2 (Approved)**: `.context/praxis/templates/composition-diagram.md` — added a `## How to add a new entry (authoring conventions)` H2 section between `## Catalogue Philosophy` and `## Pipeline Types`. The section names the backtick-wrapped H3 path convention verbatim (`` ### `generator/foo.md` `` — backticked, never bare), the per-subsection shape (paragraph density, no H4s/H5s within a subsection), the backtick-aware grep verification pattern (`'^### .generator/...'`), the Template Reference list co-registration requirement, and the category-heading singular-vs-plural rule. Cross-references `templates/review/review-fix.md` for the full update discipline. Future tasks editing this catalogue will not need to re-discover the convention via runtime read.

- **T-rec-3 (Approved)**: `.context/praxis/templates/evaluator/prompt-markdown-only.md` — added a `### Backtick-Wrapped H3 Path Convention (composition-diagram.md and similar registries)` subsection inside Phase S (Structural Verification). It prescribes the backtick-aware default patterns for all five subsection categories (generator/evaluator/handoff/review/documentation), explains the failure mode (bare patterns return zero hits), and tells the evaluator to treat a zero-hits result against a backtick-wrapped registry as a *task-authoring artefact* (prompt pattern is wrong, file is correct) — not a generator-output failure. Cross-references the new `## How to add a new entry` preamble in `composition-diagram.md` as the canonical source. Coordinates with L2 fix.

- **T-rec-4 (Approved)**: same edit as M1/L4 above — `tasks/index.yaml:116` and `project-plan.md:114` updated from "four" to "five".

- **T-rec-5 (Approved as deferred observation)**: `audit-pipeline.yaml` promotion to first-class catalogue pattern recorded as a deferred candidate. **Not** applied now. Defer until a second spec uses the pattern (the discovery-framework spec or a future "review-this-codebase" route are likely candidates). The current `composition-diagram.md § Pipeline Types` already lists audit-pipeline as a peer entry (per audit-2-1's edit); promotion to first-class would be a documentation refinement (e.g., its description framing as "for periodic codebase audits" rather than "for audit-route specifically"). Revisit after second application.

- **Composition diagram sync**: applied directly (T-rec-2 above adds the authoring-conventions preamble). No other template-file changes in this review-fix pass that would require additional `composition-diagram.md` subsections.

## Validation

### Lint

```
cd /data/projects/wp-component-editor/ && npm run lint
```

Result: **passed** (exits 0 cleanly). Lint coverage for `.context/praxis/templates/` markdown is partial; the edits are markdown/YAML and do not touch the JS/TS surface.

### M1 / L4 edit verification

- `rg -n 'five agent-prompt generator templates' .context/praxis/specs/audit-route/tasks/index.yaml` → line 116 (the audit-2-2 title).
- `rg -n 'five agent-prompt generator templates' .context/praxis/specs/audit-route/project-plan.md` → line 114 (Phase 2 task-2 bullet header).
- `rg -n 'four agent-prompt' .context/praxis/specs/audit-route/tasks/index.yaml .context/praxis/specs/audit-route/project-plan.md` → zero hits in both load-bearing planning documents. Residual "four agent-prompt" mentions exist only in historical/immutable handoffs and the review report itself (correctly preserved as audit trail).

### L2 / T-rec-3 edit verification

- `rg -n 'Backtick-Wrapped H3 Path Convention' .context/praxis/templates/evaluator/prompt-markdown-only.md` → one hit (new subsection heading).
- New default backtick-aware patterns prescribed for all five subsection categories (generator/evaluator/handoff/review/documentation).

### T-rec-1 edit verification

- `rg -n 'H2-vs-H3 expansion guidance' .context/praxis/templates/generator/coding/catalogue-entry.md` → one hit (new paragraph heading-sentence).
- The paragraph cites audit-2-2 and audit-2-3 generator process-reflection friction patterns as evidence; both citations are accurate against the phase-2-review's documented friction patterns.

### T-rec-2 edit verification

- `rg -n '^## How to add a new entry' .context/praxis/templates/composition-diagram.md` → one hit (new H2 immediately after `## Catalogue Philosophy`).
- `rg -c '^## ' .context/praxis/templates/composition-diagram.md` → the existing H2 set + 1 new H2 ("How to add a new entry"). The new H2 is additive; no existing H2 was removed.
- The new section names the backtick-wrapped H3 convention verbatim (`` ### `generator/foo.md` `` example present).

### L-rec-1 edit verification

- `rg -n -B1 -A1 'handoff-runtime-read' .context/praxis/lessons/index.yaml` → `weight: 5` at line 109 (was `4`).
- `.context/praxis/lessons/handoff-runtime-read.md`'s Validation paragraph extended with the audit-route Phase 2 fourth-application narrative; weight-5 anchoring rationale named explicitly (convention discovery, not just line-number drift).

### type-check / tests / build

N/A — edits are markdown/YAML only under `.context/praxis/templates/`, `.context/praxis/lessons/`, and `.context/praxis/specs/audit-route/`. No code surface touched. Per `.context/praxis/config/commands.json`, no runtime validation is applicable for these text edits beyond lint.

## Re-review recommendation

**None.** All edits are small, mechanical text-only amendments implementing the review's explicit suggested wording and the human-decision handoff's scoping decisions. The M1/L4 fix is a single-token edit per file (4 → 5). The L2 / T-rec-3 fix adds a single reusable guidance subsection to the evaluator template. The T-rec-1 fix adds a single explanatory paragraph to a catalogue-entry template. The T-rec-2 fix adds a single authoring-conventions H2 to `composition-diagram.md`. The L-rec-1 fix is a one-digit weight bump plus a Validation-paragraph extension. None of these changes alter the structural shape of any deliverable; none introduces new behaviour. Phase 2 review is closed; Phase 3 (Route Skeleton + Recon + Baseline) can proceed.

## Files Changed

- `/data/projects/wp-component-editor/.context/praxis/specs/audit-route/tasks/index.yaml` (line 116: "four" → "five")
- `/data/projects/wp-component-editor/.context/praxis/specs/audit-route/project-plan.md` (line 114: "four" → "five")
- `/data/projects/wp-component-editor/.context/praxis/lessons/index.yaml` (handoff-runtime-read weight: 4 → 5)
- `/data/projects/wp-component-editor/.context/praxis/lessons/handoff-runtime-read.md` (Validation paragraph extended with the audit-route Phase 2 fourth-application narrative and weight-5 anchoring rationale)
- `/data/projects/wp-component-editor/.context/praxis/templates/generator/coding/catalogue-entry.md` (new H2-vs-H3 expansion guidance paragraph after the Catalogue Entry Schema's eight-section list)
- `/data/projects/wp-component-editor/.context/praxis/templates/composition-diagram.md` (new `## How to add a new entry (authoring conventions)` H2 between `## Catalogue Philosophy` and `## Pipeline Types`)
- `/data/projects/wp-component-editor/.context/praxis/templates/evaluator/prompt-markdown-only.md` (new `### Backtick-Wrapped H3 Path Convention (composition-diagram.md and similar registries)` subsection inside Phase S)
- `/data/projects/wp-component-editor/.context/praxis/specs/audit-route/tasks/audit-2-review/handoffs/review-fix-result-1.md` (this handoff)

## Process Reflection

Tool-call friction encountered during this remediation:

- **`coding/catalogue-entry.md` path mismatch**: the human-decision handoff and the review report both name the template as `coding/catalogue-entry.md`, but the actual on-disk path is `.context/praxis/templates/generator/coding/catalogue-entry.md` (nested under the `generator/` family). First Read attempt at the shorter path returned a file-not-found; recovered via `find .context/praxis/templates -name 'catalogue-entry*'`. The friction is identical to the audit-2-3 evaluator's `composition-diagram.md` path discovery — the canonical-source layer-2 briefing in the review report's recommendation language used the project-bound short form. Worth tightening the recommendation-language convention to prefer the full path under `templates/`.

- **Lesson-index "observation" channel mismatch**: Decision 2's L-rec-2 and L-rec-3 prescribe recording observations *without* promoting new lessons; the lessons index has no formal "observations" or "candidates" sub-structure (only `lessons:` with id/weight/category/summary/file). Recorded the observations in this handoff's Lesson Changes Applied section instead, mirroring how prior review-fix-result handoffs (e.g., `far-2-review/handoffs/review-fix-result-1.md`) record skipped/deferred candidates. No `index.yaml` change for L-rec-2 or L-rec-3 — only L-rec-1 (the weight bump) touched the index. This matches the explicit instruction "do NOT create a new lesson".
