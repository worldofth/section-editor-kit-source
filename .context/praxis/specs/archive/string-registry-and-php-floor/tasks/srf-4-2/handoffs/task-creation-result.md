# Task Creation Result: srf-4-2 — Config/error-prefix family + ConfigFormHandler/AssetLoader/MetaBox

## Task overview

- **ID / phase**: srf-4-2, Phase 4, second of three vertical slices.
- **What it accomplishes**: extends srf-4-1's `entries()` scaffold with the config/error-prefix family (5 `sprintf` closures), ConfigFormHandler (4 methods), AssetLoader (1), MetaBox (1) — 11 methods (6 closures) — removing them and rewriting call sites across five `includes/` consumer files, appending 11 rows to the rename ledger. Leaves srf-4-3's 48 methods intact.
- **Depends on**: srf-4-1 (in-phase; edits the same `Strings.php`).

## Template catalogue patterns referenced

- **Generator: `generator/refactor.md`** (adapted) — same green-throughout vertical-slice + role-rename-with-ledger + closure sub-shapes as srf-4-1, but now EXTENDING an existing scaffold rather than creating it. The dominant discipline is `handoff-runtime-read` (weight 5): the generator must re-read srf-4-1's handoff for the current file state before touching `Strings.php`.
- **Evaluator: `evaluator/prompt.md`** (adapted) — PHP gate + `.pot` msgid-set integrity (location-insensitive free set comparison + pro byte-identical, NOT byte-identity) + per-method sweep + role-key adherence + global key uniqueness across the merged `entries()`, plus a specific check that `ConfigFileManagerTest`'s pre-existing error-prefix output assertions stay green through the reshaped getter.
- **Documentation: `documentation/deviation.md`** (adapted) — continues the A4/A5 partial-evidence disposition.
- **Approach**: adapting (refactor.md + naming convention + closure shape), extending srf-4-1's established pattern.

## Validations rationale

- `[php-test]` — confirmed in commands.json (`make test`, both suites). `ConfigFileManagerTest`'s composed-output error-prefix assertions are the reused right-string guard (they survive the rename untouched); folded coverage adds any still-unasserted error/notice surface.
- The `.pot` msgid-set-integrity check (free msgid set unchanged + pro byte-identical) enforced in evaluator Phase 2 (not a commands.json entry).
- No TypeScript checks; no browser.

## Prompt design choices

- **Mode-B context (empty `context[]`)** with srf-4-1's generator-result handoff as the mandatory first read. Because srf-4-1 just edited `Strings.php`, the plan's line numbers are stale — the handoff, not the plan, is authoritative for the current file state, the scaffold shape, and the `entries()` merge list.
- **Extend, do not re-scaffold**: the prompt is explicit that the generator adds its groups to srf-4-1's existing `array_merge`, not a rebuilt one (the evaluator flags a duplicated scaffold).
- **In-slice cross-file callers**: `failedToParseSectionConfig`/`failedToParsePostTypeConfig` are called from both ConfigLoader and ConfigFileManager — both must be rewritten, verified by the per-method sweep.
- **`deviation.md`** for the same reasons as srf-4-1 (author-chosen keys; AVL partial-evidence disposition).

## Concerns and risks

- **Depends on srf-4-1's scaffold being extensible**: if srf-4-1 left a non-extensible `entries()`, this task pays a re-scaffolding cost. Mitigated by srf-4-1's prompt requiring an obviously-extensible merge list and by this task re-reading srf-4-1's handoff.
- **Pre-existing error-prefix assertions**: `ConfigFileManagerTest` pins the composed OUTPUT literal, so it survives the rename — but a wrong role-key wiring could still pass it (the literal is right even if the key is wrong) only if the wrong key happens to hold the same literal, which is unlikely; the per-method sweep + role-key audit are the real guards. Folded coverage for `invalidJsonData`/`configFileAlreadyExists`/`noConfigFoundForPostType` closes the still-unasserted surfaces.
- **Aggregate sweep still non-zero**: same as srf-4-1 — the completeness contract is per migrated method; the evaluator must not mistake srf-4-3's surviving calls for a defect.
