# Refactor Discipline: Static-Context-File Template

This is NOT a generator prompt itself. It is a reusable shape for per-task **static context files** that pin the cross-task contract-shift cleanup discipline for refactors which REPLACE one symbol (component, type, REST endpoint, helper) with another. The generator reads this file alongside the task prompt; the prompt sets the implementation goal; this file pre-shapes the cleanup sweep so the four-sweep audit is run BEFORE writing the result handoff, not as a follow-on review-fix.

Copy this file into a task folder as `generator/refactor-discipline.md`, then customise the `[OldSymbolName]` / `[NewSymbolName]` / surface placeholders. The file is loaded as static context for the generator step alongside the generator prompt.

## When to use this template

Use when:

- The task's primary deliverable is REPLACING an existing symbol — component, type alias, REST endpoint, helper function, configuration key — with a generalised or successor counterpart, AND the old symbol must be deleted (no compat shim).
- The replacement crosses a task boundary (predecessor task scaffolded against the old contract; successor task ships the new contract) — the `refactors-replace` lesson's cross-task contract-shift extension applies (lesson weight 4).
- The old symbol has multiple consumer surfaces (React component callers, TypeScript type unions, unit tests, integration / Playwright assertions, REST handler references, dist-level chunks).

Do NOT use when:

- The task is purely additive (no symbol being removed) — use `templates/generator/refactor.md`'s base discipline only.
- The replacement is internal-only with a single consumer (one file, one test) — the four-sweep audit is over-discipline for the scope; an inline grep suffices.
- The task ships a compat shim deliberately (external API contract, phased migration) — the deletion list is not exhaustive; the four-sweep audit would surface false-positive findings.

## Required Sections

A refactor-discipline static context file has FOUR required sections.

### 1. "Identifiers to remove"

Enumerate every identifier that must be swept from the repository. Be exhaustive; the list IS the authorisation contract.

For each identifier, name:

- The identifier itself (verbatim — exact case, exact symbol name)
- What it represents (component name / type alias / interface / import-path string / CSS class / data-attribute value / REST route literal)
- Acceptable retention rationale, if any (typically NONE — see the `refactors-replace` lesson; compat shims become permanent dead code with passing-but-misleading tests)

Worked-example shape:

```
1. `[OldSymbolName]` — the React component name
2. `[OldSymbolName]Props` — the props interface
3. `from './[OldSymbolName]'` — the import path (and `from './[OldSymbolName].tsx'` variant)
4. Re-exports of `[SharedType]` from `[OldSymbolName].tsx` — redirect to wherever the type now lives
```

Acceptable retention: state NONE explicitly when applicable. Documented historical references in the successor's header docblock are acceptable; living code references are not.

### 2. "Sweep checklist"

Four `rg` invocations the generator MUST run and confirm zero hits for, embedded verbatim in the static-context file. The four sweeps:

```bash
# 1. Source-level sweep — should be zero hits at HEAD when the refactor is complete
rg -n '[OldSymbolName]' src/

# 2. Test-level sweep
rg -n '[OldSymbolName]' src/ tests/ __tests__/

# 3. Dist-level sweep (after running build:premium / build:free) — confirms tree-shaking eliminated it
rg -n '[OldSymbolName]' site/web/app/plugins/[plugin-name]/dist/assets/

# 4. Import-path sweep — catch any "from './[OldSymbolName]'" left over
rg -F "from './[OldSymbolName]'" src/
rg -F 'from "./[OldSymbolName]"' src/
```

Adapt to the task's working directory and dist-output paths. Replace `[OldSymbolName]` with the verbatim identifier; replace `[plugin-name]` with the actual dist plugin folder (`wp-component-editor`, `wp-component-editor-pro`, or the project's equivalent).

Interpret non-zero hits per sweep:

- **Sweep 1 non-zero**: deletion is incomplete in source. Either a docblock cite remains (acceptable retention if documented) or a living reference is present (finding).
- **Sweep 2 non-zero**: same as sweep 1 but covering tests; a test still imports / asserts against the deleted symbol.
- **Sweep 3 non-zero (after build)**: one of (a) dynamic import / lazy require keeps the symbol reachable; (b) build cache is stale — re-run the build and re-sweep; (c) an export survives that the call sites no longer use — remove it explicitly.
- **Sweep 4 non-zero**: an `import` declaration still references the deleted module. Update or remove the import.

### 3. "File operations"

Enumerate the mechanical file operations in order:

1. Write the new file(s) — use `Write` tool for new files.
2. Update consumer surfaces — `Edit` tool for in-file changes.
3. Delete the old file(s) — `rm` via Bash; verify with `ls` afterwards.
4. Update test files that imported the old symbol.

Name each file path verbatim (full paths from the working-directory root). Annotate git-tracking status if the file is on the deletion list (`tracked → git rm`, `untracked-fresh → rm`).

The deletion is intentionally permanent — no compat shim. The git history preserves the old shape for retrospective; the source tree does not.

### 4. "Load-bearing rationale"

Name the load-bearing reason this cleanup belongs to the current task's deliverable, not a follow-on review-fix. Cite the `refactors-replace` lesson (weight 4) and its cross-task contract-shift extension. Cite any predecessor task whose scaffolding is being cleaned up (the predecessor's identifier IS the successor's scaffolding from the new contract's perspective).

Worked-example pattern (adapt the citations):

```
- [Predecessor task ID] introduced `[OldSymbolName]`; [current task ID] generalises / replaces it. The old component IS the predecessor's scaffolding from the [new contract's] perspective. Keeping it as a thin re-export creates permanent dead code with passing-but-misleading tests.
- Cross-task contract-shift cleanup is non-optional per `refactors-replace` (lesson weight 4): when the contract shifts cross-task, the cleanup belongs to the successor task's deliverable, not a follow-up review-fix.
```

## Optional Sections

### "Cross-Task Contract-Shift Cleanup Audit (evaluator perspective)"

Mirror the evaluator's audit invocation so the generator pre-empts findings:

```
The evaluator will run a sweep audit against the four identifiers above as a first-class qualitative check (per `templates/evaluator/prompt.md` Cross-Task Contract-Shift Cleanup Audit section). If any sweep returns a non-zero hit categorised as "Living scaffold" (not an audit-trail comment, not an explicitly retained reference with documented rationale), the finding is iterate-eligible.

Pre-empt this by running the sweep before writing the handoff, and embedding the results in the generator handoff's "[Symbol] removal sweep" section verbatim. The double-verification IS the discipline.
```

### "What stays" (if applicable)

When the area under refactor has plausibly-kept neighbours, enumerate them with rationale. Same shape as `templates/generator/refactor.md`'s "What Stays" subsection; pin in the static-context file when the boundary between "remove" and "keep" is non-obvious.

### "Build invariants"

When the task touches a built bundle (TypeScript / React with separate free + premium chunks, or a server-side bundle), enumerate the build invariants the generator must honour:

- Run `npm run build:free && npm run build:premium` (or the project's equivalent) before sweep 3.
- Confirm the new symbol does NOT leak into the free bundle (per `templates/evaluator/prompt.md` Build Invariant — new-symbol leak check).
- Confirm the deleted symbol does NOT survive in either bundle (per Build Invariant — Deletion-Completeness Check).

## Anti-Patterns

This file is NOT:

- A copy of the task prompt — that goes in `generator/prompt.md`.
- A generic refactor template — base discipline lives in `templates/generator/refactor.md`.
- A `refactors-replace` lesson summary — the lesson is at `.context/praxis/lessons/refactors-replace.md`.
- An evaluator-prompt — the evaluator audit lives at `templates/evaluator/prompt.md`'s Cross-Task Contract-Shift Cleanup Audit section.

This file IS specifically the per-task pinning of "here are the identifiers; here are the sweeps; here is the cleanup-completeness contract." Keep it focused, keep it short (typically 2-3 pages).

## Validation

This pattern is validated across three consecutive applications in inactive-fields-and-migrations:

| Task | Predecessor | Old Symbol(s) | New Symbol(s) | Outcome |
|------|-------------|---------------|---------------|---------|
| **ifm-7-1** | ifm-6-3 | `rowApplyStates`, `handleApplyRow`, `RowApplyStatus`, `'Apply'` literal | Four action rows (Apply / Apply All / Revert / Skip) | Four-sweep audit found zero living callers; `'Apply All'` correctly excluded by closing-quote pattern |
| **ifm-7.5-3** | (Phase 7) | (introduction; no predecessor symbol) | `SectionHandleSelect` | N/A (introduction, not a replacement) |
| **ifm-7.7-1** | ifm-7.5-3 | `SectionHandleSelect`, `SectionHandleSelectProps`, `from './SectionHandleSelect'` | `ScopeHandleSelect`, `ScopeHandleSelectProps` | Four-sweep audit found zero living callers; one acceptable historical reference in successor's docblock |

The pattern produced clean cleanup-complete iterations across the three applications with the evaluator's independent re-sweep confirming the generator's reported zero-hit status each time. Promoted from ifm-7.7-1's per-task `refactor-discipline.md` to a shared template via ifm-7.7-review (T-rec-4) after three consecutive successful applications validated the four-sweep shape's effectiveness.
