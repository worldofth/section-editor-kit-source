```yaml
agent_step: review-fix
predecessor_reads:
  - task_id: "ms-review-full"
    handoff: "handoffs/review-result-1.md"
    notes: "Read in two pages (833 lines exceeded the single-read cap). Appendices C, D and F held the exact replacement texts, token lines and follow-up draft."
  - task_id: "ms-review-full"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "Authoritative scope: fix all, four sign-offs, lessons and templates approve all."
  - task_id: "ms-5-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "Re-read to confirm the impressum and live-config caveat lines (:23, :24) cited in follow-up.md."
tool_friction:
  - pattern: "zsh treats a bare ===== echo separator as a command"
    detail: "A `echo =======` separator between two `cat` calls failed with '(eval):1: ====== not found' and aborted the chained read. Re-ran with a '--- NEXT ---' separator. This is the exact hazard the review's Section 1 process notes and generator/general.md already warn about."
    count: 1
  - pattern: "rg -rn reflex despite the CLAUDE.md warning"
    detail: "One search used `rg -rn` (the -r is --replace). The output was not mangled only because the hits were whole lines. Re-ran with plain `-n`."
    count: 1
  - pattern: "Python exact-string anchor missed because the anchor spanned two catalogue paragraphs"
    detail: "A composition-diagram.md edit anchored on the end of the phase-review paragraph plus the next heading, but a different paragraph sat between them. The assert fired and nothing was written; re-anchored on the line end alone."
    count: 1
  - pattern: "Reduced-motion probe criterion vs transition-none semantics"
    detail: "The prescribed `motion-reduce:transition-none` yields computed `transition-property: none` but leaves `transition-duration: 0.25s`. The human decision's acceptance check reads duration ('0s/0.001s'). Added `motion-reduce:duration-0` and rebuilt so both readings agree. Cost one extra build/probe cycle."
    count: 1
  - pattern: "Nested fenced block inside a fenced output scaffold"
    detail: "Adding a ```markdown follow-up.md appendix inside full-spec-review.md's outer ```markdown Output Format fence would have closed it early. Switched the inner fence to ~~~."
    count: 1
clean_runs:
  - "The prescribed clone-with-delta bash heredoc ran first time, twice (exit codes and the guard log line were read directly)."
  - "`npx astro preview --port N` plus port-poll start-up, then `npx astro preview stop` plus a curl exit-7 probe for teardown, was clean. The daemonizing behaviour matched the review's datum exactly."
  - "agent-browser `set media reduced-motion` / `no-preference` plus `eval` of a getComputedStyle probe script (kept in a scratch file and passed via $(cat)) covered all routes in one call each."
  - "Python exact-match replace with `assert count == 1` kept every edit to class strings and allowlist anchors precise; no Edit-tool read-first failures."
  - "Compiled-CSS byte-offset check confirmed motion-reduce rules sort after their hover counterparts, with no browser needed for the cascade question."
suggestions:
  - "Review prompts that prescribe `motion-reduce:transition-none` should state the probe criterion as 'transition-property none OR duration 0s/~1ms', or prescribe `duration-0` alongside it (addresses the probe-criterion friction)."
  - "When a review prescribes a fix for one instance of an idiom (e.g. transition-shadow on one file), the review-fix prompt should require a domain sweep (`rg '<idiom>' <site>/src`) so sibling instances are fixed or explicitly excluded (the index.astro hero trigger was missed by the review)."
```
