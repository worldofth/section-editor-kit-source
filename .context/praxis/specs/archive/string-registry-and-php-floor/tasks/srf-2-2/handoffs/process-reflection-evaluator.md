agent_step: evaluator
predecessor_reads:
  - task_id: "srf-2-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for Phase 2/3 structural + qualitative checks — the generator's documented deviations (--ignore-domain, --exclude=dist), audit output, and idempotence-proof methodology had to be independently re-verified rather than trusted at face value."
tool_friction:
  - pattern: "msgid count arithmetic required a second look"
    detail: "The task's counting note (rg -c '^msgid ' includes the header entry, subtract 1) combined with the generator's own table (which reports a 'Total msgids' figure that appears to already exclude the header) produced a one-off discrepancy on first glance. Resolved by directly inspecting the file's line numbers (header always on line 3) rather than trusting either count blindly."
    count: 1
clean_runs:
  - "Docker preflight (make ps / up SITE=free / up SITE=premium / isAccessible) was idempotent and clean on first try — all containers already running."
  - "make test ran clean in one shot, matching the generator's claimed numbers exactly (600/1911/1-skipped free, 281/1382 pro)."
  - "Live re-run of make make-pot for idempotence verification worked first try with no flag or path issues — backed up files, ran the target, diffed, confirmed byte-identical."
  - "rg-based structural checks (msgid/msgid_plural counts, vendor/dist leakage scan via '#:' location-comment prefixes) all worked as single-shot commands with no retries."
suggestions:
  - "Minor: the evaluator prompt's msgid-count instruction could state explicitly whether the 'expected ≈108/≈28' figures already exclude the PO header entry, to save the one-off arithmetic double-check noted above."
