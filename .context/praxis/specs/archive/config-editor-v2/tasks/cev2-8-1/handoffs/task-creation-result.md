# Task Creation Result: cev2-8-1

## Task overview

Task cev2-8-1 is the sole implementation task in Phase 8 (Cleanup and Removal) of the config-editor-v2 spec. It removes the old meta-config YAML files (`configs/meta/section.yaml` at 1062 lines and `configs/meta/content-type.yaml` at 500 lines) that defined the previous showWhen-driven config editor, plus the `configs/meta/` directory itself. It also cleans up any stale comments referencing the old approach. This task completes the migration started in Phase 1 (field-type YAMLs) and carried through Phases 4-6.5 (config editor rewrite) — the old meta-configs have been fully orphaned since Phase 5 rewrote the ConfigTransformer.

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/refactor.md` directly. The refactor template is a natural fit because the task is pure removal — no new code is being written, and the core constraint is ensuring the old approach is completely gone. The template's emphasis on "delete the old, verify removal is complete" maps exactly to what this task needs.

The key adaptation was adding a detailed Predecessor Output section and a What Stays section. The Predecessor Output grounds the generator in reality: the ConfigTransformer already uses direct handles (verified at lines 331 and 748), AdminPages uses inline meta-config data (verified at lines 288-335), and no PHP file references `configs/meta/` as a path. The What Stays section is critical because the showWhen mechanism, field-type YAMLs, and AdminPages inline meta-config variables use similar terminology to the old approach and must not be touched.

The evaluator adapts `templates/evaluator/prompt.md` with the browser testing section stripped (no UI changes in this task) and the qualitative review tuned toward removal completeness. The evaluator independently re-greps for orphaned references rather than trusting the generator's verification.

The documentation uses `templates/documentation/standard.md` with no significant adaptation. This is a straightforward removal with no design latitude for deviation.

## Validations rationale

Five checks are included: `type-check` (confirmed in commands.json as `npm run type-check`), `lint` (confirmed as `npm run lint`), `test` (confirmed as `npm run test --`), `build` (confirmed as `npm run build`), and `php-test` (confirmed as `make test`). All five are warranted because removing files could break imports or references in both the TypeScript and PHP codebases. Browser testing is excluded because the task makes no UI changes — the meta-config files were already orphaned and not loaded by any runtime code path.

## Prompt design choices

The generator prompt is optimised for thorough removal with zero collateral damage. The Predecessor Output section tells the generator exactly what the current codebase state looks like, preventing it from assuming the plan's original line numbers or code structure. The What Stays section is the most important guardrail — without it, a generator might see "meta-config" in AdminPages variable names and incorrectly try to remove or rename those.

No static context files were provided. The files being removed are simple to read at runtime, and the generator needs to grep the entire plugin directory anyway. Providing context snapshots would risk staleness.

The prompt instructs `rg` (ripgrep) usage explicitly per the project's CLAUDE.md convention that `grep` is aliased to `rp`.

Three improvements were applied after the initial review subagent pass. First, the `refactors-replace` lesson principle is now woven directly into the How to Work section rather than only being referenced as a context file to read — this ensures the generator treats complete removal as a core working principle, not optional context. Second, the "direct handles" terminology is expanded with concrete examples showing what the old namespace-prefixed handles looked like versus the current direct keys in the `$values` and `$options` arrays. Third, the stale comment cleanup section now includes explicit examples of what counts as "stale" (describing the old approach as current) versus "legitimate" (describing history or contrast), reducing ambiguity in the generator's judgment calls.

## Concerns and risks

The scope is narrow and well-defined — this is among the lowest-risk tasks in the spec. The primary concern is that the generator might interpret "clean up stale comments" too broadly and rewrite comments in files unrelated to the meta-config removal. The prompt constrains this with explicit examples of stale vs legitimate comments and specifies "only touch what is necessary."

A secondary concern is that the ConfigTransformerTest.php comments mentioning "meta-config" (around lines 429, 740, 759) describe test behavior in terms of the old approach. The generator needs to update these to describe the current field-type-driven approach accurately, which requires understanding what the tests actually verify. The risk of inaccurate replacement text is low given the comments are descriptive rather than structural.
