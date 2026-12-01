# Generator Prompt — sba-5-1: Theme Foundation

You are a generator implementing the SEK theme foundation: the retheme's structural layer. You rewrite `src/index.css`'s hand-authored `@theme` block as an `@theme inline` block that maps shadcn's semantic slots onto the generated `--sek-*` design tokens (cream field, green primary, lavender ring), wire the brand fonts (Google Fonts, enqueued from PHP on SEK screens only), raise the editor body to 15px, land the radius vocabulary on 0/2/4/pill, strip the dormant dark-mode machinery entirely, and delete the unused `src/App.css`. This is a refactor: the old theme goes away — no dual paths, no commented-out fallbacks.

Working directory: `/data/projects/wp-component-editor/`. All file operations use this as the base.

## Step 1 — Read These Files First (runtime-read list; context staging declined)

This task ships as a self-contained prompt: the `context` array is empty by design. Read every file below at the start of your session, locating content by the annotated identifier, never by line number (line references are advisory and drift).

- `src/styles/tokens.generated.css` — the generated token layer you consume (produced by sba-4-1, currently imported NOWHERE — wiring it in is this task). Read the full `--sek-*` var inventory: raw palettes, light-scheme semantic colours (`--sek-color-surface`, `--sek-color-primary`, `--sek-color-secondary` = the LAVENDER, `--sek-color-error`, outline pair), `--sek-radius-{none,xs,sm,pill}`, `--sek-font-family-{display,body,mono}`, `--sek-font-size-*` (note `--sek-font-size-sm: 15px` — the editor body size), `--sek-font-weight-*`, `--sek-ease-*`, `--sek-duration-*`, `--sek-motion-stagger-*`. This file is generated — NEVER edit it; consume it.
- `src/index.css` — the file you rewrite. Locate: the `@layer` statement and import stack (top), the `@custom-variant dark` declaration, the `@source not` lines (keep), the `@theme` block (the old WP-inspired HSL palette + the `--radius-*` scale including the banned xl…4xl derivations), the `.sek-editor` base block (system font stack, `font-size: 13px`), the `.sek-editor.dark` block (the dark token overrides), the `.sek-editor *` border/outline defaults, the `preview-progress` keyframes (KEEP — sba-5-3's surface), and the trailing unlayered `wp-overrides.css` import.
- `src/css/preflight.css` — the scoped preflight. Locate the `font-family: --theme(--default-font-family, ...)` declaration — it resolves from the `--font-sans` theme var, so your `@theme inline` font mapping flows through it. Only touch this file if something does not flow through.
- `src/css/wp-overrides.css` — the unlayered WP-conflict overrides. Extend (do not restructure) if the cream field needs an override to beat wp-admin styles.
- `.context/brand/subjects/wp-component-editor/system/index.md` — the visual direction: the four principles, typography rules (Manrope-only inside the React app — NO Bitter in-app; Roboto Mono for technical registers), spectra positions. This is the judgement source for the mapping table's open cells.
- `.context/brand/subjects/wp-component-editor/system/rules.json` — the `_global` substrate rules (primitives unreachable from application code; banned radius bands) and the `field` / `section-card` component entries that inform surface-depth mapping.
- `.context/praxis/research/sek-current-styling-surface.md` — § 1 (the three-part scoping system this retheme lands inside), § 2 (primitive value table), the dark-mode inventory. Snapshot from 2026-07-09; the Current State section below corrects it where it has drifted.
- `.context/praxis/research/sek-token-pipeline-tooling.md` — the `@theme inline` mechanics: plain `@theme` with `var()` references MIS-RESOLVES in the nested scope; `@theme inline` is required. Also the Tailwind namespace map (`--color-*`, `--font-*`, `--radius-*`, `--ease-*`; no `--duration-*` namespace exists in Tailwind 4).
- `site/web/app/plugins/section-editor-kit/includes/AssetLoader.php` — free plugin. Locate `public function enqueue()`. NOTE the gating asymmetry: the free plugin's screen gate lives at the HOOK-REGISTRATION level in the plugin main file (`site/web/app/plugins/section-editor-kit/section-editor-kit.php`, the `admin_enqueue_scripts` callback with its `get_current_screen()` check, ~lines 116–142) — the `enqueue()` method body itself has NO in-method gate. Adding the fonts enqueue inside `enqueue()` is therefore already gated; do NOT add a redundant in-method gate.
- `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — the free plugin main file. Locate the `admin_enqueue_scripts` registration and its screen check: this is the free-side gate the fonts ride behind.
- `site/web/app/plugins/section-editor-kit-pro/includes/AssetLoader.php` — pro plugin. Locate `public function enqueue()` — here the gate IS in-method (an early return unless the screen mounts a `.sek-editor` container, ~lines 38–49). Add the fonts enqueue AFTER that early return.
- Predecessor handoffs (Glob for the highest iteration number first): `.context/praxis/specs/sek-brand-application/tasks/sba-4-1/handoffs/generator-result-*.md` — the CSS var flattening rules and the maker-approved value set; `.context/praxis/specs/sek-brand-application/tasks/sba-3-1/handoffs/generator-result-1.md` — the strings-store surface your `.tsx` edits must not disturb.

## Current State (verified at task-creation, 2026-07-11)

- `src/styles/tokens.generated.css` exists (89 lines, one `:root` block, light-scheme only, no `@theme` block — that shape is BY DESIGN, a Phase 4 task-creation pin; do not "fix" the generated file) and is imported nowhere. The maker signed off on its values at the Phase 4 gate.
- `src/index.css` is 109 lines. The old `@theme` block spans ~18–54 (HSL values, comment "WP-inspired light palette"); base block at ~56–62 carries the system font stack and `font-size: 13px`; the dark block spans ~64–91; `@custom-variant dark` sits at ~11; the banned `--radius-{xl,2xl,3xl,4xl}` derivations sit at ~50–53.
- **`rounded-(xl|2xl|3xl|4xl)` usages in `src/`: ZERO** (verified). The radius-usage audit is a confirmation sweep, not a hunt — the only radius work is in the `@theme` block itself. The current derived values are `--radius-sm: 0px`, `--radius-md: 2px`, `--radius-lg: 4px` (calc off `--radius: 0.25rem`), which ALREADY land on the brand vocabulary — preserve those rendered values through the token mapping (see pin 4).
- **`dark:` variant strip surface: 20 lines across exactly 12 files** (line-count per file): `src/components/ui/button.tsx` (4), `src/components/ui/tabs.tsx` (3), `src/components/ui/input.tsx` (2), `src/components/ui/switch.tsx` (2), `src/components/fields/TextareaField.tsx` (2), `src/components/ui/checkbox.tsx` (1), `src/components/ui/calendar.tsx` (1), `src/components/ui/toggle.tsx` (1), `src/components/ui/textarea.tsx` (1), `src/components/ui/radio-group.tsx` (1), `src/components/ui/select.tsx` (1), `src/components/ComponentCard.tsx` (1). Some lines carry multiple `dark:` utilities (36 occurrences total). Strip the `dark:` utilities from these class strings; change NOTHING else on those lines. ComponentCard's line is the Inline badge — its light-mode blue classes stay (sba-5-2 retokens them); only its `dark:*` classes go.
- **`src/App.css` exists (606 bytes) and is imported by NOTHING** (verified: `rg -n "App\.css" src/` returns zero hits). It is git-tracked → delete with `git rm src/App.css`.
- Both `AssetLoader.php` files enqueue only manifest CSS/JS today — no font enqueue exists anywhere (research § 5).
- All user-facing strings in the files you touch resolve through `src/strings/*.ts` (sba-3-1). Byte-preserve every store reference; never re-inline a string. The `editorStrings.installProCta` value is guarded verbatim for Phase 7 — do not touch it.

## Deliverables

### 1. `@theme inline` rewrite of `src/index.css`

Import the token layer, then replace the old `@theme` block with an `@theme inline` block that maps shadcn's semantic slots onto `var(--sek-*)` references:

- Add `@import './styles/tokens.generated.css';` to the import stack so the `:root` vars are declared once, ahead of the scope (place it with the existing imports at the top of the file; it carries plain `:root` custom properties, so it needs no layer assignment — but if the build demands one, `layer(base)` is acceptable).
- Rewrite `@theme { ... }` as `@theme inline { ... }`. `@theme inline` is REQUIRED: the utilities are consumed inside the nested `.sek-editor` scope, and plain `@theme` var-references mis-resolve there (research-verified Tailwind 4 behaviour).

**The slot mapping table.** These cells are PINNED (decided at task-creation — do not re-litigate):

| shadcn slot | maps to | resolves to | role |
|---|---|---|---|
| `--color-background` | `var(--sek-color-surface)` | `#F4F0E9` | the cream field |
| `--color-foreground` | `var(--sek-color-on-surface)` | `#1C1C18` | body text |
| `--color-primary` | `var(--sek-color-primary)` | `#486455` | green primary action |
| `--color-primary-foreground` | `var(--sek-color-on-primary)` | `#FFFFFF` | |
| `--color-ring` | `var(--sek-color-secondary)` | `#744D99` | LAVENDER focus/ring — the brand's "secondary" IS the lavender; focus, selection and info moments are its role |
| `--color-destructive` | `var(--sek-color-error)` | `#A7382D` | error red only at consequence |
| `--color-destructive-foreground` | `var(--sek-color-on-error)` | `#FFFFFF` | |
| `--color-border` | `var(--sek-color-outline-variant)` | `#CEC5B6` | warm hairlines |
| `--color-input` | `var(--sek-color-outline-variant)` | `#CEC5B6` | |
| `--color-secondary` | `var(--sek-color-surface-variant)` | `#EBE1D2` | shadcn's "secondary" slot is the SUBTLE NEUTRAL BUTTON role — it is NOT the brand's lavender secondary. Map by role, not by name. |
| `--color-secondary-foreground` | `var(--sek-color-on-surface-variant)` | `#4C463B` | |
| `--color-muted` | `var(--sek-color-surface-variant)` | `#EBE1D2` | |
| `--color-muted-foreground` | `var(--sek-color-outline)` | `#7D7669` | SEMANTIC token (same hex as the nv-50 primitive — reference the semantic name, never the primitive; tier rule) |
| `--color-accent` | `var(--sek-color-surface-variant)` | `#EBE1D2` | hover tint — SEMANTIC token (same hex as the nv-90 primitive; tier rule). Accent and muted sharing a value is fine; the slots keep the roles distinct |
| `--color-accent-foreground` | `var(--sek-color-on-surface)` | `#1C1C18` | |
| `--font-sans` | `var(--sek-font-family-body)` | Manrope | flows into preflight's `--default-font-family` |
| `--font-mono` | `var(--sek-font-family-mono)` | Roboto Mono | technical registers |
| `--radius` | `var(--sek-radius-sm)` | `4px` | base radius unchanged in rendered value |
| `--radius-sm` | `var(--sek-radius-none)` | `0px` | preserves current rendered 0px |
| `--radius-md` | `var(--sek-radius-xs)` | `2px` | preserves current rendered 2px |
| `--radius-lg` | `var(--sek-radius-sm)` | `4px` | preserves current rendered 4px |

These cells are JUDGEMENT cells — resolve them against `system/index.md` and rules.json's `field`/`section-card` entries, and document your choice + rationale in the handoff mapping table:

| shadcn slot | candidates | judgement question |
|---|---|---|
| `--color-card`, `--color-card-foreground` | `var(--sek-color-surface)` (flat, depth via borders) vs `var(--sek-color-surface-variant)` (warm-neutral step) | how section cards read against the cream field — pure white (`#FFFFFF`) is BANNED as a surface; the brand names pure-white surfaces as one of the fights. SEMANTIC candidates only (tier rule) |
| `--color-popover`, `--color-popover-foreground` | usually matches card | overlays must stay legible over the cream field |
| `--color-surface-0/1/2` (nesting depth) | descending ladder across the SEMANTIC surfaces only: `var(--sek-color-surface)` → `var(--sek-color-surface-variant)` (borders/outline carry additional depth) | recursive nesting must stay visually distinguishable; verify in the browser against a nested section. Only two semantic surface steps exist — if three visually distinct backgrounds prove genuinely necessary, do NOT reach for a primitive tone (`--sek-color-neutral-90` etc. — the tier rule bans it and the evaluator sweeps for it); surface the gap in your handoff as a deviation/brand-token escalation instead |

Do NOT emit any `--sek-*` primitive palette slots as Tailwind namespaces — only semantic slots compile to utilities; primitives stay unreachable from application code (rules.json `_global` tier rule).

Delete the `--radius-xl`, `--radius-2xl`, `--radius-3xl`, `--radius-4xl` derivations entirely (zero usages verified). Keep the `@source not` lines, the scope structure, the `.sek-editor * { @apply border-border outline-ring/50; }` rule (the ring remap makes default outlines lavender through it), and the `preview-progress` keyframes byte-identical.

### 2. Fonts

- **PHP (both plugins).** In each `AssetLoader.php`'s `enqueue()` method, alongside the existing bundle enqueue, add a Google Fonts stylesheet enqueue. Both call sites are screen-gated — the free plugin at the hook-registration level (`section-editor-kit.php`), the pro plugin via its in-method early return (see the read-list annotations) — so placing the fonts enqueue next to the bundle enqueue inherits the gate on both sides; fonts must load only where the editor loads, and no new gate should be added. Use the SAME handle in both plugins so WordPress dedupes when both are active: handle `sek-fonts`, src `https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700&family=Roboto+Mono&family=Bitter:wght@500;600&display=swap`, no version (`null`) so WP does not append `?ver=`. Bitter 500/600 rides along for Phase 6's PHP admin titles (this is the single fonts request for all SEK surfaces); it is NOT used inside the React app.
- **CSS.** Replace the hardcoded system font stack in the `.sek-editor` base block with `font-family: var(--sek-font-family-body);` and set `font-size: var(--sek-font-size-sm);` (15px — the brand's editor body size, up from 13px). Verify the preflight's `--theme(--default-font-family, ...)` picks up `--font-sans` from your `@theme inline` mapping; if it does not flow through, set it explicitly rather than restructuring preflight.
- **Layout sanity.** The 13px→15px change reflows the editor. After building, do a quick reasoning pass over density-sensitive surfaces (field rows, the section-card header, modal content). Obvious overflow/clipping fixes are in scope — record each as a deviation. The evaluator's browser pass is the arbiter.

### 3. Dark-mode strip (total removal — `refactors-replace`)

1. Delete the `@custom-variant dark (&:is(.dark *));` declaration.
2. Delete the entire `.sek-editor.dark, .sek-editor:is(.dark *)` block.
3. Strip every `dark:*` utility from the 12 files listed in Current State (20 lines). Remove ONLY the `dark:`-prefixed class tokens; the rest of each class string stays byte-identical.
4. Keep `color-scheme: light` in the base block.

### 4. App.css deletion

`git rm src/App.css` (tracked, verified unreferenced). If the sandbox denies `git rm`, surface it and fall back to `rm` + noting the orchestrator must stage the deletion.

### 5. Cream-field edge in the CSS files

`preflight.css` and `wp-overrides.css` updates are limited to what the theme swap itself requires (e.g. an override if wp-admin styles fight the cream background inside `.sek-editor`). The metabox/config-editor FIELD-EDGE treatment (padding, boundary styling, where cream begins inside the postbox) is sba-5-4's scope — do not do it here.

## What Stays (confirm before deleting anything)

- The three-part scoping system: `@layer` order, `.sek-editor { @tailwind utilities; }` nesting, scoped preflight import, unlayered wp-overrides import — structure unchanged.
- The `preview-progress` keyframes and their reduced-motion variant (index.css tail) — sba-5-3 owns motion.
- The preview iframe interior: nothing under `src/preview/` changes; zero brand assertion inside the iframe (three-arena rule).
- Component-level colour classes (the blue Inline badge light classes, `selection:bg-primary` in input.tsx, slider thumb `bg-white`, GalleryField `bg-black/60`, ColorField chrome) — sba-5-2 owns these. Your only edit to component files is the `dark:` strip.
- Portal capture: `PortalContainerProvider` wiring in `App.tsx` — do not introduce any `container={document.body}` regression.
- `src/strings/*.ts` and every store reference in touched files.
- dnd-kit transitions and props.

## Verification Sweeps (run after implementation; all must be clean)

```bash
cd /data/projects/wp-component-editor/ && rg -n 'dark:' src --glob '*.tsx'; echo "SWEEP_DONE exit=$?"          # expect exit=1
cd /data/projects/wp-component-editor/ && rg -F '@custom-variant' src/index.css; echo "SWEEP_DONE exit=$?"      # expect exit=1
cd /data/projects/wp-component-editor/ && rg -n 'radius-(xl|2xl|3xl|4xl)' src/; echo "SWEEP_DONE exit=$?"       # expect exit=1
cd /data/projects/wp-component-editor/ && rg -n 'hsl\(' src/index.css; echo "SWEEP_DONE exit=$?"                # expect exit=1 (old palette fully gone)
cd /data/projects/wp-component-editor/ && rg -n "App\.css" src/; echo "SWEEP_DONE exit=$?"                      # expect exit=1
cd /data/projects/wp-component-editor/ && rg -F 'tokens.generated.css' src/index.css; echo "SWEEP_DONE exit=$?" # expect exit=0, one hit
cd /data/projects/wp-component-editor/ && rg -F '@theme inline' src/index.css; echo "SWEEP_DONE exit=$?"        # expect exit=0, one hit
cd /data/projects/wp-component-editor/ && rg -F 'sek-fonts' site/web/app/plugins/section-editor-kit/includes/AssetLoader.php site/web/app/plugins/section-editor-kit-pro/includes/AssetLoader.php; echo "SWEEP_DONE exit=$?"  # expect exit=0, both files
```

Include the sweep results in your handoff.

## Lessons to Apply (prescribed; enumerate each by id in your handoff)

- `refactors-replace` — the old theme block, dark machinery, and App.css are REMOVED, not shadowed. No dual palette, no commented-out HSL values "for reference".
- `portal-container-radix` — the retheme reaches portalled overlays only because portals render inside the scope. Preserve the provider wiring; flag any overlay that renders unstyled in your handoff.
- `bundle-rebuild-precondition-for-typescript-regressions` — your changes compile into the dist bundles; any browser observation is meaningless against a stale bundle. Note in your handoff that the evaluator must rebuild both profiles before the browser pass (it will, but say so).
- `live-user-reproductions-belong-to-agent-browser-not-playwright` — the visual gate for this task is agent-browser against the live docker site. Do NOT author or modify any Playwright spec in this task.

## Boundaries

You do not run the validation suite (type-check/lint/test/build are the evaluator's job) — but you SHOULD run `npm run build:premium` once as a smoke check that the CSS compiles (an `@theme inline` syntax error fails fast there; report the result in your handoff).

You do not write progress entries or update task status. You do not run git commands for staging or committing (the single sanctioned exception: `git rm src/App.css` to register the tracked deletion). You do not spawn sub-agents.

In-scope override: if you discover a latent bug in a Boundaries-adjacent file that directly breaks this task's verification target, fix it in scope and record a Deviation (`pre_approved: true, budget_counted: false`), per `test-failures-never-out-of-scope`.

## Output Format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — including, MANDATORY: the final slot-mapping table (every shadcn slot → `--sek-*` var → resolved hex → role rationale, judgement cells marked as such). This table is a stability contract: sba-5-2 and sba-6-1 build on it verbatim, and the phase review audits against it.
2. **Files changed** — paths with brief descriptions.
3. **Deviations** — any judgement-cell choice that departed from the candidates above, any layout fixes from the 15px pass, anything else.
4. **Lessons applied** — enumerate each prescribed lesson by id (verbatim from the task's `lessons` array) with the concrete edit or verification that fired it.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction, not what you implemented.
