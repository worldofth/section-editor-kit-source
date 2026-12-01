# Process Reflection — Finder: Dead Code (components-fields)

**Audit run:** 2026-06-12-1
**Area:** components-fields
**Category:** dead-code
**Date:** 2026-06-12

---

## Tool-call friction

**rg path-scoped invocations:** No friction. rg with area path worked correctly when called with absolute paths or from the project root.

**rg result encoding (LSP symbol minification):** When rg was run from `/data/projects/wp-component-editor` as working directory and matched TypeScript source files, some results showed symbol names as `n` (single-letter) rather than their actual identifiers. This appears to be the LSP server's in-memory minification leaking into rg's view of the source. Workaround: use `rg <pattern> <absolute-file-path>` directly against named files rather than globbing, or rely on LSP `findReferences` as the authoritative signal (which correctly returns the real symbol names and positions). The LSP tool was not affected by this issue. No findings were impacted — LSP results were authoritative.

**LSP server:** Fully operational from first call. `findReferences` consistently returned accurate results. No retry loops needed. The single case where `findReferences` returned "No references found" on the re-export statement itself (line 589, character 14 of `TransferList.tsx`) was resolved by pivoting to the declaration site of each interface (lines 32 and 37) — the correct target for a reference search.

**tsc command:** Ran successfully on first attempt via `node_modules/.bin/tsc`. Exit 0 with zero output confirmed no unused locals/parameters.

**Read calls:** Two targeted reads of `FieldRenderer.tsx` (lines 1-60 and 160-210) were needed to understand the registry dispatch pattern before ruling out dynamic reachability. One read each of `SectionsField.tsx`, `SectionPickerField.tsx`, `ShortcodeField.tsx`, and `TransferList.tsx` (targeted ranges). No full-file reads needed.

## Observations on the category

The dead-export pattern in this area is homogeneous: exported Props interfaces or value-type interfaces that travel alongside their owning component function but are never imported externally. Four instances of the same shape across four different files. The tsc `--noUnusedLocals` flag does not catch this pattern because the interfaces *are* used locally; the issue is unnecessary export visibility, not local deadness. LSP `findReferences` is the correct tool for this distinction.

## No deviations from procedure

Steps 1–4 of the finder template were followed in order. No tool was unavailable. No baseline re-runs were performed.
