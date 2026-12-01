## Iteration 1

```yaml
agent_step: generator
predecessor_reads:
  - task_id: "psl-2-4"
    handoff: "handoffs/generator-result-1.md"
    notes: "Owner of the hook class (sek/theme_* -> sekeditor/theme_*). Its hook table says theme app/filters.php files carry sekeditor/theme_directory, but a git ls-files sweep shows the themes carry only render_mode and render_global_section. That correction went into the F1 decision text."
  - task_id: "psl-2-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "Owner of allowlist.yaml and reconcile.mjs; confirmed the rule fields and the example contract the sweep test asserts."
  - task_id: "psl-2-5"
    handoff: "commit e77fcb8b (scripts/prefix-rename diff)"
    notes: "Precedent for hand-editing reconciliation.md (its D1) instead of rerunning reconcile.mjs mid-phase; mirrored its dated-note form."
tool_friction:
  - pattern: "Line citations shifted by my own insert"
    detail: "I cited reconciliation.md line numbers taken before I inserted the two-line psl-2-7 note above the Forms table, so every cited form line was off by 2. I re-ran rg -n after all edits and corrected the handoff."
    count: 1
  - pattern: "Plain rg over a tree that may be gitignored or a nested repo"
    detail: "An rg -c over site/web/app/themes and docs-site/src returned nothing, which is ambiguous between no hit and skipped. I re-ran it as git ls-files -z | xargs -0 rg (and git -C docs-site ls-files) to make the zero trustworthy."
    count: 1
  - pattern: "git ls-files | xargs rg exits 123"
    detail: "Exit 123 (some batch had no hit) surfaced as a tool error even though the output was complete. Expected per shell-hazards 9; I read the output, not the code."
    count: 1
clean_runs:
  - "Importing the checker's own loadContract/allowSpans/findLineHits/listDomainFiles into a scratch .mjs gave an exact before/after rule comparison (12 reconciliation flips; 27 -> 0 uncovered with a HEAD-rules control) without touching the repo."
  - "check:prefix, the per-slice runs and both Vitest runs passed first time, each exit code read from its own command with output to scratch log files."
suggestions:
  - "generator/prompt.md: when an evaluator flags a decision-class finding beside mechanical ones, say explicitly whether the generator should fix the mechanical findings before returning `decision: needed` (I did; the prompt's 'stop' wording left it implicit)."
  - "When a handoff cites line numbers in a file the same step edits, take the citations after the last edit (re-run rg -n), never from the pre-edit read."
```

## Iteration 2

```yaml
agent_step: generator
predecessor_reads:
  - task_id: "psl-2-7"
    handoff: "handoffs/generator-result-1.md"
    notes: "Own iteration 1: F2 fix and the F1 option text; line-pointers carried forward."
  - task_id: "psl-2-7"
    handoff: "handoffs/decision-1.md"
    notes: "Maker chose F1 option (a): harness note plus A3 limit; no hook change."
tool_friction:
  - pattern: "Edit tool dropped a trailing space at the end of new_string"
    detail: "Inserting the note with an old_string/new_string that ended in '#   K ' lost one space of the K line's column alignment; git diff showed it and a second Edit restored it. Anchor such edits on a line end instead of a trailing space."
    count: 1
  - pattern: "jq precedence of `not or`"
    detail: "`select(... | test(\"^vendor/\")) | not or ...)` parsed as piping into `not or`, giving 'Cannot index boolean'. Rewrote it with a bound `$f` and parenthesised `(($f|startswith(\"vendor/\"))|not) or (...)`."
    count: 1
  - pattern: "Batched lesson reads overflowed the Bash output limit"
    detail: "A loop printing 25 lines of five lesson files went over 30 KB and was persisted to a file; the preview was enough because iteration 1 had already applied them."
    count: 1
clean_runs:
  - "Full gate list (make test, both Vitest suites, check-pot, check:schema, both lint:config gates, release:free, plugin-check) passed first time, sequentially, each exit read from its own command into scratch logs."
  - "Reading first-party PrefixAllGlobals items per pass straight from build/pcp-report.json with jq gave exactly the two expected F1 lines."
suggestions:
  - "generator/prompt.md: give the jq one-liner for 'first-party PrefixAllGlobals items in every pass' (file not under vendor/ or under vendor/section-editor-kit/) so each step does not rebuild it."
  - "documentation/prompt.md: the A3 Validation Method text hardcodes 'the real run's prefix findings (none)'; make it state-driven ('as the newest evaluator reports'), since a decision can accept a harness-only item."
```
