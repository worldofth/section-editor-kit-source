# Session 5 - 2026-09-30 DEVIATION SESSION

## Task: ms-1-5 - Inherit smoke + em-dash gate; widen banned-word set to the full brand list with allowlist
**Status**: passed
**Complexity**: 2hr

## What was done

The generator ported the Vitest brand-conformance gate from `docs-site/` into `marketing-site/src/lib/__checks__/` and `src/lib/__smoke__/`, reproducing:

- File-discovery sanity guard asserting non-empty file walks (both `src/pages` and future `src/content` collection)
- Em-dash gate matching U+2014 via `—` JavaScript Unicode escape (never literal glyph)
- Banned-term gate widened from docs-site's scoped 4-term subset to all 19 terms from `.context/brand/subjects/wp-component-editor/system/voice.yaml`'s `terminology-bank.banned` array
- Per-(file, line, term) allowlist mechanism for future genuine code-surface or brand-legitimate hits

The deliverable:
- `marketing-site/src/lib/__smoke__/smoke.test.ts` — faithful copy of docs-site's version with label renamed
- `marketing-site/src/lib/__checks__/no-emdash.test.ts` — file-discovery sanity (2 assertions), em-dash gate, and widened 19-term banned-term gate with correctly-shaped but empty allowlist

**Banned-term reconciliation**: All 19 distinct terms from `voice.yaml` enumerated and reconciled individually. High-false-positive-risk terms (`block`, `custom`) guarded with hyphen-boundary and phrase-exclusion patterns. Verification via independent read of `voice.yaml` (19 entries) and independent corroboration against `voice-rulebook.md` (same 19 terms listed verbatim).

**Mutation self-test** (generator): Planted test file with banned term + literal em-dash; both gates fired RED on exact file/line, deleted file, tests went GREEN. Gate confirmed non-vacuous.

**Validation**: `npm run test` (marketing-site) passed 23 tests across 2 files. `npm run type-check` passed (0 errors). `npm run build` passed (1 page built). All entry points in the project's validation surface green.

## Deviations from Plan

**Expected approach:**
Port docs-site's smoke and em-dash gates mechanically as-is, optionally widening the banned-term set if design judgement suggested extra terms.

**Reality required:**
Widening the banned-term set from 4 terms to the full 19-term brand list with careful regex boundaries and phrase exclusions for the two highest-false-positive-risk terms (block, custom), plus a deliberate authoring correction after self-detecting a critical mistake mid-draft.

**Why the deviation:**

1. **Design judgement on banned-term widening**: The task explicitly acknowledged widening "involves design judgement" (task prompt). The generator enumerated all 19 banned terms directly from `voice.yaml` rather than hardcoding a subset, implemented extra regex care for `block` and `custom` (hyphen-boundary guarding + phrase-level exclusion for custom properties collision), and documented the rationale per term. This widening goes beyond a literal port but satisfies the task's anticipation of design decisions and the requirement to handle high-false-positive-risk terms carefully.

2. **Authoring mistake caught and corrected**: The generator's first draft of `no-emdash.test.ts` accidentally pasted the literal U+2014 em-dash glyph into prose comments and, critically, into the em-dash matcher regex itself (read as the literal glyph in the regex slashes instead of the required `—` JavaScript Unicode escape), directly contradicting the task's explicit instruction. The generator caught this via `rg $'—' <file>` (grepping for the literal glyph), confirmed docs-site's baseline has zero literal em dashes anywhere, then rewrote every offending line via a Python script operating on `chr(0x2014)` (never re-typing the glyph), replacing with colon- or period-based restructure rather than flagged `" -- "` forms. Re-grepped to confirm zero literal glyphs remain and regex now correctly reads as `—` escape. This self-correction happened before the handoff — the final deliverable is clean.

**What assumption was wrong:**

The assumption that the generator would avoid the em-dash self-trip without explicit vigilance in the source code was incorrect. The literal glyph is easy to paste by accident when composing regex prose comments. The correction validates the task's instruction to never use the literal glyph anywhere (including comments), and the Python-via-chr() discipline as the only safe re-write path.

**What this teaches us:**

- The em-dash self-trip is a real hazard when porting files that mention the glyph in comments. The correction mechanism (Python script, never Edit/Write re-type) is load-bearing.
- Widening a banned-term gate requires explicit enumeration (reading the source array, not inferring from prompt text) and per-term reconciliation, not just a bulk port of a smaller subset.
- Non-vacuity testing (the mutation self-test) is essential validation that the gate is not just a suite that happens to pass.

**Impact on remaining tasks:**

No structural impact on remaining Phase 1 tasks. The widened banned-term gate is a tightening of the brand-conformance net that will catch more violations in later phases; no new content is authored yet, so no Phase 1 regressions. Phase 3+ content will exercise the full gate; Phase 4's editorial pass will be the real over-trigger test.

## Disposition Shifts

**Reinforced patterns:**

- Unicode-escape discipline over literal glyphs is non-negotiable — the em-dash glyph reads as literal in source code and regex contexts despite being intended as an escape target.
- Mutation self-tests are the only way to prove a gate is non-vacuous — cleanup/green runs are insufficient.
- Widening a gate requires mechanical enumeration (direct read of the authoritative source, not prompt-inferred), not design-time sampling.

**Challenged patterns:**

- "Copy the code verbatim" baseline for ports is correct, but carrying literal glyphs through source comments violates the spirit of the em-dash gate. Porting em-dash content requires special discipline even in prose/comments.

**New patterns emerged:**

- Per-term reconciliation table as a durable artefact (present in the handoff, carried forward to phase reviews) is the right shape for completeness contracts over banned-term sets.
- Grounded partial evidence on an assumption (the gate is authored and non-vacuous; the over-trigger test is Phase 4) is distinct from "no evidence yet" — recording the partial evidence honestly leaves Pending status correct.

## Validations

- Type-check: PASS (marketing-site; 0 errors, 9 files)
- Lint: not-applicable (root lint does not cover marketing-site)
- Tests: PASS (23/23 passing across 2 files; smoke + file-discovery + em-dash + 19 banned-term tests)
- Build: PASS (marketing-site; 1 page built successfully)

## Issues encountered and fixed

**Authoring mistake in em-dash matcher**: Literal U+2014 glyph appeared in regex matcher and comments instead of `—` escape.
  - Why it happened: Easy to paste the literal glyph when writing prose descriptions of the glyph, or to accidentally include it in the regex pattern itself during initial authoring.
  - How fixed: Generator grepped the file for literal glyph, identified all instances, rewrote every line via Python script operating on `chr(0x2014)` matches (never re-pasting through text editor), and re-grepped to confirm zero literal glyphs remain. Corrections preserved regex logic and comment structure.
  - Learning: Python-via-chr() is the only safe re-write path for em-dash content. Edit/Write tool re-types are not safe because they normalize the glyph to whatever the editor renders, which may be literal or may be the escape — the byte-level outcome is unpredictable. Direct Python regex + `chr()` leaves no ambiguity.

## Lessons Applied

- `test-failures-never-out-of-scope` (weight 5) — All three validation gates (`npm run test`, `npm run type-check`, `npm run build`) were run to green and passed before the task was considered complete. The mutation self-test (independently reproduced by evaluator) additionally proves the gate is non-vacuous — both halves (em-dash and banned-term) detect what they claim to detect, not just suites that happen to pass. This lesson was applied by treating gate non-vacuity as load-bearing validation and using concrete red-then-green evidence as the acceptance criterion.

- `enumerate-then-reconcile-for-completeness-contracts` (weight 3) — The banned-term set was enumerated by directly reading `voice.yaml`'s `terminology-bank.banned` array (all 19 entries) and independently corroborated against `voice-rulebook.md`'s separately-authored "Banned terms (19)" paragraph (same 19 terms verbatim). Every one of the 19 distinct terms was reconciled to an explicit disposition in the generator's reconcile table (part of the handoff artefact). No term was silently dropped; the two highest-false-positive-risk terms (block, custom) were disposed with documented extra regex care. The reconcile table is durable (survives to handoff) and verifiable (each row carries the term, the included pattern, and the reasoning). This lesson was applied by treating completeness as a mechanical reconcile checklist, not a contemplative pass.

- `handoff-runtime-read` (implicit via ms-1-1 predecessor) — Generator read the live ms-1-1 generator-result handoff and the live `marketing-site/src` tree at task start (confirming Vitest node env, `astro build`/`type-check`/`test` scripts, sole placeholder page, no `src/content` collection yet) rather than trusting task prompt description alone.

- `em-dash-self-trip / absence-asserting-literal-discipline` (universal, implicit) — The em-dash matcher discipline (never the literal glyph, always the `—` escape) and the negative-sweep verification (confirming zero literal glyphs remain, including in comments) are visibly applied in both the corrected no-emdash.test.ts and the evaluator's independent verification. This lesson was applied by treating the literal glyph as a production hazard and using byte-level verification (rg sweep) as the acceptance criterion.

## Next action

- All Phase 1 tasks are now passed (ms-1-1, ms-1-2, ms-1-3, ms-1-4, ms-1-5)
- Phase 1 review (ms-1-review) is now available for execution
- No spec updates required — no assumptions validated to closure; A3 carries partial evidence (stays Pending)
