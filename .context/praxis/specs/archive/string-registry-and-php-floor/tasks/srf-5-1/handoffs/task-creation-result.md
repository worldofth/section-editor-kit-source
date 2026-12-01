# Task Creation Result: srf-5-1

## Task overview

- **ID**: srf-5-1
- **Title**: Convert pro Strings to array + trait, mirroring the free pattern
- **Phase**: 5 (Strings reshape — pro)
- **Depends on**: srf-4-review (Phase 4 free reshape, APPROVE)
- **What it accomplishes**: Reshapes the whole pro `SEKPro\Strings` class (28 methods) from method-per-string into per-domain keyed array methods behind the shared `ArrayRegistry` strict getter, mirroring the completed free `SEK\Strings` canonical shape byte-symmetrically. Role-renames every key into `rename-ledger-pro.md`, rewrites all ~46 call sites to the getter form, and commits the relocated pro `.pot` (msgid set invariant; free `.pot` byte-identical). Single task, not vertical slices.

## Template catalogue patterns referenced

- **`generator/refactor.md`** — adapted via its Registry-Reshape Sub-Variant (promoted into refactor.md by the srf-4-review review-fix). Retuned from Phase 4's three green-throughout vertical slices to a single-task whole-class reshape: no slice machinery, no successor-extensibility scaffolding, aggregate-zero sweep is the whole-task contract. Closure guidance retuned to the single pro closure (`versionGuardNotice`); the `_n()` plural guidance is dropped because the pro class has no plurals.
- **`evaluator/prompt.md`** — adapted to PHP-only (type-check/lint/build/browser not-applicable), Docker preflight retained, `.pot` msgid-SET-integrity phase FLIPPED (pro re-locates + committed / free byte-identical), and a first-class cross-source parity dimension added (pro shape vs live free class).
- **`documentation/deviation.md`** — matching Phase 4's srf-4-x; key selection is author judgement and the call-site inventory over-runs the plan's estimate.

## Validations rationale

- `[php-test]` (`make test`, confirmed present in `.context/praxis/config/commands.json`). Runs both suites; the **premium** suite (via `WP_TESTS_LOAD_SEK_PRO=1`) is the one that exercises the pro reshape. Type-check/lint/build/browser omitted — the task touches no `.ts`/`.tsx` and adds no user-facing UI flow (PHP-layer refactor, server-side render surfaces covered by PHPUnit). The `.pot` msgid-set-integrity check is folded into the evaluator (not a commands.json entry) as the extraction-integrity guard.

## Prompt design choices

- **cross-source-schema-parity (weight 5) is the headline.** Phase 4 had no upstream sibling to mirror; Phase 5 does — the completed free class. The generator prompt makes "mirror the free canonical shape byte-symmetrically" the defining constraint and instructs a runtime read of the live free `Strings.php` + the srf-4-3 closing handoff (live files win over prose). The evaluator adds a dedicated cross-source parity check comparing the pro reshape's structure against the live free class.
- **handoff-runtime-read (weight 5) in the READ direction.** The canonical shape lives in the free file + srf-4-x handoffs, not the plan's stale line numbers. The generator names its `predecessor_reads:` (free file + srf-4-x ids) in the process reflection.
- **The `.pot` flip is spelled out in both prompts** so no agent carries Phase 4's free-relocates/pro-byte-identical framing into Phase 5, where it is reversed.
- **The deactivation-guard caller trap** (`section-editor-kit-pro.php:~95`) is called out in both generator (rewrite + verify it resolves) and evaluator (confirm no survivor) because it fires only when the free plugin is missing/old and escapes normal testing.
- **Global key uniqueness** uses the srf-4-review-amended rule 2 (flat `array_merge`/group-unqualified `get()` require global, not per-group, uniqueness); enforced by `uniq -d` empty in both prompts. "No change needed" ledger rows for already-role-named pro methods are explicitly legitimate.
- **Out-of-scope i18n polish is fenced off.** This is a pure container reshape preserving msgids verbatim; the generator must NOT add translators comments or reorder placeholders, and the srf-2-2 coordination note (incl. 1 pro missing-translators-comment warning) is re-carried, not resolved.
- **No static context files.** Mode-B: empty `context[]` + an annotated runtime-read list in the prompt, mirroring srf-4-1/srf-3-1/srf-2-1. Every referenced file is canonical and read live; a static context file would only stale-snapshot the free shape that cross-source parity requires be read live.

## Path-reference verification

All cited paths verified present at authoring time (`ArrayRegistry.php`, free + pro `Strings.php`, the four pro consumer files, both `.pot` baselines, the naming-convention doc, `rename-ledger-free.md`, `refactor.md`, the handoff templates). Pro call-site inventory measured live: 46 old-form `Strings::` sites across AdminPages.php (30), DocsHelpTabs.php (6), DocsHelpTabsTest.php (7), Bootstrap.php (2), section-editor-kit-pro.php (1).

## Concerns and risks

- **Scope is a whole-class single-task reshape** (28 methods, 46 sites) rather than Phase 4's incremental slices — larger blast radius per iteration, but pro is ~1/4 the size of free and the pattern is now proven, so the risk is lower than any individual Phase 4 slice.
- **Cross-source parity is a shape judgement**, not a mechanical byte-diff (keys/literals legitimately differ pro vs free) — the evaluator check quotes specific structural divergences rather than diffing. This is the intended granularity.
- **The single pro make-pot warning** (missing translators comment) is deliberately left open. If a future reader expects Phase 5 to have "cleaned up" the pro i18n warnings, the fence is intentional: polish changes `.pot` bytes and belongs to the dedicated Phase 6 i18n task.
