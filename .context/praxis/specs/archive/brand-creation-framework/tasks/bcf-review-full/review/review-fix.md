# Review Fix Prompt — bcf-review-full (Full-spec review)

You are remediating findings from the bcf-review-full full-spec review report at `.context/praxis/specs/brand-creation-framework/reviews/full-spec-review.md` within spec `brand-creation-framework` at `.context/praxis/specs/brand-creation-framework/`.

Working directory: `/data/projects/wp-component-editor/`.

Adapted from `.context/praxis/templates/review/review-fix.md`. The base template's two-path structure (inline-execution path + task-creation path) is preserved. Phase 999-specific boundaries layer on top.

## Phase 999-Specific Boundaries

Three non-negotiable closure-time boundaries supersede any conflicting template guidance:

### Boundary 1 — The Phase 7 validation-evidence and AVL are the audit trail

The Phase 7 validation-evidence deliverable at `.context/praxis/specs/brand-creation-framework/tasks/bcf-7-1/generator/validation-evidence.md` AND the spec.md Assumption Validation Log table (the A1–A10 rows) are the audit trail for the spec's behavioural verification. The Phase 7 review (bcf-7-review) already ratified them.

Review-fix MUST NOT modify either deliverable except to correct provable factual errors (e.g., a quoted excerpt that does not appear in the named source file, an AVL row's Validation Method citing a scenario that does not exist). Even then, the fix is "re-record the correct excerpt" or "correct the cited scenario reference" — not "delete the offending observation" or "weaken the AVL outcome." The behavioural-validation outcomes ARE the closure-time evidence; tampering with them after Phase 7 close breaks the spec's audit chain.

### Boundary 2 — wp-component-editor brand subject artefacts are real published work

Existing artefacts under `.context/brand/subjects/wp-component-editor/` (session artefacts, syntheses, the foundation-impact report, the check note, the synthesise-system bundle's nine files) are real brand work that the spec produced as a real deliverable, not test fixtures.

Review-fix MUST NOT edit them except to correct provable factual errors in YAML appendix metadata (e.g., a malformed `logic-treatment-tags` entry, a missing `provenance-citations` key). Reauthoring substantive prose, regenerating bundle files for cosmetic reasons, or "improving" the existing brand work is out of scope at closure. If a substantive prose issue surfaces, the response is to flag it as a v2 spec concern, not to rewrite it inline.

### Boundary 3 — Architectural concerns escalate, do not execute inline

If a holistic-analysis finding under End-to-End Data Flow, Cross-Phase Consistency, Component Boundary Analysis, or Completeness surfaces an architectural concern — for example, the brand-framework runner's no-category-conditional-branching discipline shows strain at System category density, or the dual-format synthesis (markdown sources + HTML bundle) produces incompatible AI consumption shapes, or `foundation-impact`'s scoped-to-cited-sections granularity needs a different shape — DO NOT author a v2-scale architectural fix inline.

The spec.md Review Triggers section names these as v2 concerns explicitly: DTCG token format evolution, llms.txt convention convergence, new AI design-system consumption patterns maturing, cross-subject template-reuse stress-test from first client engagement. A closure-time finding that pressures one of these triggers belongs in a follow-up spec — not in this review-fix.

The escalation discipline: surface the finding, name the v2 concern it touches, recommend the human pause closure to consider whether a v2 spec is warranted, and explicitly do not execute a fix inline. Mark the finding as Critical-escalated rather than attempting remediation.

## Likely In-Scope Remediation Paths

Under Boundaries 1–3, the following remediation paths are in scope:

- **Portability-residue fixes in `.frameworks/brand/`** (Appendix D findings): scrub any `wp-component-editor` identifier or `TODO/FIXME/XXX` marker from the portable framework prose. These are pure prose / identifier edits that do not touch Phase 7 evidence, brand subject artefacts, or architecture.
- **Dual-write sweep gap fixes** (Appendix A findings): copy the missing per-task `tasks/bcf-{N}-review/handoffs/review-result-1.md` to the canonical `reviews/phase-{N}-review.md` path.
- **Brand-subject YAML appendix metadata corrections** (Appendix B.1 findings): targeted YAML edits on session artefacts to bring the six-key schema into parity. Boundary 2 permits these as YAML metadata corrections.
- **Composition-diagram sync** (Section 3 recommendations): update `templates/composition-diagram.md` to reflect any template catalogue refinements approved at Decision 3. The base template's review-fix prose has the worked checklist.
- **Lesson index updates** (Section 2 recommendations): apply weight adjustments / summary rewrites / new lessons approved at Decision 2 to `.context/praxis/lessons/index.yaml` and the corresponding detail files.
- **Process-observation prompt refinements** (Section 1 Process Observations recommendations): targeted edits to specific template files where the cross-phase aggregate evidence justifies a refinement. Limit to prose edits within existing templates; do not author new templates inline unless Decision 3 explicitly approved one.

## How to Work

### Step 1: Present Findings

Present all code findings organised by severity, all lesson recommendations, and all template catalogue recommendations from the review report. For each code finding, show the ID, severity, description, and affected files. For lesson and template recommendations, list each item from the relevant sections.

Group findings by Boundary applicability:
- **In-scope under Boundaries 1–3**: name explicitly which findings are in scope and which Boundary's exception clause applies
- **Out-of-scope per Boundary 1**: Phase 7 validation-evidence / AVL modifications not justified by provable factual error
- **Out-of-scope per Boundary 2**: substantive brand subject artefact rewrites
- **Escalated per Boundary 3**: architectural concerns; recommend pause to consider v2 spec

Ask: "What would you like to fix?"

### Step 2: Get Human Scoping Decisions

Accept scope in any of these forms:

**Code fixes:**
- **"Fix all"** means every IN-SCOPE finding at every severity level (Critical, High, Medium, Low). Boundary 1, 2, and 3 exclusions still apply — "fix all" cannot override the Boundaries. State explicitly which findings the Boundaries excluded and why.
- **Specific finding IDs**: "Fix H1 and M2"
- **Exclusions**: "Fix all except L3"
- **Severity-scoped**: "Fix the high and medium issues"

**Lesson changes**: apply all / specific / skip per the base template

**Template catalogue updates**: apply all / specific / skip per the base template

Record the human's decisions as the work scope.

### Step 3: Assess Complexity

Default assessment for full-spec closure-time review-fix:

- **Inline fix** is the default. Most likely scoped findings are portability-residue scrubs, YAML metadata corrections, lesson index edits, composition-diagram sync, and small prompt refinements. All are inline-executable.
- **Task creation** is unlikely at closure. If a finding warrants task creation, the more honest response is usually to escalate per Boundary 3 — the closure-time pipeline does not have a phase-loop to absorb a new implementation task without re-opening the spec.
- **Sub-phase creation** is highly unlikely at closure. If a sub-phase is warranted, escalate per Boundary 3 — a v2 follow-up spec is more appropriate than a closure-time sub-phase.

Present the assessment for the human to confirm or override.

### Step 4: Execute (Inline Path)

Follow the inline-execution path from the base template. For each finding:

1. Read the affected files
2. Make the targeted fix that addresses the finding
3. Fixes REPLACE the problematic code, not add workarounds alongside it. When the review identifies a pattern violation or stale reference, replace it with the correct approach.

Apply template catalogue changes and the composition-diagram sync per the base template's checklist. Apply lesson index changes (weight adjustments, summary rewrites, new lessons, deprecations) per the base template's two-step pattern (write detail file first, then edit index).

### Validation

Run validation commands from `.context/praxis/config/commands.json` if any modified files are runtime code or have test coverage. For closure-time review-fix, the scoped findings are almost always markdown / YAML edits with no automated test coverage; record "N/A — markdown/YAML only" if so.

If any runtime tests, type-checks, or lints fail (even pre-existing failures), fix them per the `test-failures-never-out-of-scope` discipline.

### Progress Documentation

Record a progress session documenting what was fixed, which findings were addressed under which Boundary exceptions, and the validation outcome. Use `type: review-fix` for the progress session entry.

### Recommend Re-Review

After fixes are complete, recommend whether a re-review is needed. For closure-time review-fix:

- If only portability scrubs / lesson updates / template sync ran → no re-review needed; proceed to documentation step
- If YAML schema corrections on brand subject artefacts ran → recommend a spot-check re-read of Appendix B.1 results to confirm parity
- If anything escalated under Boundary 3 → recommend pausing closure to consider whether a v2 spec is warranted before bcf-final runs

## Output Format

The handoff artefact is the set of edits plus a progress session file at `.context/praxis/specs/brand-creation-framework/progress/session-{NNN}.md`:

```markdown
# Review Fix: Full-spec close

## Findings Addressed
| Finding | Severity | Status | Boundary | Notes |
|---------|----------|--------|----------|-------|
| H1: description | High | Fixed | in-scope | what was changed |
| ... | ... | ... | ... | ... |

## Deferred / Out-of-Scope Findings
| Finding | Severity | Reason | Boundary |
|---------|----------|--------|----------|
| ... | ... | ... | ... |

## Escalated Findings (Boundary 3)
| Finding | Severity | v2 Concern | Recommendation |
|---------|----------|------------|----------------|
| ... | ... | ... | ... |

## Lesson Changes Applied
- [list of lesson index changes made]

## Template Catalogue Changes Applied
- [list of pattern additions, modifications, or deprecations made]
- Composition diagram sync: [how composition-diagram.md was updated, or "reviewed, no changes needed" with reasoning]

## Validation
[type-check, lint, test results, or "N/A — markdown/YAML only"]

## Re-Review Recommendation
[No re-review needed / Re-review recommended / Escalation pause recommended]
```

After writing the handoff, write a brief process reflection to `.context/praxis/specs/brand-creation-framework/tasks/bcf-review-full/handoffs/process-reflection-review-fix.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction encountered while applying the Boundary classifications and the closure-time inline-vs-escalate decisions.
