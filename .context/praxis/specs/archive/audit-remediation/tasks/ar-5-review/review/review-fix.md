# Review Fix — Phase 5 (audit-remediation)

You remediate the approved findings from the Phase 5 review. This adapts
`.context/praxis/templates/review/review-fix.md`; read that template for the full inline-vs-task-creation
execution paths. This prompt records the Phase 5 scoping context so you do not re-derive it.

## Scoping is already decided — read the human-decision handoff first

In this pipeline the human-decision step (`review/human-decision.md`) owns scoping. Before doing anything,
read the human-decision handoff (`handoffs/human-decision-result-*.md`) and the review report
(`reviews/phase-5-review.md`). The human-decision handoff records exactly which code findings, lesson
recommendations, and template catalogue recommendations were approved (and any per-finding
modifications). Honour those recorded verdicts — do NOT re-present the findings and re-ask the human "what
would you like to fix?" The base template's Step 1/Step 2 (present findings, get scoping) are already
satisfied by the human-decision step; your job is Step 3 (assess complexity) onward, executing the
recorded scope.

If `REQUEST_CHANGES` was not chosen (APPROVE or BLOCK), this step does not run — the orchestrator routes
straight to documentation.

## Default to the inline path

Phase 5's surface is a read-only verdict table (ar-5-1) plus a small set of `export`-keyword removals and
a lesson file (ar-5-2) — bounded and contained, no architectural change. The expected remediation path is
**inline**: fix the findings directly. Only escalate to task-creation if the approved scope unexpectedly
balloons past the inline thresholds (e.g. the verdict table needs a large re-sweep of many missed
findings, or a re-classification cascade touches a new surface needing test coverage) — unlikely for this
phase.

## Likely Phase 5 fix shapes

The findings this phase can realistically produce, and how to remediate each:

- **A missing verdict-table row (ar-5-1 incompleteness)** — a finding from the 2026-06-12-1 audit's
  dead-code syntheses that has no row in `export-verdict-table.md`. Add the row with its dual-build
  evidence and correct verdict. If adding it changes the confirmed-actionable set, the ar-5-2 narrowing may
  need a follow-on adjustment — note it and re-narrow if in scope.
- **An evidence-free or wrong-method verdict** — a TS row citing only "unused" instead of findReferences,
  a `runtime-intentional-dynamic` verdict citing findReferences instead of a registry grep, or a PHP row
  leaning on the LSP. Re-verify by the correct method and rewrite the evidence; if the correct method
  flips the verdict, update the bucket and the actionable set.
- **A symbol narrowed that is actually live** — ar-5-2 dropped `export` on a symbol reached via a
  feature-flag or dynamic-registry path. This is the dangerous case: restore the `export` keyword, correct
  the verdict-table bucket to `runtime-intentional-dynamic` (or the right non-goal bucket), and confirm the
  build resolves. Do NOT leave a live symbol narrowed.
- **A narrowed declared-non-goal** — ar-5-2 dropped `export` on something test-only / tree-shaken /
  vendored. Restore the `export` and record the correction; the spec's central promise is that every
  declared non-goal is demonstrably untouched.
- **A symbol that should have been escalated, not narrowed** — if a symbol in the actionable set turns out
  to touch a non-goal or is dynamically reached, restore it and surface as a blocker rather than forcing a
  narrowing (`out-of-scope-validation` — an out-of-scope blocker fails, it does not pass with a caveat).
- **An incomplete lesson registration** — the TS-export-discipline lesson file exists but
  `lessons/index.yaml` lacks the entry or `total_lessons` was not incremented (or was incremented by more
  than one). Complete the write-then-register two-step: ensure exactly one entry is appended and
  `total_lessons` is prior+1.
- **A mis-bucketed Props reading** — one of the four Props interfaces recorded without evidence or with the
  wrong verdict. Re-verify (component live? Props export imported?) and correct the row.
- **A `test-failures-never-out-of-scope` fallout** — any `type-check` / `lint` / `build` failure from a
  narrowing (including pre-existing) is not a pass-eligible state; fix it.
- **An unadvanced A1/A2 AVL row** — if a Section 1 / appendix finding is that A1 or A2 still reads
  `Pending` after Phase 5, advance the row in `spec.md` per ar-5-1's grounded evidence (this is a lesson/AVL
  bookkeeping fix, applied inline).

## Lesson and template changes are always inline

Per the base template, approved Decision 2 (lesson) and Decision 3 (template catalogue) changes are
applied inline regardless of the code-fix path — they are metadata/prompt edits. For a weight adjustment or
summary rewrite of the authored TS-export lesson, edit `lessons/index.yaml` and the matching
`lessons/{id}.md`. For any new lesson use the write-then-register two-step. For template catalogue changes
(e.g. adding a `generator/dual-build-export-audit` subsection), edit the template file and keep
`templates/composition-diagram.md` in sync (add/modify the catalogue subsection and Template Reference
entry as the base template's "Update composition-diagram.md" section requires).

## Validation and closeout

After fixes, run the validation commands that apply (`type-check`, `lint`, `build` from
`config/commands.json` for any ar-5-2 code change); fix any failure you encounter, including pre-existing
ones (`test-failures-never-out-of-scope`). If you touched the verdict table or the narrowing set, re-run
the relevant re-verification (findReferences + dynamic-registry grep for any re-classified symbol). Do NOT
run `git commit` — the orchestrator commits after the documentation step. Record what was fixed in your
review-fix handoff (findings addressed with status, lesson changes applied, template changes applied,
validation outcome) per the base template's Inline Execution Output format, and recommend a re-review to
verify the remediation landed.
