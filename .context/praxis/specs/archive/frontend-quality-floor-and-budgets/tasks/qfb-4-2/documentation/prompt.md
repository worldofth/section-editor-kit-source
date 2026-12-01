# Documentation — qfb-4-2: wire the motion pass into the route outside the determinism envelope

You are the documentation step for the standard task `qfb-4-2` in spec
`frontend-quality-floor-and-budgets`. Follow the deviation documentation flow defined in
`.context/praxis/templates/documentation/deviation.md` in full. The generator autonomously switches to
the deviation session shape if it reported a deviation; use the standard shape if it reported none.

Working directory: `/data/projects/wp-component-editor/`. You do not modify source, run tests, or make
implementation decisions. **You do not run `git add`/`git commit`/any state-changing git command** — the
orchestrator commits after you return.

Follow the template's steps. Task-specific notes:

- **Progress session** (`{spec_path}/progress/session-{NNN}.md`, zero-padded): record what was wired
  into the route (the outside-the-envelope motion pass, segregated from the byte-identical screenshot
  gate; the per-variant `scripts/design-motion.mjs` invocation; the motion-cap evaluation against the
  live `design-contract.md` motion axis; surfaced-before-judgement, sharpens-not-gates), the
  behavioural-validation outcome and the live agent-browser road-test result (including the non-empty
  `animations` inventory that proves the pass ran outside the envelope), and the no-source-regression
  `npm run test` confirmation. Capture the full `### Lessons Applied` set including universals loaded via
  the harness (`conversational-skill-validation-discipline`, `handoff-runtime-read` — the generator
  re-read qfb-4-1's handoff to match the script contract — `spec-assumption-verification`,
  `test-failures-never-out-of-scope`, `agent-git-discipline`).
- **Task status / index fields**: set `qfb-4-2`'s `status`. This is NOT a phase boundary (qfb-4-review
  remains); `current_phase` stays `4`; recompute `next_task` (with qfb-4-1 and qfb-4-2 passed, the
  phase's remaining pending task with satisfied dependencies is `qfb-4-review`).
- **Assumption Validation Log**: read `spec.md` and walk the AVL. This task exercises the
  motion-measurement mechanism a second time, now at the route seam. Phase 4 is NOT a spec-designated
  review trigger, but if the road-test surfaced grounded evidence bearing on the motion budget axis or on
  **A6** (`delight` beyond motion — the manifest is the concrete motion half), apply the partial-evidence
  third disposition: record the grounded evidence in the `Validated When` / `Validation Method` /
  `Outcome` cells while leaving `Current Status` at `Pending` where the evidence is one-variant partial.
  The certifying close is not this phase's job. Do not fabricate a "no AVL section" claim; confirm by
  reading spec.md.
- **Diagrams**: the task's `diagrams` array names `architecture/frontend-quality-floor-flow.md` and
  `architecture/frontend-framework-flow.md`. Assess whether wiring the motion pass into the route changes
  either (the quality-floor flow is prescriptive for this spec; the framework flow depicts the design
  route at a high level — likely no edit, but assess and flag per the template).
- **Commit message**: `[qfb-4-2]: feat - Wire motion pass into design route outside determinism envelope`.
  Leave the Co-Authored-By line as the template's placeholder. Keep the first line under 72 characters.
- **Process reflection**: write `handoffs/process-reflection-documentation.md`.

Return the documentation-result handoff format
(`.context/praxis/templates/handoff/documentation-result.md`).
