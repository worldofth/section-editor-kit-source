# Generator Result — e2e-7.6-1 (iter 1)

## Summary

Closed C4 (audit-procedure bundle-rebuild gap) by adding a `## Preconditions` section and a conditional Step 2.5 rebuild step to `playwright-deliberate-regression-audit.md`, and swept all 8 occurrences of the orphan `--output test-results-{name}` anti-pattern from the three template files (`playwright-deliberate-regression-audit.md`, `evaluator/prompt.md`, `composition-diagram.md`). Post-sweep verification confirms zero matches across `.context/praxis/templates/` and `.frameworks/praxis/`.

## Files modified

- `/data/projects/wp-component-editor/.context/praxis/templates/generator/playwright-deliberate-regression-audit.md` — Added `## Preconditions` section (A1), inserted Step 2.5 bundle-rebuild step (A2), and fixed one `--output=test-results-{project}` → `--output=test-results/{project}` occurrence at line 77 (A3).
- `/data/projects/wp-component-editor/.context/praxis/templates/evaluator/prompt.md` — Fixed 4 `--output=test-results-{name}` occurrences at lines 304, 313, 317, 318 (all `=` form preserved).
- `/data/projects/wp-component-editor/.context/praxis/templates/composition-diagram.md` — Fixed 3 `--output=test-results-{project}` occurrences at lines 163, 431, 641 (all `=` form preserved).

## Deliverable A

### A1: Preconditions section

Inserted a `## Preconditions` section between the `## Your Task` section and `## The Four-Step Procedure`. The section contains one named subsection: **Bundle freshness for TypeScript-layer regressions**. It states:

- The kitchen-sink browser executes the compiled JS bundle in `site/web/app/plugins/<plugin>/dist/assets/`, NOT the TypeScript source.
- The bundle is a pre-built untracked artifact; no Playwright lifecycle step (`globalSetup`, project hooks, test fixtures) rebuilds it.
- A surgical Edit to a TypeScript source file is semantically inert in the browser unless the bundle is rebuilt before dispatch.
- Discriminator: TypeScript-layer regressions REQUIRE the rebuild; PHP-layer regressions skip it (PHP files are read at request time).

The wording prioritises readability and the discriminator is stated as a concrete two-bullet decision rule so a reader applying Step 2.5 can check it mechanically.

### A2: Step 2.5 bundle-rebuild step

Inserted `### Step 2.5 — Rebuild the bundle (TypeScript-layer regressions only)` between Step 2 and Step 3. The step:

- Opens with a **Skip** directive for PHP-file targets and a back-reference to the Preconditions section for rationale.
- Contains the literal command: `cd /data/projects/wp-component-editor && npm run build:free && npm run build:premium`
- Includes a build-failure handling note (compile error from the regression Edit is itself a finding; restore without dispatching).

Numbering convention chosen: Step 2.5 (decimal sub-step between Step 2 and Step 3). This avoids renumbering Step 3 and Step 4, which are referenced by name in several other sections of the template (e.g., "Step 4 — Restore and verify" in the conflict-handling fallback section). The decimal convention reads naturally and is unambiguous.

### A3: Orphan `--output` fix in audit template

Single occurrence at line 48 (now line 77 after the inserted Preconditions + Step 2.5 content). Changed from `--output=test-results-{project}` to `--output=test-results/{project}`. The `=` form was preserved.

## Deliverable B — 5-site sweep

### `evaluator/prompt.md` — 4 matches fixed

| Line (pre-edit) | Original | Fixed |
|---|---|---|
| 304 | `--output=test-results-free` (inside `date`-delta bash block) | `--output=test-results/free` |
| 313 | `--output=test-results-{project}` (prose: "unless each dispatch passes") | `--output=test-results/{project}` |
| 317 | `--output=test-results-free` (CORRECT code block) | `--output=test-results/free` |
| 318 | `--output=test-results-premium` (CORRECT code block) | `--output=test-results/premium` |

Note: lines 317–318 are inside the `# CORRECT — separate output dirs` code block. They were using the anti-pattern even in the positive example, which is why they needed fixing — the "CORRECT" label referred to using separate output dirs (vs. chaining without `--output`), not to the path shape itself.

### `composition-diagram.md` — 3 matches fixed

| Line (pre-edit) | Context | Fixed |
|---|---|---|
| 163 | `playwright-deliberate-regression-audit.md` description paragraph: "Step 3 dispatch against the regressed tree with `--output=test-results-{project}`" | `--output=test-results/{project}` |
| 431 | `evaluator/prompt.md` description paragraph: "sequential-dispatch artefact preservation via `--output=test-results-{project}` (without separate output dirs...)" | `--output=test-results/{project}` |
| 641 | Evaluator Templates list entry for `evaluator/prompt.md`: "sequential-dispatch artefact preservation via `--output=test-results-{project}`" | `--output=test-results/{project}` |

All three used the `=` form; all three were fixed to `--output=test-results/{project}` (slash, `=` preserved).

## Sweep verification result

```
rg -n "--output[ =]test-results-" .context/praxis/templates/ .frameworks/praxis/
```

Result: **zero matches** (no output). Both directories clean.

Post-edit grep on individual files:
- `playwright-deliberate-regression-audit.md`: 1 `--output` occurrence (`--output=test-results/{project}`) — correct.
- `evaluator/prompt.md`: 4 `--output` occurrences, all `--output=test-results/{...}` form — correct.
- `composition-diagram.md`: 3 `--output` occurrences, all `--output=test-results/{project}` form — correct.

## Acceptance criteria check

1. **`playwright-deliberate-regression-audit.md` has a `## Preconditions` section that names bundle-build as load-bearing for TypeScript-layer regressions.** ✓ — Section inserted after `## Your Task`, contains `### Bundle freshness for TypeScript-layer regressions` subsection with explicit load-bearing language.

2. **The Four-Step Procedure includes a bundle-rebuild step between Step 2 and Step 3 (literal `npm run build:free && npm run build:premium`), conditional on the regression target being a TypeScript file.** ✓ — Step 2.5 inserted with the literal command `cd /data/projects/wp-component-editor && npm run build:free && npm run build:premium`, opened by a "Skip this step if the regression target is a PHP file" directive.

3. **All 8 occurrences of `--output test-results-{name}` (1 in audit-procedure + 4 in evaluator/prompt + 3 in composition-diagram) are converted to `--output test-results/{name}`.** ✓ — Sweep table above documents all 8 sites; each was confirmed via post-edit grep.

4. **`rg -n "--output[ =]test-results-" .context/praxis/templates/ .frameworks/praxis/` returns zero matches.** ✓ — Verified via Grep tool against both paths; zero matches.

5. **No source code, spec, or fixture files modified — strictly templates.** ✓ — Only the three template files under `.context/praxis/templates/` were modified. No `src/`, `tests/`, `.context/praxis/specs/`, or `.frameworks/praxis/` files were edited.

## Deviations

None. All edits followed the prompt exactly. The numbering convention (Step 2.5) was chosen as permitted by the prompt's "The numbering convention is your judgement" clause.

## Decisions

**Step numbering (A2)**: Chose Step 2.5 (decimal sub-step) rather than renaming Step 3 → Step 3 Dispatch and Step 4 → Step 4 Restore. Rationale: Step 3 and Step 4 are referenced by name in the conflict-handling fallback prose ("fall back to ... Step 4") and the Miss-Verdict Integrity Rules ("restoration MUST verify clean" refers to Step 4 implicitly). Renaming them would require secondary edits to those cross-references and risk introducing drift. The decimal 2.5 convention reads naturally in a procedure where a conditional sub-step is inserted — it signals "between Steps 2 and 3" without disrupting the primary step numbering.

**Preconditions section placement (A1)**: Placed after `## Your Task` and before `## The Four-Step Procedure`. This mirrors the logical reading order — a reader enters the template by reading the task description, then checks preconditions before starting the procedure. Placing it after the procedure would require the reader to loop back.

**`evaluator/prompt.md` lines 317–318 (Deliverable B)**: These lines are inside a `# CORRECT` code block, which might seem to imply they were already correct examples. However the "CORRECT" qualifier referred specifically to using `--output` at all (vs. chaining without it and losing artefacts), not to the path shape. The path shape was still the anti-pattern (`test-results-free` instead of `test-results/free`), so the fix applies here identically to the other 3 sites.
