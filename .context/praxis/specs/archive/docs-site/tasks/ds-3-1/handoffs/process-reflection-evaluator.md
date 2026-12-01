agent_step: evaluator
predecessor_reads:
  - task_id: "ds-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "iter-1 generator result — pinned GENERATOR_CMD (standalone node entry), FRESHNESS_CMD path, SCHEMA_PATH, and the 43-type completeness reconciliation table for Phase T."
tool_friction:
  - pattern: "sha256sum tree-checksum path-prefix sensitivity"
    detail: >-
      The `_generated` tree is UNTRACKED on iteration 1, so `git diff | sha1sum` does not capture it; I checksummed
      the tree directly with `find … | xargs sha256sum | sha256sum`. Because `sha256sum` embeds the FILENAME in each
      line, running the same command from repo root (paths `docs-site/src/…`) vs from inside `docs-site/` (paths
      `src/…`) produced two DIFFERENT digests (898f26ba vs 98ec2807) for byte-identical content. Cost one investigation
      cycle (diff-vs-backup + recount) before recognising it as a path-prefix artefact, not content drift.
    count: 1
  - pattern: "ANSI color codes polluting a piped `ls` set for comm"
    detail: >-
      Building the fragment-name set with `ls *.mdx | xargs basename | sed | sort` embedded terminal color escapes
      (`[0m…`) into the list, so `comm` reported ALL 43 entries as differing in both directions (false symmetric
      difference). Re-ran with `find … -printf '%f\n'` (no coloring) to get the true empty symmetric difference.
    count: 1
tool_friction_absent:
  - "docs-site node_modules was already present — the prompt's `npm install` fallback was not needed."
clean_runs:
  - "docs-test / docs-build: ran clean to logfiles with `echo exit=$?`, both exit 0 first try; verbose vitest reporter cleanly confirmed the three named cases."
  - "T3 freshness tripwire: cp-backup → perturb → FRESHNESS_CMD exit 1 → restore → exit 0 all worked first try; exit codes captured via logfile redirect."
  - "jq bare-$ref arm resolution (`if .[\"$ref\"] then $root.definitions[…] else . end`) enumerated all 43 resolved consts with no null remainder on the first attempt."
  - "Root tsc (node_modules/.bin/tsc -p docs-site/tsconfig.json --noEmit) reproduced the exact 6 orchestrator-flagged TS7053 errors and nothing else, first try."
suggestions:
  - >-
      For UNTRACKED committed-artefact deliverables (iteration 1), the Phase T overlay should note that the tree
      checksum must be computed from a FIXED cwd/path basis across all comparisons (or use `sha256sum` with paths
      relative to a pinned root, or hash content-only via `sort | xargs cat | sha256sum`) — the filename is part of
      the digest, so a cwd change silently invalidates the comparison.
  - >-
      When building a set for `comm`/diff from a directory listing, prefer `find -printf '%f\n'` over `ls` — `ls`
      color output (aliased on in this shell) injects ANSI escapes that produce false-positive set differences.
  - >-
      The evaluator prompt marks docs-site type-check flow via the orchestrator diagnostic only; docs-site has no
      `typescript`/`@astrojs/check` installed and no `type-check` script. Consider a `docs-type-check` command token
      (e.g. `astro check` once tooling is added, or root-tsc against docs-site/tsconfig.json) so the type surface is a
      first-class gate rather than an out-of-band diagnostic that vitest silently bypasses.
