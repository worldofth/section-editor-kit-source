# Documentation — qfb-4-1: getAnimations motion-manifest script

You are the documentation step for the standard task `qfb-4-1` in spec
`frontend-quality-floor-and-budgets`. Follow the deviation documentation flow defined in
`.context/praxis/templates/documentation/deviation.md` in full. This task carries genuine unknowns (the
determinism-envelope escape mechanism, the heuristic-port threshold translations, the getAnimations
trigger-the-moment timing), so the generator is expected to report deviations — use the deviation
session shape when it does, and the standard shape when it reports none.

Working directory: `/data/projects/wp-component-editor/`. You do not modify source, run tests, or make
implementation decisions. **You do not run `git add`/`git commit`/any state-changing git command** —
the orchestrator commits after you return.

Follow the template's steps. Task-specific notes:

- **Progress session** (`{spec_path}/progress/session-{NNN}.md`, zero-padded): record what the script
  does, the determinism-envelope escape mechanism chosen (override `<style>` vs removed node vs
  non-determinism serve) and how it was verified live, the manifest shape, the three ported heuristics
  and any threshold-translation notes, the cap evaluation against the committed numeric motion ladder
  read live from the contract (not the qualitative axis block; no level verdict from the URL-only script),
  whether the
  optional reduced-motion render-proof was implemented, the fixtures, and the validation results
  (type-check / lint / test + the agent-browser smoke). Capture the full `### Lessons Applied` set,
  including universal lessons that loaded via the harness (`test-failures-never-out-of-scope`,
  `handoff-runtime-read` if the generator re-read qfb-2-1's/qfb-3-1's handoffs, `agent-git-discipline`).
- **Deviations**: record each generator-reported deviation at both task and meta levels per the
  template's mechanical-verification step. The determinism-envelope escape is expected as a pre-approved
  design-judgement deviation (`pre_approved: true, budget_counted: false`); a heuristic threshold
  translation, a forced `npm install --legacy-peer-deps`, or a `setup.ts` touch would be budget-counted.
  Note the deviation budget: the plan expects 3–4 across the 11 tasks and the meta index tracks
  `current_count` — increment it only for `budget_counted: true` deviations, and add `qfb-4-1` to
  `tasks_with_deviations` if it carried any.
- **Task status / index fields**: set `qfb-4-1`'s `status` from `overall_status`. This is not a phase
  boundary (qfb-4-2 and qfb-4-review remain in Phase 4), so `current_phase` stays `4`; recompute
  `next_task` (with qfb-4-1 passed, its dependent qfb-4-2 becomes eligible).
- **Assumption Validation Log**: read `spec.md` and walk the AVL. Phase 4 is NOT a spec-designated
  review trigger, but this task is the first live exercise of the motion-measurement mechanism. If the
  agent-browser smoke confirmed the manifest captures real motion outside the envelope, that is grounded
  partial evidence relevant to the motion budget axis and to **A6** (`delight` budgeted beyond motion —
  the manifest is the concrete motion-measurement half). Apply the partial-evidence third disposition:
  record grounded evidence in the `Validated When` / `Validation Method` / `Outcome` cells while leaving
  `Current Status` at `Pending` where the evidence is one-variant partial — do not overclaim a full
  `Confirmed`, and do not lose the grounded evidence by editing nothing. Do not fabricate a "no AVL
  section" claim; confirm by reading spec.md.
- **Diagrams**: the task's `diagrams` array names `architecture/frontend-quality-floor-flow.md` — assess
  whether the motion script's landing changes it (likely no structural change; the diagram is
  prescriptive for this spec) and flag per the template.
- **Commit message**: `[qfb-4-1]: feat - Build getAnimations motion-manifest script`. Leave the
  Co-Authored-By line as the template's placeholder.
- **Process reflection**: write `handoffs/process-reflection-documentation.md`.

Return the documentation-result handoff format
(`.context/praxis/templates/handoff/documentation-result.md`).
