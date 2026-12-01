# Human Decision: Phase 2 Review

**Decision**: REQUEST_CHANGES

## Findings to Address

- **M3**: Fix the popover `<img>` initializing with `src=""` — causes a request to the current page URL. Use a transparent pixel data URI or omit src until first hover.
- **L1**: The popover `id="image-preview-popover"` must be unique per editor instance to support multiple editors on one page. Use `useId()` or similar.
- **L4**: Remove the unused `eslint-disable` directives in `usePreview.ts`.

## Findings — No Action

- **M1**: Accept `popover="hint"` with graceful degradation (moving to auto)
- **M2**: No action needed
