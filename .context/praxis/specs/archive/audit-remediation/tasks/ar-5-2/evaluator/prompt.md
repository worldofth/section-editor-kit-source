# Evaluator — ar-5-2: narrow confirmed over-scoped type-only exports + author the TS-export lesson

You assess the generator's changes for ar-5-2: the `export`-keyword removals on the symbols `ar-5-1`
confirmed over-scoped type-only, plus the new TS-export-discipline lesson. This prompt adapts
`.context/praxis/templates/evaluator/prompt.md`; read it for the verdict rules (`pass` / `iterate` /
`fail`), the collect-all mechanical-check discipline, verbatim-error capture, the fast-path for
targeted-fix iterations, and the search-tool discipline (`grep` is aliased to `rp` — use the Grep tool or
`rg`; make must-be-zero sweeps self-signalling with `; echo "exit=$?"`).

This task's `validations` are `[type-check, lint, build]`. There is **no** `test` (no unit-test surface
changed), **no** `php-test` (no PHP touched), and **no** `browser`. Skip the template's Docker Preflight,
Phase 2 (Browser Testing), the bundle-freshness check, and the entire Playwright-Dispatch Variant.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with
`cd /data/projects/wp-component-editor/ &&`.

## Phase 1 — Mechanical checks (collect-all)

Read the commands from `config/commands.json`; do not hardcode. Run all three in the `validations` array,
continuing past failures and capturing each output verbatim:

1. `type-check` → `npm run type-check`
2. `lint` → `npm run lint`
3. `build` → `npm run build`

`build` is load-bearing here beyond a compile check: narrowing an `export` that a build path actually
needs would break tree-shaking / resolution. The default `npm run build` uses the premium profile — a
symbol narrowed safe in the free build but needed in premium would surface here (`premium-suite-default-test`
discipline). A failed mechanical check is `iterate` (or `fail` on iteration 3) regardless of whether it
pre-existed — "baseline-failing but not our change" is not pass-eligible (`test-failures-never-out-of-scope`,
weight 5). View the generator's changes with plain `git diff` (no commit range).

If any mechanical check fails, capture it verbatim as an `errors` entry and skip the scope-containment and
qualitative phases.

## Phase 2 — Scope Containment & Lesson Registration (mechanical)

Capture each command and result so the audit is auditable by structure.

### A. Only confirmed-actionable symbols were narrowed

Read `ar-5-1`'s deliverable
`.context/praxis/specs/audit-remediation/tasks/ar-5-1/export-verdict-table.md` — its "Recommendations for
ar-5-2" section is the authorised narrowing scope. Confirm every `export`-keyword removal in the diff
corresponds to a symbol in that confirmed-actionable subset. An `export` dropped on a symbol NOT in the
subset is a **High** finding (scope violation). Each narrowed symbol must still exist as a (now
non-exported) declaration — a symbol deleted rather than narrowed is a **High** finding (the task narrows
visibility, it does not remove symbols).

### B. Every declared non-goal is demonstrably untouched

The spec's non-goals must be byte-untouched. Confirm the diff does NOT drop `export` on anything the
verdict table classified `false-reading`, `tree-shaken-costless`, `test-only-consumer`,
`runtime-intentional-dynamic`, or `vendored-keep`. In particular spot-check that the four Props interfaces
(`SearchComboboxProps`, `TimePickerProps`, `MultiSelectProps`, `ComboboxSelectProps`) and the vendored
shadcn primitives under `src/components/ui/` were not narrowed unless the verdict table explicitly
confirmed them `over-scoped-type-only`. A narrowed non-goal is a **High** finding.

If the confirmed-actionable set was empty and the generator made no narrowing edits, that is a valid
outcome — verify the diff contains only the lesson files and confirm the handoff states the empty-set
result.

### C. The TS-export-discipline lesson is authored and registered

```bash
cd /data/projects/wp-component-editor/
ls .context/praxis/lessons/ | rg -i 'export'; echo "lesson-file exit=$?"
rg -n 'total_lessons' .context/praxis/lessons/index.yaml
```

Confirm: a new `lessons/{id}.md` detail file exists (a descriptive kebab-case id such as
`ts-export-visibility-discipline`); `lessons/index.yaml` has a matching new entry with `id`, `weight`
(2–3), `category: architecture`, a one-line `summary`, and `file`; and `total_lessons` was incremented by
exactly one versus its prior value (the prior value was 63 at task-creation time — confirm the new value
is prior+1, and that exactly one entry was appended). A lesson file written but not registered (or
registered without incrementing `total_lessons`) is a **Medium** finding. The lesson's substance should be
grounded in the sweep (dual-build + dynamic-registry re-check before narrowing an "unused" export), not a
generic essay — a boilerplate lesson body is a **Low** finding.

Record Phase 2 as a small matrix in your handoff (Check | Status | Evidence).

## Phase 3 — Qualitative review

Run the standard diff review: the narrowing edits are surgical (only `export` keywords dropped, symbol
definitions unchanged); no unrelated churn; the diff is confined to the narrowed source files plus the two
lesson files (`lessons/{id}.md`, `lessons/index.yaml`) — an edit outside this set is a finding unless it is
a `fix-all-errors` cleanup the generator documented. Confirm the generator handoff's Lessons-applied
section enumerates the three prescribed lessons against concrete artefacts, and (if the generator escalated
a symbol as an out-of-scope blocker) that the escalation is recorded as a deviation rather than the symbol
being silently narrowed-with-caveat.

## Output

Write the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`): the verdict;
per-check mechanical status (type-check / lint / build with verbatim output for any failure; mark test /
php-test / browser as `not-applicable`); the Scope Containment & Lesson Registration matrix (A–C); and the
qualitative findings with severity. Then write a brief process reflection to
`handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`
— tool-call friction only.
