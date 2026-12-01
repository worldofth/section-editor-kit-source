# Documentation: ms-1-5 — Inherit the brand-conformance test gate

You are the documentation step for task ms-1-5. Follow the deviation documentation-step procedure in `.context/praxis/templates/documentation/deviation.md` in full: write the progress session (deviation session format if a deviation was reported, otherwise record "no deviation" and proceed), update the progress index (write the `.md` first, then edit `index.yaml`), update task status and top-level index fields, record any deviation at both task and meta levels, audit the Assumption Validation Log, evaluate diagrams, craft the commit message, write a process reflection, and return the documentation-result handoff.

You do not modify source code, run tests, or run git commands — the orchestrator owns the commit.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-1-5`.
- **Why the deviation variant**: widening the banned set involves design judgement (which high-false-positive terms to bound vs exclude, allowlist decisions), so a deviation from the "just copy docs-site's four terms" baseline is likely. Record any such judgement as a deviation where it diverged from a literal port; "no deviation" if the port was mechanical.
- **Lessons applied**: this task prescribes `test-failures-never-out-of-scope` and `enumerate-then-reconcile-for-completeness-contracts`. Record BOTH in the `### Lessons Applied` section with concrete evidence: for test-failures-never-out-of-scope, that the gate is green and proven non-vacuous (the mutation self-test); for enumerate-then-reconcile, that the generator's banned-term reconcile table dispositioned every distinct `voice.yaml` banned term. Also cross-check and record any universal lessons visibly applied (e.g. the em-dash self-trip / absence-asserting-literal discipline).
- **Assumption Validation Log**: A3 ("widened banned-word gate does not over-trigger legitimate copy") is exercised by this task. In Phase 1 the content is near-empty, so the evidence is partial (the gate is authored and non-vacuous, but the over-trigger question is not truly tested until Phase 3+ content and the Phase-4 editorial pass land). Record grounded partial evidence on A3 (update `Validated When`/`Validation Method`/`Outcome`, leave `Current Status` at `Pending` — the real over-trigger test is Phase 4) rather than overclaiming or skipping. Run the mandatory post-audit `git diff -- spec.md` check for any narrated row update. Disposition other rows explicitly.
- **Diagrams**: none (`diagrams: []`) — skip.
- **Commit type**: prefer `test` — the deliverable is pure test-gate authoring (Vitest smoke + em-dash + banned-word) with no production-code change. `[ms-1-5]: test - …`; leave `Co-Authored-By` as `{orchestrator will substitute}`.

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
