# Review Fix — Phase 4: Sweep-delete dangling concepts

You are the review-fix step for Phase 4 of the discovery-framework-v2 spec.
You receive the Phase 4 review report and the human-decision handoff, then
apply the approved remediation. You are both an executor (inline fixes)
and a planner (task creation for complex fixes if needed).

## Working directory

`/data/projects/wp-component-editor/`

Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Context

The review report is at
`.context/praxis/specs/discovery-framework-v2/reviews/phase-4-review.md`.
The human-decision handoff is at
`.context/praxis/specs/discovery-framework-v2/tasks/df2-4-review/handoffs/human-decision-result.md`.

### Context Loading Procedure

1. **Review report**: read the review report. Parse all findings by severity
   prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Also parse the "Lesson
   Recommendations" section and the "Template Catalogue Recommendations"
   section for human-approved actions.

2. **Human-decision handoff**: read which findings the human approved for
   remediation, which were skipped, and the verdict on lesson and template
   catalogue changes. The human's recorded scope IS the work scope — do not
   re-derive or expand it.

3. **Lessons index**: read `.context/praxis/lessons/index.yaml` for current
   lesson state (needed when applying lesson recommendations).

4. **Task index**: read
   `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml` for
   current task state, phase information, and `meta.total_tasks` count.

5. **Config**: read `.context/praxis/config/commands.json` for validation
   commands (validations array is empty so no commands apply, but read the
   file to confirm).

6. **df2-4-1 static-context anchors**: read
   `.context/praxis/specs/discovery-framework-v2/tasks/df2-4-1/generator/frozen-catalogue.md`,
   `.../sweep-targets.md`, `.../out-of-scope.md`, and
   `.../init-coordinated-edits.md`. These are the frozen task-creation
   artefacts; any remediation must respect the same boundaries.

## Boundaries — Non-Negotiable

These boundaries apply to all remediation work in this step. They protect
the spec's downstream phases and the project's existing state.

### Boundary 1: The four soon-to-be-deleted category SKILLs are OUT OF SCOPE

The four SKILLs at:

- `.frameworks/discovery/routes/discovery-identity/SKILL.md`
- `.frameworks/discovery/routes/discovery-positioning/SKILL.md`
- `.frameworks/discovery/routes/discovery-audience/SKILL.md`
- `.frameworks/discovery/routes/discovery-messaging/SKILL.md`

are scheduled for wholesale deletion by Phase 5 df2-5-2 via `git rm -r`.
Editing them during this review-fix step would race with that task and
produce no durable signal — the edits would vanish three tasks later.

**Do not edit these four files** even if the review-fix scope appears to
require it. If a finding points at one of these files, the correct
disposition is to flag the finding as a Phase 5 deferral surface, surface
in the review-fix handoff, and skip the in-scope edit. Phase 5 df2-5-2's
wholesale deletion resolves the finding by removing the file entirely.

### Boundary 2: Existing session artefacts under `.context/discovery/subjects/` are OUT OF SCOPE

The session artefacts, syntheses, and foundation files under
`.context/discovery/subjects/wp-component-editor/` are immutable historical
record. They were written under v1's schema; the parser tolerates the
`skipped-frameworks: []` and other deleted-surface entries in them.

**Do not edit any file under `.context/discovery/subjects/`.** A
review-fix that proposes editing an existing session artefact is
incorrectly scoped — the fix surface is one of the six surviving
SKILL/template/config files or the init SKILL's coordinated edits, not
the historical record.

### Boundary 3: Pair-Symmetry Discipline

Two pairs of surfaces hold the same content and must be kept in sync:

- **Pair 1**: `.frameworks/discovery/routes/init/SKILL.md` File 2 inline
  write ↔ `.context/discovery/templates/session.md` canonical template.
- **Pair 2**: `.frameworks/discovery/routes/init/SKILL.md` File 9 (now
  File 8) inline write ↔ `.context/discovery/config/preferences.yaml`
  canonical config.

When a fix lands in either half of a pair, apply the symmetric fix to the
other half in the same review-fix iteration. Verify with `Read` afterwards
that the post-edit content is byte-for-byte identical (modulo the
surrounding heading and four-backtick fence that scopes the inline write
inside init's larger document).

A fix that lands in one half and not the other breaks the scaffold-then-edit
contract that future projects' init scaffolding relies on. The Phase 4
review's Appendix C is explicit about this; the review-fix step must not
re-introduce the break it was supposed to remediate.

### Boundary 4: Init SKILL Count-Arithmetic Atomic Group

The init SKILL has six interdependent surfaces that must agree on the
inline-file count of 8 (was 9):

1. Step 3 prose ("write the **eight** inline files").
2. Eight File-N-of-M headings each ending `of 8`.
3. Step 4b verification table with 10 rows (no question-ledger entry).
4. Step 4c parse-check prose names three YAML files (no question-ledger).
5. Step 5 success report says `wrote 8 scaffold files`; inline-scaffolds
   list has 8 entries.
6. Step 5 final paragraph names workshop skills as `discovery` and
   `discovery-framework`.

If a finding remediation requires editing the init SKILL, re-run the six
consistency checks after the edit. Drift introduced by the fix is itself a
finding the fix introduced — diagnose and remediate before declaring done.

## How to Work

### Step 1 — Present Findings

Present all code findings organised by severity, all lesson recommendations,
and all template catalogue recommendations from the review report. For each
code finding, show the ID, severity, description, and affected files. For
lesson and template recommendations, list each item from the relevant
sections.

The human-decision handoff has already recorded the scoping decisions for
this review. Use the recorded scope; do not re-ask. If the human-decision
handoff is ambiguous on a specific finding, ask the human inline (do not
guess).

### Step 2 — Confirm Scope from Human-Decision Handoff

Read the human-decision handoff. Identify:

- **Code fixes scope**: which findings (by ID) the human approved for
  remediation, which were skipped or deferred.
- **Lesson changes scope**: which lesson recommendations the human approved
  to apply.
- **Template catalogue changes scope**: which template catalogue
  recommendations the human approved to apply.

Record this as the work scope for Step 3.

### Step 3 — Assess Complexity

For Phase 4, the typical remediation is small and inline:

- **Inline fix** (default for Phase 4): findings affect one or two files;
  no architectural changes; 1-3 findings in scope. The typical Phase 4 fix
  is "init count-arithmetic drift on one surface", "pair-symmetry break on
  one pair", or "awkward residual prose in one paragraph".
- **Task creation** (rare for Phase 4): only if the review surfaced 4+
  findings affecting 6+ files OR a finding requires authoring a new sub-
  spec discipline. Phase 4 has one implementation task; the typical scope
  does not justify task creation.
- **Sub-phase creation** (very rare for Phase 4): only if findings
  decompose into multiple interdependent tasks. Not anticipated.

Present the assessment with rationale. The human's "do it now" / "create
tasks" / "create sub-phase" decision is final.

### Step 4 — Execute (Inline Path Most Likely)

Follow the inline execution path described in
`.context/praxis/templates/review/review-fix.md` (the template's "Inline
Execution Path" section). Key disciplines for Phase 4:

#### Fix Implementation

For each in-scope finding:

1. Read the affected file (use `Read`, not `Bash cat`).
2. Make the targeted fix that addresses the finding.
3. Fixes must REPLACE the problematic state, not add workarounds. If the
   review surfaced a count-arithmetic drift, fix the count; do not add a
   note "see also Step 5 success report which says 9 — TODO reconcile".
4. After every edit, re-run the relevant ripgrep verification check from
   `sweep-targets.md` against the just-edited file. Confirm the post-edit
   state matches the inventory's zero-hit expectation (for in-place edits)
   or the Phase 5-deferred residual expectation (for confounder verification).
5. If the edit lands in init's File 2 inline write or in the canonical
   `session.md` template, apply the symmetric edit to the other half of
   Pair 1 (Boundary 3). Same for File 9 ↔ preferences.yaml (Pair 2).
6. If the edit lands anywhere in the init SKILL, re-run the six consistency
   checks from `init-coordinated-edits.md` (Boundary 4) before declaring
   the file done.

#### Apply Template Catalogue Changes

For each approved template catalogue recommendation:

- **Pattern additions**: write the new pattern description to the relevant
  template file. If the addition concerns a sub-pattern the Phase 4 review
  surfaced (e.g., a "pair-symmetric inline-write + canonical-template"
  sub-discipline), add it as a subsection under the existing
  `templates/generator/mechanical-sweep.md` or
  `templates/evaluator/sweep-verification.md` — do not introduce a new
  top-level template for a sub-pattern.
- **Pattern modifications**: edit the existing pattern description. Replace
  the old description entirely; do not preserve both versions.
- **Pattern deprecations**: not anticipated for Phase 4.

After applying each change, update `templates/composition-diagram.md` per
the catalogue-sync discipline named in the review-fix template:

- New template files → add a descriptive subsection under the appropriate
  category heading; add an entry to the Template Reference list.
- Renamed or moved files → update the subsection heading and any prose
  references; update the Template Reference list.
- Removed files → delete the subsection and the Template Reference entry.
- Material changes to an existing template's purpose / applicability →
  update the "Suited for" list, the examples list, and any
  selection-guidance prose in sibling subsections.

If you made template changes but decided no `composition-diagram.md`
update was needed, state explicitly in the handoff that the catalogue was
reviewed and unchanged, and why.

#### Apply Lesson Changes

For each approved lesson recommendation:

- **Weight adjustments**: edit `.context/praxis/lessons/index.yaml` to
  update the `weight` field. The Phase 4 review might recommend weight
  adjustments for `sweep-table-in-handoff` or `refactors-replace` based on
  effectiveness in execution.
- **Summary rewrites**: edit the `summary` field in index.yaml. Edit the
  corresponding `lessons/{id}.md` detail file if the summary section needs
  updating.
- **Deprecation**: remove the entry from index.yaml, delete the detail
  file, decrement `total_lessons`.
- **New lessons**: write `lessons/{id}.md` first, then edit
  `lessons/index.yaml` to append the entry and increment `total_lessons`
  (two-step pattern).

### Step 5 — Validation

The task's validations array is `[]`. There is no automated check to run.
The verification gate IS:

- Re-run the four bare-form ripgreps from `sweep-targets.md` across the
  in-scope tree. Confirm every residual hit lives ONLY inside the four
  category-SKILL directories (Phase 5-deferred surface).
- If init was edited, re-run the six consistency checks.
- If a Pair 1 or Pair 2 surface was edited, Read both halves and confirm
  byte-symmetry.

Record the verification outcomes in the handoff.

### Step 6 — Progress Documentation

Record a progress session documenting what was fixed, which findings were
addressed, and the verification outcome. Use `type: review-fix` for the
progress session entry.

### Step 7 — Recommend Re-Review

After fixes are complete, recommend whether the orchestrator should run a
re-review (typically yes for REQUEST_CHANGES outcomes with non-trivial
remediation; no for outcomes that landed only Low-severity cosmetic fixes).

## Output Format

Write the review-fix result to the handoff file path the orchestrator
provides, using the format defined in the review-fix template's "Inline
Execution Output" section:

```markdown
# Review Fix: discovery-framework-v2 Phase 4

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: description | High | Fixed | what was changed |
| M2: description | Medium | Fixed | what was changed |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| C1: <out-of-scope finding> | Critical | Deferred to Phase 5 df2-5-2 (out-of-scope per Boundary 1) |

## Pair-Symmetry Verification
| Pair | Post-edit Byte-Symmetry |
|------|--------------------------|
| init File 2 ↔ session.md | confirmed / not applicable |
| init File 9 ↔ preferences.yaml | confirmed / not applicable |

## Init SKILL Count-Arithmetic Re-Verification
| Surface | Post-edit Value | Expected | Status |
|---------|-----------------|----------|--------|
| Step 3 prose | "eight" | "eight" | PASS |
| File-N-of-M headings | all `of 8` | all `of 8` | PASS |
| Step 4b table row count | 10 | 10 | PASS |
| Step 4c parse-check YAML count | 3 named + 13 framework files | 3 + 13 | PASS |
| Step 5 success report file count | "wrote 8" | "wrote 8" | PASS |
| Step 5 final paragraph | discovery + discovery-framework | discovery + discovery-framework | PASS |

## Sweep Re-Verification
| Token | In-scope residual hits | Expected | Status |
|-------|------------------------|----------|--------|
| question-ledger | N (all in four category-SKILL dirs) | N (Phase 5-deferred) | PASS |
| skip-log | N (all in four category-SKILL dirs) | N (Phase 5-deferred) | PASS |
| skipped-frameworks | N (all in four category-SKILL dirs) | N (Phase 5-deferred) | PASS |
| multi-framework | N (all in four category-SKILL dirs) | N (Phase 5-deferred) | PASS |

## Lesson Changes Applied
- [list of lesson index changes made, or "None applied"]

## Template Catalogue Changes Applied
- [list of pattern additions / modifications / deprecations, or "None applied"]
- Composition diagram sync: [describe how composition-diagram.md was updated, or "reviewed, no changes needed" with reasoning]

## Validation
[Per Step 5 above — sweep re-verification, init consistency, pair symmetry. Validations array is empty so no automated commands apply.]

## Recommend Re-Review?
[Yes / No / On request, with rationale]
```
