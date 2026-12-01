# Detector API — distilled contract for the flatten-and-invoke wrapper

This file distils the public surface of the borrowed "Impeccable" detector engine at
`/home/tom/projects/frontend-ai-examples/impeccable/` so you do not have to page ~1000 lines of
`cli/engine/design-system.mjs` to wire the wrapper. It was verified against the engine source at
task-creation time. **The live engine files are authoritative** — if anything here disagrees with
the actual module when you read it, trust the module and note the drift in your handoff. Read the
engine's `cli/engine/detect-antipatterns.mjs`, `cli/engine/engines/static-html/detect-html.mjs`, and
`cli/engine/design-system.mjs` at runtime before finalising the invocation.

## The entry point takes a FILE PATH, not an HTML string

The engine's main export is `detectHtml`, re-exported from `cli/engine/detect-antipatterns.mjs`
(package.json `"main"` and `exports["."]` both point there). Its real signature is:

```js
async function detectHtml(filePath, options = {})   // engines/static-html/detect-html.mjs
```

It reads the file itself (`fs.readFileSync(filePath, 'utf-8')`) — it does **not** accept an HTML
string. So the wrapper MUST write the flattened DOM to a real file (a temp file is fine) and pass
that file's path. `detectHtml` is `async` — `await` it.

(There is a string-taking `detectText(html, filePath, options)` in `engines/regex/detect-text.mjs`,
but that is the **regex fallback engine**, NOT the DOM/computed-style engine. Do not wire the wrapper
to `detectText` — it is the degraded 2-rule-class path.)

## The design system is passed EXPLICITLY — never rely on the walk-up resolver

`detectHtml` consumes an already-normalized design-system object passed as `options.designSystem`;
it performs no discovery of its own:

```js
if (options?.designSystem) {
  checkSourceDesignSystem(html, filePath, { designSystem: options.designSystem });
  collectStaticDesignSystemFindings(document, window, filePath, options.designSystem);
}
```

The engine also ships a walk-up resolver (`loadDesignSystemForTarget` / `resolveDesignMdPath` /
`findDesignRoot`), which the CLI uses. **Do not rely on it.** It only recognises the filenames
`['DESIGN.md','Design.md','design.md']` (plus fallback dirs `.agents/context` / `docs`) and walks up
to a `.git` / `package.json` / `.impeccable` root — so it will **never discover a file named
`design-contract.md`**. If the wrapper wrote the flattened DOM into the repo and let the resolver
run, it would either find nothing or resolve the wrong file.

**The wrapper's job is therefore to build the design-system object itself and inject it:**

1. Read the Phase-1 contract at `.context/frontend/subjects/wp-component-editor/design-contract.md`.
2. Import the two helpers **from the pinned package root** (`impeccable`), NOT from a deep subpath:

   ```js
   import { normalizeDesignSystem, parseDesignFrontmatter } from 'impeccable';
   ```

   `parseDesignFrontmatter(mdText)` → the raw frontmatter object;
   `normalizeDesignSystem({ frontmatter, sourcePath })` → the normalized design-system object with the
   `allowedColorKeys` / `allowedFontSizes` / `allowedRadii` allow-lists the checks consult.

   > **Exports-map restriction (corrected against `impeccable@3.5.0`, the pinned version).** The
   > published package's `exports` map exposes **only** `"."` and `"./browser"`. A deep import of
   > `'<detector>/cli/engine/design-system.mjs'` therefore throws
   > `ERR_PACKAGE_PATH_NOT_EXPORTED` — that path is NOT importable from the pinned npm package. Both
   > helpers must be imported from the package root. At the root, `detect-antipatterns.mjs`
   > re-exports the parser under the **alias `parseDesignFrontmatter`**
   > (`export { parseFrontmatter as parseDesignFrontmatter, normalizeDesignSystem, ... } from './design-system.mjs'`),
   > so the root-level import name is `parseDesignFrontmatter`, not `parseFrontmatter`;
   > `normalizeDesignSystem` is a root export under its own name. This is the shape the live wrapper
   > uses — see `scripts/design-floor.mjs`'s import line
   > (`import { detectHtml, normalizeDesignSystem, parseDesignFrontmatter } from 'impeccable';`) — so
   > a future detector-wrapper task (e.g. qfb-4-1) can copy it directly rather than re-deriving the
   > `ERR_PACKAGE_PATH_NOT_EXPORTED` failure from scratch.
3. Pass it as `options.designSystem` to `detectHtml(flattenedTempPath, { designSystem })`.

Confirm the exact `normalizeDesignSystem` parameter shape against the live module when you wire it
(the qfb-1-1 evaluator already round-tripped the parser + `normalizeDesignSystem` against
this same contract — its Phase T4 evidence in `../qfb-1-1/handoffs/evaluator-result-1.md` is a
working reference for the call shape).

## Why the flatten step is mandatory (the A1 premise)

The static-html source scanner treats any value containing `var(` as allowed and reads only inline
`style="…"` / `<style>` text via line regexes — it resolves no cascade. Concretely,
`isAllowedColorRaw` returns `true` on any `var(` value; `isAllowedRadiusRaw` skips `var(`/`%`;
`addRoundedToken` / `primaryFont` bail on `var(`. The DOM path `collectStaticDesignSystemFindings`
reads `window.getComputedStyle(el)`, but that `window` is the engine's own lightweight static CSS
cascade (`buildStaticStyleMap` / `buildStaticWindow` in `css-cascade.mjs`), not a real browser — so
class-driven and `var(--sek-*)` values are not reliably resolved.

Our playground variants render through external `playground.css` + brand-mapped Tailwind utility
classes + `var(--sek-*)`, so a scan of the raw authored file sees almost nothing. The wrapper must
pre-flatten **real** computed styles into inline `style=""` attributes (fully resolved, no `var()`,
no external classes) before handing the file to `detectHtml`, or the fundamentals checks under-fire.
This is the spec's riskiest assumption (A1) — prove it with the known-bad fixture test.

## Finding object shape (emit faithfully — do not over-promise)

`detectHtml` returns an array of finding objects built by `finding(id, filePath, snippet, line)`:

```js
{ antipattern, name, description, severity, category, file, line, snippet, advisory? }
```

- `severity` is a string (`'warning'` etc.); `category` may be `null`.
- `advisory: true` appears only when the registry marks the rule advisory (the 3 advisory
  design-system-drift rules). The exit code convention is the **non-advisory** failure count.
- **`line` is always `0` for static-html findings** (they carry no line number; the engine notes
  this at `detect-html.mjs` ~line 258). Do NOT shape the wrapper's output to promise a real line
  number for these findings — surface `line` as the engine gives it (0), and lean on `snippet` +
  `name` for human legibility.
- Design-system-drift findings additionally carry an `ignoreValue` field.

The plan's shorthand `{antipattern, name, severity, category, line, snippet}` is correct but
incomplete — `description` and `file` are also present. Emit the fields the engine actually returns
rather than a hardcoded subset, so the gate surfaces the detector's real output to the human.

## Pinning facts

- The engine's `package.json`: `"type": "module"`, `"main": "./cli/engine/detect-antipatterns.mjs"`.
- Runtime `dependencies`: `css-select ^7.0.0`, `css-tree ^3.2.1`, `domutils ^4.0.2`,
  `fflate ^0.8.3`, `htmlparser2 ^12.0.0`, `marked ^18.0.5`. `optionalDependencies`:
  `puppeteer ^25.1.0` — **NOT needed** (file-based scanning only; do not install it).
- Node engine: `">=22.18.0"`.
- **The checkout at `/home/tom/projects/frontend-ai-examples/impeccable/` has NO `node_modules`**
  (verified at task creation). Invoking the engine from there directly would fail to import its
  deps and (per the detector's own degradation path) fall back to the 2-rule regex subset. You MUST
  pin it so the deps are installed — either `npm i` the published `impeccable` package at a pinned
  version, or vendor `cli/` into the repo and run `npm install` for its deps. Whichever you choose,
  your test must assert a full-engine finding fires (see the generator prompt).

## agent-browser `eval` form for the flatten step

There is **no** built-in "inline computed styles" / "dump rendered DOM" agent-browser subcommand —
the flatten step is hand-authored JS run through `eval`. The JSON-returning form is a single IIFE
whose last statement returns `JSON.stringify(...)`:

```bash
agent-browser eval "(() => { /* … */ return JSON.stringify(result); })()"
```

The flatten JS walks `document.querySelectorAll('*')`, reads `getComputedStyle(el)` for the
declarations the detector cares about (at minimum `color`, `background-color`, `font-size`,
`font-family`, `border-radius`, `padding`, plus the box/shadow properties the fundamentals rules
read), writes the resolved values back onto each element's inline `style`, and returns
`document.documentElement.outerHTML` via `JSON.stringify`. See
`.claude/skills/agent-browser/SKILL.md` (the `eval` examples around lines 100–125) for the exact
shell-quoting form, and the project's agent-browser memory notes (scoped snapshots, absolute
screenshot paths) if you capture anything.
