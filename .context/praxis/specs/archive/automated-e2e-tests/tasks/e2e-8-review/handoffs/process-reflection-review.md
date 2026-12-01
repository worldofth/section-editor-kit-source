```yaml
agent_step: review
tool_friction:
  - pattern: "git diff returned empty for spec.md and lesson files despite the generator handoff claiming updates"
    detail: "Initial `git diff .context/praxis/specs/automated-e2e-tests/spec.md` returned empty, which momentarily looked like a Critical finding (silent omission of the A2/A8/A10 audit). After running `git status` and `git log -3 --oneline` on the file, discovered the e2e-8-1 commit (5c2dad8e) had already landed — meaning the diff between working tree and HEAD was correctly empty. The Phase 8 review prompt's Step 5 expected uncommitted changes (\"git diff .../spec.md\" expected to show A2/A8/A10 modifications), but the documentation step had committed them. Resolved by switching to `git show 5c2dad8e -- .../spec.md` to inspect the commit's actual diff."
    count: 1
  - pattern: "Heavy upfront context load (spec.md, project-plan.md, all e2e-8-1 handoffs, all six lesson files, index.yaml ranges, briefing, manifest)"
    detail: "Phase 8 review's eight-step independent validation requires reading: 6 lesson detail files + index.yaml tail + spec.md A2-A10 rows + 3 e2e-8-1 handoff files + 3 process reflections + briefing + manifest + Phase 7.6 review-fix lines 153-163 + parent template. Total ~2500 lines of prose context to internalise before writing. Mitigated by parallel Read calls in single message blocks (3-4 reads in flight at once)."
    count: 1
clean_runs:
  - "Quantitative parity check (Step 1) ran cleanly in a single Bash call — `ls *.md | wc -l && head -1 index.yaml` plus a parallel Grep -c on `^  - id: ` returned all three sources at 53 in one round-trip."
  - "Six-section conformance check on each new lesson was effectively done by Read (the files are 18 lines each, so a single Read shows the entire file with all six sections in one view) — no rg pattern matching needed."
  - "Cross-source-schema-parity verification on the index entries (lines 280-329) ran cleanly with a single Read call against the index.yaml tail."
  - "git show 5c2dad8e -- spec.md returned the full Initial-Status-preserved diff with all three A2/A8/A10 rows in one read — confirmed Initial Status column unchanged on all three rows directly from the diff hunks."
  - "Phase 7.6 carry-forward grep against generator-result-1.md returned all three carry-forwards' explicit addressing in a single Grep call with -n flag."
  - "Dual-write of review report to both reviews/phase-8-review.md and tasks/e2e-8-review/handoffs/review-result-1.md completed first-attempt with identical content (no drift)."
suggestions:
  - "For Phase-N review prompts where the prior task may have already been committed by the documentation step, the validation dispatch's Step 5 (and Step 8 diagram audit) should clarify: 'Run `git diff` against the working tree first; if empty, run `git show <commit-sha> -- <file>` against the most recent commit touching the file.' This prevents the momentary 'silent omission' panic on commits that have already landed. Surface as a one-line note in `templates/review/phase-review.md` Step 5 dispatch instructions, since the same pattern will recur for any post-commit review."
  - "Phase 8 review's heavy context surface (53 lessons, 11 acceptance criteria, 8-step validation, 3 carry-forwards, 3 optional docs, 1 diagram decision) is at the upper bound of what fits comfortably in a single review pass. Consider whether the parent `templates/review/phase-review.md` should explicitly recommend a 'load all context upfront in 3-4 parallel Read batches before Section 1 authoring' pattern — this was the only thing that made the dispatch tractable here."
```
