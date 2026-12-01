```yaml
agent_step: generator
predecessor_reads:
  - task_id: "psl-3-review"
    handoff: "progress/session-024.md"
    notes: "read for the open coordination notes addressed to psl-4-1 and psl-4-2 (lines 91, 93); no predecessor generator handoff touched the files this task edits beyond what the prompt summarised"
tool_friction:
  - pattern: "Inline node -e script read a scratch file that had not been written yet"
    detail: "The first reconciliation attempt piped into a node -e that read all-paths.txt before any command created it (ENOENT); rewrote it as a scratch .mjs file run after the path list was written"
    count: 1
  - pattern: "Expected-order assumption in a new test"
    detail: "The free-only skip line lists roots in DOMAIN_ROOTS order, not the order the constant was first written in; three new tests failed until FREE_ONLY_OPTIONAL_ROOTS was reordered to match"
    count: 1
  - pattern: "Prescribed gate cannot run on the current tree"
    detail: "Step 5.7's `npm ci` failed with ERESOLVE; a scratch `npm ci --dry-run` on HEAD's package.json and lock showed it is pre-existing (peer conflict since 2026-05-07), so the step was recorded FAILED and escalated, with a labelled `--legacy-peer-deps` diagnostic for the rest of the step"
    count: 1
clean_runs:
  - "Reading shell-hazards.md with the Read tool first; no `=====` separator, no string-held command lists"
  - "First real dry run exited 0 with unclassified 0 in 3.5 s; the scratch-repo suite (88 cases) passed on its first run after one manifest-rule fix in the test"
  - "JSON-aware commands.json edit: confirmed JSON.stringify(…, null, 2) round-trips the file byte for byte before editing"
  - "Mutation probes via a cp -p backup, perl \\Q…\\E edits and a sha256 restore check; every mutant failed its intended test"
  - "Fenced rehearsal in the kept stage as a single reviewed script file (realpath and --show-toplevel asserted)"
suggestions:
  - "Task creation for any step that runs `npm ci` in a clean clone (psl-4-2's reproducibility gate, psl-4-3's README check) should first probe `npm ci --ignore-scripts --dry-run` on HEAD's package.json and lock in a scratch dir; this task's prompt assumed it exits 0, and it does not on this repo today"
  - "When a prompt asks for a one-line skip message naming several roots, state the expected order (the domain-constant order) so the test and the constant agree on the first draft"
```

## Iteration 2

```yaml
agent_step: generator
predecessor_reads:
  - task_id: "psl-4-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "iteration-1 evidence carried forward where HEAD's move does not touch it (fixtures, mutation probes, tolerance design); every HEAD-dependent Step 5.x re-run"
  - task_id: "psl-4-1a"
    handoff: "handoffs/generator-result-1.md and progress/session-025.md"
    notes: "the overrides fix and the [psl-4-1a → psl-4-1] note; `git diff --name-status 242c855a HEAD` confirmed the 14 added records that explain the +14 file delta"
tool_friction:
  - pattern: "Glob with no match under zsh"
    detail: "A post-cleanup `ls -d /tmp/export-source-*` printed zsh's `no matches found` instead of an empty listing; harmless here (it was the absence check) but the message reads like an error"
    count: 1
clean_runs:
  - "Diffing HEAD against iteration 1's HEAD first (`git diff --name-status 242c855a HEAD`) predicted the exact deltas (+14 files, praxis-specs only), so every re-run number could be checked against an expectation instead of read cold"
  - "Plain `npm ci` in the free-only clone exited 0 first time; check:prefix and the suite matched iteration 1's totals exactly"
  - "Reconciliation as a scratch .mjs importing the pure classifier ran first time (iteration 1's ENOENT lesson applied)"
  - "Classifying the overlay set through `classifyPath` via `node -e` and cmp-checking each copied file"
suggestions:
  - "For a resume-after-sibling-fix iteration, the orchestrator note listing which Steps depend on HEAD moving was enough to plan the whole iteration; keep that shape for future resume iterations"
```
