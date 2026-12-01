# Generator — ifm-7.7-1: Generalise SectionHandleSelect into ScopeHandleSelect

You are a generator implementing a React-component refactor that replaces the section-scope-only `SectionHandleSelect` with a generalised `ScopeHandleSelect` serving both section and content-type scopes in the Mass Migration admin page.

Working directory: `/data/projects/wp-component-editor/`. All file paths in this prompt are project-relative; all Bash commands must `cd` into the working directory first.

## Context files to read first

Read these in order at the start of your session:

1. `generator/predecessor-output.md` — what ifm-7.5-3 actually shipped, the current SectionHandleSelect API, MassMigrationPage scope-tab routing, sections-ranked endpoint shape
2. `generator/integration-sites.md` — file locations, the three-outcome architectural question for the content-type catalogue source, portal-container threading, Playwright spec updates
3. `generator/refactor-discipline.md` — the four-sweep checklist for SectionHandleSelect removal, the rationale for full deletion vs compat shim

Then read each prescribed lesson detail file:

- `.context/praxis/lessons/portal-container-radix.md`
- `.context/praxis/lessons/playwright-spec-multi-layer-assertion-shape.md`
- `.context/praxis/lessons/bundle-rebuild-precondition-for-typescript-regressions.md`
- `.context/praxis/lessons/refactors-replace.md`

## What to build

A generalised React component that:

1. Replaces both the `SectionHandleSelect` (section scope) and the free-text input (content-type scope) call sites in `MassMigrationPage.tsx`
2. Sources its options from a catalogue endpoint — the catalogue source is an architectural decision made via the three-outcome framework in `integration-sites.md`
3. Renders the same three states (loading / error / populated / empty) for both scopes, with appropriate copy ("Select a section…" / "Select a content type…")
4. Wraps the Radix Select primitive correctly with portal-container threading (per the existing page-level `PortalContainerProvider`)
5. Preserves the `id="wce-mass-migration-handle"` attribute on the trigger so existing Playwright selectors keep working

## Step-by-step plan

### Step 1 — Read current state

Re-read at runtime (line numbers in `predecessor-output.md` may have shifted):

- `src/admin/mass-migration/SectionHandleSelect.tsx` — current shape
- `src/admin/mass-migration/MassMigrationPage.tsx` — both scope branches
- `tests/e2e/premium/mass-migration-admin.spec.ts` — existing Playwright helpers (`selectSectionHandle`)
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — existing REST routes

### Step 2 — Architectural decision: content-type catalogue source

Apply the three-outcome framework from `integration-sites.md`:

- Outcome A: reuse an existing endpoint (grep first)
- Outcome B: extend `/wce/v1/usage/sections-ranked` with a `?kind=` parameter
- Outcome C: add a new `/wce/v1/usage/content-types-ranked` endpoint

Run the following pre-flight greps from the working directory before deciding. These surface candidate endpoints and content-type enumeration helpers that Outcome A could reuse:

```bash
cd /data/projects/wp-component-editor/ && rg -n 'register_rest_route.*content-type' site/web/app/plugins/
cd /data/projects/wp-component-editor/ && rg -n 'register_rest_route.*content_type' site/web/app/plugins/
cd /data/projects/wp-component-editor/ && rg -n 'getConfigForPostType\|getContentTypes\|allContentTypes' site/web/app/plugins/
cd /data/projects/wp-component-editor/ && rg -n 'sections-ranked' site/web/app/plugins/
```

Interpret the output:

- A hit on an existing `register_rest_route` returning content-type metadata in a usable shape → Outcome A is feasible. Note the route handler, the response field carrying the handle, and the response field carrying the label.
- Zero hits on any content-type-enumeration endpoint AND the `sections-ranked` route is the only ranked-handle endpoint → Outcome B (extend) or Outcome C (new endpoint) is correct. Pick between them by reading `RestController.php`'s `sections-ranked` handler — if the SQL is generalisable to a `kind=` parameter, Outcome B is simpler; if the SQL is section-specific, Outcome C is cleaner.

Pick one outcome, document the rejected two with one-sentence rationale, record the choice in your deviations section as `pre_approved: true, budget_counted: false`.

### Step 3 — Implement ScopeHandleSelect.tsx

Create `src/admin/mass-migration/ScopeHandleSelect.tsx`:

- The component takes a `scopeKind: 'section' | 'content-type'` prop and renders the correct catalogue
- Use Radix `Select` primitives from `@/components/ui/select` (matches the existing SectionHandleSelect pattern)
- Internal data fetching via `wp.apiFetch` (or however SectionHandleSelect's data flow currently works — match the existing pattern)
- Handle the three runtime states (loading / error / populated / empty) consistently for both scopes
- The trigger element must carry `id="wce-mass-migration-handle"` so existing Playwright selectors continue to bind

If the existing data-fetching lives in `MassMigrationPage.tsx` (passing `sections` as a prop), preserve that shape but generalise it: the consumer fetches the right catalogue based on scope and passes the items in. Pick whichever shape produces the cleanest MassMigrationPage diff; document the choice.

### Step 4 — Update MassMigrationPage.tsx

Replace both scope branches with the new `ScopeHandleSelect` component. The content-type branch's free-text input goes away; the section branch's `<SectionHandleSelect ... />` is replaced with `<ScopeHandleSelect scopeKind={scopeType} ... />`.

If the data-fetching pattern moves into the component, simplify the page-level state accordingly.

### Step 5 — Delete SectionHandleSelect.tsx and sweep

Apply `generator/refactor-discipline.md`'s four-sweep checklist:

1. Delete `src/admin/mass-migration/SectionHandleSelect.tsx` via Bash `rm`
2. Run all four sweeps; verify each returns zero hits
3. Embed the sweep results in your handoff under "Refactor sweep" with one row per sweep (command, expected outcome, actual outcome)

If sweep 3 (dist-level) shows hits AFTER building, re-run `npm run build:premium` and re-sweep. Stale build cache is the most common false-positive; if rebuilding doesn't clear it, investigate (lazy import, dynamic require, etc.).

### Step 6 — Update Playwright specs

Apply the cross-spec helper guidance from `integration-sites.md`:

- If `selectSectionHandle` lives in a single spec and is short, generalise it inline; the evaluator's Cross-Spec Helper Divergence Audit threshold is "non-trivial helper consumed by 2+ specs"
- If multiple specs already need it, extract to `tests/e2e/utils/selectScopeHandle.ts` with named exports before the divergence happens

Add or update tests so BOTH scope tabs (section + content-type) have at least one end-to-end test that exercises the dropdown. Apply `playwright-spec-multi-layer-assertion-shape` (weight 4): UI selector + on-disk / REST readback. For dropdown selection, the Layer 2 assertion is "the submitted scope value resolved to the chosen handle" — verify by reading the REST preview response or the submitted form state.

Apply the accordion / scope-tab expand-before-assert checklist: click the `'content-type'` nav tab before asserting on its dropdown.

### Step 7 — Bundle rebuild before declaring done

Run `npm run build:premium` after all `.tsx` edits and before the handoff. The Playwright dispatch the evaluator runs reads from `dist/assets/`; without rebuilding, your changes are invisible (lesson `bundle-rebuild-precondition-for-typescript-regressions`, weight 5).

```bash
cd /data/projects/wp-component-editor/ && npm run build:premium
```

### Step 8 — Type-check + lint + test locally

Before writing the handoff:

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test
```

All three must pass green. If any fail (including pre-existing failures the diff didn't introduce), fix them — `test-failures-never-out-of-scope` is weight 5 and explicit: green is green, red is red.

## Boundaries

You do not run the Playwright dispatch — that is the evaluator's job. You may run the component-level vitest tests against your new component.

You do not commit or stage. The orchestrator handles git.

You do not author the content-type REST endpoint server-side beyond what your architectural-decision outcome requires. Outcome B (extending sections-ranked) does require a PHP edit + PHPUnit test; Outcome C (new endpoint) does too; Outcome A (reuse existing) does not. Scope the PHP work to exactly what the chosen outcome requires — no broader.

## Output Format

Return your summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the refactor outcome, the architectural decision for the catalogue source, the file-level changes
2. **Files changed** — list each file with a brief description (creation, modification, deletion)
3. **Deviations** — name each deviation (the architectural-decision outcome counts as `pre_approved: true, budget_counted: false`; runtime discoveries are `budget_counted: true` with notes)
4. **Refactor sweep** — the four sweep results in a table (command, expected, actual)
5. **Lessons applied** — for each of the four prescribed lessons, how it influenced your decisions

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns; do not describe what you implemented.
