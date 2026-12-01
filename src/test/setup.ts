import { enablePatches } from 'immer'
import '@testing-library/jest-dom'

enablePatches()

// Radix UI primitives (e.g. Slider) use ResizeObserver which is not available in JSDOM
globalThis.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// Radix UI Select uses pointer capture APIs not available in JSDOM. Guarded
// by `typeof Element !== 'undefined'` because this setup file runs for every
// Vitest test file regardless of that file's own `// @vitest-environment`
// override (setupFiles is project-wide, not per-environment) — a test file
// that opts into the `node` environment (e.g. scripts/design-floor.test.ts,
// which needs no ambient `window` so the borrowed detector engine's
// browser/static feature-detection takes the static-engine branch) has no
// global `Element` at all, and an unguarded reference here would throw
// `ReferenceError: Element is not defined` before that file's own tests run.
if (typeof Element !== 'undefined') {
  if (!Element.prototype.hasPointerCapture) {
    Element.prototype.hasPointerCapture = () => false
  }
  if (!Element.prototype.setPointerCapture) {
    Element.prototype.setPointerCapture = () => {}
  }
  if (!Element.prototype.releasePointerCapture) {
    Element.prototype.releasePointerCapture = () => {}
  }
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {}
  }
}

// jsdom does not include crypto.randomUUID; provide a minimal polyfill so
// components using it under test do not throw.
if (typeof globalThis.crypto === 'undefined') {
  globalThis.crypto = {} as Crypto
}
if (typeof globalThis.crypto.randomUUID !== 'function') {
  globalThis.crypto.randomUUID = (() => {
    // Minimal UUID v4-shaped generator. Production code uses the browser's real
    // implementation; this exists solely so jsdom-hosted tests can render
    // the AutoUuidField without crashing.
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0
      const v = c === 'x' ? r : (r & 0x3) | 0x8
      return v.toString(16)
    }) as `${string}-${string}-${string}-${string}-${string}`
  }) as Crypto['randomUUID']
}
