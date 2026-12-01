# Documentation: ms-1-3 — Self-host Bitter + Manrope via the Astro Fonts API

You are the documentation step for task ms-1-3. Follow the deviation documentation-step procedure in `.context/praxis/templates/documentation/deviation.md` in full: write the progress session (deviation session format if a deviation was reported, otherwise record "no deviation" and proceed), update the progress index (write the `.md` first, then edit `index.yaml`), update task status and top-level index fields, record any deviation at both task and meta levels, audit the Assumption Validation Log, evaluate diagrams, craft the commit message, write a process reflection, and return the documentation-result handoff.

You do not modify source code, run tests, or run git commands — the orchestrator owns the commit.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-1-3`.
- **Why the deviation variant**: this is the first Astro Fonts API user in the repo, with a pre-flagged fallback to `@fontsource-variable/*` packages if the API misbehaves. If the generator took that fallback, record it as a deviation — `pre_approved: true` (the fallback is named in the task/plan and A2 is explicitly medium-confidence) with a rationale naming what failed about the API path. If the generator used the Fonts API cleanly, record "no deviation".
- **Assumption Validation Log**: A2 ("Astro Fonts API on 7.x self-hosts Bitter+Manrope cleanly") is directly exercised by this task. If the built site self-hosts with no Google request, this is strong evidence — assess whether it fully Confirms A2 or is partial (e.g. self-hosting confirmed but not yet exercised across real pages), and update the row accordingly (full `Confirmed` or partial-evidence cells with `Current Status` left `Pending`), grounding the `Outcome` in the actual `dist/` self-hosting evidence. If the Fontsource fallback was taken, A2 is effectively Refined/Challenged (the API path did not hold as assumed) — record that honestly. Run the mandatory post-audit `git diff -- spec.md` check for any narrated row update. Disposition the other rows explicitly ("no change this phase").
- **Diagrams**: none (`diagrams: []`) — skip.
- **Commit type**: prefer `feat` if self-hosted fonts are a shipped user-visible capability of the shell, or `chore` if you judge it infrastructure; state your choice. `[ms-1-3]: <type> - …`; leave `Co-Authored-By` as `{orchestrator will substitute}`.

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
