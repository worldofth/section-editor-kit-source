# Process Reflection: Evaluator — pv31-1-3

## What Went Well

**Pre-existing failure investigation was straightforward.** The test failure in `lint-config.test.ts` could have been mistakenly flagged as a regression. Checking `git log --all -- scripts/lint-config.test.ts` immediately confirmed the test predated this spec by many commits. `git status` showing a clean working tree was the other key signal — pv31-1-3 made no source changes, so it cannot have introduced any failure.

**Scout reference check was definitive.** Running `rg "scout"` against all three target files in a single command gave an unambiguous zero-match result. No need to read through large files manually searching for edge cases (e.g., comments, prose sections).

**Qualitative review was lightweight.** Because the generator already confirmed zero-change status, the evaluator's role was verification rather than discovery. Reading `standard-pipeline.yaml` (43 lines) in full and spot-checking the reference schema files at the relevant lines was fast and conclusive.

## What Could Be Improved

**The stale schema test is noise.** The `scripts/lint-config.test.ts` schema freshness check is a persistent failure that will appear in every evaluator result until someone runs `npm run generate:schema`. It's technically actionable (not a flaky test) but out of scope for most tasks. A project-level note that this is a known pre-existing failure would save evaluators the investigation time. Adding a lesson for this would be appropriate.

## Lessons

**Pre-existing failures require a single git history check, not a deep dive.** When a test failure appears in a task that made no source changes, `git log --all -- <file>` immediately establishes whether the failure predates the task. This takes under 5 seconds and avoids false regression reports.
