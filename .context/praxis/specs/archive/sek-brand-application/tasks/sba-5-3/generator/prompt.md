# Generator Prompt — sba-5-3: Motion Ladder

You are a generator implementing the SEK motion ladder: the brand's ease-out-only motion system applied to the editor. You add the sek ease vars to the theme, evict the ease-in-out defaults (the approved global `--default-transition-timing-function` swap), retune the tw-animate surfaces (accordion to the workhorse at 250ms, animate-in/out easing), fix the PreviewPanel progress curve, add the reduced-motion collapse (1ms floor, events preserved, loops exempt), and introduce the arrival stagger on the reconciliation surfaces. dnd-kit stays untouched — its transitions are interaction-critical.

Working directory: `/data/projects/wp-component-editor/`. All file operations use this as the base.

## Step 0 — Predecessor Runtime Read (MANDATORY, before any edit)

sba-5-1 and sba-5-2 both rewrote `src/index.css` before you. The live file and their handoffs are authoritative over anything this prompt assumes (`handoff-runtime-read`, weight 5):

1. Glob `.context/praxis/specs/sek-brand-application/tasks/sba-5-1/handoffs/generator-result-*.md` and `.context/praxis/specs/sek-brand-application/tasks/sba-5-2/handoffs/generator-result-*.md`; read the HIGHEST-numbered iteration of each.
2. Read the live `src/index.css`: the `@theme inline` block now carries sba-5-1's slot mapping plus sba-5-2's addendum (e.g. the selection pair). Your ease/animation vars are a FURTHER documented addendum to the same block — extend, never restructure.

## Step 1 — Read These Files (runtime-read list; context staging declined)

Locate by identifier, never by line number (line refs advisory).

- `.context/praxis/research/sek-motion-surfaces.md` — **the authoritative decision table for this task.** It classifies every animation source in the editor (which surface swaps to the ladder, which stays), documents the override mechanics per source, and carries the gotchas this prompt pins below (Radix `animationend` unmount coupling; the 1ms-never-0 floor). Where this prompt names an outcome, the research file supplies the mechanism — read it in full before editing.
- `.context/brand/subjects/wp-component-editor/system/tokens.json` — the `sek.motion` group: easing (`ease-out` = the workhorse, `ease-out-cubic`, `ease-out-expo`), durations (`return` 250ms / `short` 400ms / `mid` 1000ms / `long` 1500ms), stagger (`xs` 25ms … `lg` 150ms). Consumed via the emitted vars below, never hand-transcribed.
- `src/styles/tokens.generated.css` — the emitted vars you reference: `--sek-ease-out`, `--sek-ease-out-cubic`, `--sek-ease-out-expo`, `--sek-duration-{return,short,mid,long}`, and the stagger vars at their FULL names `--sek-motion-stagger-{xs,sm,md,lg}` (a Phase 4 flattening decision — NOT `--sek-stagger-*`).
- `src/index.css` — the live theme file (see Step 0). Also locate the `preview-progress` keyframes and their existing `prefers-reduced-motion` variant at the tail.
- `src/components/ui/accordion.tsx` — locate `animate-accordion-up` / `animate-accordion-down` on the content element.
- `src/components/PreviewPanel.tsx` — locate the progress bar `animate-[preview-progress_1s_ease-in-out_infinite]` (the ONLY `ease-in-out` in `src/*.tsx`, verified).
- `src/components/InactiveFieldsPanel.tsx` and `src/components/ComponentList.tsx` — the arrival-stagger surfaces. VERIFIED: neither file carries any `transition`/`animate`/`delay` class today — the stagger is new work, not a retune.
- `src/components/ui/dialog.tsx`, `src/components/ui/select.tsx`, `src/components/ui/popover.tsx` — known `animate-in`/`animate-out` consumers (sweep for others: `rg -l 'animate-(in|out)' src/components/ui/`).

## Current State (verified at task-creation, 2026-07-11)

- `tw-animate-css` (imported in `src/index.css`) supplies the `accordion-down`/`accordion-up`/`accordion-content-height` keyframes, the `--animate-*`/`--animation-*` theme vars, and the enter/exit machinery behind `animate-in`/`animate-out`. Retunes happen by OVERRIDING its theme vars from `src/index.css` — never by editing `node_modules`.
- `ease-in-out` appears in exactly one `.tsx` file: `PreviewPanel.tsx` (the arbitrary animate value). The global eviction therefore lands almost entirely through the `--default-transition-timing-function` swap plus the tw-animate retunes.
- `src/index.css` already has a `prefers-reduced-motion` override for the `preview-progress` keyframes only. Your reduced-motion block EXTENDS the file's reduced-motion handling; keep the existing keyframe variant working.

## The Work

Consult the research file's decision table for each surface's mechanism; the pinned outcomes:

### 1. Ease vars addendum (`src/index.css` `@theme inline`)

```css
--ease-sek: var(--sek-ease-out);           /* the workhorse */
--ease-sek-mid: var(--sek-ease-out-cubic);
--ease-sek-expo: var(--sek-ease-out-expo);
```

This exposes `ease-sek*` utilities. Durations are consumed as `duration-(--sek-duration-return)`-style arbitrary references — Tailwind 4 has NO `--duration-*` theme namespace (research-verified); do not invent one.

### 2. Global default-transition-timing swap (the approved ease-in-out eviction)

Override `--default-transition-timing-function` to the workhorse (`var(--sek-ease-out)`) in the theme block, so every Tailwind `transition-*` utility that doesn't name an easing rides the brand curve. This is pre-approved (Decisions Register item 7) — not a deviation.

### 3. tw-animate retunes

- **Accordion**: override the accordion animation vars so open/close runs the workhorse at 250ms (`var(--sek-duration-return) var(--sek-ease-out)` — exact var names per tw-animate's own definitions; read them from `node_modules/tw-animate-css/dist/tw-animate.css` at runtime to get the override keys right).
- **Enter/exit (`animate-in`/`animate-out`)**: retune the easing to the workhorse per the research file's mechanism (theme-var override where tw-animate exposes one; utility-level easing where it does not). Dialog/select/popover consumers keep their existing durations unless the research table says otherwise.

### 4. PreviewPanel curve fix

`animate-[preview-progress_1s_ease-in-out_infinite]` → same animation on an ease-out curve (e.g. `animate-[preview-progress_1s_var(--sek-ease-out)_infinite]`, or a named `--animate-preview-progress` theme var if the arbitrary-value var reference fights the build — pick the mechanism that compiles, document which). Duration stays 1s (`--sek-duration-mid`-equivalent); the curve is the fix.

### 5. Reduced-motion collapse (scoped block, new)

Add a `@media (prefers-reduced-motion: reduce)` block scoped to `.sek-editor`:

- Durations collapse to **1ms — NEVER 0**: Radix presence ties unmount to `animationend`, and a 0-duration animation may never fire it (research gotcha; a 0 here breaks dialog close).
- `transition-duration: 1ms` and `animation-duration: 1ms`; `animation-delay: 0ms` / `transition-delay: 0ms` (delays zeroed).
- **NO `animation-iteration-count` clamp** — spinners, skeletons, and the preview-progress loop must keep looping (their motion is status information, not decoration). Exempt loop surfaces via a named exemption (e.g. a `.sek-motion-loop` class or a `:not()` guard on the known loop selectors — pick the shape the research file recommends, document it).
- Events preserved: the 1ms floor (not `animation: none`) is what preserves `animationend`/`transitionend` firing.
- Keep the existing `preview-progress` reduced-motion keyframe variant working alongside the new block.

### 6. Arrival stagger (reconciliation surfaces only)

On `InactiveFieldsPanel` mount and the section list's FIRST render (`ComponentList`): each item gets an inline `animationDelay` of `index × 25ms` (reference `var(--sek-motion-stagger-xs)` where a var fits, or the literal 25ms with a comment naming the token), **capped at index 8** (items beyond the 8th share the max delay), paired with a subtle enter animation and `fill-mode-backwards` so items are invisible until their delay elapses. First render only — re-renders, reorders, and drag operations must NOT re-stagger (guard with a mounted/has-animated flag or an `animation` that runs once per mount). Keep it quiet: the stagger is an arrival cue, not a show.

### 7. Tests in lockstep

Update any unit test asserting the changed class strings. If you add a has-animated guard with logic, give it a test. Never weaken assertions.

## What Stays

- **dnd-kit: untouched.** No transition props added or removed on any sortable/draggable surface; its animations are interaction-critical. Verify your diff adds nothing to dnd-kit-consuming code paths' transition surfaces.
- The `@theme inline` slot mapping and sba-5-2's addendum — extend with the ease vars only.
- The `preview-progress` keyframes themselves (the curve fix is at the consumer).
- `src/preview/` (zero brand assertion), `src/strings/*.ts` (byte-preserved).

## Verification Sweeps (run after implementation)

```bash
cd /data/projects/wp-component-editor/ && rg -n 'ease-in-out' src --glob '*.tsx' --glob '*.css'; echo "SWEEP_DONE exit=$?"  # expect exit=1 (eviction complete; tw-animate internals in node_modules do not count)
cd /data/projects/wp-component-editor/ && rg -F -- '--ease-sek' src/index.css; echo "SWEEP_DONE exit=$?"                    # expect exit=0 (addendum present)
cd /data/projects/wp-component-editor/ && rg -F -- '--default-transition-timing-function' src/index.css; echo "SWEEP_DONE exit=$?"  # expect exit=0
cd /data/projects/wp-component-editor/ && rg -n 'prefers-reduced-motion' src/index.css; echo "SWEEP_DONE exit=$?"           # expect exit=0 (both the old variant and the new block)
cd /data/projects/wp-component-editor/ && git diff --name-only | rg -n 'dnd|Sortable' ; echo "SWEEP_DONE exit=$?"           # expect exit=1 unless a touched file legitimately consumes dnd-kit — justify any hit in the handoff
cd /data/projects/wp-component-editor/ && rg -n 'animation-iteration-count' src/index.css; echo "SWEEP_DONE exit=$?"        # expect exit=1 (no iteration clamp in the reduced-motion block)
```

## Lessons to Apply (prescribed; enumerate by id in your handoff)

- `bundle-rebuild-precondition-for-typescript-regressions` — motion is only observable in the browser against fresh bundles; note for the evaluator that `build:premium` (and free) must precede any scenario.

Also binding (universal): `handoff-runtime-read` (Step 0), `refactors-replace` (the ease-in-out defaults are evicted, not shadowed), `test-failures-never-out-of-scope`.

## Boundaries

You do not run the validation suite; one `npm run build:premium` smoke check after the theme addendum is encouraged — report the result. No progress entries, no status updates, no git staging/commits, no sub-agents, no Playwright authoring.

In-scope override: a latent bug in a touched file that directly breaks this task's verification target may be fixed in scope with a Deviation (`pre_approved: true, budget_counted: false`).

## Output Format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — including, MANDATORY: (a) the motion addendum to the mapping table (new theme vars + the default-timing swap), (b) a per-surface table mirroring the research decision table (surface | mechanism used | result), (c) the reduced-motion exemption shape chosen, (d) the stagger implementation shape (guard mechanism, cap, delay source).
2. **Files changed** — paths with brief descriptions.
3. **Deviations** — any mechanism that departed from the research table's recommendation, any surface discovered mid-task that the table does not classify.
4. **Lessons applied** — enumerate each prescribed lesson by id (verbatim from the task's `lessons` array) with concrete evidence.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
