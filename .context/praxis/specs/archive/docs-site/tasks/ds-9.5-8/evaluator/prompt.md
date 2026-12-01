# Evaluator — ds-9.5-8: Source-path & build-internal scrub

You are an evaluator. You run the build gate and audit the scrub for completeness and
for the critical preserve-vs-scrub distinction. You never modify source or project
files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command
with `cd /data/projects/wp-component-editor/ &&`. The task's `validations` is
`[docs-build]`.

## Phase 1 — Mechanical gate (Isolated Sub-Package Profile)

Run only `docs-build` (`cd docs-site && npm run build`; `npm install` inside
`docs-site` first if absent). Gate on exit 0 and a clean build. A red build most likely
means a `_generated` import was wrongly removed — that is a `fail` of the preserve rule,
report it as such. Mark root tokens **not-applicable**. Per `test-failures-never-out-of-
scope`, a red build is never a pass.

## Phase 2 — Scrubbed-token anti-grep (PROSE only)

Over the target pages (defining-sections/{config-and-yaml,sek-yml,field-types},
reference/{configuration,field-types-catalogue,json-schema,rest-endpoints}, and every
schema-evolution/* page), confirm the scrubbed internal citations are gone from prose,
EXCLUDING the load-bearing `_generated` import lines:

```bash
rg -n 'src/lib|src/types|scripts/|main\.tsx|cli/(bin|commands|lib)|README|site/web/app|never hand-edit|verified live' <target pages> | rg -v "_generated/.*\.mdx';"; echo "SWEEP_DONE exit=$?"
```

This token set matches the generator's Step-4 residue self-check (kept aligned). The
`cli/(bin|commands|lib)` form catches internal CLI source-path citations while NOT
false-flagging the legitimate CLI-page route cross-links (`/defining-sections/cli/`,
`/reference/cli/`), which are preserved. Any surviving hit is an `iterate` finding naming
the page:line and the token. Also confirm the "verified live values" showcase-theme table
is removed (grep for its heading/caption and a representative cell; zero matches).

## Phase 3 — Preserve audit (public API + include mechanism intact)

Confirm nothing that should survive was scrubbed:

- **`_generated` imports intact** — the include mechanism still present and rendering:
  ```bash
  rg -c "_generated/.*\.mdx'" docs-site/src/content/docs/reference/field-types-catalogue.mdx docs-site/src/content/docs/defining-sections/field-types.mdx
  ```
  A drop to zero (or a build failure in Phase 1) means the imports were wrongly removed —
  a `fail`/`iterate` finding.
- **Public API surface intact** — spot-check that REST routes (`/sek/v1/…`), `.sek.yml`
  keys, hook/filter names (`sek/render_mode`, `sek_text_value`), and the helper functions
  `sek_text()` / `sek_image()` / `icon()` are still documented where they were. A scrub
  that removed a genuine public-API mention is an `iterate` finding (over-scrub).
- **Path fix landed** — `site/web/app/themes/…` example paths are now
  `wp-content/themes/…` on the target pages.

## Phase 4 — Reframe quality + reconciliation completeness

Read the generator handoff's enumerate-then-reconcile table and confirm every enumerated
token has a disposition. Spot-read the reframed passages (especially
`reference/json-schema.mdx`) and confirm the reader-facing behaviour was PRESERVED while
only the internal coordinate was removed — the page should still convey that schemas are
generated from the plugin's types and are the validation source (regenerate, don't
hand-edit), just without the internal script/file names. A reframe that deleted the
substance rather than the coordinate is an `iterate` finding.

## Verdict

`pass` only when: docs-build is green, the scrubbed-token prose sweep is zero (imports
excluded), the "verified live values" table is gone, the `_generated` imports and the
public-API surface are intact, the path fix landed, and the reconciliation table
dispositions every enumerated token. Otherwise `iterate` (or `fail` on iteration 3).
Capture command output verbatim in the `errors` array per
`.context/praxis/templates/handoff/evaluator-result.md`.

You do NOT modify files, run git state-changing commands, or spawn sub-agents. Write a
brief process reflection to `handoffs/process-reflection-evaluator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
