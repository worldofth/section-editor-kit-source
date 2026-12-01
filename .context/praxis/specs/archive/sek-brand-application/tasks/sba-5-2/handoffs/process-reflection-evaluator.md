agent_step: evaluator
predecessor_reads:
  - task_id: "sba-5-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Re-confirmed the shadcn-slot -> --sek-* mapping table has zero drift on iteration 2; quick recheck since it was already validated in evaluator-result-1 and no file in that table changed this iteration."
  - task_id: "sba-5-2"
    handoff: "handoffs/generator-result-2.md"
    notes: "Iteration 2, the artefact under review — read in full before starting, alongside my own evaluator-result-1.md to know exactly which two findings this delta targets."
tool_friction:
  - pattern: "agent-browser cert error on first open (recurrence)"
    detail: "Same as iteration 1: plain `agent-browser open <login-url>` failed with net::ERR_CERT_AUTHORITY_INVALID; appending --ignore-https-errors to the same command was silently ignored because the daemon was already running from an earlier `set viewport` call. Had to `agent-browser close` first, then reissue `open ... --ignore-https-errors` for it to take effect on daemon startup. This is the same friction iteration 1 already surfaced with a suggestion attached — recurring because the suggestion wasn't yet incorporated into the prompt."
    count: 1
  - pattern: "background-command chain silently ran past a modal-closing action"
    detail: "A three-command chain (screenshot; click add-Kitchen-Sink; click add-Content-with-Meta-Tags) was dispatched together and executed in the background; the third click failed because adding the first component auto-closed the selector modal, invalidating the second component's ref. Recovered by re-snapshotting and proceeding with only the Kitchen Sink fixture, which was sufficient evidence for both checkpoints under test (delete-icon rest state, clipboard-copy toast)."
    count: 1
  - pattern: "eval selector mismatch on an out-of-scope spot-recheck"
    detail: "A speculative light re-check of the Switch Field's checked-state colour (not one of this iteration's two targeted findings) used a guessed CSS selector that didn't match the live DOM. Abandoned the recheck rather than spend further budget re-deriving the selector, since that file was untouched by this iteration's diff and was already confirmed passing in evaluator-result-1."
    count: 1
clean_runs:
  - "Mechanical checks (type-check, lint, test) all ran clean on the first attempt."
  - "Phase R sweeps (rg -F/-n/-g) all matched expected exit codes on first run, including an ad-hoc extra sweep for lingering unconditional text-destructive in ComponentCard.tsx."
  - "agent-browser eval was the reliable tool for ground-truth verification of both targeted fixes: getComputedStyle on the delete-trigger's rest/hover colour, and the toast's data-type + classNames + computed background/text colour — conclusive without relying on screenshot colour-picking."
  - "Bundle-freshness precondition (stat -c on both dist main-*.js against every modified source file's mtime) was a clean, unambiguous pass on first check."
suggestions:
  - "The cert-error friction recurred verbatim from iteration 1 despite being flagged there with a specific fix (issue --ignore-https-errors immediately after a fresh agent-browser close, not appended later). Worth promoting this into the Phase 2 preconditions section of evaluator/prompt.md directly, since per-iteration process-reflection files aren't guaranteed to be read before the next iteration starts."
  - "For the background-command chain friction: agent-browser command chains that include a modal-closing click should be split into separate foreground calls at the closing action, since refs captured before the close go stale and the background dispatch offers no mid-chain feedback to catch this before the third command fails."
