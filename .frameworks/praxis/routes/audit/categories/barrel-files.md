---
id: barrel-files
title: Barrel Files
applicability: language: ts
project_aware: false
---

This schema mirrors `.context/praxis/specs/audit-route/spec.md` § Data Models > Catalogue entry format; any drift is a finding.

## What it looks for

`index.ts` or `index.tsx` files that consist primarily of re-export statements (`export * from` or `export { ... } from`) rather than containing substantive module logic. Barrel files hurt build performance (tree-shaking degrades, module graph fan-out grows) and couple consumers to the internal structure of the barrel's source modules. The project convention (`barrel-files` lesson) is to use direct import paths; the only approved barrel is `src/lib/iconRegistry.ts`.

A file qualifies as a barrel if:
1. Its filename is `index.ts` or `index.tsx`, AND
2. Every non-blank, non-comment line is an `export` statement that re-exports from another module.

A file that also contains type declarations, constants, or component definitions is NOT a barrel — it is a module that happens to be named `index`.

## Deterministic pre-filter

Two-step approach:

**Step 1** — list all `index.{ts,tsx}` files under `src/`:

```bash
rg --files -g '**/index.{ts,tsx}' src/
```

This produces the candidate file list. The approved exception `src/lib/iconRegistry.ts` is NOT an `index` file and will not appear.

**Step 2** — for each candidate file, confirm it is re-exports only:

```bash
rg -n '^export \* from|^export \{' <file>
rg -nv '^export ' <file>
```

The first command counts re-export lines; the second command finds lines that are NOT export statements (blank lines and comments can be ignored). If the second command returns only blank lines and comments, the file is a barrel.

No install dependency required — `rg` is available in the project environment.

## Exemplar findings

- GOOD: `src/components/index.ts` contains only `export * from './Button'` and `export * from './Input'` — every line is a re-export with no substantive logic; this is a barrel file violating the project convention.
- BAD: Flagging `src/lib/iconRegistry.ts` as a barrel — this is the project's approved barrel exception documented in the `barrel-files` lesson; it must never be flagged.
- BAD: Flagging `src/hooks/index.ts` if it contains substantive hook logic alongside a few re-exports — a file with real implementation is not a barrel even if it also re-exports.

## Prompt fragment

Given the candidate set produced by the pre-filter (Step 1 file list narrowed by Step 2 re-export check), judge each candidate:

1. Confirm the filename is `index.ts` or `index.tsx`.
2. Read the file. If every non-blank, non-comment line is an `export * from` or `export { ... } from` statement with no substantive logic, classify as a barrel finding.
3. If the file contains any type declaration (`type`, `interface`), constant, function, or component definition, it is NOT a barrel — skip.
4. Check whether the file is `src/lib/iconRegistry.ts` — if yes, skip unconditionally (approved exception).

Output one finding per barrel file, citing the file path, the line count, and the list of modules being re-exported.

Do NOT suggest a fix — audit only. Do NOT flag files outside `src/` unless a future catalogue update explicitly extends the scope.

## Do NOT flag

- Don't flag `src/lib/iconRegistry.ts` — this is the project's only approved barrel export; flagging it is a false positive against project policy.
- Don't flag `index.ts` files that contain substantive module logic alongside re-exports — only pure re-export files are barrels.
- Don't flag `index.ts` files in `tests/` or `__mocks__/` directories — test infrastructure files are out of scope for this category.
- Don't flag shadcn-generated files that import `from "@/lib"` — those are consumer import sites, not barrel files themselves. (The remediation for those imports is to change them to `from "@/lib/utils"` per project convention, but that is a separate finding category.)
- Don't speculate about whether a barrel "might be needed in the future" — the audit is against the current file contents only.

## Lesson references

- `.context/praxis/lessons/barrel-files.md` — defines the direct-import rule, the approved barrel exception (`src/lib/iconRegistry.ts`), and the shadcn CLI remediation pattern
