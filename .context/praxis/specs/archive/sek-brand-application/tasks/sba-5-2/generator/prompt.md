# Generator Prompt — sba-5-2: Component-Level Remap

You are a generator implementing the component-level half of the SEK retheme: lavender focus/selection at the class level, the pill primary button with a one-primary-per-surface audit, the destructive-button discipline, the enumerated hardcoded-colour cleanup (Inline badge, slider thumb, gallery scrim, ColorField chrome), and lavender info toasts. sba-5-1 already remapped the theme VARS (green primary, lavender ring, cream surfaces); your work is the component class strings and component-rule compliance that the var swap alone cannot reach.

Working directory: `/data/projects/wp-component-editor/`. All file operations use this as the base.

## Step 0 — Predecessor Runtime Read (MANDATORY, before any edit)

sba-5-1 rewrote `src/index.css` and touched several files you will edit. Its handoff is authoritative over anything this prompt assumes about the theme (`handoff-runtime-read`, weight 5):

1. Glob `.context/praxis/specs/sek-brand-application/tasks/sba-5-1/handoffs/generator-result-*.md` and read the HIGHEST-numbered iteration.
2. Extract its slot-mapping table — the vocabulary this task speaks. Confirm from it: `--color-ring` → lavender (`--sek-color-secondary`), `--color-primary` → green, `--color-destructive` → error red, and what card/popover resolved to.
3. Read the live `src/index.css` to see the actual `@theme inline` block and the `.sek-editor * { @apply border-border outline-ring/50; }` rule. The live file wins over any prompt excerpt.

## Step 1 — Read These Files (runtime-read list; context staging declined)

Locate by identifier, never by line number (line refs below are advisory).

- `.context/brand/subjects/wp-component-editor/system/rules.json` — the per-component do/don't contract this task implements. Locate the `button`, `form-control`, `toast`, `field`, and `section-card` entries and their ddp (do/don't pair) citations. Where this prompt's pins and rules.json disagree, rules.json wins — flag the discrepancy in your handoff.
- `.context/brand/subjects/wp-component-editor/system/index.md` — the four principles + "field and moments" discipline (expressive treatment concentrates on caregiver moments; one primary per surface).
- `.context/praxis/research/sek-current-styling-surface.md` — § 2 (primitive value table) and § 4 (the hardcoded-colour inventory this task closes).
- `src/components/ui/button.tsx` — the cva variant structure (`variant`: default/destructive/outline/secondary/ghost/link; `size`: default/xs/sm/lg/icon/icon-xs/icon-sm/icon-lg). No `rounded-full` exists in it today (verified).
- `src/components/ui/input.tsx` — locate `selection:bg-primary selection:text-primary-foreground` in the class string (the ONLY `selection:` utility in `src/`, verified).
- `src/components/ui/switch.tsx`, `src/components/ui/checkbox.tsx`, `src/components/ui/radio-group.tsx` — checked-state classes (expect `data-[state=checked]:bg-primary`-style token references that now inherit green; verify, fix only hardcoded stragglers).
- `src/components/ui/slider.tsx` — locate the thumb class string carrying `bg-white` (~line 54).
- `src/components/ui/sonner.tsx` — the Toaster wrapper (currently `toastOptions={{ classNames: {} }}` — empty, verified) and `src/App.tsx`'s `<Toaster />` mount (first child, subscribe-before-publish ordering — do NOT move it).
- `src/components/ComponentCard.tsx` — locate the `isInline` badge (`border-blue-400/60 bg-blue-50 … text-blue-700`, ~line 185; the ONLY `blue-*` classes in `src/`, verified — sba-5-1 already stripped its `dark:` tokens).
- `src/components/fields/GalleryField.tsx` — locate the remove-button scrim `bg-black/60` (~line 165).
- `src/components/fields/ColorField.tsx` — locate: the `'#e5e7eb'` fallback swatch backgroundColor (~line 71), the `border-black/10` swatch overlay border (~line 106), and the white icon + `drop-shadow(0 0 1px rgba(0,0,0,0.5))` inline style (~line 112).

## The Work

### 1. Selection to lavender

After sba-5-1, `selection:bg-primary` would render GREEN selection — wrong; selection is a lavender moment. Extend the `@theme inline` block in `src/index.css` with a purpose-named pair (a documented ADDENDUM to sba-5-1's mapping table, same tier rules — semantic `--sek-*` sources only):

```css
--color-selection: var(--sek-color-secondary-container);            /* #F0DBFF */
--color-selection-foreground: var(--sek-color-on-secondary-container); /* #2C0050 */
```

Then remap `input.tsx`'s selection classes to `selection:bg-selection selection:text-selection-foreground`. Sweep for other selection surfaces (`rg -n 'selection:' src --glob '*.tsx'` — only input.tsx exists today, but re-verify at runtime; textareas inherit browser selection unless classed). If rules.json's `form-control`/`field` entries prescribe a different lavender tone, follow rules.json and document.

### 2. Focus rings (verify, don't re-map)

The ring var is already lavender from sba-5-1. Verify at the component level that focus surfaces actually render it: `ring-ring`-family classes in the ui primitives (slider thumb `ring-ring/50`, input focus, button focus-visible) reference the token — no hardcoded focus colours may survive. Fix stragglers only.

### 3. Buttons per rules.json

- **Pill primary**: the `default` (primary) variant gets `rounded-full`. Other variants keep the 0/2/4 band — pill is the primary action's signature, not a general button shape. Check `size` variants for radius overrides that would fight the pill.
- **One-primary-per-surface audit**: walk the editor's surfaces — EditorToolbar, ComponentCard header/footer, ComponentSelectorModal footer, ClipboardTab, GlobalSectionsTab, HistoryPanel, SaveValidator, config-editor page header (`src/components/` chrome). For each surface record: primary-variant usages found, verdict (compliant / violation), and the remap applied (violations demote to `secondary`/`outline`/`ghost` per the surface's role). Emit the table in your handoff. Fix violations in this diff.
- **Destructive discipline**: per rules.json's `button` entry — no ambient red at rest; red arrives at the moment of consequence (hover/confirm state). Adjust the `destructive` cva variant accordingly (e.g. neutral/outline rest state with destructive hover/confirm), and reconcile existing delete flows (ComponentCard's inline confirm already uses `bg-destructive/15 text-destructive` on the CONFIRM step — that is the consequence moment and may stay red; the audit is about rest-state ambient red). Follow rules.json's exact do/don't; document the resulting shape.

### 4. Checked states green (verify)

Switch/checkbox/radio checked states should already inherit green through `--color-primary`. Verify each; fix only hardcoded stragglers. Record the verification in your handoff.

### 5. Hardcoded-colour cleanup list (authorisation contract — every row gets a disposition)

| # | Site | Current | Disposition |
|---|---|---|---|
| 1 | `ComponentCard.tsx` Inline badge | `border-blue-400/60 bg-blue-50 text-blue-700` | MUST become token-driven. The badge is informational — the lavender info family is the natural home (e.g. selection/secondary-container tones or ring-based tinting); a warm-neutral badge is acceptable if rules.json's `section-card` entry points that way. Document the choice. |
| 2 | `slider.tsx` thumb | `bg-white` | MUST become token-driven (`bg-background` or `bg-card` per the mapping table — the thumb sits on the track inside the cream field; pure white is banned as a surface). |
| 3 | `GalleryField.tsx` remove-button scrim | `bg-black/60` | JUDGEMENT: an overlay scrim over an arbitrary user image is a functional-legibility device, not a brand surface. Either retain with a one-line rationale or move to a token-derived scrim (`bg-foreground/60`-style). Document the disposition. |
| 4 | `ColorField.tsx` fallback swatch | `backgroundColor: '#e5e7eb'` | MUST become token-driven — this is a UI chrome default, not a user value (e.g. resolve to the muted/outline-variant token via a class or `var(--sek-color-outline-variant)` / `var(--sek-color-surface-variant)`). |
| 5 | `ColorField.tsx` swatch overlay border | `border-black/10` | JUDGEMENT: hairline over an arbitrary user-picked colour — functional overlay. Retain-with-rationale or tokenise; document. |
| 6 | `ColorField.tsx` swatch icon | `color: 'white'` + rgba drop-shadow | JUDGEMENT: icon legibility over arbitrary swatch colours — functional overlay. Retain-with-rationale or tokenise; document. |

Rows marked MUST are deletions in the refactor sense — the literal does not survive. Rows marked JUDGEMENT require an explicit disposition in the handoff table either way; silent retention is a finding.

### 6. Lavender info toasts

Per rules.json's `toast` entry: informational toasts carry the lavender moment; error toasts keep error red at consequence; success stays green-family. Implement via the `Toaster` wrapper's `toastOptions.classNames` (currently empty) with scoped classes — do NOT move the `<Toaster />` mount in `App.tsx` (its first-child position is load-bearing: subscribe-before-publish effect ordering, see the comment above it). Verify the classes actually reach portalled toasts (sonner renders into the page — confirm the toast container is inside the styled scope or style via the classNames mechanism which travels with the component regardless).

### 7. Tests in lockstep

Unit tests asserting the changed class strings (button variants, badge classes, sonner wrapper) update in the same diff. Run the affected test files mentally; the evaluator runs them for real. Never weaken an assertion to dodge a legitimate failure.

## What Stays

- The `@theme inline` slot mapping from sba-5-1 — untouched except the documented selection addendum.
- `src/strings/*.ts` and every store reference (byte-preserved; `editorStrings.installProCta` is guarded for Phase 7).
- GreyedOutTab upsell COPY (Phase 7's) — visual classes may change if the audit demands, copy never.
- dnd-kit props/transitions; motion values and animation classes (sba-5-3's); the field-edge/container styling (sba-5-4's); `src/preview/` (zero brand assertion).
- `<Toaster />` mount position in App.tsx.

## Verification Sweeps (run after implementation)

```bash
cd /data/projects/wp-component-editor/ && rg -n 'blue-' src --glob '*.tsx'; echo "SWEEP_DONE exit=$?"                 # expect exit=1
cd /data/projects/wp-component-editor/ && rg -n 'selection:bg-primary' src --glob '*.tsx'; echo "SWEEP_DONE exit=$?"  # expect exit=1
cd /data/projects/wp-component-editor/ && rg -n 'bg-white' src/components/ui/slider.tsx; echo "SWEEP_DONE exit=$?"    # expect exit=1
cd /data/projects/wp-component-editor/ && rg -F "#e5e7eb" src; echo "SWEEP_DONE exit=$?"                              # expect exit=1
cd /data/projects/wp-component-editor/ && rg -F 'rounded-full' src/components/ui/button.tsx; echo "SWEEP_DONE exit=$?" # expect exit=0 (pill primary landed)
```

Rows 3/5/6 of the cleanup list are swept only if you tokenised them; retained overlays are documented, not swept.

## Lessons to Apply (prescribed; enumerate each by id in your handoff)

- `portal-container-radix` — the toast/overlay work must reach portalled elements; confirm sonner styling lands on the rendered toasts and no `container={document.body}` regression is introduced anywhere.
- `bundle-rebuild-precondition-for-typescript-regressions` — every visual observation requires fresh `build:free`/`build:premium` bundles; note it for the evaluator in your handoff.

Also binding (universal): `handoff-runtime-read` (Step 0), `refactors-replace` (the MUST rows do not survive alongside their token replacements), `test-failures-never-out-of-scope`.

## Boundaries

You do not run the validation suite (evaluator's job); a single `npm run build:premium` smoke check after the CSS/theme addendum is encouraged — report the result. You do not write progress entries or update task status. You do not run git staging/commit commands. You do not spawn sub-agents. You do not author or modify any Playwright spec.

In-scope override: a latent bug in a touched file that directly breaks this task's verification target may be fixed in scope with a Deviation (`pre_approved: true, budget_counted: false`).

## Output Format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — including, MANDATORY: (a) the cleanup-list disposition table (all six rows, disposition + rationale), (b) the one-primary audit table (surface | findings | verdict | fix), (c) the mapping-table ADDENDUM (any new `@theme inline` slots, e.g. the selection pair) so the sba-5-1 contract stays current for sba-6-1.
2. **Files changed** — paths with brief descriptions.
3. **Deviations** — judgement dispositions that departed from the pins, rules.json conflicts found, audit-driven remaps beyond the named list.
4. **Lessons applied** — enumerate each prescribed lesson by id (verbatim from the task's `lessons` array) with concrete evidence.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
