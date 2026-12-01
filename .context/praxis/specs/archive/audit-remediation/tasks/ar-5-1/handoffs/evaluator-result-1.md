# Evaluator Result: ar-5-1

## Mechanical Results

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed
```

No `errors` section — validations array is `[]`; all mechanical checks are not-applicable.

---

## Pre-flight: validations array

Confirmed `validations: []` in `.context/praxis/specs/audit-remediation/tasks/ar-5-1` entry of `tasks/index.yaml`. No mechanical checks to run. This prompt variant (markdown-only audit) is appropriate.

---

## Phase S — Structural Verification

**Result: PASS**

`git status --porcelain` shows:

```
 M .context/praxis/specs/audit-remediation/tasks/ar-5-1/handoffs/index.yaml
?? .context/praxis/specs/audit-remediation/tasks/ar-5-1/export-verdict-table.md
?? .context/praxis/specs/audit-remediation/tasks/ar-5-1/handoffs/generator-result-1.md
?? .context/praxis/specs/audit-remediation/tasks/ar-5-1/handoffs/process-reflection-generator.md
```

- Deliverable present at the declared path (`.context/praxis/specs/audit-remediation/tasks/ar-5-1/export-verdict-table.md`).
- No `.ts`, `.tsx`, `.php`, or `build-profiles/*.yaml` file in git status. The no-fix discipline's mechanical gate is clear.
- Modified file is `handoffs/index.yaml` (task-folder bookkeeping artefact) — permitted by the discipline.

---

## Phase P — Pattern-Parity

**Result: PASS**

The deliverable contains all required sections in order:

- **Header** — present, includes working-tree-clean assertion, lists all 6 input artefacts + predecessor-task context, summarises methods.
- **Summary** — present, bucket counts table (all 9 buckets enumerated, zero-rows noted), one-line actionable-vs-intentional verdict, `false-reading` note explaining the spec divergence.
- **Per-finding verdict table** — present, structured by area with sub-tables; columns `Symbol | File | Verdict (bucket) | Evidence | Actionable?` present on every sub-table.
- **Findings of Note** — present; five subsections §A–§E.
- **Recommendations for ar-5-2** — present; formal narrowing scope with area groupings and a "Explicitly NOT for ar-5-2" block.
- **Out-of-scope observations** — present; three items.
- **Reality-Test / Assumption Notes** — present; A1 and A2 with grounded numbers.
- **Git-status confirmation** — present at foot of document.

The only structural observation: the prompt's Phase P specification lists "Findings of note, Recommendations for ar-5-2, Out-of-scope observations, Git-status confirmation" — the deliverable additionally includes a `Reality-Test / Assumption Notes` section between Out-of-scope observations and Git-status confirmation. This section is mandated by Phase T5 (grounded A1/A2 notes) and is a net positive; it does not violate the prescribed structure.

---

## Phase Po — Skipped

This deliverable is a project-internal audit findings document — its legitimate subject is this project's own identifiers (`wp-component-editor`, build-profile names, field-type keys, WordPress paths). The standard portability grep would surface these as the intended content, not portability leakage. Task is exempt from the `three-layered-portability-discipline`.

---

## Phase Q — Qualitative Review

**Result: PASS with two Minor annotation findings**

The deliverable was read in full. The Summary counts, table body, and Recommendations set are internally coherent at the level that matters. Two cosmetic annotation inconsistencies were found; neither affects the audit's utility or the correctness of the actionable scope for ar-5-2.

### Q1 — Minor: Recommendations sub-header symbol counts are internally inconsistent

- `**admin (10):**` lists 11 symbols: ApplyAllResponse, PreviewFailure, MassMigrationPageProps, MassMigrationPreviewDialogProps, MassMigrationPendingChangeListProps, ScopeKind, ScopeHandleItem, ScopeHandleSelectProps, RowActionsProps, UsageListPopupProps, SectionsListUsageButtonProps. The header says "(10)" but there are 11. The verdict table has 11 admin `Y`-rows (10 `| Y |` + 1 `| Y (export only) |` for RowActionsProps).
- `**src-hooks (9):**` lists 7 symbols: UsePostSearchOptions, UseMenuListOptions, RegisteredShortcode, UseRegisteredShortcodesOptions, UseUserSearchOptions, UseTermSearchOptions, UsePreviewReturn. The header says "(9)" but there are 7. The verdict table has exactly 7 src-hooks `Y`-rows.

The total "30 symbols across 20 files" at the end of the Recommendations section is verified correct from the verdict table (30 `Y` or `Y (export only)` rows). The per-area sub-headers are mislabeled but the itemized lists are complete and correct. Severity: **Minor** (cosmetic; does not affect ar-5-2's execution).

### Q2 — Minor: "3 `already-remediated`" annotation in the not-for-ar-5-2 block understates the row count

The "Explicitly NOT for ar-5-2" block says "3 `already-remediated` (shipped in ar-4-1): Popover trio, `themeStylesheetUrl`, `WCE_QUERY_NAMESPACE`." This names 3 line items where "Popover trio" groups 3 separate audit findings (PopoverHeader, PopoverTitle, PopoverDescription). The Summary bucket table correctly shows 5 `already-remediated` rows. The "20 findings" total (7+8+5=20) is correct, but the label "3 `already-remediated`" in the bullet list implies 3 when the row count is 5. An ar-5-2 or ar-5-review reader parsing the not-for-ar-5-2 block as a 7+8+3=18 total would get the wrong answer. Severity: **Minor** (the Summary table is the authoritative count; the Recommendations annotation is supplementary).

### Q3 — Communication quality and style: PASS

The deliverable is clearly written, uses appropriate hedges for the spec divergence (Props candidates), cites concrete file paths, and separates confirmed verdicts from out-of-scope observations. The `false-reading` bucket note explains the divergence without obscuring it. The Reality-Test section is concise and tied to actual numbers.

---

## Phase T — Verdict-Table Completeness & Evidence Audit

### T1 — Coverage: every finding has exactly one row

**Result: PASS**

Independent enumeration from the audit source files vs. the verdict table:

| Area | Source findings | Table rows | Match |
|---|---|---|---|
| components-fields | 4 (dead-code-1 through 4) | 4 | Yes |
| components-ui | 14 (dead-code-1 through 14) | 14 | Yes |
| admin | 12 (dead-code-1 through 12) | 12 | Yes |
| src-hooks | 16 (dead-code-1 through 16) | 16 | Yes |
| src-lib | 4 (dead-code-1 through 4) | 4 | Yes |
| **Total** | **50** | **50** | **Yes** |

No finding is absent. No finding appears in two rows. The 5 `already-remediated` rows correctly map to 5 distinct audit findings (components-ui-dead-code-1/2/3 = Popover trio; admin-dead-code-10 = themeStylesheetUrl; src-hooks-dead-code-5 = WCE_QUERY_NAMESPACE).

### T2 — Evidence method matches artefact class

**Result: PASS (spot-checked)**

Spot-checked rows across each artefact class:

- **TS type exports (over-scoped-type-only)** — all spot-checked rows cite LSP `findReferences` with reference counts and file counts (e.g., `SectionsFieldProps`: "LSP: 2 refs, 1 file"; `ScopeKind`: "LSP: 12 refs, all 1 file"; `HistoryState`: "LSP: 1 ref (declaration only)"). No bare "unused" assertion without a findReferences basis found.
- **Runtime value const (value-dead)** — `MULTI_VALUE_ARRAY_TYPES` cites "LSP: 1 ref (declaration only) + rg: 1 file, 1 match" — correct method for a runtime value where rg reinforces LSP.
- **Already-remediated rows** — cite runtime `rg` confirming zero hits in `src/` after ar-4-1 deletion. Appropriate: the deletion makes findReferences moot; rg is the correct confirmation method.
- **PHP-nexus row** — `ShortcodeFieldValue` cites "manual PHP reasoning + rg: 0 TS import matches." Correctly avoids attributing the verdict to findReferences for the PHP-side claim. The TS export verdict is findReferences-based; the PHP-side claim ("PHP reads as plain JSON") is manual reasoning. Method is appropriate.
- **Dynamic-dispatch check** — §E of Findings of Note confirms zero flagged symbols are in EAGER/LAZY registries; the generator checked `FieldRenderer.tsx` string-key grep and confirmed none. No `runtime-intentional-dynamic` rows exist; the absence is documented rather than silent.
- No PHP row leans on findReferences (LSP does not cover PHP here) — confirmed.

### T3 — Four Props candidates recorded with evidence

**Result: PASS**

All four Props candidates have rows with generator's own evidence, not mere spec-label restatement:

| Symbol | Row evidence |
|---|---|
| `SearchComboboxProps` | LSP: 2 refs, 1 file; runtime `rg` confirmed SearchCombobox is live (TaxonomyField, PostObjectField, LinkField, UserField); Props type export unimported. |
| `TimePickerProps` | LSP: 2 refs, 1 file; Component `TimePicker` live — imported by TimeField, DatetimeField; Props type export unimported. |
| `MultiSelectProps`, `MultiSelectOption` | LSP: 3 refs each, 1 file; Component `MultiSelect` live — imported by SelectField; line-216 re-export is dead. |
| `ComboboxSelectProps` | LSP: 3 refs, 1 file; Component `ComboboxSelect` live — imported by BlockPaddingField, SelectField, LinkField; Props type export unimported. |

Each row carries the generator's own investigation (LSP ref count + runtime rg for component liveness), not a restatement of the spec's `false-reading` pre-classification. Finding-of-Note §A documents the deviation from the spec label with the concrete rationale ("the audit finding 'the exported Props type has no consumer' is true, so it is not a false-reading of the finding-as-written"). T3 satisfied.

### T4 — No non-goal in the actionable set

**Result: PASS**

The "Recommendations for ar-5-2" section lists only `over-scoped-type-only` and `value-dead` symbols. Spot-checked:

- **`test-only-consumer`** (PostSearchResult, MenuResult, UserSearchResult, TermSearchResult, UsePreviewOptions, GlobalSectionRef, collectFromValues, collectFromSections): all 8 appear in the "Explicitly NOT for ar-5-2" block. None appears in the Recommendations narrowing scope.
- **`vendored-keep`** (DialogClose, DialogTrigger, PopoverAnchor, SelectGroup, SelectLabel, SelectSeparator, CalendarDayButton): all 7 in the "Explicitly NOT for ar-5-2" block. None in the narrowing scope.
- **`already-remediated`** (Popover trio, themeStylesheetUrl, WCE_QUERY_NAMESPACE): all 5 in the "Explicitly NOT for ar-5-2" block. None in the narrowing scope.

No non-goal category appears in the actionable set. The set is coherent.

### T5 — A1/A2 assumption notes are grounded

**Result: PASS**

The "Reality-Test / Assumption Notes" section provides grounded verdicts:

- **A1 → Refined**: States concrete numbers: "30 actionable (29 `over-scoped-type-only` + 1 `value-dead`) vs 20 decided-to-keep-or-already-done (7 vendored + 8 test-only + 5 already-remediated rows)"; live split "30 / 45 = 67% actionable, materially above the assumed ~50%." Identifies the driver (large `over-scoped-type-only` cluster of Props/Options/Return interfaces). Not boilerplate.
- **A2 → Confirmed/strengthened**: States "Zero findings are feature-flag false-readings. Every one of the 50 flagged symbols is a type/interface/type-alias or a runtime value const; none is a field component held in the EAGER/LAZY registries." Cites the registry check and explains why premium-only symbols (ShortcodeFieldValue, RegisteredShortcode, UseRegisteredShortcodesOptions) are dead in both profiles anyway. Not boilerplate.

Both verdicts carry the concrete split numbers the documentation step requires to advance the AVL.

### Phase T verdict: PASS

No T1 coverage gap, T2 evidence-method mismatch, T3 skipped/evidence-free Props row, T4 non-goal in the actionable set, or T5 ungrounded assumption note found.

---

## Qualitative Feedback

```yaml
feedback:
  - issue: "Recommendations sub-header symbol counts are incorrect (Q1)"
    why: "An ar-5-review or ar-5-2 reader parsing the per-area sub-headers as authoritative counts would
      arrive at wrong per-area totals (admin: sees 10, correct is 11; src-hooks: sees 9, correct is 7).
      The total '30 symbols' at the section foot is correct; only the sub-headers are wrong."
    suggestion: "Change '**admin (10):**' to '**admin (11):**' and '**src-hooks (9):**' to '**src-hooks (7):**'.
      Alternatively, audit the sub-headers against the verdict table Y-rows directly before writing."
    files:
      - ".context/praxis/specs/audit-remediation/tasks/ar-5-1/export-verdict-table.md"

  - issue: "not-for-ar-5-2 annotation says '3 already-remediated' but there are 5 rows (Q2)"
    why: "The phrase '3 already-remediated (shipped in ar-4-1): Popover trio, themeStylesheetUrl, WCE_QUERY_NAMESPACE'
      lists 3 line items where 'Popover trio' encompasses 3 separate findings. A reader who parses
      this as '3 rows' would compute 7+8+3=18 (not 20) for the not-for-ar-5-2 total. The Summary
      bucket table (5 already-remediated rows) is authoritative and correct."
    suggestion: "Change to '5 `already-remediated` rows (3 removal units shipped in ar-4-1)' or enumerate
      all five: PopoverHeader, PopoverTitle, PopoverDescription, themeStylesheetUrl, WCE_QUERY_NAMESPACE."
    files:
      - ".context/praxis/specs/audit-remediation/tasks/ar-5-1/export-verdict-table.md"
```

---

## Verdict

```yaml
verdict: pass
iteration: 1
```

**Rationale:** All Phase S, P, Po-skip, Q, and T checks pass. The two Minor findings (Q1, Q2) are cosmetic annotation errors in the Recommendations section sub-headers and the not-for-ar-5-2 row-count annotation. They do not affect the completeness of the verdict table (T1 passes), the correctness of the actionable scope (T4 passes), the evidence quality (T2, T3 pass), or the assumption grounding (T5 passes). The deliverable is structurally complete, evidentially sound, and ready for the human review gate. ar-5-2 can execute against the itemized Recommendations list directly; the minor annotation errors do not create ambiguity about which symbols to act on.
