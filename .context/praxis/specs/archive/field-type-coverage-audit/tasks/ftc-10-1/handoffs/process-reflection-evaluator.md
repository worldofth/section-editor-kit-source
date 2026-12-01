# Process Reflection — Evaluator, ftc-10-1

## Tool-call friction

**Row counting.** `rg -c "^\| \`"` worked cleanly on first attempt and returned `43` immediately. No retry needed. The pattern matches backtick-opened table rows and avoids header rows.

**Git diff output.** `git diff` was straightforward. The deliverable had been modified in-place, so the diff correctly showed before/after for every changed cell. No ambiguity between staged and unstaged.

**Button-group tangent.** During Pass 2, I noticed `button-group` had `N/A (system)` for its feature-flag columns, which looked inconsistent with the other eager fields that show `N/A (eager; group-controlled)`. I needed to check `FIELD_GROUPS` in `vite-plugins/feature-flags.ts` and `EAGER_FIELD_COMPONENTS` in `FieldRenderer.tsx` to confirm the distinction. This took two extra tool calls (FIELD_GROUPS definition + EAGER_FIELDS definition). The distinction is real — `button-group` is eager but not in `FIELD_GROUPS`, so `N/A (system)` is correct, not `N/A (eager; group-controlled)`. The pre-existing table entry was accurate; the extra calls were not wasted but were not prescribed by the verification recipes either.

**FieldType union member counting.** `rg -A 30 "export type FieldType" src/types/index.ts | rg "'[a-z]"` returned 26 lines, not 43, because the union declaration is multi-line but some lines contain multiple members separated by `|`. Manually enumerating from the piped output was straightforward (counting inline members per line). No retry, just a mental tally.

**ftc-7-1 scope discovery.** I used `rg -n "ftc-" generator-result-1.md` to locate all predecessor references, then manually compared the headings in the Pass 1 section against the expected six scopes. The gap (ftc-7-1 absent from Pass 1) was found by this cross-check, not by running a specific recipe. This is the type of structural discipline check the two-pass lesson targets — it required reading the handoff's section headers, not running a file-system command.

## Template-fit notes

The evaluator-result template's mechanical status block was adapted for the markdown-only context by setting all five checks to `not-applicable`. This is the correct representation when `validations: []`. The template's `feedback` section was used for the handoff-quality finding; the `errors` section was omitted (no mechanical failures).
