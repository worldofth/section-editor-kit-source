# Generator — ifm-7.7-3: InactiveFieldsPanel accordion border-b-0 regression — restore and sweep multi-instance surfaces

You are a generator implementing a small (30min) cosmetic / regression fix on the InactiveFieldsPanel component. Apply triage discipline BEFORE drafting any fix — the regression may not be reproducible at HEAD.

Working directory: `/data/projects/wp-component-editor/`. All file paths in this prompt are project-relative; all Bash commands must `cd` into the working directory first.

## Context files to read first

1. `generator/predecessor-output.md` — what ifm-7.5-5 shipped, the current shape of InactiveFieldsPanel, where the component is rendered (top-level vs per-section), the user's repro context
2. `generator/regression-target.md` — the bug symptom, the three-step triage discipline, three possible regression loci (A: source-level revert, B: primitive override, C: different surface), acceptance criteria

No prescribed lessons (the task's `lessons` array is empty).

## What to build

The deliverable depends on the triage outcome. You MUST run the three-step triage first, identify the regression locus (A / B / C), and apply the fix scoped to that locus.

## Step-by-step plan

### Step 1 — Triage at HEAD

Per `regression-target.md` Step 1:

```bash
cd /data/projects/wp-component-editor/ && cat src/components/InactiveFieldsPanel.tsx | sed -n '130,150p'
cd /data/projects/wp-component-editor/ && cat src/components/ui/accordion.tsx | sed -n '15,35p'
```

(Use the Read tool instead of `cat` for cleaner output.)

Confirm:

- Is `[&]:border-b` still present in the AccordionItem className in InactiveFieldsPanel.tsx?
- Does the AccordionPrimitive still apply `last:border-b-0` to AccordionItem?
- Does the regression still manifest visually? Test by rendering the component in Vitest with non-empty `entries` and inspecting the resulting DOM via `screen.getByRole` or a snapshot.

### Step 2 — Identify locus and apply fix

#### Locus A — source-level regression (`[&]:border-b` weakened or removed)

If the className has been edited since ifm-7.5-5, restore the `[&]:border-b` modifier:

```tsx
className="[&]:border-b border border-border/60 rounded-md bg-muted/20"
```

Verify the regression-guard test in `InactiveFieldsPanel.test.tsx` still asserts the presence of `[&]:border-b` (ifm-7.5-5 added it). Strengthen the assertion if needed (e.g., assert on the computed DOM class list, not just the prop string).

#### Locus B — primitive override

If the AccordionPrimitive's `last:border-b-0` has been edited (e.g., to use `!important` or a more specific selector), the `[&]:border-b` override may no longer win. Options:

- Strengthen the override at the consumer site (e.g., add `!important` syntax via Tailwind: `[&]:!border-b`)
- Switch from a class-modifier strategy to inline style (less idiomatic; only if Tailwind class strategies fail)

Document the choice in your handoff.

#### Locus C — different surface

If the regression is NOT on the AccordionItem's border but on a different element (e.g., AccordionContent bottom padding, a parent wrapper's border, the EntryRow's last `border-b-0`), diagnose by reading the rendered DOM and identify the actual element missing the border.

For example: the `EntryRow` at the bottom of the panel has `last:border-b-0` (line 56 in InactiveFieldsPanel.tsx at HEAD). If THIS is the user's complaint, the fix is to apply the same `[&]:border-b` override to EntryRow, OR remove the `last:border-b-0` if a visible separator is the desired UX between the last EntryRow and the AccordionItem's bottom edge.

Apply the fix scoped exactly to the identified surface.

#### No regression at HEAD (legitimate outcome)

If the fix is intact AND the primitive is unchanged AND both rendering surfaces show the border correctly, document the no-op in the handoff:

- The current state of the className verbatim
- The vitest snapshot or DOM assertion showing the border is present
- Recommend the user re-test or provide additional context (was the user testing on a stale bundle? a different component?)

A no-op handoff is a legitimate outcome — do NOT manufacture a fix that papers over no actual regression.

### Step 3 — Multi-instance sweep

InactiveFieldsPanel is rendered at two surfaces:

- Top-level orphans (a parent component renders `<InactiveFieldsPanel entries={topLevelLostValues} ... />`)
- Per-section orphans (`ComponentBody` or equivalent renders `<InactiveFieldsPanel entries={section.lostValues} ... />` per section)

Both surfaces use the same component. A fix at the component level (the `InactiveFieldsPanel.tsx` file) propagates to both. Verify the multi-instance coverage by:

- Confirming the existing regression-guard test in `InactiveFieldsPanel.test.tsx` asserts at the component level (not at a specific consumer site)
- Optionally add a second test rendering the component with multiple AccordionItems if the user's repro suggested the issue manifests only with multiple items (it shouldn't — the panel renders a single item — but verify)

If the fix landed at a wrapper level rather than the component level (e.g., TopLevelFields wraps it differently than ComponentBody), apply the fix to BOTH wrappers.

### Step 4 — Type-check + lint + test locally

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test
```

All three must pass. Apply `test-failures-never-out-of-scope` (weight 5): no baseline-pass exception.

## Boundaries

You do not modify the AccordionPrimitive (`src/components/ui/accordion.tsx`) unless Locus B is identified AND the primitive change is the proximate cause.

You do not add browser validation. The Vitest regression-guard test is sufficient for this 30-minute scope.

You do not broaden scope to other accordion border bugs in unrelated components.

You do not commit or stage. The orchestrator handles git.

## Output Format

Return your summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the triage outcome (Locus A / B / C / no-op), the fix shape
2. **Bug C triage findings** — the state of `InactiveFieldsPanel.tsx` line ~136, the state of `src/components/ui/accordion.tsx` AccordionItem styling, the identified locus with rationale
3. **Files changed** — list each file with a brief description (if no fix needed, document the no-op)
4. **Multi-instance verification** — both top-level and per-section surfaces render correctly (Vitest assertion or paraphrased)
5. **Deviations** — none expected for a small cosmetic fix; document any runtime discoveries

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md`.
