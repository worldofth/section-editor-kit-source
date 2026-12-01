agent_step: evaluator
predecessor_reads:
  - task_id: "ds-9.5-5"
    handoff: "handoffs/generator-result-1.md"
    notes: "read for the shot→page reconcile table and Files changed list, used as a seed to independently re-derive and cross-check via rg + manifest read, not trusted at face value"
  - task_id: "ds-9.5-5"
    handoff: "handoffs/validation-evidence.md"
    notes: "verified (not re-run) per capture-evidence-verified-not-re-run-for-asset-gates; cross-checked screenshot byte sizes and re-ran md5sum independently on the two determinism PNGs rather than trusting the logged hash"
tool_friction:
  - pattern: "zsh glob nomatch aborts a multi-command Bash call"
    detail: "A single Bash invocation chained `for f in .../reference/field-types/*.mdx; do ...; done` with a later `git status` command on new lines (not &&-joined). The glob had no matches, zsh's nomatch triggered a shell error, and the whole script aborted before the git status line ran, silently dropping that check. Re-ran as two separate Bash calls with only globs known to have matches."
    count: 1
clean_runs:
  - "docs-build (npm run build) ran clean on the first try, redirected to a log file to capture the real exit code separately from a piped/tailed run whose exit code would reflect the pipeline's last stage, not the build's."
  - "The `rg -n '!\\[|astro:assets|screenshots/' docs-site/src/content/docs/editing docs-site/src/content/docs/getting-started docs-site/src/content/docs/core-concepts` sweep given verbatim in the prompt worked first try and gave a directly reconcilable line count against the manifest's consumedBy sum."
  - "Reading the live manifest.yaml (docs-site/src/assets/screenshots/manifest.yaml) once, in full, was sufficient ground truth for the whole Phase 3 audit — no repeated partial reads needed."
suggestions:
  - "For the zsh-nomatch friction: when chaining several unrelated checks in one Bash call, prefer `&&` between them (so a failure is visible and later commands are skipped deliberately) or split into separate calls up front for globs whose match-count isn't yet known, rather than newline-separated commands that zsh nomatch can silently abort mid-script."
