# Task Creation Result — ar-5-2

## Task overview

`ar-5-2` ("Narrow confirmed over-scoped type-only exports + author TS-export-discipline lesson") is the
second task of Phase 5 in the `audit-remediation` spec — the act half of the phase's verify-then-act
split. It drops the `export` keyword on exactly the symbols `ar-5-1`'s dual-build verdict table confirmed
`over-scoped-type-only` (narrowing visibility while keeping the symbol), leaving everything test-only,
intentional, dynamic, or vendored untouched, and authors the new TS-export-discipline lesson via the
praxis write-then-register two-step. It depends on `ar-5-1` and sits downstream of the spec's explicit
review trigger (the human review of `ar-5-1`'s verdict table), so its narrowing scope is the reviewed,
confirmed-actionable subset — not a list this task can predict.

## Template catalogue patterns referenced

The generator prompt adapts `generator/general.md` (the task's advisory template and the right backbone
for small surgical TypeScript edits plus a lesson-markdown sub-deliverable). The load-bearing adaptation
is the **Predecessor Output section**, which is entirely runtime-read: `ar-5-1`'s
`export-verdict-table.md` and its generator handoff do not exist at task-creation time (`ar-5-1` runs
first under work-next), so the prompt forbids baking in a symbol list and directs the generator to read
`ar-5-1`'s deliverable + handoff (+ the review report) at runtime and narrow exactly the confirmed subset.
This is the `cross-category-schema-parity-via-predecessor-read` shape applied to a within-spec successor:
the successor reads the immediate predecessor's output before drafting. The lesson-authoring
sub-deliverable follows the documented praxis new-lesson pattern (write `lessons/{id}.md`, then register
in `index.yaml` and increment `total_lessons`), with the lesson's substance grounded in what the sweep
turned on (dual-build + dynamic-registry re-check before narrowing an "unused" export) rather than a
generic essay.

The evaluator adapts `evaluator/prompt.md` with a scope-containment focus rather than the full suite. The
documentation step uses `documentation/deviation.md` for the escalation-as-deviation path.

## Validations rationale

The `validations` array is `[type-check, lint, build]` — all three confirmed present in
`config/commands.json`. `type-check` and `lint` cover the `.ts`/`.tsx` `export`-keyword removals (the most
likely fallout is a type-check error if a narrowed symbol still has an importer the verdict table
misclassified, or a lint `no-unused` shift). `build` is included deliberately beyond a compile check: it
exercises tree-shaking under the premium profile, so a narrowing that is safe in the free build but breaks
premium resolution surfaces here (`premium-suite-default-test` discipline; the spec's Testing Strategy
names `npm run build` "to confirm tree-shaking still resolves"). `test` is excluded — no unit-test surface
changes (dropping an `export` keyword changes no behaviour a unit test asserts). `php-test` is excluded —
no PHP is touched. `browser` is excluded — there is no user-facing UI flow; the change is a
compile-time-only visibility narrowing. The lesson-markdown sub-deliverable has no automated gate, which
is why the evaluator adds an explicit Phase 2C registration check rather than relying on a validation
command.

## Prompt design choices

The generator prompt is optimised against the task's defining risk: **narrowing a symbol that is actually
live**. Even though `ar-5-1` classified each finding, the prompt requires a cheap per-symbol re-check
(`findReferences` + a dynamic-registry grep) at edit time before dropping any `export`, and makes the
escalation rule unambiguous — a symbol that turns out dynamically/feature-flag reached, or whose narrowing
would touch a declared non-goal, is a **blocker that fails the task**, surfaced to the human, not narrowed
with a caveat (`out-of-scope-validation`, weight 5; the spec's review trigger). The empty-set outcome is
explicitly licensed so the generator does not manufacture a narrowing to have something to do. The
evaluator's Phase 2 mirrors this: check A (only confirmed-actionable symbols narrowed, each still exists
unexported), check B (every declared non-goal — including the four Props interfaces and the vendored
shadcn primitives — demonstrably untouched), check C (the lesson authored AND registered with
`total_lessons` incremented by exactly one from its prior value of 63). Context arrays are empty on both
steps: the only inputs `ar-5-2` needs are `ar-5-1`'s runtime output and `lessons/index.yaml`, both read
live — a frozen snapshot would be stale because `ar-5-1`'s output post-dates task creation. Generator and
evaluator are `sonnet` (`ar-5-2`'s global `default_model`; small surgical edits plus a lesson, not
reasoning-heavy), documentation `haiku`. The documentation step uses the deviation variant so the
escalation-as-deviation path has the recording mechanics, and it records **no AVL row in scope for
`ar-5-2`** (A1/A2 were advanced by `ar-5-1`'s sweep, not the narrowing edits) — the inverse of `ar-5-1`.

## Concerns and risks

The primary risk is **a mis-classified `ar-5-1` verdict propagating into a wrong narrowing** — if the
sweep called a dynamically-reached symbol `over-scoped-type-only`, this task would narrow a live symbol.
This is mitigated at two layers: the generator's per-symbol edit-time re-check before dropping each
`export`, and `build` (premium-profile tree-shaking) catching a resolution break. It is the thing to watch
in review. A secondary consideration is that `ar-5-2`'s deliverable is **contingent on `ar-5-1`'s output
and the review outcome**, neither of which exists at task-creation time — the prompt is written to be
correct across the full range of outcomes (a non-empty actionable set, an empty set, and an escalation),
so it does not assume a particular result. The lesson-authoring sub-deliverable is low-risk (the
write-then-register pattern is well-worn), but the evaluator's Phase 2C guards the common miss of writing
the detail file without incrementing `total_lessons`. The plan's deviation budget expects Phase 5 to be a
likely deviation source; for `ar-5-2` specifically the expected deviation shape is an escalation
(`out-of-scope-validation`), which the documentation step records as a runtime, budget-counted divergence.
