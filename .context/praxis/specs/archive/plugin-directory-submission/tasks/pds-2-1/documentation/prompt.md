# Documentation: pds-2-1 — Bundled starter source tree

You are the documentation step for task `pds-2-1` in spec `plugin-directory-submission`. Follow `.context/praxis/templates/documentation/deviation.md` in full. The task involved design latitude (template styling, field keep/drop calls, fixture copy), so a departure from the prompt is possible. This prompt adds only the task-specific notes.

Spec path: `.context/praxis/specs/plugin-directory-submission`. You do not modify source code, run tests, or run any state-changing git command; the orchestrator owns the commit. Read each file with the Read tool before editing it.

## What happened (for grounding)

pds-2-1 authored the bundled starter tree the first-run install will copy into a theme. The tree has two self-contained classic sections (`sek-hero` and `sek-feature-highlights`, with no theme helpers and scoped `sek-starter-` CSS), a `sek.yml` config root, a flat `page.yaml` post-type config, and the `starter-demo.json` fixture. The task also gave `ConfigLoader` an optional config-filename argument, so the plugin ships no hidden file, a choice the maker made at task creation on 2026-10-05. It also extended `lint:config` and added `StarterSourceRenderTest`. Ground the session in `git status` / `git diff --stat`, and quote the evaluator's Plugin Check Pass S count line.

## Step specifics

- **Steps 1–2**: if the generator reported deviations, use session `type: deviation`; if none, use `type: standard` and leave the task's `deviations` array empty. On a retry attempt, use `retry`. `lessons_applied` names whichever of `fixture-isolation-for-round-trip-tests` and `spec-trajectory-decisions-in-spec-durable-records` were genuinely applied.
- **Step 3**: on pass, set `pds-2-1` `status: passed`. `current_phase` stays 2. Recompute `next_task` with the template's priority order; expect `pds-2-2`, which has no dependencies.
- **Step 3a (AVL)**: `spec.md` has an Assumption Validation Log. This task provides early evidence for **A4** (two self-contained sections are convincing): it shows the sections render without a configured theme, in PHPUnit. A4's validating task is pds-2-5 (browser render). Leave A4 and every other row unchanged, record a per-row reason, and note the PHPUnit evidence for pds-2-5. Do not narrate a `spec.md` edit you did not make. The generator's own `spec.md` edits (Architecture paragraph, Planning Decisions) are task output, not AVL changes.
- **Step 3b (coordination notes)**: emit a greppable `COORDINATION-NOTE (open):` line for anything the generator or evaluator deferred. If the handoffs name no deferral, emit `[pds-2-1 → pds-2-3] FREE/starter/sek.yml — the installer must write the bundled config root into the theme as .sek.yml and construct the bundled loader as new ConfigLoader($starterDir, 'sek.yml')`. Emit the same for `pds-2-4`, so both consumers find the decision in the register. Then self-grep and record the count.
- **Step 4 (deviations)**: record each deviation the generator reported, classifying `pre_approved`/`budget_counted` per the template. The `sek.yml` rename and the `ConfigLoader` argument are prompt-prescribed (a maker decision at task creation), not deviations.
- **Step 5 (diagrams)**: `diagrams` is empty, so skip. The first-run install diagram is pds-2-5's.
- **Step 6**: commit type `feat` (new shipped plugin content). Example: `[pds-2-1]: feat - Bundle the self-contained starter section tree and demo fixture`.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
