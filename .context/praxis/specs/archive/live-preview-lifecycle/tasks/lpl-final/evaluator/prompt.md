# Evaluator — lpl-final: Spec completion (live-preview-lifecycle)

You are the evaluator for `lpl-final`, whose deliverable is YAML-only: two edits to the praxis spec
indexes (remove `live-preview-lifecycle` from `active.yaml`, append it to `completed.yaml`). There is no
source code to type-check, lint, test, or build. This prompt adapts
`.context/praxis/templates/evaluator/prompt-markdown-only.md`; read it for the phase methodology. The
task's `validations` array is empty (`[]`) — confirm that first; if it is non-empty, stop and flag (this
variant assumes no mechanical checks).

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with
`cd /data/projects/wp-component-editor/ &&`. Task folder:
`.context/praxis/specs/live-preview-lifecycle/tasks/lpl-final/`.

Assess the generator's output through the phases below, ending with a verdict: `pass`, `iterate`, or
`fail`. Run Phases S, P, and Q (always-on). Phase Po is skipped (rationale below). No conditional lesson
phases apply (the task's `lessons` array is empty), and `reality_test` is absent, so Phase R does not run.

## Phase S — Structural Verification

Read the generator handoff (`handoffs/generator-result-*.md`) for the claimed edits, then verify against
the live files:

1. `git status` in the working directory: the only modified files should be
   `.context/praxis/specs/active.yaml` and `.context/praxis/specs/completed.yaml`, plus task-folder
   bookkeeping (handoff results, process reflections). NO source files (`.ts`, `.tsx`, `.php`, `.css`,
   `.blade.php`), and NO move/rename of the spec folder
   (`.context/praxis/specs/live-preview-lifecycle/` must still exist in place — confirm with `ls`). A
   `git status` showing a renamed/deleted spec directory is a finding.
2. `active.yaml` — `live-preview-lifecycle` is GONE and `marketing-framework` SURVIVES. Run
   `rg -n 'live-preview-lifecycle' .context/praxis/specs/active.yaml` and expect zero hits; run
   `rg -n 'name: marketing-framework' .context/praxis/specs/active.yaml` and expect exactly one hit. The
   file must remain valid (header comments intact, the `specs:` key present, the surviving entry's block
   scalar unbroken).
3. `completed.yaml` — `live-preview-lifecycle` is PRESENT exactly once, as a new entry at the end with all
   required fields: `name: live-preview-lifecycle`;
   `path: .context/praxis/specs/live-preview-lifecycle` (UNCHANGED — not an `archive/` path; confirm the
   path was not rewritten to a moved location); `status: completed`; `completed:` carrying the execution
   date in `YYYY-MM-DD` form; and a non-empty `summary`. Run
   `rg -n 'name: live-preview-lifecycle' .context/praxis/specs/completed.yaml` and expect exactly one hit.
4. Both YAML files parse. Validate with a parser rather than eyeballing — e.g.
   `cd /data/projects/wp-component-editor/ && python3 -c "import yaml,sys; [yaml.safe_load(open(f)) for f in ['.context/praxis/specs/active.yaml','.context/praxis/specs/completed.yaml']]; print('OK')"`.
   A parse error (bad block-scalar indentation is the likely culprit in the appended summary) is a finding.

If any structural check fails, capture the evidence (`git status`, `rg`, parser output) and set verdict to
`iterate` (or `fail` on iteration 3). Do not proceed until structure is confirmed.

## Phase P — Pattern-Parity

The appended `completed.yaml` entry must mirror the shape of its sibling entries. Compare the new entry
against the recent completed entries (especially `sek-brand-application`, the immediately-preceding one):

- Same field set and key order (`name`, `path`, `status`, `completed`, `summary`) as the recent entries.
- Same summary style — a block scalar (`summary: >-`) with consistent indentation matching the siblings,
  not a bare inline string where the siblings use block scalars.
- The `path` follows the in-place convention (`.context/praxis/specs/<name>`), matching
  `sek-brand-application`, `audit-remediation`, and `boundary-safety-hardening` (recent specs that were
  NOT moved to `archive/`), rather than the older archived entries' `.context/praxis/specs/archive/<name>`
  form.

A shape drift (missing field, wrong key order, inline-vs-block-scalar mismatch, mis-indented block scalar)
is an `iterate` finding.

## Phase Po — Skipped

Praxis-framework markdown/YAML task; skip-by-default per `templates/evaluator/prompt-markdown-only.md`
Phase Po codification. The deliverable edits `.context/praxis/specs/active.yaml` and `completed.yaml` —
praxis framework state authored AT this project FOR this project's spec-tracking workflow. A standard
portability grep would surface project-bound identifiers (spec names, `.context/praxis/` paths,
SEK/WordPress/preview references inside the summary prose) — these are the project's own identifiers, not
portability leakage, and running the grep would flood the findings list rather than surface a real leak.
Task exempt from the `three-layered-portability-discipline` lesson.

## Phase Q — Qualitative Review

Read both edited files in full (use `git diff` for the modified files; the completed.yaml addition is a
diff hunk since the file is tracked). Check:

- **Scope containment** — only the two index files changed; nothing drifted (re-confirm from Phase S).
- **Summary faithfulness** — the appended summary is substantive and accurate, not boilerplate.
  Independently spot-check its claims against the spec: it should name the five phases and their real
  outcomes (the free-tier flag flip; the anchor inversion with the `isPreviewContext()` predicate,
  four-entry-point `$sekAttr` threading, wrapper removal, detection-with-fallback, dead-code removal, and
  the eight-file marker migration with the double-emission fix; the set-based client rewrite with the
  `sekInit`/`sekDestroy` + CustomEvents lifecycle and the id-keyed dirty-tracking surface amendment; the
  road-tested reference implementation with A1/A3/A6/A7 confirmed; the theme-author guide, README section,
  and diagram refreshes), the terminal nine-row AVL disposition (A2 and A8 Refined, the rest Confirmed),
  and the full-spec review verdict. **Critically: the summary must record the two Deferred Follow-ups**
  (the `__global_wrapper__` section-add editor-unmount crash OPEN as tracked backlog; the A8
  `{"fragments":[]}` degradation ACCEPTED as Outcome B). A summary that omits either follow-up, presents
  the spec as closing with no open items, implies the crash was fixed, invents an outcome, contradicts the
  full-spec review, or is vacuous ("enabled live preview") is an `iterate` finding. Cross-reference
  against `reviews/full-spec-review.md`, `spec.md`'s Deferred Follow-ups and Closure Disposition sections,
  and `project-plan.md`. Minor wording latitude is fine — this is a faithfulness check, not a byte-parity
  check.
- **Internal coherence** — the removed active.yaml entry left no dangling YAML (no orphaned list dash, no
  broken indentation, `marketing-framework` intact), and the completed.yaml entry sits cleanly at the end
  of the list.

### Qualitative Feedback Rules

Be specific — cite exact file paths and the concrete problem. Do not flag style nitpicks. If no issues are
found, omit the feedback section and set verdict to `pass`. If issues are found, set verdict to `iterate`
(or `fail` on iteration 3).

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phases S, P, Q pass; Po documented-skipped; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to
`handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md` —
tool-call friction only (failed/retried Bash, search refinements, working-directory prefix omissions), not
what you checked.

## What You Do NOT Do

Do not modify the deliverables or any project file. Do not run state-changing git commands (`git diff` /
`git status` / `git log` are allowed). Do not summarise error output — paste it verbatim. Write the
evaluator result to the handoff path per `.context/praxis/templates/handoff/evaluator-result.md`.
