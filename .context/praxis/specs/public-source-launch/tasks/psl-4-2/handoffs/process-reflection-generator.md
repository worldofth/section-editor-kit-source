## Iteration 1

```yaml
agent_step: generator
predecessor_reads:
  - task_id: "psl-4-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "iteration 2 is authoritative (iteration 1's D2 withdrawn); its For psl-4-2 lines and the stage API note shaped where the gates run"
  - task_id: "psl-4-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "confirmed the stage numbers and the free-only clone method reused in Step 5b"
  - task_id: "psl-4-1a"
    handoff: "progress/session-025.md"
    notes: "plain npm ci in a clone; the dist tree-hash evidence"
tool_friction:
  - pattern: "Mutation helper reported counts with a regex that did not match vitest's output"
    detail: "The first mutant loop printed only exit codes; ANSI colour codes in vitest output defeated the rg; stripped with sed before matching and re-ran"
    count: 1
  - pattern: "Test precondition ran git outside a repository"
    detail: "The global-excludes test's positive control ran check-ignore in a non-repo scratch dir (exit 128); added git init"
    count: 1
  - pattern: "Shell quoting put a backtick into JSON prose"
    detail: "An apostrophe inside a single-quoted node -e script became a backtick in commands.json; fixed with a python replace and re-checked with jq"
    count: 1
  - pattern: "No-op mutants"
    detail: "Two mutants (global excludes override, stale-file prune) passed; both showed a missing test rather than a weak assertion; tests added and the mutants re-run"
    count: 2
clean_runs:
  - "Reading shell-hazards.md with the Read tool first; no separator or zsh-variable failures"
  - "Splicing the large new code and test blocks through a scratch file and an exact-anchor python replace; all 147 tests passed on the first run"
  - "Asking the script itself whether EXPORT_PRIVACY_VALUES exists (its fail-closed message) instead of reading .env"
  - "Licence provenance from the installed npm package and npm view instead of fetching GitHub"
suggestions:
  - "The prompt could check P6 at task creation by asking the maker directly (a maker-run one-liner printing only whether the key exists), so the generator does not discover the blocker only at its real run"
  - "A shared test helper that strips ANSI codes from vitest output would make mutation tables cheaper to produce"
```

## Iteration 2

```yaml
agent_step: generator
predecessor_reads:
  - task_id: "psl-4-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "iteration 1's uncommitted work and its three decision items; the base for this run"
  - task_id: "psl-4-2a"
    handoff: "progress/session-029.md"
    notes: "the [psl-4-2a → psl-4-2] note's THIRD-PARTY.md statement, used verbatim"
  - task_id: "psl-4-2b"
    handoff: "progress/session-029.md"
    notes: "the [psl-4-2b → psl-4-2] note's gallery-03 row (Picsum 1059)"
  - task_id: "psl-4-2c"
    handoff: "progress/session-029.md"
    notes: "the [psl-4-2c → psl-4-2] note: this gate is the binding dist-identity check"
tool_friction:
  - pattern: "Fail-closed checks surface one at a time"
    detail: "The real run cleared the P6 check, then stopped on the next fail-closed rule (DB_HOST unclassified); a readPrivacySources probe then showed DB_PASSWORD under min_value_length, and only a scratch-manifest diagnostic reached the 67 EXPORT_PRIVACY_VALUES#2 hits. Each stop hides the ones after it"
    count: 3
  - pattern: "Classifier denial on an in-process value analysis"
    detail: "A scratch script that read EXPORT_PRIVACY_VALUES in process to split the 67 hits into exact-case vs case-folded and whole-token vs embedded counts (counts only) was denied by the auto-mode classifier; not retried, left to the maker"
    count: 1
clean_runs:
  - "The script's own messages answered every presence and length question; no .env read in a shell"
  - "The privacy-off diagnostic, the git_tree repeat and the directory-mode scan of the untracked THIRD-PARTY.md each ran first time through the existing test seam and options"
  - "Step 5b overlay: realpath and --show-toplevel asserted, local identity, four paths, both suites exit 0"
suggestions:
  - "For tool_friction 1: the script (or a task-creation preflight the maker runs) could report every privacy fail-closed reason in one pass (absent keys, unclassified keys, short values) instead of stopping at the first, so one maker round answers all of them"
  - "For tool_friction 2: when a privacy hit needs triage, the prompt could name the maker as the one who inspects the matches (they know the value), so the generator does not attempt a value-reading analysis"
```

## Iteration 3

```yaml
agent_step: generator
predecessor_reads:
  - task_id: "psl-4-2"
    handoff: "handoffs/generator-result-2.md"
    notes: "the three decision items the maker answered; the diagnostic values the real run was expected to reproduce"
  - task_id: "psl-4-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "the mutant table and test list carried forward"
  - task_id: "psl-4-2c"
    handoff: "progress/session-029.md"
    notes: "the [psl-4-2c → psl-4-2] note: this run's dist_equal line is its binding record"
tool_friction:
  - pattern: "zsh tail with multiple files and -n"
    detail: "`tail -5 a.log b.log` failed in zsh ('option used in invalid context'); the gate exits were already captured, so only the display was lost"
    count: 1
clean_runs:
  - "Manifest classification (three edits) then the real dry run exited 0 first time with every gate on"
  - "The script's own privacy line confirmed the maker's .env change (one EXPORT_PRIVACY_VALUES item) with no shell read"
  - "Second run diffed key-line-for-key-line against the first (diff exit 0) instead of eyeballing"
  - "Step 5b overlay copy: realpath, --show-toplevel and local identity asserted in one chained command; both suites exit 0"
suggestions:
  - "When a maker answer is a pure manifest data change, the orchestrator could note the exact YAML to write, so the generator does not choose the reason wording"
```
