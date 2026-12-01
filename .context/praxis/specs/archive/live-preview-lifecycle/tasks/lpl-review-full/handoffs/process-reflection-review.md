agent_step: review
predecessor_reads:
  - task_id: "lpl-3-2"
    handoff: "a8-global-wrapper-findings.md (spec-root deliverable)"
    notes: "load-bearing for Phase 999 item 1 — §4/§6 trail for the Deferred Follow-ups disposition"
  - task_id: "lpl-3-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "Closure Disposition #1 (A8 acceptance) source; re-affirmed against spec.md summary"
  - task_id: "lpl-4-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "Closure Disposition #2/#3 (L1/L2 guide obligations; A6 jQuery-absent context) source"
  - task_id: "lpl-4-1"
    handoff: "generator-result-1.md (via git log / spec cross-ref)"
    notes: "live-regression closure anchor — road-test commit 5e67da47 for the no-runtime-change verification"
tool_friction:
  - pattern: "Docker not up at review start"
    detail: "make ps / make isAccessible showed zero containers and HTTP 404 for both sites; had to run `make up` (premium) and `make up SITE=free`, then re-poll isAccessible (free needed an ~8s warm-up after `make up` returned exit 0 before it served 200). Blocked php-test and all four Playwright specs until resolved."
    count: 1
  - pattern: "mmdc not on PATH"
    detail: "`which mmdc` returned not-found; the mermaid CLI is only reachable via `npx --no-install @mermaid-js/mermaid-cli`. Extracted each mermaid fence with an awk filter to a .mmd file, then parsed each with npx. No retry loop once the npx form was found."
    count: 1
clean_runs:
  - "All non-Docker gates (type-check, lint, vitest, build:free, build:premium, lint:config) ran first-time green as backgrounded Bash jobs with logfile redirection + `echo exit=$?`."
  - "The FR8 removal sweep, 8-file marker-coverage count, and dual-write phase-review sweep each ran once and returned the expected result."
  - "git log --name-only over the post-road-test range confirmed the no-runtime-change claim in a single call."
  - "Live-page byte-clean curl (via wp eval to discover a published slug, then curl + rg counts) worked first attempt."
suggestions:
  - "For the Docker-not-up friction: the review prompt already says 'Docker must be up, make ps / make isAccessible first' — worth adding that `make up SITE=free` needs a short post-return warm-up before isAccessible serves 200, so the reviewer doesn't misread the immediate 404 as a failure."
  - "For the mmdc friction: the mermaid-parse instruction could name the `npx --no-install @mermaid-js/mermaid-cli -i <fence>.mmd -o <out>.svg` invocation form (and the awk fence-extraction step) explicitly, since mmdc is not globally installed in this environment."
