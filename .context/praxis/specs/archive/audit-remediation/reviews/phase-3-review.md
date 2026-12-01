# Code Review: audit-remediation - Phase 3: sectionPath / PreviewFailure contract hygiene

## Summary

Phase 3 is the spec's single highest-risk phase: a cross-language type rename touching multiple
TypeScript consumers plus the PHP mirror, gated by a fixture-driven cross-runner parity case. It has
one implementation task, `ar-3-1` (status `passed`, type `deviation`, one pre-approved deviation), and
this review (`ar-3-review`).

The task delivered four coordinated changes, all of which land exactly as the task-creation reasoning
and `generator/canonical-sources.md` anchors intended:

1. **Two distinctly-named TS types** added to `src/types/index.ts` beside `Path` —
   `SectionFailurePath` (type-1, operator-readable `[handle, id]` identification) and
   `SectionDescentPath` (type-2, machine-addressable descent breadcrumb) — each with a contrasting
   docblock, both structurally `(string | number)[]`. No branded/nominal apparatus added.
2. **`PreviewFailure` brought into key-set parity** with the PHP failure-builder: `postId: number`,
   `postTitle: string`, `editUrl: string` added, matching the sibling `PendingChange` types verbatim.
3. **PHP `Runner::migrateAfterReconcile` gained an `array $sectionPath = []` parameter** emitted at
   both failure-append sites (was hardcoded `'sectionPath' => []`) — the pre-approved, plan-anticipated
   deviation that lets the populated case round-trip through PHPUnit.
4. **One populated parity case (`case 15`)** added to `parity-cases.json` with
   `input.sectionPath = ["hero", "hero-1"]` driving a target-missing failure, authored in PHP emission
   key order, with both harnesses threading `input.sectionPath ?? []` as the 5th argument.

The "what stays" boundary — the field-address `Path` and its ~17 field-navigation consumers — was held
intact: the diff touches only the four type-1 failure-shape sites plus the consumer-side test fixture.
All five validation gates pass independently (type-check, lint, test, build, php-test). The work is
sound; I found no Critical, High, or Medium findings.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| src/types/index.ts | +41/-0 | PASS — two named types + contrasting docblocks; `Path` definition unchanged (only a NOTE appended) |
| src/lib/migrations/failures.ts | +2/-2 | PASS — `MigrationFailure.sectionPath` → `SectionFailurePath`; import swapped |
| src/lib/migrations/runner.ts | +5/-3 | PASS — `migrateAfterReconcile` param → `SectionFailurePath`; `Path` kept for field-address helpers |
| src/lib/migrations/migrateSections.ts | +2/-2 | PASS — breadcrumb const → `SectionFailurePath`; `Path` dropped (no other use) |
| src/admin/mass-migration/MassMigrationPage.tsx | +10/-1 | PASS — `PreviewFailure.sectionPath` → `SectionDescentPath`; +postId/postTitle/editUrl; `import type` added |
| src/admin/mass-migration/MassMigrationPage.test.tsx | +4/-0 | PASS — in-scope contract-shift fixup of `PREVIEW_RESPONSE_WITH_FAILURES` |
| src/lib/migrations/runner.test.ts | +4/-0 | PASS — optional `input.sectionPath?`; threads `?? []` as 5th arg |
| .../includes/Migrations/Runner.php | +9/-2 | PASS — `$sectionPath` param + 2 emit sites; pre-approved deviation |
| .../tests/Migrations/RunnerTest.php | +1/-0 | PASS — threads `$case['input']['sectionPath'] ?? []` |
| tests/fixtures/migrations/parity-cases.json | +26/-1 | PASS — `_meta` note + `case 15`; pin sentence verbatim & single-instance |

No field-address `Path` consumer (`ComponentBody`, `ComponentList`, `ComponentCard`, `FieldRenderer`,
contexts, `useFieldVisibility`, `useChildrenFieldValue`, `pathOptions.ts`, `path.ts`, etc.) appears in
the diff. `useMigrationFailureDrain.ts` is untouched (it reads the now-`SectionFailurePath`-typed field
transitively via `MigrationFailure`).

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` (`tsc -b --noEmit`) clean, exit 0 |
| Lint | PASS | `npm run lint` (`eslint .`) clean, exit 0 |
| Tests | PASS | `npm run test -- src/lib/migrations/runner.test.ts` → 38/38 passing (includes `case 15`) |
| Build | PASS | `npm run build` built in 2.85s, exit 0; massMigration/main bundle emitted |
| PHP-test | PASS | `make test`: free 462 (1 pre-existing skip), premium 255 OK; parity provider 19 data sets incl. `case 15` under `assertSame` (order-sensitive), re-run via `--filter test_fixture_case_parity --testdox` → OK (19 tests, 95 assertions) |

All five gates were re-run independently by this review (not merely read from the evaluator handoff);
results match the generator and evaluator reports exactly.

## What's Good

- **The "what stays" boundary held perfectly.** This was the spec's named central risk (over-deletion
  into the 21-file field-address `Path` blast radius). The diff is surgically scoped to the four type-1
  sites; `git diff --name-only` over the phase shows exactly the 10 source files expected, none of them
  a field-navigation consumer. `runner.ts` correctly retains `Path` imported for its
  `resolveFieldConfig`/`getAtPath`/`setAtPath`/`deleteAtPath` traversal helpers while adding
  `SectionFailurePath` for the failure-attribution param only.
- **Two genuinely distinct types with load-bearing docblocks**, not a collapse back onto one name and
  not a reuse of `Path`. Each docblock explicitly contrasts itself against the other two path semantics
  and enumerates its consumers — high discoverability for a future reader. No nominal/branded machinery
  was introduced (the spec asked for naming clarity, not non-assignability enforcement; adding it would
  have been over-engineering).
- **TS↔PHP byte-symmetry verified against the live PHP source.** `RestController.php`'s failure-builder
  (line 1818) `array_merge`s `postId`/`postTitle`/`editUrl`/`sectionPath` onto each `$failure` (which
  already carries `sectionPath`, `rule`, `reason`), so the authoritative emitted key set is exactly the
  six fields the TS `PreviewFailure` now declares. The three new fields' TS types match the sibling
  `PendingChange` verbatim (`postId: number`, `postTitle: string`, `editUrl: string`).
- **Strict-comparator discipline paid off.** `case 15`'s `expected.failures[0]` is authored in the PHP
  runner's emission key order (`sectionPath`, `rule`, `reason`; `rule` with `from` before `to`), so it
  passes PHPUnit's order-sensitive `assertSame` as well as Vitest's order-insensitive `toEqual`. The
  green `make test` is strong evidence the order is correct.
- **The canonical pin sentence is verbatim and single-instance** at all three locations (one hit each
  via `rg -Fc`, with the `↔` Unicode char intact), and no hardcoded `'sectionPath' => []` survives at a
  failure-append site (`rg "'sectionPath' => []"` → exit 1).
- **The handoff chain is honest and auditable.** The deviation is recorded with the canonical shape
  (`pre_approved: true`, `budget_counted: false`) and full rationale; the session narrative, generator
  handoff, evaluator parity matrix, and documentation result all agree.

---

## Section 1: Code Findings

Issues found in the code changes, categorised by severity and numbered sequentially. All severities are
equally actionable.

### Critical (C)

None.

### High (H)

None. Every High-finding tripwire the prompt named was checked and is clean:

- **Over-deletion into the field-address `Path`** (the prompt's central High risk): no field-navigation
  `Path` consumer is in the diff; `Path`'s definition is unchanged (only a NOTE appended to its
  docblock). Not a finding.
- **Missing/mistyped `PreviewFailure` field**: all three new fields present and typed to match
  `PendingChange` and the PHP merge. Not a finding.
- **Surviving hardcoded `'sectionPath' => []`** at a failure-append site: `rg` confirms zero hits; both
  sites now emit `$sectionPath`. Not a finding.
- **`case 15` passing Vitest but failing `assertSame`**: `make test` is green and the named
  `--testdox` run enumerates `case 15` under `assertSame` as ✔. Not a finding.
- **Both harnesses thread `input.sectionPath ?? []`**: confirmed in `runner.test.ts` and
  `RunnerTest.php`; existing 14 cases omit the input key, default to `[]`, and stayed green. Not a
  finding.

### Medium (M)

None. (Pattern consistency is strong — the new types sit beside `Path` with parallel docblock
structure; `PreviewFailure`'s new fields mirror the sibling `PendingChange`; `case 15` follows the
existing 14 cases' transform-only shape. The AVL is correctly left untouched — see the Phase
3-Specific Analyses appendix for why that is explicitly NOT a finding this phase.)

### Low (L)

**L1 — `runner.test.ts`'s optional `sectionPath?` uses the inline structural type, not
`SectionFailurePath`.** The new `FixtureCase.input.sectionPath?` field is typed
`Array<string | number>` rather than imported `SectionFailurePath`. This is harmless (the type is
structurally identical and the value is the `[handle, id]` identification semantic, so importing the
named alias would be marginally more self-documenting), and it is arguably defensible — a fixture
`input` is deliberately loose JSON-shaped data, not a production failure-shape site, so leaving it as
the structural type avoids implying the fixture is bound to the production alias. Noted for completeness;
no action required. Not worth a follow-on edit.

### Process Observations

#### Common Friction Points

Only one task in the phase, so "common across tasks" is degenerate; the per-step reflections surface
three minor, non-systemic friction points:

- **Interface-extension pre-sweep gap** (generator reflection): the first `type-check` failed with
  TS2739 because `MassMigrationPage.test.tsx` constructs a `PreviewFailure` literal that the extended
  interface now requires three new fields on. The generator had swept for `sectionPath: Path`
  failure-shape sites but had not pre-swept for `PreviewFailure` object literals before editing the
  interface. A pre-edit `rg -l "PreviewFailure" src/` would have surfaced the test fixture up front. The
  failure was caught and fixed in-flight (correct `test-failures-never-out-of-scope` behaviour), so the
  end state is sound — this is an efficiency observation, not a correctness one.
- **PIPESTATUS-through-tail** (evaluator reflection): piping `type-check` to `tail -30` and reading
  `${PIPESTATUS[0]}` produced an empty exit code; re-ran redirecting to a logfile and reading `$?`
  directly. One re-run, no impact on verdict. (I hit the same shape and used the logfile pattern from
  the start.)
- **Deviation-entry YAML multi-line `rationale`** (documentation reflection): the template's `rationale`
  example is single-line; the documentation step chose block-scalar `|-` implicitly and it formatted
  correctly, but the ambiguity could quietly diverge.

#### Effective Patterns

- **Batched context reads**: the generator batched the templates + all 11 live source files across two
  parallel Read groups with no re-reads, and all Edit calls landed first-try (files Read in-session
  before editing).
- **First-try sweeps**: the rename sweep (`rg sectionPath:\s*Path`) and the field-address-consumer
  confirmation ran first-try and cleanly disambiguated the one coincidental `useFieldVisibility.ts`
  match. The evaluator's single-quoted `rg` patterns with `[ ]`/`\b` metacharacters matched first time.
- **Named-test verification in BOTH runners**: Vitest `-t 'case 15'` and PHPUnit `--testdox` both
  surfaced the populated case by name in one invocation each — the case's discovery was confirmed, not
  presumed from the aggregate pass line. Strong evaluator discipline.
- **Idempotent Docker preflight**: `make up SITE=free` / `SITE=premium` / `isAccessible` were no-ops
  (stack already up, HTTP 200) at both generator and evaluator time.

#### Prompt Improvement Recommendations

- **Add an interface-extension pre-sweep directive to `generator/refactor.md`.** When a refactor
  *extends* a shared interface (adds a required field), instruct the generator to run
  `rg -l "<InterfaceName>" src/` to enumerate every object-literal consumer (production AND test
  fixtures) before the first edit, so the type-check fixup set is known up front rather than discovered
  by a failing gate. This generalises refactor.md's "deletion list as authorisation contract" sweep to
  the interface-extension case. Supported by the generator reflection's single friction point.
  Priority: low (the failure was self-correcting; the value is one fewer type-check → fix → re-run
  cycle).
- **Codify the exit-code-capture pattern in the evaluator template.** Note that command exit codes for
  the handoff should be captured by redirecting output to a logfile and reading `$?` directly off the
  command, not by piping to `tail` and reading `PIPESTATUS`. Supported by the evaluator reflection.
  Priority: low.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

`ar-3-1`'s `lessons` array prescribed four lessons; the progress session reported applying those four
plus three universal lessons (`test-failures-never-out-of-scope`, `fix-all-errors`,
`agent-git-discipline`). Three-step verification (prescribed → self-reported → code evidence):

- **`cross-source-schema-parity` (weight 5)** — *Prescribed; self-reported as the load-bearing lesson;
  code confirms.* Sub-discipline 1 (verbatim canonical anchors in `generator/canonical-sources.md`,
  re-verified against live files) and sub-discipline 3 (strictest-comparator authoring) are both
  evidenced: `case 15`'s key order matches PHP emission order and the green order-sensitive `assertSame`
  run is the concrete artefact. Walker symmetry (TS `migrateSections.ts` ↔ PHP `SectionDescent.php`)
  holds after the `$sectionPath` mirror; `case 15` exercises the type-1 path through both runners. The
  prescription was *effective* — it directly produced the strict-comparator key-order discipline that a
  Vitest-only iteration would have masked.

- **`refactors-replace` (weight 4)** — *Prescribed; self-reported; code confirms.* The overloaded
  `Path` / inline `Array<string | number>` failure-shape uses are fully replaced (no dual-path left
  behind); the post-rename sweep (`rg "sectionPath:\s*Path"`) leaves only the coincidental
  `useFieldVisibility.ts:14` field-address match, correctly in the "what stays" set. The cross-task
  contract-shift sub-clause drove the in-scope `MassMigrationPage.test.tsx` fixup. Effective.

- **`handoff-runtime-read` (weight 5)** — *Prescribed; self-reported; code confirms.* Surfaces were
  located by identifier (`migrateAfterReconcile`, the two `$failures[]` appends) against live code, not
  by the stale line numbers `canonical-sources.md` quoted (`Runner.php:87`, `~125`/`~134`). The
  `Runner.php` edits landed on the live `'sectionPath' => []` literals. Effective.

- **`fixture-isolation-for-round-trip-tests` (weight 5)** — *Prescribed; self-reported; code confirms.*
  `parity-cases.json` was extended directly as the purpose-built cross-runner test bed; `case 15` is a
  pure transform-only `migrateAfterReconcile` input/expected pair with no save-round-trip against a
  shipped YAML fixture. Effective in preventive mode (no violation opportunity arose, and the guardrail
  held the design).

- **Universal lessons** — `test-failures-never-out-of-scope` (the TS2739 fixture fixup was treated as
  in-scope contract-shift cleanup, not gold-plating), `fix-all-errors` (all gates green, no baseline
  failure carried through), and `agent-git-discipline` (the implementation diff is the 10 source files;
  no subagent commit) are all confirmed by the diff.

No discrepancies: every prescribed lesson is both self-reported and corroborated by code evidence; no
non-prescribed lesson was violated.

### Suggested Actions

- **No new lessons recommended.** Phase 3 is a textbook application of the existing four prescribed
  lessons; it surfaced no novel pattern not already captured. The one new-pattern note in the session
  ("a populated parity case forces a parameter-threading walk across both runners, not just the
  type-name sites") is already subsumed by `cross-source-schema-parity`'s sub-discipline 3 and its
  fixture-driven-cross-runner operational shape — it is an instance of that lesson, not a new one.
- **No weight adjustments recommended this phase.** A single clean application is not the multi-task
  evidence base the template's weight-bump heuristic calls for (e.g., `refactors-replace`'s 3→4 bump
  required three consecutive successful cross-task contract-shift applications). `cross-source-schema-parity`
  (5) and the three weight-5 lessons are already at the ceiling. Re-evaluate `refactors-replace` (4) at
  full-spec review if it lands cleanly again in Phase 4 (`ar-4-1` prescribes it).
- **No summary rewrites, deprecations, or merges recommended.** The four prescribed summaries were clear
  enough to guide implementation (the generator applied each correctly on the first iteration).

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

`ar-3-1` has a `task-creation-result.md` handoff. Comparing author intent against execution:

- **Prompt effectiveness**: High. The generator produced exactly what the task-creation reasoning
  intended — two distinctly-named types (not a `Path` rename), the `PreviewFailure` key-set mirror, the
  PHP-runner `$sectionPath` mirror as the pre-approved deviation, and the strict-comparator-authored
  populated case. The task-creation handoff's three named "ways this task silently breaks"
  (over-deletion of field-address `Path`, the PHP-runner asymmetry, strict-comparator fixture order)
  were each pinned in the prompt + static context and each held in execution.
- **Prompt issues**: One minor, non-correctness friction (the interface-extension pre-sweep gap, see
  Process Observations). It was traceable not to ambiguity but to a missing prophylactic sweep
  directive — the prompt pinned the *deletion*-style sweep (`sectionPath: Path`) but not an
  *extension*-style consumer sweep (`PreviewFailure` literals). No conflicting or missing instruction
  caused a wrong output.
- **Template catalogue usage**: Effective. `generator/refactor.md` was the right backbone (the "What
  Stays" section is the load-bearing pattern that prevented over-deletion). The deliberate departure
  from the all-runtime-read shape `ar-1-1`/`ar-2-1` used — adding a single `generator/canonical-sources.md`
  static-context file — matched `cross-source-schema-parity`'s sub-discipline 1, and the byte-symmetry
  anchors (PHP failure-key set, the pin sentence, the PHP-runner asymmetry) were precisely the things
  that drift silently and benefit from a verbatim pin. The evaluator's inline Cross-Source Parity Audit
  (adapted from `templates/evaluator/php-cross-source-parity.md`, referenced by path rather than as a
  context-array entry because that template lives outside the task folder) is a clean composition.
- **Validations accuracy**: Correct and complete. The `[type-check, lint, test, build, php-test]` array
  is exactly right for a cross-language type rename gated by a cross-runner fixture; `php-test`
  (`make test`) is the load-bearing strict-comparator gate, and `build` confirms tree-shaking still
  resolves the renamed surfaces. The evaluator caught what it should (it re-ran every gate and added the
  six-check parity matrix + named-test verification); nothing was too strict, too loose, or missing.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ar-3-1 | templates/base/standard-pipeline.yaml | 6 customisations | None structural — generator/evaluator/documentation handoffs all matched the expected format; refactor.md + cross-source-schema-parity four-layer defence composed cleanly; opus on generator+evaluator (departing from the standard sonnet default) per the planner's risk signal |

The six `customisations` entries are all *composition* signals (refactor.md combined with the
`cross-source-schema-parity` defence, the opus model lift, the "what stays" correction, the PHP-runner
mirror framing, the evaluator's inline parity audit, the documentation AVL-no-row framing) rather than
*template-did-not-fit* signals. The base pipeline structure was honoured; no expected section was
missing and no unexpected section was added in any handoff.

### Pattern Observations

With a single task in the phase, the template's "2+ tasks" thresholds for customisation candidates,
context-removal candidates, optional-step candidates, and handoff-format candidates cannot be met. No
cross-task pattern is assessable from Phase 3 alone.

- **Customisation candidates**: None assessable (1 task). The refactor.md + cross-source-schema-parity
  composition is worth watching as a *reusable* pairing across specs (it has now recurred across
  inactive-fields-and-migrations and this spec), but that is a cross-spec observation for full-spec
  review, not a Phase 3 customisation candidate.
- **Context removal candidates**: None. The one static-context file (`generator/canonical-sources.md`)
  was used — the generator re-verified each anchor against the live files (`handoff-runtime-read`), so
  it is not an unused-context-file removal candidate.
- **Optional step candidates**: None. All three pipeline steps (generator, evaluator, documentation)
  ran and produced their expected handoffs.
- **Handoff format candidates**: None. Every downstream step parsed its predecessor's handoff
  correctly; the evaluator's predecessor-read of the generator handoff was load-bearing and sufficient.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `templates/generator/refactor.md`
- **Change**: Add an interface-extension pre-sweep directive — when a refactor *extends* a shared
  interface (adds a required field), run `rg -l "<InterfaceName>" src/` to enumerate every
  object-literal consumer (production AND test fixtures) before the first edit, so the type-check fixup
  set is known up front. This generalises refactor.md's existing "deletion list as authorisation
  contract" sweep to the extension case.
- **Evidence**: `ar-3-1`'s generator reflection reported one TS2739 type-check failure on
  `MassMigrationPage.test.tsx` because the `PreviewFailure` literal consumer was not pre-swept before
  the interface was extended; the failure was caught and fixed in-flight.
- **Rationale**: Saves one type-check → fix → re-run cycle on interface-extension refactors without
  changing correctness (the existing `test-failures-never-out-of-scope` discipline already guarantees
  the fixup lands; this just front-loads its discovery).

**Recommendation 2** (priority: low)
- **Template**: `templates/evaluator/prompt.md`
- **Change**: Add a one-line note on exit-code capture — redirect command output to a logfile and read
  `$?` directly off the command, rather than piping to `tail` and reading `PIPESTATUS`.
- **Evidence**: `ar-3-1`'s evaluator reflection reported one re-run when a `type-check | tail -30` chain
  lost the real exit code through `PIPESTATUS`.
- **Rationale**: Eliminates a recurring one-re-run friction in the mechanical-gate section; purely an
  efficiency improvement.

---

## Phase 3-Specific Analyses

The three-section spine above carries the full code-quality, lesson, and template assessment. Two
phase-specific verifications warrant their own narrative thread so the load-bearing correctness checks
for this highest-risk phase are traceable without re-reading Section 1.

### Appendix A — Cross-Source Parity & "What Stays" Reconciliation

Independent third-layer reconciliation (reviewer over generator over evaluator), each run against the
live source rather than trusting the handoff prose:

| Check | Reviewer verdict | Evidence |
|-------|------------------|----------|
| A.1 Pin sentence verbatim & single-instance at all 3 locations | PASS | `rg -Fc "...TS↔PHP migration runner parity; any drift is a finding"` → 1 hit each in `parity-cases.json`, `runner.test.ts`, `RunnerTest.php`; `↔` Unicode intact |
| A.2 PHP authoritative key set = TS `PreviewFailure` declares | PASS | `RestController.php:1818` `array_merge`s `postId`/`postTitle`/`editUrl`/`sectionPath` onto `$failure` (carries `sectionPath`,`rule`,`reason`) → six-key set; TS declares exactly those six; new three typed `number`/`string`/`string` = sibling `PendingChange` verbatim |
| A.3 Two named types exist, distinct, no `Path` collapse, no branded apparatus | PASS | `src/types/index.ts` adds `SectionFailurePath` + `SectionDescentPath`, both `(string\|number)[]`, contrasting docblocks; `Path` definition unchanged (NOTE only) |
| A.4 Field-address `Path` consumers untouched (over-deletion guard) | PASS | `git diff --name-only` over phase = 10 source files; none is a field-navigation `Path` importer; `useMigrationFailureDrain.ts` not in diff |
| A.5 Residual `sectionPath: Path` sweep | PASS | `rg -n 'sectionPath\s*:\s*Path\b' src/` → 1 hit `useFieldVisibility.ts:14`, confirmed a field-address tree path (`sectionPath.join('.')` builds a sectionKey; `[...sectionPath, watchField]` addresses a sibling field) — correctly in "what stays", name coincidental |
| A.6 PHP runner mirrors `$sectionPath`; no surviving hardcoded `[]`; direction unchanged | PASS | `migrateAfterReconcile` 5th param `array $sectionPath = []`; both emit sites use `$sectionPath`; `rg "'sectionPath' => []"` Runner.php → exit 1 (zero); free→premium dependency direction unchanged |
| A.7 Walker symmetry post-edit | PASS | TS `migrateSections.ts` ↔ PHP `SectionDescent.php` still agree on failure shape; `case 15` exercises the type-1 path through both runners directly |
| A.8 Populated case authored against strict comparator, passes both runners | PASS | `case 15` `input.sectionPath = ["hero","hero-1"]`; `expected.failures[0]` key order `sectionPath`/`rule`/`reason`, `rule` `from` before `to` = PHP emission order; PHPUnit `--testdox` enumerates it as ✔ under `assertSame`; both harnesses thread `input.sectionPath ?? []`, existing cases default to `[]` and stay green |

All eight checks PASS. The pre-approved `Runner.php` `$sectionPath` deviation is correct (the populated
case cannot round-trip through PHPUnit without it) and is recorded with the canonical shape
(`pre_approved: true`, `budget_counted: false`) in `tasks/index.yaml`; its presence is NOT a finding.

### Appendix B — Assumption Validation Log Disposition

**No AVL row is in scope for Phase 3 — an unadvanced row after this phase is therefore NOT a finding.**
This is the Phase-1 situation, the inverse of `ar-2-review` (where a stale A3 row would have been a
Medium finding because Phase 2 reality-tested A3). The spec's AVL has four rows:

| Row | Validation phase | State after Phase 3 | Disposition |
|-----|------------------|---------------------|-------------|
| A1 (full export sweep ~half actionable) | Phase 5 (`ar-5-1`) | Pending | Correct — not in scope this phase |
| A2 (no feature-flag false-reading cluster beyond ~3–5) | Phase 5 (`ar-5-1`) | Pending | Correct — not in scope this phase |
| A3 (`IconField` error pattern canonical to mirror) | Phase 2 (`ar-2-1`) | Refined | Already closed in Phase 2; `ar-2-review` confirmed |
| A4 (landing after safety spec avoids merge conflict) | Scheduling | Assumed | Scheduling assumption, not a runtime validation |

Phase 3's type-hygiene work advances none of these. The documentation step correctly recorded "No AVL
rows in scope for Phase 3" and left every row untouched. Per the prompt's explicit instruction, leaving
the AVL untouched this phase is the *correct* documentation behaviour and is **not** flagged.

---

## Recommendation: APPROVE

Phase 3 — the spec's highest-risk phase — is implemented cleanly and completely. The cross-language
type rename split the overloaded `sectionPath` into two distinctly-named TS types without renaming or
over-deleting the field-address `Path` (the central failure mode), brought `PreviewFailure` into
byte-symmetric key-set parity with the verified PHP failure-builder, mirrored the `$sectionPath`
parameter onto the PHP runner as the pre-approved plan-anticipated deviation, and added a populated
parity case that passes under both Vitest's `toEqual` and PHPUnit's order-sensitive `assertSame`. All
five validation gates pass independently (type-check, lint, 38 TS tests, build, php-test with
free 462 / premium 255 / parity 19-incl-case-15). The four prescribed lessons were each applied and
corroborated by code evidence; no AVL row was in scope, and leaving it untouched is correct. The only
finding is a single Low (a fixture's optional `sectionPath?` typed structurally rather than via the
named alias) that needs no action. No Critical, High, or Medium findings.

- **APPROVE**: Changes are sound; the one Low finding is informational and requires no remediation.
