# Research: motion customisation surfaces (dnd-kit, Radix/shadcn, tw-animate-css)

Produced during `sek-brand-application` spec creation (2026-07-09) by a web+codebase research agent. Installed versions verified against node_modules source.

Brand vocabulary: ease-out only — workhorse [0.3,0.15,0.18,1], mid [0.33,1,0.68,1], expo [0.16,1,0.3,1]; durations 250/400/1000/1500ms; staggers 25-150ms. Policy (decided): like-for-like substitution PLUS the approved global eviction of ease-in-out defaults; dnd-kit untouched; reduced-motion collapses durations to 1ms with events preserved.

## dnd-kit (installed: core 6.3.x, sortable 10.x)

- `useSortable({ transition })` accepts `{ duration(ms), easing(css) }` or null. Installed default: `{ duration: 200, easing: 'ease' }` on `transform` (docs claiming 250ms are stale; source wins). Same transition drives the sibling sort-shift while dragging — interaction-critical, NOT cosmetic.
- `DragOverlay dropAnimation`: default `{ duration: 250, easing: 'ease', … }`; the app passes `dropAnimation={null}` everywhere (ComponentList.tsx:219, TransferList.tsx:577) — nothing to retune.
- App usage: ComponentCard.tsx:81, TransferList.tsx:61, ui/multi-select.tsx:39 — all default transitions, applied as INLINE styles (invisible to CSS class overrides; reduced-motion needs the !important block).
- VERDICT: leave dnd-kit entirely alone.

## shadcn/Radix animation stack (this project)

Tailwind 4.1.18 + **tw-animate-css 1.4.0** (no tailwindcss-animate). `shadcn/tailwind.css` contributes only duplicate accordion keyframes + data-state variants; tw-animate-css's `--animate-*` definitions are authoritative.

- `data-[state]:animate-in/out` (popover.tsx:33, select.tsx:65, dialog.tsx:43+65) resolve to `--animate-in: enter var(--tw-animation-duration, var(--tw-duration, .15s)) var(--tw-ease, ease)` (and exit for out). Retune globally by redefining `--animate-in/out` in @theme, or per-element with `duration-*`/`ease-*` utilities (they set --tw-duration/--tw-ease which the shorthands consume; dialog already passes duration-200).
- Accordion (section cards): `animate-accordion-down/up` = `accordion-down var(--tw-duration, .2s) var(--tw-ease, ease-out)` — genuine ease-out at 200ms → PRIMARY like-for-like swap target (brand workhorse @ 250ms). Keyframes animate height 0 ↔ var(--radix-accordion-content-height). ComponentCard renders AccordionItem/Trigger directly but Content goes through ui/accordion.tsx, so a class-level swap covers section cards. Chevron rotate (transition-transform duration-200) pairs with the swap for coherence.
- Tailwind transition utilities default: `--default-transition-duration: 150ms`, `--default-transition-timing-function: cubic-bezier(0.4,0,0.2,1)` (ease-in-out family) — DECIDED: swap the default timing function to brand workhorse via @theme (global; covers ~35 transition-* sites).

## Gotchas (load-bearing)

- Radix Presence ties unmount to `animationend`: NEVER remove exit animations or set 0s — collapse to 1ms so the event fires (accordion-up, dialog/popover/select animate-out).
- Reduced motion: tw-animate-css ships NO reduced-motion handling. Global block scoped to the mount class:

```css
@media (prefers-reduced-motion: reduce) {
  .sek-editor *, .sek-editor *::before, .sek-editor *::after {
    animation-duration: 1ms !important;
    transition-duration: 1ms !important;
    animation-delay: 0ms !important;
    transition-delay: 0ms !important;
  }
}
```

  Do NOT clamp animation-iteration-count — it kills animate-spin loaders (AddressField, LocationField, OEmbedField, search-combobox) and animate-pulse skeletons; handle loops by keyframe swap (the preview-progress precedent at index.css:97) or exemption. dnd-kit inline transitions need this !important block (or a prefersReducedMotion ? null transition arg).
- PreviewPanel.tsx:158 `preview-progress 1s ease-in-out infinite` — ease-in-out is banned; retune to an ease-out curve (has its own reduced-motion keyframes already).

## Stagger (arrival moments)

No stagger exists today; no library warranted. Pattern: one enter keyframe + per-item inline delay, capped:

```tsx
style={{ animationDelay: `${Math.min(index, 8) * 25}ms` }}
className="animate-in fade-in-0 slide-in-from-bottom-1 fill-mode-backwards"
```

`fill-mode-backwards` is load-bearing (items hold the from-state during their delay instead of flashing). Apply on mount/arrival only (reconciliation surfaces, section-list first render), never on re-render. Under the reduced-motion block, delays zero and durations collapse — events preserved.

## Classification table (current animated surfaces)

| Source | Current | Ease-out family? | Decision |
|---|---|---|---|
| ui/accordion.tsx:56 (section cards) | 200ms ease-out | Yes | SWAP → workhorse, 250ms (primary target) |
| popover:33, select:65, dialog:43/65 | 150ms (dialog 200ms) generic `ease` | Borderline | Swap via --animate-in/out retune (defensible) |
| useSortable sites (ComponentCard:81, TransferList:61, multi-select:39) | 200ms ease | Borderline | LEAVE (interaction-critical drag feel) |
| DragOverlay (ComponentList:219, TransferList:577) | dropAnimation={null} | n/a | Nothing to do |
| ~35 transition-* sites + chevrons | 150-200ms cubic-bezier(0.4,0,0.2,1) | No (ease-in-out) | SWAP globally via --default-transition-timing-function (approved) |
| PreviewPanel:158 | 1s ease-in-out infinite | No | Retune curve to ease-out |
| skeleton pulse, spinners | cubic-bezier(0.4,0,0.6,1) / linear | No | Leave; exempt from reduced-motion iteration clamps |
| sonner toasts | library-internal | — | Leave library alone |
