# Generator — ds-9.5-8: Source-path & build-internal scrub

You are a generator scrubbing internal-implementation exposition out of the reference /
dev-track / schema-evolution pages, reframing it as reader-facing behaviour, while
carefully PRESERVING the genuine public API surface. The docs currently cite the
plugin's internal source layout (`src/…`, `scripts/…`, `main.tsx`, `cli/…`, the repo
`README`) and carry docs-about-the-docs-build notes ("never hand-edit `_generated/…`")
that belong to contributors, not to a reader learning to USE SEK.

Working directory: `/data/projects/wp-component-editor/`.

## Target pages

- `docs-site/src/content/docs/defining-sections/config-and-yaml.mdx`
- `docs-site/src/content/docs/defining-sections/sek-yml.mdx`
- `docs-site/src/content/docs/defining-sections/field-types.mdx`
- `docs-site/src/content/docs/reference/configuration.mdx`
- `docs-site/src/content/docs/reference/field-types-catalogue.mdx`
- `docs-site/src/content/docs/reference/json-schema.mdx`
- `docs-site/src/content/docs/reference/rest-endpoints.mdx`
- every page under `docs-site/src/content/docs/schema-evolution/`

## The completeness contract (load-bearing)

Apply `enumerate-then-reconcile-for-completeness-contracts` (weight 3). Do NOT sweep by
narrowing heuristics. Instead:

1. **Enumerate** every internal-implementation citation across the target pages
   inventory-independently:
   ```bash
   rg -n 'src/|scripts/|main\.tsx|\bcli/|README|site/web/app|never hand-edit|verified live' <target pages>
   ```
   plus a read of each page for prose that names internal file layout, build scripts, or
   docs-build internals.
2. **Reconcile** every hit to exactly one disposition in a handoff table
   (`page:line | token | disposition | reason`):
   - **reframe-as-behaviour** — an internal file/path citation (`src/lib/...`,
     `scripts/generate-schema.js`, `main.tsx`, `cli/...`, `README §...`) becomes a
     description of what SEK *does* for the reader, with the internal path removed. E.g.
     "reconciliation happens once, synchronously, in `main.tsx` before…" → "reconciliation
     happens once, synchronously, when the editor loads, before…". Keep the true
     behaviour; drop the internal coordinate.
   - **drop** — the docs-self-edit prose notes ("never hand-edit a file under
     `_generated/`", "generated from `docs-site/src/lib/field-reference/_generated/`")
     are about the docs build, not about using SEK — remove the note (not the mechanism).
   - **fix-path** — repo example paths `site/web/app/themes/…` → `wp-content/themes/…`
     (the adopter-standard layout, matching ds-9.5-2).
   - **remove** — the "verified live values" showcase-theme table (locate it; it is
     provenance residue that reads as documentation, not reader-useful reference).
   - **PRESERVE** — see the preserve set below. A preserved token still gets a row so the
     reconciliation is complete.

   A token present in the enumeration but absent from the table is an unfinished
   deliverable.

## PRESERVE — do not scrub these

- **Genuine public API surface**: REST routes and paths (`/sek/v1/…`, `/wp-json/…`),
  `.sek.yml` keys (`sections`, `postTypes`, and the rest), hook/filter names
  (`sek/render_mode`, `sek_text_value`, `apply_filters`/`add_filter` names an adopter
  wires against), and the global helper functions `sek_text()`, `sek_image()`, `icon()`.
  These are the contract an adopter codes against — they are behaviour, not internal
  layout, and they stay.
- **The load-bearing `_generated` imports.** In `field-types-catalogue.mdx` and
  `field-types.mdx`, the `import XOptions from '../../../lib/field-reference/_generated/
  <type>.mdx';` lines and their `<XOptions />` render sites are the include MECHANISM
  that makes the generated tables appear — they are NOT the docs-self-edit prose notes.
  PRESERVE every import and render site untouched; removing one breaks the build. Only
  the *prose* notes about `_generated` (the "never hand-edit" / "generated from …"
  sentences) are dropped.

The distinction is the crux of this task: drop the `_generated` PROSE notes, preserve
the `_generated` IMPORT lines. When you scrub, target prose, never the `import`/JSX
lines.

## Reframe discipline (truthfulness pin)

Reframing must keep every true, reader-relevant fact and only remove the internal
coordinate. The config-as-source-of-truth thesis (schemas are generated, regenerate
rather than hand-edit the artefact) is a genuine reader concept — keep the concept, drop
the internal script names. For `reference/json-schema.mdx` especially: the reader should
still learn that the JSON Schemas are generated from the plugin's types and are the
validation source (and should be regenerated, not hand-edited) — reframe the internal
`scripts/generate-schema.js` / `src/types/index.ts` / `post-process-schema.js` chain
into that behavioural statement rather than deleting the page's substance.

## docs-build

```bash
cd docs-site && npm run build
```

(Run `npm install` inside `docs-site` first if absent.) The build must be green — if you
accidentally remove a `_generated` import the build fails here, which is the backstop for
the preserve-the-imports rule. Per `test-failures-never-out-of-scope`, never hand a red
build forward.

## Residue self-check

After editing, sweep the target pages' PROSE for the scrubbed tokens and confirm they
are gone — but the sweep must NOT flag the preserved `_generated` import lines. Sweep
with a pattern that targets the internal-path prose, and separately confirm the imports
survive:

```bash
# scrubbed internal citations should be gone from these pages (import lines excluded).
# The cli/(bin|commands|lib) form matches source-path citations but NOT the legitimate
# CLI-page route cross-links (/defining-sections/cli/, /reference/cli/), which are preserved:
rg -n 'src/lib|src/types|scripts/|main\.tsx|cli/(bin|commands|lib)|README|site/web/app|never hand-edit|verified live' <target pages> | rg -v "_generated/.*\.mdx';"; echo "SWEEP_DONE exit=$?"
# the load-bearing imports must still be present:
rg -c "_generated/.*\.mdx'" docs-site/src/content/docs/reference/field-types-catalogue.mdx docs-site/src/content/docs/defining-sections/field-types.mdx
```

This must-be-zero sweep uses the same token set as the evaluator's Phase 2 anti-grep
(they are kept aligned); the CLI route cross-links are legitimate public links and are
deliberately excluded by the targeted `cli/(bin|commands|lib)` form.

The first sweep should be empty (any hit is residue to reframe/drop); the second must
show the imports still present. Record both outputs in your handoff.

## Boundaries

- Edit ONLY the target pages listed above. The CLI pages (ds-9.5-1), getting-started
  (ds-9.5-2), and core-concepts pages are out of scope — if you notice an internal-path
  leak there, record a `COORDINATION-NOTE`-worthy observation in your handoff for the
  owning task, do not fix it here.
- Preserve every public-API mention and every `_generated` import/render site.
- Do NOT spawn sub-agents. Do NOT run `git add`/`git commit`.

## Output

Write your implementation summary to `handoffs/generator-result.md` per
`.context/praxis/templates/handoff/generator-result.md`, including the full enumerate-
then-reconcile table (`page:line | token | disposition | reason`) and both residue-sweep
outputs. Record reframing that corrected an internal-exposition assumption as a deviation
(`pre_approved: true`, `budget_counted: false`). After the work, write a process
reflection to `handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
