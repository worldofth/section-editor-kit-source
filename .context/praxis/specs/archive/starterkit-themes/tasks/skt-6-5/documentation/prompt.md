# Documentation — skt-6-5: Classic PHP templates for sections 10-12

You are the documentation step. Follow the deviation documentation template at
`.context/praxis/templates/documentation/deviation.md` in full. This prompt names only the
task-specific specifics.

Spec path: `.context/praxis/specs/starterkit-themes`. Task: `skt-6-5`, phase 6. Working
directory `/data/projects/wp-component-editor/`.

Task-specific notes:

- **This task completes the twelve classic templates (+ the cta embed target).** It authored
  four template+config pairs (related-articles, find-us, callout, cta). Record that the classic
  kit's section set is now complete, feeding skt-6-review's parity + assumption closure.
- **Deviations to expect.** Icon reconciliations, any stored-shape correction from the parity
  cross-check (esp. the four relational fields or the callout `embeddedCta` nesting), the
  callout→cta embed approach, and any in-scope preview/plugin bug fix (the embedded-section
  render path is a plausible surface — the Sage side hit an embed-target reachability issue).
  Record each per the canonical per-task deviation shape; mark TS-touching fixes and confirm the
  bundle rebuild. Update the meta `deviation_tracking` block if the count changed.
- **Diagrams.** `diagrams` array is empty (`[]`) — state that no diagram evaluation is needed.
- **Assumption Validation Log.** Preflight `rg -n 'Assumption Validation Log' spec.md`. This
  cluster renders the classic-side mirror of **A4** (find-us static map, no key) and **A8**
  (callout three-field set, no `global-section`) — both were Confirmed on the Sage side; record
  the classic-side evidence (the classic find-us renders static with zero key reads; the classic
  callout holds sections+shortcode+link and the cta embed renders) as reinforcing evidence,
  noting these rows are already Confirmed. It also completes the classic half of **A3**
  (two-theme parity) and **A6** (dual-engine comment accuracy) — record grounded evidence, but
  the FULL closure of A3/A6 is skt-6-review's call (the review diffs all twelve pairs); do not
  pre-empt the review by flipping A3/A6 to Confirmed here. Note decisions in the AVL notes block.
- **Open coordination notes.** Sweep Phase 6 progress sessions for `COORDINATION-NOTE (open)`
  markers; carry still-open notes forward for skt-6-review.
- **Lessons.** The `lessons` array is `[cross-source-schema-parity]`. Run the lesson-alignment
  check: the handoff must carry the parity table with a row per relational field, and the
  templates' field access must match the shapes it claims to have mirrored from the Sage twins +
  verified against the React components. Name any universal lesson that was load-bearing
  (`handoff-runtime-read`; `discovery-first`/`bundle-rebuild-precondition` if an in-scope fix
  landed; `test-failures-never-out-of-scope`/`premium-suite-default-test` if the conditional
  php-test gate ran).

Do not modify source, run tests, or run git commands. Write the session file first, then update
the index.
