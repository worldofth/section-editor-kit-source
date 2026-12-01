# Task Creation Result — ar-3-1

## Task overview

`ar-3-1` ("Two distinctly-named sectionPath types + PreviewFailure fields + populated parity case
(TS+PHP)") is the single implementation task of Phase 3 (sectionPath / PreviewFailure contract
hygiene) in the `audit-remediation` spec, and the spec's highest-risk task — a cross-language type
refactor touching multiple TS consumers plus the PHP mirror, gated by a fixture-driven cross-runner
parity case. It addresses an audit finding the spec confirmed: the two migration-failure shapes carry
their `sectionPath` with the generic `Path` alias (or its inline structural equivalent) even though
they encode two genuinely different semantics — a human-readable `[handle, id]` identification (the
edit-time runner / toast drain) and a machine-addressable per-instance descent breadcrumb (the
`SectionDescent` path, mass-migration preview/apply). The task splits them into two distinctly-named
types so they stop sharing one name, declares the three fields the TS `PreviewFailure` interface is
missing but the PHP response already emits (`postId` / `postTitle` / `editUrl`), and adds a
populated-path case to the parity fixture driving both Vitest and PHPUnit. It fills the phase's entire
implementation deliverable; `ar-3-review` reviews it. No Assumption Validation Log row is in scope this
phase (A1/A2 validate in Phase 5, A3 was reality-tested in Phase 2, A4 is a scheduling assumption).

## Template catalogue patterns referenced

The generator prompt adapts `generator/refactor.md` as the structural backbone — the deliverable
replaces an overloaded type use with two distinct ones and the old single-name use must not survive
(`refactors-replace`). refactor.md's **"What Stays"** section is the load-bearing pattern here: a
task-creation-time read of the live code (delegated to an Explore subagent, `handoff-runtime-read`)
corrected the plan's framing. The plan called `Path` "the overloaded type on the two failure shapes",
but `Path` is in fact the field-address type for the entire nested-sections tree, imported by **21
files**; `PreviewFailure.sectionPath` is already an inline `Array<string | number>`, not `Path`. Only
the four type-1 failure-shape sites (`failures.ts` `MigrationFailure.sectionPath`, `runner.ts`
`migrateAfterReconcile` param, `migrateSections.ts` breadcrumb, the `useMigrationFailureDrain` read)
reuse `Path` and get the new type-1 name; the ~17 field-address consumers are the "what stays" set,
and over-deleting into them is refactor.md's central failure mode.

Combined onto that backbone is the `cross-source-schema-parity` (weight 5) four-layer defence: a
`generator/canonical-sources.md` static-context file (sub-discipline 1) quoting verbatim the canonical
anchors — the already-present pin sentence at all three locations, the authoritative PHP
`RestController.php` failure-key set the `PreviewFailure` interface must mirror, the two breadcrumb
sources, and the parity-test harnesses — plus a generator directive to author the populated case
against the strict comparator (sub-discipline 3) and an evaluator confirmatory grep matrix
(sub-discipline 2). The evaluator prompt embeds the Cross-Source Parity Audit adapted from
`templates/evaluator/php-cross-source-parity.md`. `fixture-isolation-for-round-trip-tests` (weight 5)
is applied as a guardrail: the parity fixture is a purpose-built cross-runner test bed (extend it
directly), and no save-round-trip against a shipped fixture is introduced.

## Validations rationale

The `validations` array is `[type-check, lint, test, build, php-test]` — all five confirmed present in
`.context/praxis/config/commands.json` (`type-check` → `npm run type-check`, `lint` → `npm run lint`,
`test` → `npm run test --`, `build` → `npm run build`, `php-test` → `make test`). `type-check` and
`lint` cover the TS type rename and the PreviewFailure extension across `.ts`/`.tsx`. `test` (scoped to
`src/lib/migrations/runner.test.ts`) exercises the TS side of the populated parity case. `build` is
included because the type change touches the migrations module and the PreviewFailure response shape —
the spec's Testing Strategy names `npm run build` for Phase 3, and a build confirms tree-shaking still
resolves the renamed surfaces. `php-test` (`make test`) is the load-bearing gate: the populated case
must pass under PHPUnit's order-sensitive `assertSame`, which is the strict comparator the whole
parity discipline is authored against. `browser` is excluded — the deterministic acceptance evidence
is the cross-runner fixture under both unit runners, not a live UI pass; adding a browser pass would
add a Docker-UI dependency without strengthening the type/parity assertion.

## Prompt design choices

The generator prompt is optimised against the three ways this task silently breaks. First,
**over-deletion of the field-address `Path`** — the prompt and the static context pin the "what stays"
boundary explicitly (the 21-file blast radius, of which only four are failure-shape sites), instruct
the generator to confirm each `Path` reference is a failure-shape site before changing it, and the
evaluator spot-checks that no field-navigation `Path` consumer is in the diff. Second, **the PHP-runner
asymmetry**: the PHP `Runner::migrateAfterReconcile` takes no `$sectionPath` param and hardcodes
`'sectionPath' => []`, so the populated case cannot round-trip through PHPUnit without mirroring the
param onto the PHP runner — a `Runner.php` change not in the plan's file list. The prompt names this as
in-scope cross-source work and the expected, plan-anticipated deviation, so the generator adds it
deliberately rather than discovering it mid-flight or skipping the populated case. Third, **strict-comparator
fixture order**: PHP `assertSame` is order-sensitive over both element order and associative-array key
order, while TS `toEqual` is not, so the prompt directs authoring `expected.failures[i]` with the PHP
runner's emission key order (`sectionPath`, `rule`, `reason`) and running both runners during authoring.

The one static context file, `generator/canonical-sources.md`, was chosen deliberately over the
all-runtime-read shape `ar-1-1`/`ar-2-1` used: `cross-source-schema-parity` specifically prescribes a
verbatim-quote static-context anchor for the canonical source, and the load-bearing anchors here (the
exact PHP failure-key array and order, the already-present pin sentence, the PHP-runner asymmetry) are
precisely the things that drift silently and benefit from being pinned verbatim. The prompt still pairs
it with an in-prompt runtime-read list (locate by identifier, not line number) so the generator works
against the live consumer surfaces. The `php-cross-source-parity.md` evaluator template is referenced
by path (read at runtime for the full grep recipes) and its checks embedded inline tuned to ar-3-1's
identifiers, rather than added as a context-array entry — context-array paths must resolve under the
task folder, and that template lives under `templates/`.

The generator and evaluator steps are set to `model: opus` (departing from the standard-task default
sonnet): ar-3-1's global `default_model` is opus (the planner's deliberate signal for the spec's
hardest task), and both the byte-symmetry implementation reasoning and the strict-comparator audit are
subtle enough to warrant it. Documentation remains haiku.

## Concerns and risks

The principal risk is scope creep into the field-address `Path`: a generator that reads "replace the
overloaded `Path`" without internalising the "what stays" boundary could rename `Path` itself or edit
its field-navigation consumers, breaking 21 files. This is mitigated heavily — the static context, the
prompt's Step 2, and an evaluator High-finding check all pin the boundary — but it remains the thing to
watch in review. A secondary risk is that the populated case is authored to pass Vitest's permissive
`toEqual` while silently failing PHPUnit's `assertSame`; the `make test` gate is the backstop, and the
prompt front-loads the strict-comparator discipline, but a generator that iterates against Vitest alone
could burn a PHP iteration on key order — an acceptable, well-understood iter-1→iter-2 shape. The
PHP-runner param addition is a real scope expansion beyond the plan's file list; it is framed as the
expected pre-approved deviation, but if the PHP runner's structure differs from the captured anchor
(e.g. more than two failure-append sites, or a shared helper), the generator must adapt — the prompt
directs it to surface any further consumer rather than guess. The deviation budget expects 1–2 across
the whole spec; this task is the plan's named most-likely source, and at minimum the PHP-runner
addition (pre_approved, not budget-counted) is expected, with any strict-comparator fixture correction
a plausible budget-counted second.
