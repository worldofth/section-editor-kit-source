---
id: dead-code
title: Dead Code & Unused Exports
applicability: language: ts
project_aware: false
---

This schema mirrors `.context/praxis/specs/audit-route/spec.md` § Data Models > Catalogue entry format; any drift is a finding.

## What it looks for

TypeScript symbols (functions, variables, types, interfaces, classes) that are exported but never imported anywhere in the codebase, and local variables or parameters that are declared but never used within their scope. Dead exports accumulate silently — they are never triggered by runtime failures — and represent permanent maintenance baggage: future refactors must reason about whether something is "safe to remove" when the answer is already known structurally. The `refactors-replace` lesson applies: when a refactor task replaces a function or module, the old path must be removed; a dead export is often the artefact of an incomplete replacement.

## Deterministic pre-filter

Two-command approach:

**Command 1** — enumerate exported symbols and confirm dead candidates via the TypeScript LSP server (default mechanism):

Enumerate export declarations in the assigned area:

```bash
rg -n --type ts '^export (const|function|async function|class|abstract class|interface|type|enum) ' <area-path>
```

Narrow cheaply before going semantic: for each exported symbol name, count workspace-wide occurrences (`rg -c --type ts '\b<name>\b' src/`). Names whose total occurrence count is ≤ 2 (declaration plus at most one self-reference) are dead-export candidates. Then confirm each candidate with the LSP tool's `findReferences` operation at the symbol's identifier position (1-based line:character) — a symbol whose reference list contains only its own declaration site is confirmed dead from the TypeScript import graph. Record the `findReferences` output verbatim as deterministic evidence (`tool: lsp`). The LSP check is authoritative over the text count: it catches same-name collisions (text count inflated by an unrelated symbol) and aliased re-exports (text count misses renamed imports).

If the LSP server is unavailable, fall back to `npx ts-prune --project tsconfig.json` (`ts-prune` is not currently a project devDependency); if that also exits non-zero before producing output, mark the category blocked per the finder template's tool-unavailable handling and proceed with Command 2 output only.

**Command 2** — enumerate unused locals and parameters via TypeScript compiler:

```bash
npx tsc --noEmit --noUnusedLocals --noUnusedParameters --project tsconfig.json
```

`tsc` is available via `node_modules/.bin/tsc` as a project devDependency (TypeScript is required by the build). This command reports unused local variables and parameters with file:line citations. Note: `--noUnusedLocals` / `--noUnusedParameters` are compiler flags, not tsconfig fields; they override the project's `tsconfig.json` settings for this audit-only invocation. Expect false positives for destructuring patterns and intentional `_`-prefixed suppressions.

## Exemplar findings

- GOOD: LSP `findReferences` on `transformLegacySection` (`src/utils/legacyTransform.ts:12`) returns only the declaration site — a function that was replaced during a prior refactor but not removed; the `refactors-replace` lesson names this exact shape.
- GOOD: `tsc --noUnusedLocals` reports `src/components/Editor.tsx:88:7 - 'prevConfig' is declared but its value is never read` — a local variable surviving from an earlier implementation.
- BAD: Flagging `_param` prefixed parameters — TypeScript convention treats `_`-prefixed names as intentionally unused suppressions; these are not dead code.
- BAD: Flagging exported symbols that are public API surface consumed by the WordPress plugin's PHP/JS bridge — dead-from-TypeScript-import-graph does not mean dead from the runtime bundle's perspective.

## Prompt fragment

Given the candidate set produced by the LSP `findReferences` pass and/or `tsc --noUnusedLocals`:

1. For each dead-export candidate: confirm the symbol is not part of the plugin's public entry-point exports (i.e., exported from a file that is directly imported by WordPress's PHP-side `wp_enqueue_script` or by the plugin's main entry file). If it is a public entry-point export, skip — the TypeScript import graph cannot see the runtime import.
2. For each `tsc` unused-local entry: check whether the variable is `_`-prefixed (intentional suppression) — if yes, skip.
3. For surviving candidates, read ±10 lines around the declaration site to confirm no dynamic usage pattern (e.g., `window[name]`, `globalThis[name]`, or a string-keyed registry lookup) makes the symbol reachable at runtime.
4. Output one finding per confirmed dead symbol, citing file:line and the tool that surfaced it.

If both the LSP server and the `ts-prune` fallback are unavailable, note it as a category blocker and proceed with `tsc --noUnusedLocals` output only.

Do NOT suggest a fix — audit only. Do NOT request whole-file context; read ±10 lines around each candidate.

## Do NOT flag

- Don't flag `_`-prefixed parameters or variables — these are TypeScript's standard intentional-unused suppression convention.
- Don't flag entry-point exports that are consumed by the WordPress runtime but not imported within TypeScript's module graph (the plugin's JS bundle may expose symbols to `window.wpComponentEditor` that the TypeScript reference graph cannot trace).
- Don't flag symbols suppressed by `// @ts-ignore` or `// eslint-disable-next-line @typescript-eslint/no-unused-vars` directives — these indicate a deliberate suppression decision; flag the suppression separately if warranted, not the symbol itself.
- Don't flag type-only exports (`export type`) used exclusively in `.d.ts` declaration files — they may serve a public contract even if not imported in the TypeScript source.
- Don't speculate about whether a dead symbol "might be needed in the future" — the audit is against the current import graph only.

## Lesson references

- `.context/praxis/lessons/refactors-replace.md` — dead exports are the canonical artefact of an incomplete refactor-replace; the lesson's "old path must be removed" discipline is the remediation shape this category surfaces
