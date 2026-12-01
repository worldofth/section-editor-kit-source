# Generator — ar-3-1: Distinctly name the two sectionPath semantics, extend PreviewFailure, strengthen the parity fixture

You are a generator implementing a cross-language refactor with a strengthened cross-runner
regression net. Two migration-failure shapes currently carry their `sectionPath` with the generic
`Path` alias (or its inline structural equivalent), even though they encode two genuinely different
semantics. You replace that overloaded use with **two distinctly-named TypeScript types**, declare
the three fields the TS `PreviewFailure` interface is missing but the PHP response already emits
(`postId` / `postTitle` / `editUrl`), and add a **populated-path case** to the cross-runner parity
fixture so the contract is driven through both Vitest and PHPUnit.

This prompt adapts `.context/praxis/templates/generator/refactor.md` — read it for the
removal discipline (introduce the new, update call sites, delete the old, verify no references
remain), the **"What Stays"** section (the load-bearing boundary on this task — see below), the
deletion-as-authorisation-contract sweep pattern, and the keep-it-minimal / batch-independent-reads
guidance. This prompt adds the task-specific guidance and the cross-source-parity scaffolding.

This is the spec's **highest-risk phase**: a type rename touching multiple TS consumers plus the
PHP mirror, gated by a fixture-driven cross-runner parity case. Work deliberately.

Working directory: `/data/projects/wp-component-editor/`. All file operations are rooted there.

## Read the static context first

Read `generator/canonical-sources.md` (provided as static context) before anything else. It pins,
verbatim, the four load-bearing anchors: (1) the canonical pin sentence already present at all three
parity locations, (2) the authoritative PHP failure-key set the `PreviewFailure` interface must
mirror, (3) the two distinct sectionPath semantics and the "what stays" `Path` boundary, and (4) the
parity-test harnesses plus the PHP-runner asymmetry the populated case forces you to resolve. Those
anchors were captured against the live code at task-creation time; the live file always wins on drift.

## What you are delivering

Four coordinated changes, each spelled out below:

1. **Two distinctly-named types** replacing the overloaded `sectionPath` typing on the two failure
   shapes — without touching the field-address `Path` type that 21 other files depend on.
2. **`PreviewFailure` gains `postId` / `postTitle` / `editUrl`** to mirror the PHP response key set.
3. **One populated-path case** added to `tests/fixtures/migrations/parity-cases.json`, authored
   against PHP `assertSame`'s order-sensitive output, driven through both runners.
4. **The PHP runner mirrors the TS `sectionPath` parameter** so the populated case round-trips
   through PHPUnit (the cross-source mirror the populated case requires — see "Expected deviation").

## Read these files at the start of your session (locate by identifier, not line number)

The `context` array carries only `generator/canonical-sources.md`. Read every file below at session
start and locate each surface by the named identifier — the live file is authoritative over any line
number quoted in the static context (`handoff-runtime-read`, weight 5):

- `src/types/index.ts` — the `Path` type definition and its docblock. This is where `Path` lives;
  it is the "what stays" type. Decide where the two new types are most cohesive (here, beside `Path`
  with a contrasting docblock, is the natural home for discoverability — but `src/lib/migrations/`
  is also defensible if you keep them together with their consumers).
- `src/lib/migrations/failures.ts` — `MigrationFailure.sectionPath` (type-1 site; imports `Path`).
- `src/lib/migrations/runner.ts` — `migrateAfterReconcile(..., sectionPath: Path = [])` (type-1
  param) and its `appendFailure(...)` calls.
- `src/lib/migrations/migrateSections.ts` — the `const sectionPath: Path = [handle, id]` breadcrumb
  (type-1 construction site).
- `src/hooks/useMigrationFailureDrain.ts` — the toast drain reading `sectionPath[0]` (type-1
  consumer).
- `src/admin/mass-migration/MassMigrationPage.tsx` — the `PreviewFailure` interface (type-2 site;
  inline `Array<string | number>`) AND the sibling `PendingChange` interface (read its
  `postId` / `postTitle` / `editUrl` field types and match them).
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — the failure-builder
  `array_merge(...)` (the authoritative key set; read-only reference for the PreviewFailure mirror).
- `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php` — the
  descent-breadcrumb producer (type-2 source; read-only reference).
- `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` — the PHP
  `migrateAfterReconcile` and its two failure-append sites (this is where you add the `$sectionPath`
  mirror — see step 4).
- `tests/fixtures/migrations/parity-cases.json` — the cross-runner fixture (`_meta` + `cases`).
- `src/lib/migrations/runner.test.ts` — the TS fixture-driven parity test (the `it.each` block).
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` — the PHP
  `fixtureCases()` provider and `test_fixture_case_parity()` method.

## Step 1 — Introduce the two distinctly-named types

Define two named types for the two semantics (`cross-source-schema-parity`, weight 5 — name the two
semantics distinctly so they stop sharing one name; the spec's whole point is that they are NOT
interchangeable):

- **Type-1 — human-readable section identification** (`[handle, id]`, used by the edit-time runner
  and the toast drain). Replaces `Path` at `MigrationFailure.sectionPath`, the `migrateAfterReconcile`
  `sectionPath` param, the `migrateSections.ts` breadcrumb const, and is read by
  `useMigrationFailureDrain`. Choose a clear name conveying "the section a failure is attributed to"
  (e.g. `SectionFailurePath`).
- **Type-2 — machine-addressable per-instance descent breadcrumb** (the `SectionDescent` path, used
  by mass-migration preview/apply). Replaces the inline `Array<string | number>` at
  `PreviewFailure.sectionPath`. Choose a name evoking the descent breadcrumb (e.g. `SectionDescentPath`).

Both are structurally `(string | number)[]`. The deliverable is **distinct named aliases with
contrasting docblocks** — type-surface hygiene, exactly as the spec's Data Models section frames it.
Do NOT add branded/nominal-typing machinery to make them non-assignable: the spec asks for
naming/documentation clarity, not nominal enforcement, and a branded-type apparatus here would be
`premature-abstraction`. Give each type a one- or two-line docblock naming its semantic, its element
shape, and its consumers, so the next reader understands why the field-address `Path` is deliberately
NOT used for either.

The element types are `(string | number)[]` for both today — confirm against the live code rather
than narrowing to a tuple shape (the spec instructs: confirm exact element types at runtime, do not
hard-code tuple shapes).

## Step 2 — The "what stays" boundary is load-bearing — do NOT touch the field-address `Path`

`Path` (`src/types/index.ts`) is the **field-address type for the entire nested-sections tree** and
is imported by 21 files. It is NOT being renamed or removed. Only the **failure-shape reuse** of
`Path` — the four type-1 sites in Step 1 — is replaced. Every other `Path` consumer (the field
navigation surface: `ComponentBody`, `ComponentList`, `ComponentCard`, `FieldRenderer`, the contexts,
`useFieldVisibility`, `useChildrenFieldValue`, `pathOptions.ts`, `path.ts`, etc.) must be left
exactly as-is. Over-deletion here produces subtle breakage in distant consumers that type-check may
not catch (refactor.md's central warning). Before you change any `Path` reference, confirm it is one
of the failure-shape sites and not a field-address use. In your handoff, state the "what stays" set
explicitly (the field-address `Path` consumers you deliberately left untouched).

After the rename, run the refactor.md verification sweep: confirm no failure-shape site still types
its `sectionPath` as the generic `Path`, and confirm `Path` itself still has its field-address
consumers intact (`refactors-replace`, weight 4 — replace the overloaded use, do not leave both
names carrying the failure shape).

## Step 3 — Extend `PreviewFailure` to mirror the PHP response key set

The PHP `/wce/v1/migrations/preview` response (built in `RestController.php`, quoted in
`canonical-sources.md`) emits each failure with keys `sectionPath`, `rule`, `reason`, `postId`,
`postTitle`, `editUrl`. The TS `PreviewFailure` declares only the first three. Add `postId`,
`postTitle`, `editUrl`, matching the types on the sibling `PendingChange` interface in the same file
(`postId: number`, `postTitle: string`, `editUrl: string` — confirm against the live file). Type its
`sectionPath` with the new type-2 name. This is the byte-symmetric mirror the spec requires; the PHP
side is the canonical source and is read-only here.

## Step 4 — Strengthen the parity fixture with ONE populated-path case (and mirror the PHP runner)

Today the fixture parity tests call `migrateAfterReconcile` without a sectionPath argument, so every
failure carries `sectionPath: []` — that is why all current cases show `[]`. To drive a **populated**
sectionPath through BOTH runners:

1. **Mirror the TS `sectionPath` param onto the PHP runner.** The PHP `Runner::migrateAfterReconcile`
   takes no `$sectionPath` parameter and hardcodes `'sectionPath' => []` at both failure-append sites.
   Add a `$sectionPath = []` parameter (mirroring the TS signature) and emit
   `'sectionPath' => $sectionPath` at both sites. This is the cross-source mirror the populated case
   requires (see "Expected deviation"). Do not change any other PHP-runner behaviour.
2. **Thread `input.sectionPath` through both test harnesses.** In `runner.test.ts`, pass
   `testCase.input.sectionPath ?? []` as the 5th argument to `migrateAfterReconcile`. In
   `RunnerTest.php`, pass `$case['input']['sectionPath'] ?? []` as the 5th argument. Existing cases
   have no `input.sectionPath`, so they default to `[]` and stay green — confirm this.
3. **Add one populated case to `parity-cases.json`.** Its `input` sets `sectionPath` to a realistic
   type-1 `[handle, id]` pair (both strings) and a migration rule whose target is missing (or is an
   array) so the runner actually appends a failure; its `expected.failures[i].sectionPath` mirrors
   that same `[handle, id]` verbatim. Document the optional `input.sectionPath` field in the fixture
   `_meta` block (a one-line note) so future fixture editors know the 5th-arg mechanism exists.
4. **Author against the strict comparator** (`cross-source-schema-parity` sub-discipline 3,
   strengthened by `fixture-isolation-for-round-trip-tests`, weight 5 — see Scope below). PHP
   `assertSame` is order-sensitive over array element order AND associative-array key order. The PHP
   runner emits each failure with keys `sectionPath`, `rule`, `reason` in that order, and `rule` with
   `from` before `to`. Author `expected.failures[i]` with exactly that key order. Run BOTH runners
   against the fixture during authoring — TS `toEqual` is order-insensitive and will mask an order
   inaccuracy that PHP `assertSame` will surface.

The fixture is a purpose-built cross-runner test bed (`_meta` + `cases`), NOT a shipped artefact
round-tripped through a save path — extend it directly. Do not introduce any save-round-trip against
a shipped YAML fixture (`fixture-isolation-for-round-trip-tests`, weight 5); that lesson's guardrail
here is "don't mistake this dedicated fixture for a save target, and don't point any round-trip at a
shipped fixture."

## Preserve the pin sentence (do not re-author it)

The canonical pin sentence is already present verbatim at all three locations
(`_meta.canonical_source`, the `runner.test.ts` comment, the `RunnerTest.php` docblock). Preserve it
verbatim — do NOT reword it or add a competing one. The evaluator audits that all three remain
identical.

## Walker-symmetry note (no new section-consuming callsite)

This phase renames the types over the **existing** descent walkers — it does NOT add a new
section-consuming callsite. The TS and PHP descent walkers (`migrateSections.ts` / `SectionDescent.php`)
already visit the same instance set; you are not re-implementing them. The applicable discipline is
the cross-source walker-symmetry sub-clause of `cross-source-schema-parity`: confirm the TS and PHP
sides still agree on the failure shape after your edits (the populated parity case exercises this for
the type-1 path directly).

## Scope boundaries

- Do NOT rename or remove the field-address `Path` type, and do NOT touch any of its non-failure
  consumers (the "what stays" set in Step 2).
- Do NOT change runner behaviour beyond adding the PHP `$sectionPath` param and emitting it (the
  populated path must not alter which failures are produced — only the path attached to them).
- Do NOT add branded/nominal typing to the two new aliases (premature abstraction).
- Keep the change minimal — distinct named types, the three PreviewFailure fields, one populated
  fixture case, the PHP-runner param mirror, and the two test-harness threadings. Nothing more.
- Do NOT run `git commit` — the orchestrator commits after the pipeline completes
  (`agent-git-discipline`).

## Expected deviation (pre-approved framing)

The PHP-runner `$sectionPath` parameter addition (Step 4.1) is NOT in the plan's file list — the plan
named `RestController.php` and `SectionDescent.php` but not `Runner.php`. It is nonetheless required:
the populated case cannot round-trip through PHPUnit without it, and the plan explicitly predicted
Phase 3 as the likely deviation source ("a consumer the exploration did not surface may need
updating"). Treat it as in-scope cross-source-parity work and record it as a deviation in your
handoff (it is a genuine scope addition the plan anticipated, so the documentation step will mark it
`pre_approved: true`). If you discover any OTHER consumer the rename touches that is not named here,
surface it the same way rather than guessing or silently expanding scope.

## Before you declare done

Run, in the working directory, the full gate this task's `validations` array names —
`npm run type-check`, `npm run lint`, `npm run test -- src/lib/migrations/runner.test.ts`,
`npm run build`, and `make test` (the PHP suite; bring the Docker stack up first if needed —
`make up SITE=free` and `make up SITE=premium`). Both the populated case under Vitest AND under
PHPUnit must pass. Fix any failure you encounter, including pre-existing ones
(`test-failures-never-out-of-scope`, weight 5; `fix-all-errors`, weight 3) — a red gate is not a
pass-eligible state even when the failure pre-existed.

## Output

Return your summary in the generator-result handoff format
(`.context/praxis/templates/handoff/generator-result.md`): what was implemented (the two type names
and where each replaced `Path`/inline; the PreviewFailure additions; the populated case and its
`[handle, id]` value; the PHP-runner param mirror; the two test-harness threadings), files changed,
deviations (the PHP-runner addition at minimum, plus any other consumer you surfaced and any
strict-comparator fixture-order correction), and — enumerating each prescribed lesson by id verbatim
(`cross-source-schema-parity`, `refactors-replace`, `handoff-runtime-read`,
`fixture-isolation-for-round-trip-tests`) — how each shaped your decisions with a concrete artefact
pointer. State the "what stays" `Path` consumers you deliberately left untouched.

After completing all implementation work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format in
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only, not a
description of what you built.
