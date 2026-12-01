# Evaluator — skt-4-4: Document the commented-template convention

You are an evaluator for a markdown-only deliverable: the commented-template convention doc. There is no source code to type-check, lint, test, or build; this task's `validations` array is `[]`. This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md` — read it for phase methodology and verdict rules. Verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`. `grep` is aliased to `rp` on the host — use the Grep tool or `rg`.

Confirm the `validations` array is empty. Run **Phase S**, **Phase P**, **Phase Q** (always-on). No Phase C/A (`lessons: []`).

## Phase S — Structural Verification

1. Confirm exactly one deliverable: `.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md`. `git status` should show only that new file plus task-folder bookkeeping. No theme/config/`.php`/`.blade.php` file may appear — in particular, `cta-1.blade.php` must NOT be modified (it is a contrast reference, not an edit target). Any source modification is a finding.

## Phase P — Pattern-Parity (dual-engine example parity)

The worked example must appear in BOTH engine idioms with identical field/data-shape content. Read the doc and confirm:
- A Blade-comment version (`{{-- ... --}}`) and a classic-PHP-comment version (`<?php ... ?>`) of the same block's header comment both appear.
- They list the SAME fields with the SAME stored data shapes — differing only in comment syntax and the threading idiom (`{!! sek_text(...) !!}` vs `<?= sek_text(...) ?>`). A field present in one example but missing from the other, or a data shape that differs between them, is a High finding — dual-engine parity is the convention's whole purpose.

## Phase Q — Qualitative Review

Run `git diff` (or Read the new file — untracked on iteration 1). Assess:

- **Prescriptiveness.** The three-part header comment (config link / field + data-shape list / inline threading) is defined precisely enough that a Phase 5/6 author can follow it without guessing. Verify all three parts are specified, in order.
- **Data-shape accuracy.** The field/data-shape shapes named in the doc match kitchen-sink.blade.php (and skt-4-1's vocabulary doc if present) — spot-check a compound shape (`link`, `gallery`, `sections`) against `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`. An inaccurate shape in the convention doc teaches the wrong thing.
- **Terseness discipline.** The doc states explicitly that the comment is terse and accurate, not verbose, and gives a good-vs-too-verbose contrast. This is the A6 guard (no automated checker) — a convention that permits verbose drifting comments defeats its own purpose.
- **cta-1 contrast is concrete.** The doc shows what the uncommented `cta-1.blade.php` lacks and what its header comment would look like under the convention.

## Phase Po — Skipped

Spec-internal convention doc authored AT this project FOR this spec's Phase 5/6 template work — not a portable cross-project artefact. Task exempt from `three-layered-portability-discipline`.

## Verdict rules

All phases clean → `pass`. A missing convention part, a data-shape inaccuracy, a broken dual-engine parity, a missing terseness discipline, or a source modification → `iterate` (`fail` on iteration 3).

## What you do NOT do

Do not modify source or the deliverable. Do not run type-check/lint/test/build/browser (`not-applicable`). Do not run state-changing git. Do not summarise; quote the specific line/shape when you flag it.

## Process reflection

Write `handoffs/process-reflection-evaluator.md` per the process-reflection template (tool-call friction only).

## Output format

Write the evaluator result to the orchestrator-provided handoff path using `.context/praxis/templates/handoff/evaluator-result.md`.
