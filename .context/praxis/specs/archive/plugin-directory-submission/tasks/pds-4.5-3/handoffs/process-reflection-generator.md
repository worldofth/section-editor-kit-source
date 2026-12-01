```yaml
agent_step: generator
predecessor_reads:
  - task_id: "pds-4.5-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "design, reversion-proof method, live-check bracket and refs (Review the changes / Confirm and install / Remove demo install)"
  - task_id: "pds-4.5-re-review"
    handoff: "reviews/phase-4.5-re-review.md § M1, Appendix A"
    notes: "the A.1 probe scripts survived in the session scratchpad (pds45rr/probe/) and were adapted rather than rewritten"
tool_friction:
  - pattern: "Live Save Config click silently did nothing"
    detail: "SaveValidator's window.alert was dismissed by agent-browser with no output. The click returned 'Done', the URL stayed on the edit page, and the YAML read back byte-identical to the seed, which looked like a pass. Only the missing notice=saved and an unchanged file mtime showed that the save never happened. Diagnosing it took 4 extra calls."
    count: 1
  - pattern: "Shell separator hazard"
    detail: "An `echo ======` between two cats in one command failed with '(eval):1: ===== not found' (exit 1), although both files printed."
    count: 1
  - pattern: "TS2322 on boolean Field values in a new Vitest"
    detail: "Caught by running type-check right after writing the test, as the template says. Fixed with `as unknown as Field` before any build."
    count: 1
  - pattern: "Make test target container"
    detail: "Running the premium PHPUnit suite inside sek_free_php_cli failed with 'Cannot open file ../section-editor-kit-pro/tests' (free tmpfs-masks the pro plugin). Re-ran it in sek_premium_php_cli."
    count: 1
clean_runs:
  - "jiti real-client probe, adapted from the re-review scripts: reproduce, fix, re-probe in one script (run.sh), with no harness iteration"
  - "Instrumenting the flat fallback with a throw across both PHPUnit suites proved it had no callers in two runs; restored and verified with sha256sum -c and cmp"
  - "Reversion proofs on backups (PHP, TS all-files, TS UI-only, SaveValidator): each red/green on the first try"
  - "agent-browser bracket: snapshot -i then @ref, absolute screenshot paths, --full before the path"
suggestions:
  - "Live save checks: after clicking Save Config, assert the redirect URL contains notice=saved (and/or the file mtime changed) before reading the YAML back. A blocked submit leaves the file byte-identical to the seed, which reads as a pass. Add this to the pds-4-3 bracket text in templates/generator/general.md or the evaluator's live-evidence check."
  - "Data-loss probes that call handleSubmission() directly bypass client-side submit guards (SaveValidator). A probe domain for a config-editor save should list the client submit guard as a stage to exercise, or the live check must be mandatory, as it was here."
```
