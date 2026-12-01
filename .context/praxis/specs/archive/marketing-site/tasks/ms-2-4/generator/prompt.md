# Generator: ms-2-4 — Shared accessible dialog lightbox

You are a generator implementing task ms-2-4 of the `marketing-site` spec (Phase 2, component lift + hardening). You build ONE shared, accessible screenshot lightbox as a reusable component, using the native `<dialog>` element. It replaces the two CSS checkbox-hack "lightbox" mechanisms the playground design used (in the home hero and in `ProductShowcase`/`LivePreview`).

Working directory: `/data/projects/wp-component-editor/`. All paths relative to that root unless absolute.

Unlike the sibling Phase-2 tasks, this is a **from-scratch component build**, not a lift. You are authoring a new production component; you have latitude in the internal implementation as long as it meets the accessibility contract below. Record any meaningful design divergence from this brief in the deviation section of your handoff.

## Mode-B self-contained astro brief

Empty `context[]` by design (see `generator/general.md` § "Mode-B"). Read the live files in the runtime-read list at session start; the live trees are authoritative. Re-locate by structural marker, not line number.

## Predecessor Output (read live before editing)

Depends on ms-2-1 (elements). This task creates a standalone `Lightbox` component; it does not yet wire the lightbox into the media sections — that is ms-2-5, which will runtime-read THIS task's handoff for the trigger contract. So the trigger contract you define here (the exact `data-*` attributes and markup a caller uses to open the lightbox) is a downstream API: make it explicit and document it in your handoff.

Phase-1/Phase-2 surface:
- `marketing-site/src/layouts/BaseLayout.astro` — `global.css` is imported site-wide; the lightbox's styles should ride the same token system (`--sek-*` custom properties) available globally.
- ms-2-1's elements (`Button`, `Icon`) may be useful for the close control; confirm their API from `.context/praxis/specs/marketing-site/tasks/ms-2-1/handoffs/generator-result-*.md` if you compose them.

## Read first (runtime-read list — read the live files)

- `docs-site/src/lib/lightbox/lightbox.client.js` — the accessible-lightbox structural REFERENCE (dependency-free IIFE: delegated document clicks, a dynamically-created `role="dialog"` `aria-modal` overlay, Escape-to-close, and focus restore to the triggering element via a temporary `tabindex="-1"` cleaned up on the trigger's next blur). Read it for the a11y mechanics — but note your implementation differs: you build a native `<dialog>` component with real `<button>` triggers, not a JS-injected overlay bound to `.sl-markdown-content img`.
- `docs-site/src/lib/lightbox/integration.mjs` — the docs-site injection pattern, for comparison only (you are NOT using an Astro integration `injectScript`; you are shipping a component + its own `<script>`).
- `playground/src/components/sections/ProductShowcase.astro` and `playground/src/components/sections/LivePreview.astro` — read to see the checkbox-hack "lightbox" this replaces and what the media sections need from a lightbox (the images/screenshots they enlarge). You do NOT edit these here (ms-2-5 wires them); read them only to design a trigger contract that fits.
- `.context/praxis/research/marketing-site-research.md` — §7 (the native `<dialog>.showModal()` lightbox pattern).

## Deliverables

`marketing-site/src/components/Lightbox.astro` (plus its co-located vanilla `<script>`), meeting this accessibility contract:

1. **Native `<dialog>` core.** Use a real `<dialog>` element opened with `.showModal()`. `.showModal()` gives you, for free and correctly: the top-layer modal render, the focus trap (Tab cycles within the dialog), Escape-to-close, and the `::backdrop` pseudo-element. Do not re-implement these by hand when the native element provides them.

2. **Real `<button>` triggers, delegated open.** Callers open the lightbox by activating a real `<button>` (keyboard-operable, labelled) that carries the image data — define an explicit trigger contract using `data-*` attributes (e.g. `data-lightbox-full="<full-size src>"` and `data-lightbox-alt="<alt text>"`; choose clear names). The component's `<script>` listens (delegated) for activation of any element carrying the trigger attribute, reads the data, populates the dialog's `<img>`, and calls `showModal()`. Document the exact attribute names in your handoff — ms-2-5 depends on them.

3. **Backdrop-click closes.** Clicking the `::backdrop` (outside the dialog content) closes the dialog. (Native `<dialog>` does not close on backdrop click by default — wire a small handler that detects a click on the dialog element itself vs its inner content, or a `light-dismiss` equivalent.)

4. **Focus restore.** On close, focus returns to the trigger `<button>` that opened the lightbox. Track the active trigger and restore focus to it on the dialog's `close` event.

5. **Alt text / labelling.** The enlarged `<img>` carries the alt text from the trigger; the dialog has an accessible name (e.g. `aria-label` or a labelled close button) and a visible, keyboard-operable close control.

6. **Reduced motion.** Any open/close animation is gated behind `prefers-reduced-motion` — motion-sensitive users get an instant open/close.

7. **Styling rides the global tokens.** Use the `--sek-*` custom properties from `global.css`; no cross-tree import, no framework, no `client:*` island — a component with a plain `<script>`.

## Boundaries

- Do NOT wire the lightbox into `ProductShowcase`/`LivePreview` or the home hero — that is ms-2-5 / Phase 3. This task ships the component + a defined trigger contract only.
- Do NOT use a UI framework, `client:*` island, or jQuery.
- Do NOT re-implement focus-trap/Escape/backdrop by hand where native `<dialog>.showModal()` already provides them.
- Do NOT carry `determinism.css` or the static-subset fence.

## Verify

```
cd marketing-site && npm run type-check
cd marketing-site && npm run build
cd marketing-site && npm run preview   # serve dist/ for the browser road-test
```

`type-check` + `build` green (`test-failures-never-out-of-scope`, weight 5). Because `browser` is in validations, road-test against `npm run preview` of the built `dist/` (not the source). Since no page mounts the lightbox yet, mount it on a throwaway/temporary probe page (or the placeholder index) SOLELY to exercise the component in the browser, then revert that probe wiring before finishing so you ship only the component — note this in your handoff. Drive with `agent-browser` at viewport 1280×900:
- Activate a trigger `<button>` → dialog opens, focus moves into the dialog.
- Tab cycles within the dialog (focus trap).
- Escape closes; backdrop-click closes; the close control closes.
- On every close path, focus returns to the trigger button.
- Reduced motion: `set media reduced-motion` FIRST, then confirm no animated open/close.

Screenshots use ABSOLUTE paths. Stop any backgrounded preview server and confirm via port-probe (curl → refused), not `pgrep`.

## Output

Return the generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): implementation, files changed (absolute paths), **the explicit trigger contract (attribute names + expected markup) prominently, since ms-2-5 consumes it**, the browser road-test evidence, deviations (record any design divergence from this brief — e.g. a different backdrop-dismiss approach or trigger-attribute scheme — with rationale; "None." only if you followed the brief exactly), lessons applied. Then write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`, listing the docs-site reference + playground sources you read under `predecessor_reads`.
