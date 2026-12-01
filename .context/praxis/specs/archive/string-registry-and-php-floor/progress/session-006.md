# Progress Session 6: srf-2-3 — String-key naming-convention doc (passed)

**Date:** 2026-09-23  
**Task:** srf-2-3  
**Title:** String-key naming-convention doc  
**Status:** passed  
**Failure Count:** 1 (one iterator cycle)

## Summary

srf-2-3 authored the string-key naming-convention document that governs role-based key renaming across Phases 4–5. The task completed in two generator iterations: the initial deliverable created the full convention document with six rules and four authentic worked examples drawn from the live `Strings.php`; the second iteration removed four backticked task-id tokens that violated the "no build archaeology" criterion.

**Deliverable:** `.context/praxis/specs/string-registry-and-php-floor/conventions/string-key-naming-convention.md` — a 103-line markdown document defining: (1) name by role, never by wording; (2) per-domain groups as namespace; (3) flat camelCase; (4) constant vs closure storage; (5) the forbidden bare-literal-in-a-loop pattern; (6) the rename-ledger requirement. All six rules are present, self-contained, and illustrated with authentic before→after examples from the real codebase.

## Evaluation Outcomes

**Iteration 1:** Evaluator flagged one finding (Phase P — Pattern-Parity, no build/process archaeology). The framing paragraph cited four task-ids (`srf-4-1`, `srf-4-2`, `srf-4-3`, `srf-5-1`) as forward consumers. The spec's own machine-checkable criterion (`rg -n 'srf-[0-9]|...'` must return nothing) was violated literally. The fix was mechanical: drop the backticked task-id tokens from line 12 while keeping the phase-number framing intact.

**Iteration 2:** Evaluator re-verified all phases after the generator applied the fix. Phase P criterion now passes (zero grep matches). Phases S (Structural), Q (Qualitative) re-checked and confirmed the fix was surgical — only the four task-id tokens were removed, not the phase-number context or any other content. All six rules and four worked examples verified unchanged. Verdict: **pass**.

## Assumption Validation Log (AVL) Notes

The convention document is the governing artefact for assumption **A4** ("Per-domain grouping resolves all role-name collisions"), which remains **Pending** in the spec's AVL. This doc authors the naming discipline and convention that will be applied and validated during Phases 4–5 (when actual role-key names are chosen and the rename ledger is built). No row in the AVL closes as a result of this task — A4 validation defers to the rename-ledger authoring phases.

## Lessons Applied

**spec-assumption-verification** (carried from generator iteration 1): Before writing the four worked examples, the generator re-read the live `Strings.php` method bodies directly, spot-checking each of the four suggested method names against the real file to confirm exact literals, plurals, and translators comments before citing them. This prevented citing stale or mismatched method signatures.

## Files Changed

| File | Status |
|------|--------|
| `.context/praxis/specs/string-registry-and-php-floor/conventions/string-key-naming-convention.md` | Created (net-new file, 103 lines) |

## Deviations

None. Followed the task prompt's structure and boundaries. One iteration cycle was required to remedy a build-archaeology criterion violation, not an artifact of extended scope or misunderstanding.

## Next Task

With srf-2-1, srf-2-2, and srf-2-3 all passed, the next pending task whose dependencies are satisfied is **srf-2-review** (Phase 2 review — safety-net + getter scaffolding).
