# Process Reflection — sba-review-full (full-spec review)

Tool-call friction only, per template. Not review content.

## What cost time or risked correctness

1. **Unquoted rg globs produced a false-dry sweep.** The first zero-grep pass passed exclusion globs via an unquoted shell variable (`--glob !.context ...`), which silently matched nothing and returned zero hits for every form — indistinguishable from a genuinely dry sweep. Caught only by a deliberate sanity re-run against a file known to contain the substring (`package-lock.json`). Recommendation for the template's Running Validation guidance: when a sweep's expected-hit set is known from a prior record, verify the command reproduces at least one known sanctioned hit before trusting a zero-hit result. A dry sweep must be falsifiable.

2. **Gate orchestration worked well as a single background script.** Writing one `gates.sh` that runs all ten JS-side gates sequentially, logging each to its own file and echoing `gate=<name> exit=$?`, avoided the PIPESTATUS trap the base template warns about and let context-heavy reading proceed in parallel. The Docker-dependent gates (make test, two Playwright projects) ran fine afterwards in one sequential foreground call with a 10-minute timeout; total added wall time for bringing both sites up plus all three gates was ~6 minutes — cheaper than expected, so "verify from record" was never needed.

3. **Subagent fan-out for bulk reading was effective but one report went unused.** Three Explore agents (phase reviews; all 34 sessions; manifests + process reflections) covered the ~80-file reading load. The sessions agent's three targeted closure questions (halt/resume arc, seventh deviation, session-033 gate list) were the highest-value delegation — each answered a specific finding. The manifests/reflections agent's output overlapped with cheaper direct greps over `manifest.yaml`; next time, aggregate manifests mechanically first and delegate only the process-reflection synthesis.

4. **Connection interruption mid-arc.** The session was cut just before report-writing; recovery was clean because all evidence had been captured into the conversation and scratchpad logs before the cut, but the Section 3 per-task detail leaned on sampled rather than exhaustive task-creation-handoff reads as a result (stated in the report's sampling note).

## What the prompt got right

The task prompt's pre-computed pointers (the exact exclusion set, the deviation-count discrepancy, the "session-033 re-ran only some gates" warning, the sequential-Playwright instruction) each saved a discovery cycle and one of them prevented a false-red. Front-loading known reconciliation targets into review prompts is worth keeping.
