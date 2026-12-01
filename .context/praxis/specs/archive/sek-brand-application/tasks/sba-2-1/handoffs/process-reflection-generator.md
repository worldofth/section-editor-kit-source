agent_step: generator

## iter-3 addendum (this session)

predecessor_reads (iter-3):
  - task_id: "sba-2-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "iter-2's own deliverable — read in full to establish what was already fixed (Cause A/B) before touching anything, per the retry protocol's 'do not redo work that already passed' instruction."
  - task_id: "sba-2-1"
    handoff: "handoffs/evaluator-result-2.md"
    notes: "load-bearing for locating the exact blocking defect — Finding F1 named the file, line number, and both the stale and expected string values verbatim, which made the fix a single targeted Edit with no additional discovery needed."

tool_friction (iter-3): none — the evaluator's Finding F1 write-up quoted the exact stale line and file path, so the fix required zero Grep/Glob discovery.

clean_runs (iter-3):
  - "Evaluator's Finding F1 write-up quoted the exact stale line and file path verbatim, so the fix went straight to Read the surrounding lines, then Edit, with no discovery loop."
  - "Docker containers (both free and premium sites) were already up from a prior session, so php -l and make test ran without any make up preflight."
  - "make test end-to-end run (both PHPUnit suites, 717 tests total) completed cleanly on first invocation with no flakiness, confirming the single-line fix was gate-neutral."

suggestions (iter-3): none — this was the cleanest iteration of the three; a scoped, evaluator-pinpointed finding with zero ambiguity in root cause or fix location left no friction pattern to report.

## iter-1/iter-2 history (preserved below)

predecessor_reads:
  - task_id: "sba-1-1"
    handoff: "tasks/sba-1-1/handoffs/generator-result-3.md"
    notes: "Read to understand the ledger's authoring provenance (three iterations, what iter-3 corrected about the composer.json autoload-dev PSR-4 mapping) — load-bearing for trusting the WCE\\Tests row's boundary=code-config-cli classification and its regenerated-autoloader implication."
  - task_id: "sba-1-review"
    handoff: "tasks/sba-1-review/handoffs/review-fix-result-2.md"
    notes: "Read to understand which of the ledger's 5 iter-5 additions were 'beyond the human's literally-named three' (wce:* protocol, WCE_PM_CAPTURE) so I could correctly disposition wce:* as mine (sba-2-1) and WCE_PM_CAPTURE as not mine (sba-2-2) without re-deriving the classification from the ledger row alone."
tool_friction:
  - pattern: "grep alias trap did not apply inside Bash tool calls"
    detail: "The CLAUDE.md note about `grep` being zsh-aliased to `rp` in the user's interactive shell does not carry into this tool's Bash invocations — a bare `rg` call worked fine from the first command; no `grep`/`rp` confusion actually occurred, but I want to flag that the memory-file guidance is scoped to the user's interactive terminal, not this harness's Bash tool, in case a future session over-applies it."
    count: 0
  - pattern: "git mv leaves an empty directory stub when the source directory contains files that get moved one-by-one rather than via a real directory rename"
    detail: "After `git mv site/web/app/plugins/wp-component-editor-pro site/web/app/plugins/section-editor-kit-pro`, the old directory path still existed on the host filesystem (confirmed empty via `find`), and Docker's bind mount surfaced it as a phantom sibling of the real renamed directory in `docker exec ls`. Diagnosed by comparing `find` output across all four git-mv'd directories — only the pro-plugin move left a stub (the free plugin and packages/wpce-core moves were clean). Root cause not fully isolated (possibly file-count or untracked-file-interaction related) but the fix (`rmdir` once confirmed empty) was immediate once diagnosed."
    count: 1
  - pattern: ".gitignore un-ignore patterns silently drop new files from git status with no error"
    detail: "site/.gitignore un-ignores WordPress plugin directories by exact old name against a blanket ignore rule. The freshly-generated section.schema.json did not appear in `git status` at all (not even as `??`) after `npm run generate:schema` — no error, just silent absence. Traced via `git check-ignore -v` against the specific file, which is the only way to surface a gitignore-caused silent omission; a plain `git status` review would never have surfaced this on its own since the other 3 sibling schema files (already-tracked, renamed via git mv) DID show up normally."
    count: 1
  - pattern: "Edit tool requires prior Read in the same session even for a file whose full content was already seen via a Bash `cat` in the same turn"
    detail: "Three composer.json Edit calls failed with 'File has not been read yet' despite having just cat'd the files via Bash in the same response. Recovered by issuing explicit Read tool calls on the same three files, then re-running the edits as Write calls instead. Minor friction, fully recoverable, but worth noting the Read-tracking is tool-specific (Bash cat does not register as a Read)."
    count: 3
clean_runs:
  - "The blanket wce/WCE/Wce/wpce/WPCE -> sek/SEK/Sek substring-substitution script (Python, scoped to 7 clean directory trees with a 3-token exact-preserve list for sba-2-2-owned identifiers) worked correctly on the first run across 152 files — the single-prefix-consolidation design (Decisions Register item 1) meant a pure substring replace composed correctly for every compound identifier (WCEPro -> SEKPro, wce_config_action -> sek_config_action, data-wce-preview -> data-sek-preview) with zero hand-authored per-identifier rules needed beyond the cf-section-editor suffix-dropping special case."
  - "docker exec composer update (not install) correctly resolved the package-name change on the first attempt after `composer install` predictably failed with the expected 'package not present in lock file' error — the task prompt's own anticipation of this failure mode meant zero debugging time was spent on it."
  - "php -l and a bare `php -r` autoload-resolution smoke check (interface_exists/class_exists against the renamed namespaces) via the docker container already running for composer gave high-confidence verification of the PHP-side rename's runtime correctness without touching the boundaries around running full validation gates."
  - "iter-2: `rg -n \"WP_TESTS_LOAD_SEK_PRO\"` across the whole repo (no path scoping) found the complete blast radius of Cause B's out-of-scope rename in one call — one functional site plus eight docblock-only mentions — with no follow-up search needed to confirm completeness."
  - "iter-2: re-running the exact evaluator-cited commands (npm run type-check, npx vitest run scripts/lint-config.test.ts, npm run build:free/build:premium, make test) after each fix gave immediate, unambiguous confirmation that both root causes were closed, without needing to wait for the formal evaluator pass."
suggestions:
  - "For future large-blast-radius rename tasks with a single-prefix-consolidation design (Decisions Register item 1's 'wce'->'sek' rule), the task prompt could explicitly note that a directory-scoped blanket substring script is a viable execution strategy (rather than row-by-row manual edits) once the row set has been read in full — this would save the up-front analysis time spent confirming the substring-composition property (WCEPro -> SEKPro, etc.) held for every row before committing to the approach."
  - "Add a git-mv-leaves-stub-directory check to the Mechanics section of git-mv-heavy rename tasks: run `find <old-dir-path>` immediately after each git mv and rmdir if empty, rather than discovering it later via a docker bind-mount symptom."
  - "iter-2: when a task's Mechanics section calls out a specific file by name as 'the enforcement teeth' for a pipeline rename (as the evaluator prompt did for scripts/lint-config.test.ts), the generator prompt's own file-sweep list should include that file explicitly rather than relying on the generic 'tests move in lockstep' instruction — a named consumer file getting missed inside a 91-row task is exactly the failure mode a one-line explicit callout would prevent."
  - "iter-2: the cross-task boundary hazard (an sba-2-1-owned file, tests/bootstrap.php, referencing an identifier whose ledger row belongs to sba-2-2) is easy to introduce silently during a blanket substring-substitution pass, because the substitution script has no way to know a token inside an owned file is semantically a different task's row. A pre-substitution cross-check — diffing the full case-insensitive token list found in owned files against the ledger's per-token assigned_task column, flagging any token that appears in an owned file but is assigned elsewhere — would have caught this before the first mechanical gate run rather than after."
