# Task Creation Result — ifm-1-2

## Task overview

ifm-1-2 ships the `Path ↔ dotted-string` utility pair that converts between the in-memory `Path` array (e.g., `['tabs', 'seo', 'meta_title']`) and the dotted-string form used by `MigrationRule` author input (`'tabs.seo.meta_title'`). Two pure-function modules with full test coverage in both TypeScript (`src/lib/migrations/path.ts`) and PHP (`site/web/app/plugins/wp-component-editor/includes/Migrations/Path.php`). The utility is consumed by the Phase 3 TS migration runner (ifm-3-1) and the Phase 5 PHP migration runner (ifm-5-2); the cross-source byte-identical contract enforced here is the precursor surface for the Phase 5 `parity-cases.json` fixture-driven test layer (ifm-5-1).

The task exists at this position because every migration runner — TS or PHP — has to resolve a dotted-string source-path against the live `values` / `lostValues` tree. Without a shared, tested utility pair, the two runners would each grow their own ad-hoc parser, the parsers would drift on edge cases (number coercion, hyphens, leading-zero handling), and the Phase 5 parity layer would have to spend its budget reconciling two implementations instead of pinning a single contract.

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/general.md` — pure TS + PHP utility pair with no React, no praxis-infra, no Node CLI. The "adapt" choice fits cleanly: the work is bounded (two small modules, two test files, a possible phpunit subdirectory hint), the patterns to mirror exist (`src/types/index.ts` for the `Path` import, `tests/ConfigTransformerTest.php` for the PHPUnit class shape), and the prompt can carry the canonical fixture table inline without needing a separate context file.

The evaluator prompt adapts `templates/evaluator/prompt.md` with three task-specific audits: a cross-source parity grep (Audit A — same regex byte sequence in both implementations), a fixture-table structural parity check (Audit B — both test suites enumerate the same canonical cases), and an autoloader/phpunit subdirectory wiring check (Audit C — confirm `PathTest.php` actually ran under `make test`). Audit A and Audit C are codified directly in the evaluator prompt because they're tightly bound to this task's specific deliverables (the regex and the new test subdirectory). Audit B's "compare fixture tables across two test files" pattern foreshadows the Phase 5 parity discipline but isn't itself the codified parity audit — that comes later.

The documentation prompt is `templates/documentation/standard.md`. No deviation variant — the task scope is concrete and bounded. The task-specific note about Phase 5 forward-linking is a small adaptation; everything else carries through unchanged.

## Validations rationale

The validations array is `[type-check, lint, test, php-test]`.

- **`type-check`**: The TS module imports the `Path` type from `src/types/index.ts`. Type-check confirms the import resolves and the function signatures are precise enough to catch a `string` passed where a `Path` is expected. Command exists in `config/commands.json`.
- **`lint`**: New TS files (module + test) must pass ESLint. The PHP side has no ESLint coverage; PHP lint isn't separately wired in this project. Command exists in `config/commands.json`.
- **`test`**: Vitest covers the TS module. The evaluator scopes initial runs to `src/lib/migrations/` for iteration speed but runs the full suite on the canonical pass. Command exists in `config/commands.json`.
- **`php-test`**: PHPUnit covers the PHP mirror. Critical because the cross-source parity surface is non-existent until both suites run green; a green TS suite with a silently-skipped PHP suite is the canonical Phase 5 parity failure mode the prompt is trying to head off. Command exists in `config/commands.json`.

`build`, `lint-config`, and `browser` are excluded: no schema changes here (so no schema-freshness implication), no UI surface, no bundle-affecting changes (the new TS module is internal and unconsumed by any current file). Including those would burn iterations on irrelevant validation.

## Prompt design choices

The generator prompt is optimised for **two implementations matching byte-for-byte**. The inline fixture table is load-bearing — the prompt does NOT delegate the canonical cases to a separate document, because both implementations and both test suites consume the same set, and copying them into the prompt keeps the contract auditable in one place. The number-detection regex (`/^(0|[1-9]\d*)$/`) is named explicitly with the rationale (so `"2"` round-trips to `2`, but `"02"` stays a string) — the choice of regex matters because both implementations must encode the SAME regex byte-for-byte, and a slight variation (e.g., `/^\d+$/` instead) would silently disagree on `"007"`. The evaluator's Audit A re-grep both implementations for this exact byte sequence.

The "Order of operations" section sequences the work to maximise reuse: read ifm-1-1's handoff first (to ground line numbers and confirm `Path` shape), then read one existing PHP class for the file-top conventions, then implement both pairs together so the fixture table stays in sync. The "test conventions" section names the PHPUnit data-provider pattern explicitly so the generator doesn't drift to PHPUnit's older array-mapping style.

The `handoff-runtime-read` lesson is universal, but called out by name in the predecessor-output section because ifm-1-1's edits may have shifted the `Path` type's line number — task-creation-time line references go stale across sequential edits, and the lesson codifies the correct re-anchor-by-name strategy. No other lessons are explicitly prescribed for this task; the cross-source-parity lesson is held back for Phase 5 where it becomes the central discipline.

The PHP subdirectory caveat (Phase 2 Audit C in the evaluator) is loaded explicitly because the existing PHPUnit setup at `tests/` is flat. Adding `tests/Migrations/PathTest.php` is the first subdirectory test in the spec; if `phpunit.xml.dist` doesn't recurse, the test will be silently skipped and the parity surface will be one-sided. The prompt instructs the generator to **verify subdirectory test discovery BEFORE writing the new test file**, with a three-step preflight (read `bootstrap.php` for manual include lists; read `phpunit.xml.dist`'s `<testsuite>` to inspect the `<directory>` / `<file>` entries; classify which pattern the project uses and edit only if needed). After the test is authored, the generator runs `make test 2>&1 | rg -i 'PathTest|Migrations\\\\Path'` and confirms the new test class executed — a silent green pass without confirmation is not acceptable. The evaluator's Audit C reads the same `make test` output for the same grep, so the discipline is enforced at both authoring and evaluation time.

No static context files are placed in the task folder. The prompt names file paths and line ranges, the canonical fixture table is inline, and the predecessor-output section names the specific handoff to read at runtime. A static context file would duplicate prompt content without adding signal.

## Concerns and risks

Two concerns surface.

First, **PHPUnit subdirectory autoloading is unverified**. The existing `tests/` directory is flat; the new `tests/Migrations/PathTest.php` is the first subdirectory test. If the project's `phpunit.xml.dist` testsuite covers only the top-level `tests/` directory without `<directory>` recursion, the new test will silently skip and `make test` will pass without exercising the PHP side. The evaluator's Audit C catches this by grepping test output for `PathTest`, but the prompt's "Order of operations" step 4 instructs the generator to read `bootstrap.php` and the PHPUnit config preemptively. If the wiring requires a config edit, that's a Coordination note in the generator handoff — and it benefits future tasks in this spec (Phase 5 will add more `tests/Migrations/` files).

Second, **the cross-source contract here is hand-maintained, not fixture-driven**. The TS and PHP test files each list the same canonical fixture cases manually; a future contributor could add a case to one suite and forget the other, and the byte-identical contract drifts silently. Phase 5's `parity-cases.json` is the structural fix — one fixture file, both suites consume it — but Phase 5 is several tasks away. The evaluator's Audit B (fixture-table structural parity) is the interim safety net; it reads both test files at evaluator time and flags drift, but doesn't catch drift introduced after the task closes. The forward-link to Phase 5 in the documentation prompt is the narrative anchor that connects this task's hand-maintained surface to the eventual fixture-file codification.

Validation coverage feels right for the deliverable's shape: two pure-function modules, two test suites, no UI, no PHP integration code yet. The autoloader-wiring risk is the main asymmetry between expectation and reality; if the generator encounters it, the path forward is well-named (read PHPUnit config, add subdirectory entry, re-run, confirm). If the generator skips the read and the test silently passes-by-not-running, Audit C catches it on the next iteration. The 30min complexity estimate may stretch by 15–30min if the autoloader wiring needs a real edit, but the work is still small.
