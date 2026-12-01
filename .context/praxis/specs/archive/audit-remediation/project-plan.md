# Implementation Plan: Audit Remediation (Verified Cleanup)

**Spec**: `.context/praxis/specs/audit-remediation/spec.md`
**Created**: 2026-06-30
**Complexity**: ~13hr total across six tasks (2hr + 2hr + 4hr + 2hr + 2hr + 1hr); Phase 5 is scope-optional and lowest priority

## Approach

This spec is a verify-then-act cleanup, not a burn-down. The organising principle the spec
sets out is that an audit holds an outside view and lacks decision context, so each remaining
medium/low finding is a hypothesis to be confirmed, reclassified, or rejected before any edit
lands. The plan therefore keeps five independent phases (the spec deliberately declares no
intra-spec `Depends` chain) and sequences the whole spec after `boundary-safety-hardening`
purely as a scheduling constraint, because the two specs edit the same files
(`MassMigrationPage.tsx`, the pro `RestController.php`, and several field components) and
landing concurrently would create merge conflict (assumption A4).

We use the project's established disciplines for each artefact class because a single
verification method misfires across the mix of TypeScript, PHP, test specs, and praxis
infrastructure this spec touches:

- For the subprocess hygiene (Phase 1) we apply `subprocess-injection-via-args-array`
  uniformly across every call site in both specs, not just the adjacent ones, and source
  container names from the existing shared config module rather than re-hardcoding.
- For the error-surfacing work (Phase 2) we mirror the one component that already does it
  right (`IconField`) rather than inventing a new pattern.
- For the type hygiene (Phase 3) we apply `cross-source-schema-parity` so the two distinctly
  named types stay byte-symmetric with the PHP side, backed by a fixture-driven cross-runner
  parity case.
- For the removals (Phase 4) we apply `refactors-replace` (remove, do not keep both paths)
  across every layer each dead artefact occupies.
- For the export sweep (Phase 5) we run the dual-build verification first and produce a
  verdict table as the primary deliverable, gating any edit behind a review of that table so
  we never narrow a symbol that is actually reached through a feature-flag or dynamic-registry
  path the static sweep cannot see.

### Alternatives Considered

- **Burn the backlog down finding-by-finding**: Rejected. The spec's whole thesis is that an
  audit's context-free findings are hypotheses; roughly half the "dead export" cluster is
  intentional, costless, or a false reading. Blind remediation would delete test-only exports
  and re-litigate settled decisions. The earned non-goals are as much a deliverable as the
  fixes.
- **Collapse Phase 5 into a single act-while-you-sweep task**: Rejected. The spec names an
  explicit review trigger after the verification sweep ("reality-test the actionable-vs-
  intentional split before edits land"). Splitting the sweep (verdict table) from the
  narrowing edits respects that gate and keeps the table reviewable before anything is touched.
- **Split Phase 3 into a type-rename task and a fixture task**: Rejected. The populated-path
  parity case is the standing drift net that validates the renamed types byte-symmetrically
  across TS and PHP; separating them would let the type surface and its regression net land in
  different change sets, which is exactly the drift `cross-source-schema-parity` guards against.

## Implementation Phases

The five phases are independent. Sequence the whole spec after `boundary-safety-hardening`.
Within the spec, any order works; the table below lists them in spec order.

### Phase 1: Test-suite subprocess hygiene

**Goal**: Convert every `execSync` docker-exec call in the two premium e2e specs to
`execFileSync` with an args array, uniformly (no partial application), sourcing the container
name from the shared config module; then fold the lessons.
**Complexity**: 2hr
**Dependencies**: None

**Tasks**:
1. **ar-1-1**: Uniform `execFileSync` conversion across both premium specs plus lesson folding.
   - Files:
     - `tests/e2e/premium/migrations-recursive-descent.spec.ts` — 6 `execSync` docker-exec
       sites to convert (lines ~204, 218, 231, 241, 252, 260); 2 sites already use
       `execFileSync` (lines ~212, 224) — these are the partial application to bring the file
       up to. Import is at line ~44 (`import { execSync, execFileSync } from 'node:child_process'`);
       drop `execSync` once unused. A local `DOCKER_PREMIUM_CLI` constant at line ~49 should be
       replaced by the shared import.
     - `tests/e2e/premium/mass-migration-admin.spec.ts` — 31 `execSync` docker-exec sites and
       zero `execFileSync` (the worst offender). Seven inline `const { execSync } = await import('node:child_process')`
       statements (lines ~197, 339, 452, 563, 690, 974, 1177) should become a single top-level
       `import { execFileSync } from 'node:child_process'`. The container name is the hardcoded
       string literal `'wce_premium_php_cli'` throughout — replace with the shared import.
     - `tests/e2e/shared/docker-config.ts` — import `DOCKER_CLI_CONTAINER_PREMIUM` (exported at
       line ~35, default `'wce_premium_php_cli'`) into both specs.
     - `.context/praxis/lessons/subprocess-injection-via-args-array.md` and
       `.context/praxis/lessons/index.yaml` — bump weight 2 → 3, rewrite the summary to prohibit
       partial-file application, and author the new test-docker-exec discipline lesson (write
       `lessons/{id}.md` first, then Edit `index.yaml` to append the entry and increment
       `total_lessons`).
   - Pattern: Follow the two already-converted sites at
     `migrations-recursive-descent.spec.ts:212-227` (`execFileSync('docker', ['exec', DOCKER_PREMIUM_CLI, 'wp', '--allow-root', 'post', 'meta', 'update', String(id), '_wce_data', WCEDATA], { stdio: 'pipe' })`)
     as the canonical args-array shape. The lesson detail file's four-pattern discipline
     (`subprocess-injection-via-args-array.md`) is the authoritative rule.
   - Validation: `npm run lint` and `npx tsc -b --noEmit`; then the full premium suite stays
     green (`premium-suite-default-test`). The e2e specs themselves require Docker
     (`make up SITE=premium`, `make ps`) — the evaluator audits the conversion mechanically
     with `rg -F 'execSync(' tests/e2e/premium/*.spec.ts` returning zero, and confirms the
     two specs run green where the Docker site is reachable.
   - Generator template: `generator/general.md` — the dominant deliverable is mechanical
     TypeScript test-spec edits across ~37 call sites; the lesson-markdown sub-deliverable is
     small and follows the documented new-lesson pattern, so the general coding template fits
     better than `skill-implementation.md`. Note the dual nature in the task brief so the
     generator applies the praxis new-lesson write-then-register sequence for the lesson files.
   - Evaluator template: `generator`'s counterpart `evaluator/prompt.md` — single consolidated
     evaluator; it runs the mechanical `rg -F` sweep plus the premium-suite gate. Consider
     adding `evaluator/sweep-verification.md` as evaluator context to make the
     candidate/decision/reason sweep auditable by structure.
   - Context files:
     - `tests/e2e/premium/migrations-recursive-descent.spec.ts` — holds both the sites to
       convert and the two exemplar `execFileSync` sites to mirror.
     - `tests/e2e/premium/mass-migration-admin.spec.ts` — the 31-site conversion surface.
     - `tests/e2e/shared/docker-config.ts` — the `DOCKER_CLI_CONTAINER_PREMIUM` export.
     - `.context/praxis/lessons/subprocess-injection-via-args-array.md` — the discipline to
       apply and the lesson to bump/rewrite.
     - `.context/praxis/lessons/index.yaml` — weight bump + new-lesson registration.

**Gotchas**:
- The `wp eval "global $wpdb; ..."` sites concatenate post IDs and section paths into the eval
  script string. Converting to `execFileSync` passes the whole `wp eval <script>` as a single
  positional argument, which removes the shell layer (the lesson's actual target — shell
  metacharacter / quoting / length risk). The SQL-string building inside the eval script is a
  separate, pre-existing concern and is not in scope here; do not attempt to parameterise the
  wp-eval SQL. Just eliminate the shell.
- `mass-migration-admin.spec.ts` uses dynamic `await import('node:child_process')` inside test
  bodies; collapse these to one top-level import and verify no lint `no-unused-vars` fallout
  from the removed `execSync` binding.
- Bumping the lesson to weight 3 is justified because this uniform conversion is the second
  independent application the lesson's own Validation section was waiting on.

### Phase 2: Error-surfacing consistency

**Goal**: `ShortcodeField`, `ButtonGroupField`, and `ColorField` surface their hooks'
error/loading state to mirror `IconField`'s pattern, with per-field Vitest.
**Complexity**: 2hr
**Dependencies**: None

**Tasks**:
1. **ar-2-1**: Mirror `IconField`'s error/loading surfacing in three field components + tests.
   - Files:
     - `src/components/fields/ButtonGroupField.tsx` — calls `useSvgSprite(svgPath)` at line ~33
       but destructures only `renderIcon`; add `error`/`loading` surfacing.
     - `src/components/fields/ColorField.tsx` — calls `useSvgSprite(svgPath)` at line ~21,
       destructures only `renderIcon`; same change.
     - `src/components/fields/ShortcodeField.tsx` — calls `useRegisteredShortcodes()` at
       line ~69 and already consumes `loading`; add surfacing of the `error` it currently
       ignores (the hook returns `{ shortcodes, loading, isRefetching, error }` at
       `useRegisteredShortcodes.ts:101-108`).
     - Co-located test files `ButtonGroupField.test.tsx`, `ColorField.test.tsx`,
       `ShortcodeField.test.tsx` — assert the new error/loading UI renders.
   - Pattern: Follow `IconField.tsx:72-93` verbatim as the canonical surface — loading renders
     `<p className="text-xs text-muted-foreground">Loading icons...</p>` and error renders
     `<p className="text-xs text-destructive">{error}</p>`. `IconField.test.tsx:241-283`
     demonstrates the dirty-state-gated error-visibility test pattern; decide per component
     whether the same dirty-state gating applies (walk each component's JSX to find the right
     surface — a popover content region for the sprite-backed fields, an inline region for the
     shortcode picker).
   - Validation: `npm run test -- src/components/fields/ButtonGroupField.test.tsx src/components/fields/ColorField.test.tsx src/components/fields/ShortcodeField.test.tsx`;
     then `npm run type-check && npm run lint`.
   - Generator template: `generator/react-component.md` — three `.tsx` components with JSX plus
     their render/test logic; the template's hooks + component-test patterns and its
     "walk the actual component tree before threading props" discipline apply directly.
   - Evaluator template: `evaluator/prompt.md` — runs the full suite for `.tsx` changes,
     including the new per-field assertions.
   - Context files:
     - `src/components/fields/IconField.tsx` — the canonical error/loading JSX (lines 22, 72-93).
     - `src/components/fields/IconField.test.tsx` — the test pattern, incl. dirty-state gating.
     - `src/hooks/useSvgSprite.tsx` — return shape `{ loading, error, renderIcon }` (lines 12-16,
       72); note `renderIcon` returns `null` while loading or on error.
     - `src/hooks/useRegisteredShortcodes.ts` — return shape incl. `error` (lines 101-108).
     - `src/components/fields/ButtonGroupField.tsx`, `ColorField.tsx`, `ShortcodeField.tsx` —
       the three targets.

**Gotchas**:
- `ShortcodeField` already uses `loading`; the only addition there is `error` surfacing — do
  not duplicate a loading branch it already has (its loading placeholder is around line 166).
- Vitest mocks for `useSvgSprite` / `useRegisteredShortcodes` must be module-level constants
  (`mock-referential-stability`) to avoid re-render loops; the existing test files already mock
  these returning `{ loading: false, error: null, ... }`, so add error/loading variants as
  module-level constants rather than inline objects.
- This is assumption A3: the user confirmed during spec authoring that `IconField`'s pattern is
  the one to mirror (make the quiet fields louder, not `IconField` quieter).

### Phase 3: `sectionPath` / `PreviewFailure` contract hygiene

**Goal**: Replace the overloaded `Path` on the two failure shapes with two distinctly named
types (human-readable identification vs machine-addressable targeting), declare
`postId`/`postTitle`/`editUrl` on `PreviewFailure` (the response already carries them), and add
a populated-path case to the cross-runner parity fixture driving both Vitest and PHPUnit.
**Complexity**: 4hr
**Dependencies**: None (but the highest-risk phase: cross-language, multiple consumers)

**Tasks**:
1. **ar-3-1**: Distinctly name the two `sectionPath` semantics, extend `PreviewFailure`, and
   strengthen the parity fixture with a populated-path case.
   - Files:
     - `src/types/index.ts` — `export type Path = (string | number)[]` is defined at line ~1502
       (docs 1472-1502). Introduce two distinctly named aliases for the two semantics rather
       than leaving both shapes carried by the single `Path`.
     - `src/lib/migrations/failures.ts` — `MigrationFailure.sectionPath` (lines 49-53) is the
       human-readable `[handle, id]` identification semantic used by the edit-time runner and
       toast drain.
     - `src/admin/mass-migration/MassMigrationPage.tsx` — `PreviewFailure` interface (lines
       83-91) carries the machine-addressable descent breadcrumb (`Array<string | number>`).
       Add `postId`/`postTitle`/`editUrl` to match what PHP already emits.
     - `src/lib/migrations/runner.ts` — `migrateAfterReconcile(..., sectionPath: Path = [])`
       (lines 217-228) threads the identification path into `appendFailure`.
     - `src/lib/migrations/migrateSections.ts` — breadcrumb construction
       `const sectionPath: Path = [sectionInstance.handle, sectionInstance.id]` (lines 181-183).
     - `src/hooks/useMigrationFailureDrain.ts` — toast consumer reading `sectionPath` (lines
       10-31); assumes `sectionPath[0]` is a handle.
     - `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — the failure
       builder (lines 1817-1823) already merges `postId`/`postTitle`/`editUrl`/`sectionPath`/
       `rule`/`reason`; this is the authoritative key set the TS interface must mirror.
     - `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php` —
       the descent breadcrumb producer (`collectSectionInstances` lines 68-95; path build at
       173 and 194); the machine-addressable semantic's source of truth.
     - `tests/fixtures/migrations/parity-cases.json` — every `sectionPath` is currently `[]`
       (lines ~118, 142, 166, 190, 221, 266). Add a populated-path case.
     - `src/lib/migrations/runner.test.ts` (TS consumer, lines 413-439) and
       `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` (PHP
       consumer, `fixtureCases()` lines 91-105, `test_fixture_case_parity()` 124-150; reads the
       fixture from the bind-mounted path `/var/www/tests-fixtures/migrations/parity-cases.json`).
   - Pattern: Apply `cross-source-schema-parity` — name the two semantics distinctly, keep the
     TS interface byte-symmetric with the PHP key set at `RestController.php:1819-1823`, and
     drive the new populated case through both runners. The spec's Data Models section already
     describes the split (one human-readable `[handle, id]` identification type for the edit-time
     runner / toast drain; one machine-addressable per-instance descent-breadcrumb type for
     mass-migration preview/apply) — confirm the exact element types at runtime rather than
     hard-coding tuple shapes.
   - Validation: `npm run test -- src/lib/migrations/runner.test.ts` and the PHP suite
     `make test` (both must exercise the new populated-path case); then
     `npm run type-check && npm run lint && npm run build`. The two new type names must
     type-check across both the app and the Vitest runner.
   - Generator template: `generator/refactor.md` — the overloaded `Path` use on the two failure
     shapes is being replaced by two distinct types; the old single-name usage should not
     survive alongside the new ones (`refactors-replace`). The cross-language nature means
     removal discipline matters more than the TS/PHP mix.
   - Evaluator template: `evaluator/prompt.md` — single consolidated evaluator running the full
     TS gate plus `make test`. Add `evaluator/php-cross-source-parity.md` as evaluator context:
     it is purpose-built to confirm the TS↔PHP byte-symmetry and the populated-path parity case.
   - Context files:
     - `src/types/index.ts` — the `Path` definition and its docblock.
     - `src/lib/migrations/failures.ts`, `runner.ts`, `migrateSections.ts` — the
       identification-semantic surface and its consumers.
     - `src/admin/mass-migration/MassMigrationPage.tsx` — the `PreviewFailure` interface.
     - `src/hooks/useMigrationFailureDrain.ts` — the toast consumer that reads `sectionPath`.
     - `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — the
       authoritative PHP failure-key set.
     - `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php` —
       the descent breadcrumb producer.
     - `tests/fixtures/migrations/parity-cases.json` — the fixture to extend.
     - `src/lib/migrations/runner.test.ts` and
       `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` — both
       runners that must agree on the new case.
     - `.context/praxis/lessons/cross-source-schema-parity.md` — the byte-symmetry discipline.

**Gotchas**:
- The two semantics are genuinely different shapes today: `migrateSections.ts:183` builds
  `[handle, id]` for operator readability, while `SectionDescent.php` accumulates a full descent
  breadcrumb (field handles + array indices) for per-instance targeting. The distinct type names
  must not be made interchangeable — the whole point is that they stop sharing one name.
- PHPUnit `assertSame` is order-sensitive; author the populated fixture case against PHP's exact
  insertion-order output so the TS `toEqual` and the PHP `assertSame` both pass
  (`cross-source-schema-parity` sub-discipline 3).
- `parity-cases.json` is a dedicated cross-runner fixture, not a shipped artefact round-tripped
  through a save path — extend it directly. (Do not point a save round-trip at a shipped
  fixture: `fixture-isolation-for-round-trip-tests`.) The PHP side reads it from a bind-mounted
  path; confirm the mount is current before asserting (`host-vs-container-path-discipline`).
- Line numbers above will shift as edits land within this multi-file task; locate every surface
  by identifier at runtime, not by the line numbers quoted here (`handoff-runtime-read`).
- This phase does not add a new section-consuming callsite — it renames the types over the
  existing descent walkers. The route's recursive-descent callsite contract therefore is not
  triggered; the applicable discipline is the cross-source walker-symmetry sub-clause of
  `cross-source-schema-parity` (verify the TS and PHP walkers visit the same instance set for
  the populated case), which the parity fixture exercises directly.

### Phase 4: Dead-artefact removal

**Goal**: Remove four confirmed-dead artefacts across every layer each occupies, and correct
one stale comment.
**Complexity**: 2hr
**Dependencies**: None

**Tasks**:
1. **ar-4-1**: Remove the four dead artefacts (and fix the stale `AssetLoader` comment).
   - Files:
     - `src/components/ui/popover.tsx` — remove the project-authored, never-consumed
       `PopoverHeader` (def line ~48), `PopoverTitle` (~58), `PopoverDescription` (~68) and their
       export entries (~86-88). Keep the actively used base `Popover` / `PopoverTrigger` /
       `PopoverContent` / `PopoverAnchor`. (Grep confirmed the trio has zero import sites.)
     - `themeStylesheetUrl` three-layer removal: the TS field at
       `src/admin/mass-migration/MassMigrationPreviewDialog.tsx:60-63` (declared optional,
       comment already marks it "retained for backward compatibility only"); the PHP injection
       at `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php:886`
       (`'themeStylesheetUrl' => get_stylesheet_uri()` inside the `wp_localize_script` at
       879-888); and the test fixture mock at
       `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx:53`. (Grep confirmed nothing
       reads the value.)
     - `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php:113-115` — correct the
       stale comment (it claims CSS "will no-op until wpi-4-2 or later adds CSS to the
       integration entry"; `wpi-4-2` shipped without that CSS). Update the comment to reflect
       that the integration entry ships no CSS and the enqueue branch is an intentional parity
       no-op; do not remove the parity branch itself.
     - `WCE_QUERY_NAMESPACE` at `src/hooks/useRegisteredShortcodes.ts:39` — used once locally at
       line 57 to build the TanStack query key. Inline the `'wce'` literal at line 57, then
       remove the `export const` and its now-orphaned docblock (~36-39). (Grep confirmed no
       external importers — it is over-scoped, not multi-consumer.)
   - Pattern: `refactors-replace` (remove, do not keep both paths). For `themeStylesheetUrl`,
     verify across all three layers there is no dangling reference after removal (the spec's
     Testing Strategy calls this out explicitly).
   - Validation: `npm run type-check && npm run lint && npm run build` (no dangling references);
     `npm run test -- src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx`; PHP `make test`
     for the `AdminPages` / `AssetLoader` touch.
   - Generator template: `generator/refactor.md` — the deliverable is removal across TS, PHP,
     and test layers; the removal constraint is the defining characteristic.
   - Evaluator template: `evaluator/prompt.md` — full TS gate + `make test`; the evaluator should
     grep the four identifiers post-removal to confirm zero residual references (except the
     corrected `AssetLoader` comment surface).
   - Context files:
     - `src/components/ui/popover.tsx` — the trio to remove and the base components to keep.
     - `src/admin/mass-migration/MassMigrationPreviewDialog.tsx` and `.test.tsx` — two of the
       three `themeStylesheetUrl` layers.
     - `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php` — the PHP injection
       layer.
     - `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php` — the stale comment.
     - `src/hooks/useRegisteredShortcodes.ts` — `WCE_QUERY_NAMESPACE` definition and its single
       local use.

**Gotchas**:
- `WCE_QUERY_NAMESPACE` is not strictly dead code — it has one local consumer. Removal means
  inlining `'wce'` at the `queryKey` (line 57) and then deleting the constant; do not delete the
  constant without inlining or the query key breaks.
- The `AssetLoader` item is a comment correction, not a code removal — the CSS-enqueue parity
  branch stays. Read the surrounding `enqueueYoastIntegration()` method to confirm the branch is
  the intentional `if (!empty($entry['css']))` no-op before editing the comment.
- Phase 4 shares `MassMigrationPreviewDialog.tsx` / pro plugin files with the safety spec —
  this is exactly the A4 merge-conflict reason to run after `boundary-safety-hardening`.

### Phase 5: Export-visibility narrowing (scope-optional, lowest priority)

**Goal**: Run a dual-build `findReferences` sweep over all export findings, produce a
per-finding verdict table as the primary deliverable, then narrow only confirmed over-scoped
type-only symbols — leaving test-only, intentional, dynamic, and vendored exports untouched.
**Complexity**: 2hr (sweep) + 1hr (narrowing)
**Dependencies**: None; lowest priority. Two tasks with a review gate between them.

**Tasks**:
1. **ar-5-1**: Dual-build `findReferences` verdict table (audit, no edits).
   - Files (read-only inputs): the export findings, verified against —
     - `build-profiles/free.yaml` and `build-profiles/premium.yaml` — a symbol can be dead in
       free and live in premium; free disables `compound-fields-premium`, `wordpress-relational`,
       `wordpress-content`, `google-maps`, `global-sections`, `wordpress-shortcodes` (with a
       `wysiwyg` override) while premium enables all.
     - `vite-plugins/feature-flags.d.ts` and the `vite.config.ts` `define` block (lines 30-66),
       plus `vite-plugins/feature-flags.ts` — the `__FEATURE_*__` tree-shaking mechanism.
     - `src/components/fields/FieldRenderer.tsx` — the dynamic registries `findReferences`
       cannot see: `EAGER_FIELD_COMPONENTS` (37-53), `LAZY_FIELD_COMPONENTS` (62-132, each entry
       feature-flag-guarded), `ALL_KNOWN_FIELD_TYPES` (147-161). Verify dynamic/registry
       references by manual string-key grep, not `findReferences`.
     - The four "custom Props interface" findings — `SearchComboboxProps`
       (`search-combobox.tsx:6`), `TimePickerProps` (`time-picker.tsx:5`), `MultiSelectProps`
       (`multi-select.tsx:216`), `ComboboxSelectProps` (`combobox-select.tsx:151`). The spec
       pre-classifies these as false readings (the components are live; only the Props export may
       be unimported) — record a verdict, do not assume.
   - Deliverable: a per-finding verdict table bucketing each finding as false-reading /
     tree-shaken-costless / over-scoped-type-only / value-dead / test-only-consumer /
     runtime-intentional-dynamic / vendored-keep, with the dual-build evidence per row. This
     resolves assumptions A1 and A2.
   - Validation: this is a read-only audit; the gate is review of the table (no code change).
     The evaluator confirms the table covers every finding and that each verdict cites dual-build
     evidence (LSP `findReferences` against both profiles for TS, manual grep for dynamic keys,
     manual reasoning for PHP since the LSP does not cover PHP in this project).
   - Generator template: `generator/audit.md` — the deliverable is a single markdown verdict
     table and the no-fix discipline applies (no edits land in this task).
   - Evaluator template: `evaluator/prompt.md` — verifies table completeness and evidence
     quality; pair with `evaluator/sweep-verification.md` as context for the
     candidate/decision/reason structure.
   - Context files:
     - `build-profiles/free.yaml`, `build-profiles/premium.yaml` — the dual-build split.
     - `vite-plugins/feature-flags.ts`, `vite-plugins/feature-flags.d.ts`, `vite.config.ts` —
       the tree-shaking mechanism.
     - `src/components/fields/FieldRenderer.tsx` — the dynamic registries.
     - `src/components/ui/search-combobox.tsx`, `time-picker.tsx`, `multi-select.tsx`,
       `combobox-select.tsx` — the four false-reading Props candidates.
     - `.context/praxis/specs/audit-remediation/spec.md` — the Epistemic Humility bucket taxonomy.

2. **ar-5-2**: Narrow confirmed over-scoped type-only exports + author the TS-export lesson.
   - Files: only the symbols the ar-5-1 table confirms as over-scoped type-only — drop the
     `export` keyword (narrow visibility, keep the symbol). Plus author the new
     TS-export-discipline lesson (`lessons/{id}.md` first, then register in `index.yaml` and
     increment `total_lessons`).
   - Pattern: `out-of-scope-validation` / the spec's non-goals — touch nothing test-only,
     intentional, dynamic, or vendored. If a finding would require touching a declared non-goal,
     escalate rather than proceed (spec review trigger).
   - Validation: `npm run type-check && npm run lint` after narrowing (and `npm run build` to
     confirm tree-shaking still resolves); both PHP suites and the full TS gate stay green.
   - Generator template: `generator/general.md` — small, surgical TypeScript `export`-keyword
     removals plus a lesson-markdown sub-deliverable.
   - Evaluator template: `evaluator/prompt.md` — confirms only confirmed-over-scoped symbols were
     touched and every declared non-goal is demonstrably untouched.
   - Context files:
     - the ar-5-1 verdict-table handoff (the confirmed-actionable subset).
     - `.context/praxis/lessons/index.yaml` — new-lesson registration.

**Gotchas**:
- `findReferences` operates on TS source, not build output; the dual-build dimension is about
  classifying each finding's references (test-only / feature-flag-guarded-live-in-premium /
  dynamic-registry-string-key / vendored / genuinely over-scoped), not re-running the LSP per
  profile. Dynamic-registry references (`FIELD_COMPONENTS` string keys, lazy loading) are
  invisible to `findReferences` and must be grepped manually.
- The LSP does not cover PHP in this project (recorded in the user's memory note
  `lsp_server_quirks`, not a praxis lesson) — PHP findings need manual verification.
- The four Props interfaces are pre-classified false readings; the verdict table must still
  record evidence (component live, Props export possibly unimported) rather than skipping them.
- The review trigger sits between ar-5-1 and ar-5-2: the verdict table is reviewed for
  dynamic/feature-flag false readings before any narrowing edit lands.

## Diagram Impact

This is a hygiene and cleanup spec with no architectural or stored-data-shape change, so the
diagram set is essentially untouched. A deterministic grep of `.context/praxis/diagrams/**` for
every identifier this spec touches (`sectionPath`, `PreviewFailure`, `themeStylesheetUrl`, the
`Popover*` trio, `WCE_QUERY_NAMESPACE`, `execSync`/`execFileSync`, `SectionDescent`, and the four
field components) returned exactly one file:

- `architecture/overall-architecture.md`: mentions `ShortcodeField` and `useRegisteredShortcodes`
  (lines 38, 156, 260) only to document `LAZY_FIELD_COMPONENTS` registry membership, the
  feature-flag gate, and the `{tag, atts, content?}` value shape — none of which Phase 2's
  error-surfacing change alters. No update is required; listed here only so `create-tasks` can
  confirm the no-change disposition rather than rediscover it.

No diagram is created or modified by this plan.

## Lesson Suggestions

- **Phase 1 (ar-1-1)**: `subprocess-injection-via-args-array` (the subject of the phase — the
  four-pattern discipline to apply uniformly, and the lesson to bump to weight 3);
  `docker-exec-container-name-hardcoding-coupling` (the reason container names come from
  `docker-config.ts`); `premium-suite-default-test` and `test-failures-never-out-of-scope` (run
  both suites and keep them green); `sweep-table-in-handoff` (the uniform-application sweep must
  be auditable by structure).
- **Phase 2 (ar-2-1)**: `mock-referential-stability` (the per-field Vitest mocks for
  `useSvgSprite`/`useRegisteredShortcodes` must be module-level constants); `acceptance-criteria`
  (the new tests must actually assert the error/loading UI renders, not merely that the component
  mounts).
- **Phase 3 (ar-3-1)**: `cross-source-schema-parity` (weight 5 — the load-bearing discipline:
  byte-symmetric TS↔PHP key sets, populated-path parity case authored against PHP's order-
  sensitive output, cross-runner fixture as the drift net); `refactors-replace` (replace the
  overloaded `Path`, do not keep both); `handoff-runtime-read` (line numbers shift across this
  multi-file edit; locate by identifier); `fixture-isolation-for-round-trip-tests` (the parity
  fixture is purpose-built — extend it, but never point a save round-trip at a shipped fixture).
- **Phase 4 (ar-4-1)**: `refactors-replace` (remove, do not keep both paths); `fix-all-errors`
  (clear any validation fallout from the removals, including pre-existing); `handoff-runtime-read`
  (locate the three `themeStylesheetUrl` layers by identifier).
- **Phase 5 (ar-5-1 / ar-5-2)**: `out-of-scope-validation` and `review-fix-all-scope` (the
  non-goals are hard boundaries; an out-of-scope blocker escalates rather than passing with
  caveats); `test-failures-never-out-of-scope` and `premium-suite-default-test` (green gates
  throughout); `sweep-table-in-handoff` (the verdict table is the structured sweep).

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase — every task names concrete
  paths and lines confirmed by exploration (e.g. `migrations-recursive-descent.spec.ts:212-227`
  as the args-array exemplar; `IconField.tsx:72-93` as the canonical error JSX;
  `RestController.php:1817-1823` as the authoritative PHP failure-key set).
- [x] No placeholders or TODOs in implementation steps — each task names its files, pattern,
  and validation command.
- [x] Every task has an executable validation command — `npm run test -- <paths>`,
  `npm run type-check`, `npm run lint`, `npm run build`, `make test`, plus the `rg -F` sweep for
  Phase 1.
- [x] Integration points mapped to specific files — e.g. the TS↔PHP parity surface
  (`runner.test.ts:413-439` and `RunnerTest.php:91-150` over `parity-cases.json`); the three
  `themeStylesheetUrl` layers.
- [x] Gotchas documented with mitigation strategies — wp-eval shell-vs-SQL scope boundary,
  PHPUnit order-sensitivity, `WCE_QUERY_NAMESPACE` inline-before-delete, dynamic-registry
  invisibility to `findReferences`.
- [x] External dependencies have versions specified — none added; all work uses existing deps
  (`node:child_process`, Vitest 4, Playwright 1.59, the existing PHP/PHPUnit harness).
- [x] Edge cases listed with test approaches — populated-path parity case under both runners;
  per-field error/loading assertions; post-removal dangling-reference greps.
- [x] Lesson suggestions target genuine risk patterns — each phase's lessons match a specific
  risk (parity drift for Phase 3, partial-application for Phase 1, non-goal protection for
  Phase 5), not a blanket prescription.
- [x] Template selections have rationale — general.md for mechanical test edits, react-component.md
  for the `.tsx` work, refactor.md for the type replacement and the removals, audit.md for the
  read-only verdict table.
- [x] Context files reference actual codebase paths — every context list uses confirmed paths.

## Codebase Patterns Identified

- **Subprocess discipline**: `execFileSync('docker', ['exec', CONTAINER, 'wp', ...args], opts)`
  with the container from `tests/e2e/shared/docker-config.ts`; two exemplar sites already exist
  at `migrations-recursive-descent.spec.ts:212-227`.
- **Hook error/loading surfacing**: `IconField.tsx:72-93` consumes `{ loading, error, renderIcon }`
  from `useSvgSprite` and renders muted-foreground loading text and destructive-coloured error
  text inside the popover, gated by dirty-state in the tests.
- **Cross-runner parity**: `tests/fixtures/migrations/parity-cases.json` drives both
  `runner.test.ts` (Vitest) and `RunnerTest.php` (PHPUnit, via a bind-mounted path), the standing
  TS↔PHP drift net.
- **Dynamic field registries**: `FieldRenderer.tsx` dispatches via `EAGER_FIELD_COMPONENTS`,
  `LAZY_FIELD_COMPONENTS` (feature-flag-guarded lazy imports), and `ALL_KNOWN_FIELD_TYPES` —
  string-keyed, invisible to static `findReferences`.
- **Feature-flag tree-shaking**: `vite-plugins/feature-flags.ts` reads the build-profile YAML and
  emits the `__FEATURE_*__` define block; constants live in both `feature-flags.d.ts` (ambient)
  and the `vite.config.ts` define block.

## Deviation Budget

**Expected deviations**: 1-2 across the six tasks (below the 2-4-per-10 healthy baseline).
**Reasoning**: The spec did unusually heavy front-loaded verification — three Explore agents
already collapsed the backlog and pre-classified the false readings, non-goals, and the
canonical patterns. The phases are well-bounded with confirmed file:line targets. The most
likely deviation source is Phase 3 (cross-language type rename touching multiple consumers, where
a consumer the exploration did not surface may need updating) and Phase 5's verdict table
(assumptions A1/A2 may not match the sample split exactly — that is the point of the sweep).

## Dependencies & Integration Points

**External dependencies**: none added. Work uses `node:child_process` (Phase 1), the existing
Vitest 4 / Playwright 1.59 harness, the React 19 component stack, and the existing PHP/PHPUnit
suite reached via `make test`.

**Integration points**:
- `tests/e2e/shared/docker-config.ts:35` — both premium specs import `DOCKER_CLI_CONTAINER_PREMIUM`.
- `src/components/fields/FieldRenderer.tsx:62-132` — the lazy registry that makes some "dead"
  exports actually live (Phase 5 verification).
- `RestController.php:1817-1823` ↔ `MassMigrationPage.tsx:83-91` — the PHP failure-key set the TS
  `PreviewFailure` interface must mirror (Phase 3).
- `parity-cases.json` ↔ `runner.test.ts:413-439` ↔ `RunnerTest.php:91-150` — the cross-runner
  parity surface (Phase 3).

## Risk Assessment

**High-risk areas**:
- Phase 3 (cross-language type hygiene): the two `sectionPath` semantics must stay distinct and
  byte-symmetric across TS and PHP, and the populated parity case must pass PHPUnit's order-
  sensitive `assertSame`. Mitigation: `cross-source-schema-parity` discipline, the
  `php-cross-source-parity` evaluator context, and runtime identifier-based location.
- Phase 1 uniform conversion (37 sites): risk of missing a site or breaking a `wp eval` script.
  Mitigation: the `rg -F 'execSync('` evaluator sweep returning zero, and the premium suite gate.

**Unknown complexity**:
- The exact actionable export count is unknown until ar-5-1's dual-build sweep runs (assumptions
  A1/A2). The verdict table resolves it with evidence before any edit; this is why Phase 5 is
  scope-optional and lowest priority, and why its narrowing is gated behind a review of the table.

## Success Criteria

- [ ] All `execSync` docker-exec calls in both premium specs use `execFileSync` with args arrays
  (uniform, no partial application); the weight bump, summary rewrite, and test-docker-exec lesson land.
- [ ] `ShortcodeField`, `ButtonGroupField`, and `ColorField` surface their hooks' error/loading
  state consistently with `IconField`, with per-field Vitest.
- [ ] The two `sectionPath` semantics are carried by two distinctly named types; the parity
  fixture covers a populated path under both runners; `PreviewFailure` declares
  `postId`/`postTitle`/`editUrl`.
- [ ] The four dead artefacts are removed across every layer they occupy; the `AssetLoader`
  comment reflects current reality.
- [ ] A per-finding export verdict table exists; confirmed over-scoped type-only exports are
  narrowed; nothing test-only / intentional / dynamic / vendored is touched.
- [ ] Every declared non-goal is demonstrably untouched, and non-actionable findings are
  documented as decided-to-keep rather than silently skipped.
- [ ] All validation gates green across both PHP suites and the full TS gate (type-check / lint /
  Vitest / build).
- [ ] No regression in existing functionality.
