## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate` with
one finding. iter-1 deliverable preserved at `generator-result-1.md`; this handoff documents only the
delta.

## What Was Fixed

### Finding (Phase P — No build/process archaeology) — framing paragraph cited this spec's own task-ids

The evaluator's `rg -n 'srf-[0-9]|iteration|assumption A[0-9]' <doc>` returned one hit: line 12 of
`.context/praxis/specs/string-registry-and-php-floor/conventions/string-key-naming-convention.md`
read "Phases 4 and 5 (`srf-4-1`/`srf-4-2`/`srf-4-3`/`srf-5-1`) apply this convention while choosing
all ~136 new keys..." — the four backticked task-id tokens are a literal, unambiguous hit against the
task's machine-checkable no-build-archaeology criterion.

Fix applied: removed the parenthetical task-id citation, keeping the phase-number framing intact.
Lines 12–14 now read:

> naming-convention artefact." Phases 4 and 5 apply this convention while choosing all ~136 new keys
> across the free and pro plugins; the phase reviews check every chosen key against it.

No other content in the framing paragraph, or anywhere else in the document, changed. The doc's
title, opener sentence, Scope note, all six numbered rules, and all four worked examples are byte-for-
byte unchanged from iter-1.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/.context/praxis/specs/string-registry-and-php-floor/conventions/string-key-naming-convention.md` | Removed the four backticked task-id tokens (`srf-4-1`/`srf-4-2`/`srf-4-3`/`srf-5-1`) from the framing paragraph (line 12), collapsing "Phases 4 and 5 (`srf-4-1`/`srf-4-2`/`srf-4-3`/`srf-5-1`) apply this convention..." to "Phases 4 and 5 apply this convention...". No other line touched. |

## No Changes to Other Files

Everything else described in `generator-result-1.md` (the doc's structure, the six required rules,
the four worked examples, the Scope note, all file-existence and authenticity claims) is unchanged —
see `generator-result-1.md` lines 1–78 for the full iter-1 description, all of which still holds
except for the one line-12 edit documented above.

## Verification

Ran the evaluator's exact criterion against the fixed file:

```
rg -n 'srf-[0-9]|iteration|assumption A[0-9]' .context/praxis/specs/string-registry-and-php-floor/conventions/string-key-naming-convention.md
```

Exit code 1 (no matches) — the doc body now returns nothing, satisfying the machine-checkable
no-build-archaeology criterion.

Also re-confirmed, on re-read of the full fixed file, that:
- All six required rules (`## The naming rule` §§1–6) are still present and unchanged.
- All four worked examples (the Worked-examples table) are still present, unchanged, and still cite
  real method names/literals from `Strings.php`.
- The Scope note and `---` rules are unchanged.
- The phase-number framing ("Phases 4 and 5 apply this convention...") survives, per the evaluator's
  own suggested fix — only the task-id tokens were removed, not the phase-number context.

## Deviations

None. Applied exactly the fix the evaluator specified, with no other edits.

## Lessons applied

Carry-forward unchanged from `generator-result-1.md` lines 68–78 (`spec-assumption-verification`
applied at iter-1 authoring time; no additional index-listed lessons newly applicable to this
single-line iter-2 fix).
