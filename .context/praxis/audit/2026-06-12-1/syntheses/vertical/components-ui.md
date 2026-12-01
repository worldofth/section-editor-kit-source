# Vertical Synthesis: components-ui

**Area path:** `src/components/ui/`
**Audit:** 2026-06-12-1
**Recon plan reference:** `.context/praxis/audit/2026-06-12-1/recon-plan.yaml` — area `components-ui`, category set: `dead-code`, `inconsistent-patterns`
**Total verified findings:** 17 (14 dead-code + 3 inconsistent-patterns)
**Severity distribution:** 0 critical, 0 high, 4 medium, 13 low

---

## Per-Category Sections

### dead-code

**Verified findings:** 14 | **Severity distribution:** 4 medium, 10 low | **Confidence:** all high

The dominant shape is exported symbols — UI sub-components and props interfaces — that exist at the public export surface of their files but have zero callers outside the file of origin. The highest-severity cluster sits in `src/components/ui/popover.tsx`: findings `components-ui-dead-code-1`, `components-ui-dead-code-2`, and `components-ui-dead-code-3` (`areas/components-ui/handoffs/verifier-dead-code.md`) document three project-local convenience wrappers (`PopoverHeader`, `PopoverTitle`, `PopoverDescription`) added beyond the standard Radix Popover primitives but never consumed by any caller. A parallel medium-severity pattern runs across three custom component files: `components-ui-dead-code-4` (`search-combobox.tsx`), `components-ui-dead-code-5` (`time-picker.tsx`), `components-ui-dead-code-6` (`multi-select.tsx`), and `components-ui-dead-code-7` (`combobox-select.tsx`) each export props interfaces (`SearchComboboxProps`, `TimePickerProps`, `MultiSelectOption`/`MultiSelectProps`, `ComboboxSelectProps`) that are never imported by any consumer, meaning field wrappers using these components cannot type-check against their published contracts. The remaining ten low-severity findings are standard shadcn-vendored sub-components exported but unconsumed: `DialogClose` and `DialogTrigger` in `dialog.tsx` (findings `components-ui-dead-code-8`, `components-ui-dead-code-9`), `PopoverAnchor` in `popover.tsx` (`components-ui-dead-code-10`), `SelectGroup`, `SelectLabel`, and `SelectSeparator` in `select.tsx` (`components-ui-dead-code-11`, `components-ui-dead-code-12`, `components-ui-dead-code-13`), and `CalendarDayButton` in `calendar.tsx` (`components-ui-dead-code-14`).

Verifier coverage gap noted: `SelectScrollDownButton`, `SelectScrollUpButton`, `DialogOverlay`, and `DialogPortal` were considered by the finder and excluded as lower-priority (assembled-internally symbols whose external exports are dead but whose internal usage makes them distinct from fully unreferenced symbols). The verifier confirmed this exclusion was correct.

### inconsistent-patterns

**Verified findings:** 3 | **Severity distribution:** 0 critical, 0 high, 0 medium, 3 low | **Confidence:** all high

All three findings are concentrated in `src/components/ui/sonner.tsx` and `src/components/ui/skeleton.tsx`, which together diverge from the 21–22 file consensus on three stylistic conventions. Finding `components-ui-inconsistent-patterns-1` (`areas/components-ui/handoffs/verifier-inconsistent-patterns.md`) documents that `sonner.tsx` is the sole file in the area using an inline `export function` declaration at the site while all 22 other source files use deferred `export { }` blocks. Finding `components-ui-inconsistent-patterns-2` (`areas/components-ui/handoffs/verifier-inconsistent-patterns.md`) documents that `sonner.tsx` uses single-quote string delimiters in all import statements while every other non-test source file uses double-quote delimiters (83 double-quote import statements confirmed across 22 files). Finding `components-ui-inconsistent-patterns-3` (`areas/components-ui/handoffs/verifier-inconsistent-patterns.md`) spans both `skeleton.tsx` and `sonner.tsx`: both omit `import * as React from "react"` while using `React.ComponentProps<...>` in their component signatures, diverging from the 21-file consensus that includes the explicit namespace import.

Coverage gaps: none noted by the verifier.

---

## Structural Patterns

**Pattern 1 — Dual-origin dead-code split (custom additions vs. shadcn-vendored residue)**

The 14 dead-code findings divide cleanly into two origin classes. The four medium-severity findings (`components-ui-dead-code-1` through `components-ui-dead-code-7` span `popover.tsx` and the custom component files) represent code that the project added beyond the shadcn base — either project-local wrappers or exported props interfaces. The ten low-severity findings represent standard shadcn sub-components that the scaffolding generates but the project's usage patterns never adopted. This split matters structurally: the custom-addition dead code (popover convenience wrappers; unexported props contracts) signals deliberate authoring decisions that were not followed through to consumption, while the shadcn-residue dead code reflects a gap between what the shadcn generator provides and what the project actually uses. Both classes accumulate maintenance surface but for different reasons.

Source verifier reference: `areas/components-ui/handoffs/verifier-dead-code.md`, findings `components-ui-dead-code-1` through `components-ui-dead-code-14`.

**Pattern 2 — `popover.tsx` as the area's highest-density hot spot**

`src/components/ui/popover.tsx` carries four verified dead-code findings (`components-ui-dead-code-1`, `components-ui-dead-code-2`, `components-ui-dead-code-3`, `components-ui-dead-code-10`; `areas/components-ui/handoffs/verifier-dead-code.md`), the most of any single file in the area. Three of these are the project-local wrappers (`PopoverHeader`, `PopoverTitle`, `PopoverDescription`) and the fourth is a standard Radix anchor sub-component (`PopoverAnchor`). This four-finding cluster in a single file distinguishes `popover.tsx` as the area's primary maintenance-debt location.

**Pattern 3 — Unexported props contracts across custom components**

`search-combobox.tsx`, `time-picker.tsx`, `multi-select.tsx`, and `combobox-select.tsx` each follow the same broken pattern: a props interface is exported but no consumer imports it (findings `components-ui-dead-code-4` through `components-ui-dead-code-7`; `areas/components-ui/handoffs/verifier-dead-code.md`). This is a structural uniformity that suggests the exports were added at authoring time as a convention — making props contracts available for typed wrapper composition — but the field wrapper layer in `src/components/fields/` never adopted the convention. The four files share the same failure mode across the custom component set.

**Pattern 4 — `sonner.tsx` as the area's sole inconsistent-patterns concentration**

All three inconsistent-patterns findings resolve to `sonner.tsx` as the root divergence point: it uses inline export, single-quote imports, and omits the React namespace import — three simultaneous deviations from the 21–23 file consensus (`components-ui-inconsistent-patterns-1`, `components-ui-inconsistent-patterns-2`, `components-ui-inconsistent-patterns-3`; `areas/components-ui/handoffs/verifier-inconsistent-patterns.md`). The three conventions are independent axes, but their concentration in a single file makes `sonner.tsx` a self-contained style outlier. `skeleton.tsx` shares only the React import omission (`components-ui-inconsistent-patterns-3`), suggesting a different authoring origin than `sonner.tsx`'s broader three-axis divergence.

---

## Area-Level Narrative

The `src/components/ui/` layer carries 17 verified findings across dead-code and inconsistent-patterns, all at medium or low severity with zero critical or high findings — a health signal consistent with a well-maintained shadcn primitive layer that has accumulated routine export-surface debt rather than structural defects. The dominant pattern is inert exports: 14 dead-code findings spanning seven files, split between project-added symbols that were never consumed (`PopoverHeader`/`PopoverTitle`/`PopoverDescription` in `popover.tsx`; four unexported props contracts in the custom component files) and standard shadcn sub-components the project's usage patterns never adopted (`DialogClose`, `DialogTrigger`, `SelectGroup`, `SelectLabel`, `SelectSeparator`, `PopoverAnchor`, `CalendarDayButton`). The inconsistent-patterns category adds three low-severity findings entirely concentrated in `sonner.tsx` and `skeleton.tsx`, which together diverge from the 21–23 file consensus on export style, import quote style, and React namespace import — likely artefacts of a different authoring context or generation cycle. The baseline confirms no source changes to this area since the prior audit (2026-06-11-1), meaning all findings persist from that run unchanged and the fix-dispatch preconditions are met. The area's health is structurally sound; the findings represent a bounded, mechanical cleanup surface with no evidence of architectural drift or logic-level defects.

---

## Out-of-Scope Observations

None. No candidates were observed during synthesis that were not already surfaced and addressed by the finder and verifier passes.
