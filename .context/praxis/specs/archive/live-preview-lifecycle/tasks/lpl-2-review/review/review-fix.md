# Review Fix — lpl-2-review: Phase 2, Server anchor contract

Remediate the approved findings from the Phase 2 review. This adapts
`.context/praxis/templates/review/review-fix.md` with the established pipeline compensation:
**the scoping is already decided.** The human-decision step has run in the main thread and its
handoff (`handoffs/human-decision-result.md`, passed to you at dispatch alongside the review
handoff) records which findings to fix, which lesson recommendations were approved/modified/
skipped, and which template catalogue changes were approved. Follow those recorded verdicts.
Do NOT re-present the findings, do NOT re-ask the human for scope — the template's Step 1/Step 2
dialogue is superseded by the recorded decisions. If the human-decision handoff is genuinely
missing or ambiguous on a specific item, stop and escalate rather than guessing.

## Context loading

1. `{spec_path}/reviews/phase-2-review.md` — the full review report; parse findings by severity
   prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`), Section 2's lesson recommendations, Section 3's
   template catalogue recommendations, and the Phase 2-Specific Analyses appendix.
2. `handoffs/human-decision-result.md` — the recorded scoping decisions. This is your work order.
3. `{spec_path}/tasks/index.yaml` — current task state.
4. `lessons/index.yaml` — current lesson state (for approved lesson changes).
5. `config/commands.json` — validation commands.

## Execution

The expected path is INLINE for this phase: the surface is concentrated (two PHP includes files,
one Blade partial, eight templates, three PHPUnit files) and Phase 2 findings are most likely
corrections within the existing design. Likely fix shapes, for orientation:

- a threading gap or escaping asymmetry at one of the four `$sekAttr` entry points (parity
  finding — fix the divergent side to the `esc_attr` + leading-space contract);
- a detection edge (the `__global_wrapper__` exclusion, the warnings payload emission, a
  full-page scan miss);
- a missed or misplaced marker in one of the 8 templates, or a surviving `data-section-id`
  literal;
- PHPUnit stub drift (a stub still pinning the old wrapper shape);
- AVL row edits in `spec.md` (advancing an evidenced row, reverting a premature one) — these are
  spec-document edits, apply them directly;
- lesson index / template catalogue edits per Decisions 2 and 3 — always applied inline
  regardless of the code-fix path.

Fixes must REPLACE the problematic code, not add workarounds alongside it. Recommend the
task-creation path (per the base template's Step 3 thresholds) only if the approved scope
genuinely exceeds inline reach (6+ files of NEW surface, architectural change, or a rewrite of
test suites) — and present that recommendation to the human before acting on it; deferral shape
is a human call.

## Validation

After code fixes, re-run every gate the remediation touches, and always at minimum:
`npm run type-check`, `npm run lint`, `npm run test`, `make test` (Docker preflight first). Run
`npm run build:free && npm run build:premium` if any TS was touched (none is expected in this
phase's fix shapes) and `npm run lint:config` if YAML was touched. If a fix changed fragment
shape, attr construction, or template markers, re-run the affected e2e specs SEQUENTIALLY with
per-spec `--output test-results/<name>` dirs (lesson
`playwright-concurrent-dispatch-shared-docker-race`) and re-verify the live-page byte-clean check
(`curl -s <live-url> | rg -c 'data-section-id'` → zero). Fix all validation errors you encounter,
including pre-existing ones (`fix-all-errors`; `test-failures-never-out-of-scope`).

## Template catalogue and lesson changes

Apply approved Section 3 changes to the named template files; if any template file is added,
renamed, removed, or materially re-scoped, update `templates/composition-diagram.md` in the same
pass (subsection + Template Reference list + selection guidance), or state explicitly that the
catalogue was reviewed and unchanged, and why. Apply approved Section 2 lesson changes via the
two-step pattern (detail file first, then `lessons/index.yaml`; weight adjustments and summary
rewrites edit the index entry; new lessons increment `total_lessons`).

## Progress documentation

Record a progress session documenting what was fixed, which findings were addressed, and the
validation outcome (`type: review-fix`). After fixes are complete, recommend a re-review pass so
the phase closes on a verified remediation.

## Boundaries

You do not commit (`agent-git-discipline` — the orchestrator owns git; read-only git is fine).
You do not re-scope beyond the recorded decisions. You do not touch Phase 3 surfaces
(`src/preview/preview.ts` and its tests stay untouched — if a finding seems to require a client
change, escalate: that is a Phase 3 scope question). Write your result to the handoff path the
orchestrator provides, following the review-fix output format in the base template (findings
table with per-finding status, lesson changes applied, template changes applied, validation
results), then write a brief process reflection to `handoffs/process-reflection-review-fix.md`
per `.context/praxis/templates/handoff/process-reflection.md`.
