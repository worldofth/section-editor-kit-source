agent_step: generator
predecessor_reads:
  - task_id: "sba-1-review"
    handoff: "rename-ledger.md (top-level spec deliverable, not a task handoff, but functionally the predecessor artefact for Duty 1)"
    notes: "Read the ledger's Headline counts, Sweep Record, and Task assignment summary sections in full to reproduce the canonical sweep-form set verbatim rather than inventing a new exclusion glob set."
  - task_id: "sba-8-1"
    handoff: "brand-verification.md (top-level spec deliverable) + progress/session-031.md"
    notes: "Load-bearing for Duty 3 — read brand-verification.md Sections 1-5 and Out-of-scope observations in full, plus session-031.md's human-decision-gate and write-back records, to source A6/A7's current evidence chain and confirm the two brand-file write-backs actually landed (verified by direct read of the two target files, not by trusting the session prose alone)."
tool_friction:
  - pattern: "Concurrent Playwright project dispatch produced a false-red gate result"
    detail: "Launched spot-check-free and spot-check-premium as two simultaneous background Bash processes, both targeting the same Docker containers. tests/e2e/shared/global-setup.ts force-recreates BOTH free and premium php-fpm containers on every invocation regardless of project; running two invocations concurrently let their force-recreate-and-poll cycles collide, producing 3 spurious failures (ERR_NETWORK_CHANGED, closed browser context, an unexplained 404 on an always-present REST route) plus 4 tests that did not run. Diagnosed by reading global-setup.ts's container-recreation logic, then reproduced a clean signal via a sequential rerun (free fully complete before premium started)."
    count: 1
  - pattern: "rg -c exit-code semantics needed disambiguation mid-sweep"
    detail: "rg -c returns exit 1 (not 0) when zero matches are found even though the count command itself succeeded; had to distinguish 'command errored' from 'command ran cleanly and found zero hits' when reading the cf-section-editor / WCE\\Tests / doubled-backslash sweep results, since a naive 'exit != 0 => fail' read would have misclassified three clean (zero-hit) sweep forms as failures."
    count: 1
clean_runs:
  - "All 12 non-Playwright validation gates (type-check, lint, vitest, build:free, build:premium, both PHPUnit suites via make test, lint:config, lint:config:field-types, check:schema, check:tokens, cli test) ran clean on first attempt with straightforward logfile-and-$? capture — no retries needed."
  - "Docker preflight (make up SITE=free && make up SITE=premium && make isAccessible SITE=free && make isAccessible SITE=premium) succeeded first try; premium was already up from a prior session, free came up cleanly."
  - "The inventory-independent distinct-token re-enumeration (rg -oiI 'wce[a-zA-Z_-]*' / 'wpce[a-zA-Z_-]*' over the freshly rebuilt 685-file included-path set) reconciled cleanly to zero living residue on the first pass — no iteration needed to close the completeness-contract discipline."
suggestions:
  - "For 'dispatch each non-setup Playwright project individually' instructions in future closure/eval task prompts: make explicit that 'individually' means sequentially, not merely 'as separate commands' — this repo's global-setup.ts force-recreates both sites' containers unconditionally on every invocation, so any two concurrent Playwright invocations (even from different agents/terminals) will race. Worth promoting to a named lesson or a static-context note in the audit/eval templates given this is the second time (per this audit's own Out-of-scope observation #3) this exact hazard class has surfaced in the repo's history."
