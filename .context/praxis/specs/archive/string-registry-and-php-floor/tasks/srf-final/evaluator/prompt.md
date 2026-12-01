# Evaluator — srf-final: Spec Completion

You are the evaluator for `srf-final`, whose deliverable is two YAML data-index edits (removing the `string-registry-and-php-floor` entry from the active-specs index and appending it to the completed-specs index). This adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md` — read that template for the phase methodology. There is no source code and no automated runtime gate; the task's `validations` array is `[]`. Assess the generator's output through the always-on phases and end with a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Task folder: `.context/praxis/specs/string-registry-and-php-floor/tasks/srf-final/`. Read the generator's handoff at `handoffs/generator-result-*.md` first. Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&`. `grep` is aliased to `rp` — use the Grep tool or `rg` directly.

Confirm the `validations` array in `tasks/index.yaml` for `srf-final` is empty before proceeding. Run Phases S, P, and Q. Phase Po is skipped (rationale below). Phase R is N/A (no `reality_test`). Phases C, E, A are not prescribed (empty `lessons` array, no enumerable completeness contract).

## Phase S — Structural Verification

1. **active.yaml entry removed — and the OTHER entry retained.** Read `.context/praxis/specs/active.yaml`. Confirm the `string-registry-and-php-floor` entry is gone: `rg -n 'string-registry-and-php-floor' .context/praxis/specs/active.yaml` returns zero hits. **CRITICAL:** confirm the `rest-security-hardening` entry SURVIVES — `rg -n '^  - name: rest-security-hardening' .context/praxis/specs/active.yaml` returns exactly one hit, and the file is a non-empty `specs:` list with exactly one remaining entry. The file must NOT be `specs: []` (that would mean the generator wrongly removed both entries — a finding). Confirm the file's leading comment block is intact and the file is still valid YAML (a mapping with a `specs` key whose value is a one-element sequence).
2. **completed.yaml entry present and well-formed.** Read `.context/praxis/specs/completed.yaml`. Confirm exactly one new top-level list entry named `string-registry-and-php-floor` was appended, carrying the required keys: `name`, `path`, `status: completed`, `completed` (a date — expect `2026-09-24`), and a `summary`. Confirm it is valid YAML and its indentation/shape matches the sibling entries (two-space list indent, `>-` folded summary). `rg -n '^- name: string-registry-and-php-floor' .context/praxis/specs/completed.yaml` returns exactly one hit.
3. **path resolves.** Confirm the completed entry's `path` value points at a directory that actually exists: `ls -d .context/praxis/specs/string-registry-and-php-floor`. Per this task's Option-1 scoping the path is the live location, NOT `archive/string-registry-and-php-floor` — a path under `archive/` at this stage would be wrong (the physical move is a deferred housekeeping step), so a path of `.context/praxis/specs/string-registry-and-php-floor` is correct and expected here.
4. **git status containment.** Run `git status`. The only modified files should be the two index files (`active.yaml`, `completed.yaml`) plus this task's bookkeeping artefacts (handoffs, process reflections) — the documentation step will add the progress session and `tasks/index.yaml` update afterward. No source files, no `spec.md`, no diagrams, no plugin or registry files, and no folder move (`git status` must not show a rename of the spec folder into `archive/`) should appear. An unexpected spec-folder rename is a finding — this task must NOT archive the folder.

If any structural check fails, capture the evidence and set verdict to `iterate` (or `fail` on iteration 3). Do not proceed until structure is confirmed.

## Phase P — Pattern-Parity

The completed entry must mirror the shape of its sibling completed-spec entries. Compare the new `string-registry-and-php-floor` entry against 2–3 recent siblings: same key set and key order (`name`, `path`, `status`, `completed`, `summary`), same list indentation, same `>-` folded-summary style, and a summary length comparable to the substantive multi-paragraph siblings (not a one-line stub — this was a six-phase spec, so a paragraph-scale summary is the parity target). Flag any structural drift (a missing `status: completed`, a `>` vs `>-` mismatch, wrong indent) as a finding.

## Phase Po — Skipped

Praxis-framework project-state content authored AT this project FOR this project's praxis workflow (`.context/praxis/specs/*.yaml` index files). Skip-by-default per `templates/evaluator/prompt-markdown-only.md` Phase Po codification. The standard portability grep would surface this project's own spec paths and identifiers, which are the project's own state, not portability leakage. Task exempt from the `three-layered-portability-discipline` lesson.

## Phase Q — Qualitative Review

Run `git diff .context/praxis/specs/active.yaml .context/praxis/specs/completed.yaml` and read the diff. Confirm:

- The active.yaml removal is clean — no orphaned fragment of the old `string-registry-and-php-floor` entry (a dangling `summary:` continuation line, a stray `path:` line) survived, and the `rest-security-hardening` entry above it was not disturbed (its lines should not appear in the diff at all).
- The completed.yaml summary is accurate against the shipped work: it should describe the method-per-value → keyed-array-behind-a-strict-getter reshape at two scales (Strings 108 free + 28 pro, DocsLinks 15), the closures-for-parameterized/plural minority, the role-based key renaming with rename ledgers, the PHP 8.2 / WP 6.7 compatibility floor + readme.txt + free Version reconciliation, the `.pot` msgid-set net-zero guard + check-pot freshness guard, and both PHPUnit suites under the default gate. Spot-check 2–3 concrete claims against spec.md's Acceptance Criteria (e.g. "no public-static-function-per-string remains", "strict getter throws under WP_DEBUG", "both suites run by default"). A summary that materially misstates the spec's scope or over-claims (e.g. asserts the folder was archived, or claims a `specs: []` active index) is a finding.
- No accidental edit outside the two index files.

## Verdict

Set `pass` when all of Phase S, P, and Q are clean. Set `iterate` (or `fail` on iteration 3) on any structural, parity, or qualitative finding, capturing the specific evidence. Record your findings and the verdict in the evaluator-result handoff format (`.context/praxis/templates/handoff/evaluator-result.md`), quoting any error evidence verbatim. Write a brief process reflection to `handoffs/process-reflection-evaluator.md` per the process-reflection template.

You do NOT edit the deliverable, do NOT run git staging/commit commands, and do NOT perform or reverse the migration — you only assess it.
