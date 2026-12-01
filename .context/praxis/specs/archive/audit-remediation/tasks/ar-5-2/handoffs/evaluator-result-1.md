# Evaluator Result: ar-5-2

```yaml
# Mechanical Results
status:
  typecheck: failed
  lint: failed
  test: not-applicable
  build: failed
  browser: not-applicable
  php-test: not-applicable
  overall: failed

# Errors
errors:
  - check: typecheck
    command: "npm run type-check"
    exit_code: 2
    baseline: false
    output: |
      > wp-component-editor@0.0.0 type-check
      > tsc -b --noEmit

      src/lib/historyManager.ts(20,11): error TS6196: 'HistoryState' is declared but never used.

  - check: lint
    command: "npm run lint"
    exit_code: 1
    baseline: false
    output: |
      > wp-component-editor@0.0.0 lint
      > eslint .


      /data/projects/wp-component-editor/src/lib/historyManager.ts
        20:11  error  'HistoryState' is defined but never used  @typescript-eslint/no-unused-vars

      ✖ 1 problem (1 error, 0 warnings)

  - check: build
    command: "npm run build"
    exit_code: 2
    baseline: false
    output: |
      > wp-component-editor@0.0.0 build
      > tsc -b && vite build

      src/lib/historyManager.ts(20,11): error TS6196: 'HistoryState' is declared but never used.

# Verdict
verdict: iterate
iteration: 1
```

---

## Root Cause Analysis

All three failures have a single cause: the `HistoryState` interface in `src/lib/historyManager.ts` is now declared but never used after the `export` keyword was dropped.

The generator's handoff (Coordination notes) stated: "HistoryState in historyManager.ts has 1 LSP ref (its own declaration) and is unused even within the file; it is now private. TypeScript does not warn on unused interface declarations so no downstream noise."

This reasoning was incorrect. TypeScript **does** warn on unused interface (and type alias) declarations via TS6196 when the symbol has no references other than its own declaration. The `--noUnusedLocals` / `--noEmit` path exercised by `tsc -b` surfaces this error. Prior to the narrowing edit, the `export` keyword suppressed the TS6196 diagnostic because an exported symbol is considered "used" by definition (it is part of the module's public surface). Dropping the `export` revealed the underlying unused-declaration state.

The verdict table entry for `HistoryState` reads: "LSP: 1 ref (declaration only). Type-only interface; internal state shape leaked through an unnecessary export." With 1 ref = declaration only and zero uses within the file, the appropriate remediation is to **delete the interface** rather than merely un-export it. The ar-5-1 verdict table is silent on delete vs narrow for `HistoryState` (it is classified `over-scoped-type-only`, not `value-dead`), but the post-narrowing diagnostic confirms that keeping the un-exported dead declaration is not a valid intermediate state — it breaks type-check, lint, and build identically.

---

## Phase 2 — Scope Containment & Lesson Registration

### Check Matrix

| Check | Status | Evidence |
|---|---|---|
| A. Only confirmed-actionable symbols narrowed | Pass | Every `export`-keyword drop maps to a symbol in ar-5-1's Recommendations for ar-5-2 section. Git diff reviewed: 29 export-keyword drops + 1 value-const delete match the verdict table's 30-symbol actionable set exactly. No symbol narrowed outside the confirmed set. |
| B. Declared non-goals byte-untouched | Pass | `src/components/ui/dialog.tsx`, `popover.tsx`, `select.tsx`, `calendar.tsx` — zero diff (`DialogClose`, `DialogTrigger`, `PopoverAnchor`, `SelectGroup`, `SelectLabel`, `SelectSeparator`, `CalendarDayButton` all untouched). `UsePreviewOptions` (test-only-consumer) remains exported in `usePreview.ts` — only `UsePreviewReturn` narrowed. `PostSearchResult`, `MenuResult`, `UserSearchResult`, `TermSearchResult`, `GlobalSectionRef`, `collectFromValues`, `collectFromSections` — all confirmed untouched (no diff lines). The four Props interfaces (`SearchComboboxProps`, `TimePickerProps`, `MultiSelectProps`, `ComboboxSelectProps`) were correctly narrowed — ar-5-1 reclassified them from spec's pre-settled `false-reading` to `over-scoped-type-only` (actionable); the narrowing follows the verdict table's Recommendations section, not the spec's pre-settled label. |
| C. TS-export-discipline lesson authored and registered | Pass | `lessons/ts-export-visibility-discipline.md` exists (untracked new file, confirmed). `lessons/index.yaml` appended entry with `id: ts-export-visibility-discipline`, `weight: 2`, `category: architecture`, one-line `summary`, `file: ts-export-visibility-discipline.md`. `total_lessons` incremented 63 → 64 (exactly one). Lesson body is grounded in the sweep (dual-build + dynamic-registry re-check discipline); not boilerplate. |

**Additional scope note — `HistoryState` deletion vs narrowing:** The ar-5-1 verdict table classifies `HistoryState` as `over-scoped-type-only` (the task scope is "drop export, keep symbol"). The generator narrowed it to a private declaration, which is a valid narrowing within scope. The failure is not a scope violation but a consequence of a false pre-edit assumption ("TypeScript does not warn on unused interface declarations"). The correct fix for iteration 2 is to **delete `HistoryState`** — it has no references anywhere in the codebase (1 LSP ref = declaration only; confirmed by `rg -n 'HistoryState' src/` returning only `src/lib/historyManager.ts:20`). Deleting it resolves all three mechanical failures, is the cleaner outcome (dead declaration gone), and is consistent with the `value-dead` treatment given to `MULTI_VALUE_ARRAY_TYPES`. This is beyond the strict `over-scoped-type-only` scope (which says "keep symbol"), but is the only available remediation short of re-exporting the dead interface — which would revert the narrowing. The generator should document this as a deviation in the iteration-2 handoff.

---

## Phase 3 — Qualitative Review

The diff is otherwise clean:

- Every `export`-keyword drop is surgical — symbol declarations are unchanged in body, only the `export` prefix removed. No interface or type alias body was modified.
- The `MULTI_VALUE_ARRAY_TYPES` deletion is complete: 18 lines removed (JSDoc + the `export const` block). The misleading "Shared between FieldRenderer and data layer" framing was removed. The surrounding `isMultiValueField()` doc-comment stands cleanly.
- The three re-export-line deletions (`TransferList.tsx`, `multi-select.tsx`, `combobox-select.tsx`) correctly target only the `export type { … }` line; the component `export` and the interface declarations at their declaration sites are untouched.
- No unrelated churn in any source file.
- Changed files = 20 approved source files + `lessons/index.yaml` + `handoffs/index.yaml` (task infrastructure). The lesson detail file `ts-export-visibility-discipline.md` is a new untracked file. No file outside the approved set was modified.
- The generator handoff's Lessons-applied section enumerates all three prescribed lessons (`out-of-scope-validation`, `test-failures-never-out-of-scope`, `premium-suite-default-test`) against concrete artefacts. The `editUrl` out-of-scope observation is correctly recorded as a deviation rather than silently narrowed.

**One qualitative finding (Medium, coupled to the mechanical failure):**

The generator's pre-edit reasoning that "TypeScript does not warn on unused interface declarations" was incorrect. TypeScript TS6196 fires on any type-level declaration (interface, type alias) that has zero references in scope. The pattern "LSP 1 ref = declaration only → safe to un-export without checking for TS6196" is a blind spot that the generator applied to `HistoryState`. The lesson authored in this task (`ts-export-visibility-discipline`) should note this: when un-exporting a symbol whose only LSP reference is its own declaration, the correct action is deletion, not retention as a private dead declaration.

---

## Iteration 2 Required Actions

1. **Delete `interface HistoryState { … }` from `src/lib/historyManager.ts`** — the interface has no references anywhere in the repo; retaining it as un-exported produces TS6196 + eslint no-unused-vars. Document this as a deviation (symbol deleted rather than kept) in the iteration-2 handoff.
2. **Optionally amend the authored lesson** to note: when a symbol's only LSP ref is its own declaration, un-exporting it makes it a private dead declaration that TypeScript flags with TS6196 — the correct action in that case is deletion, not narrowing.
3. Re-run type-check, lint, and build to confirm all three pass before submitting iteration 2.
