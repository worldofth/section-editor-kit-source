# Evaluator — ds-10-2: Make per-post-type opt-in explicit in the docs

You are an evaluator. You run the docs build gate and audit the opt-in prose for
completeness and truthfulness against ds-10-1's shipped gate. You never modify source or
project files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with
`cd /data/projects/wp-component-editor/ &&`. The task's `validations` is `[docs-build]`.
Grep is aliased to `rp` in this shell — use the Grep tool or call `rg` directly; wrap
patterns containing `{ } [ ]` in single quotes.

## Phase 1 — Mechanical gate (Isolated Sub-Package Profile)

Run only `docs-build` (`cd docs-site && npm run build`; `npm install` inside `docs-site`
first if absent). Gate on exit 0 and a clean build (Starlight fails the build on a dangling
internal link, so a reframed cross-link that broke shows here). Mark root TypeScript tokens
**not-applicable**. Per `test-failures-never-out-of-scope`, a red build is never a pass.

## Phase 2 — Completeness + reconciliation audit (enumerate-then-reconcile)

Read the generator handoff's reconcile table. Independently re-run the inventory-independent
sweep and confirm every relevant hit is dispositioned:

```bash
rg -n 'block editor|Gutenberg|replaces the (default |block )?editor|takes over|\.sek\.yml|config/post-types|main\.yaml|opt-in|opts in|configured post type' docs-site/src/content/docs/
```

- Confirm no page that describes the editor takeover still implies an unconditional/always-on
  takeover. Specifically re-read `getting-started/install.mdx` around the former blanket line
  (~:49-51) and confirm it now qualifies the takeover as happening for a configured post type.
- Confirm `defining-sections/sek-yml.mdx` (~:25) and `reference/sek-yml.mdx` (~:20) no longer
  read as "there is no per-post-type opt-in at all" — the two levels (theme opt-in via
  `.sek.yml`; per-post-type takeover via a resolving config) are now distinguished.
- Confirm at least one page states the per-post-type rule plainly (a post type is taken over
  when a config resolves for it — a per-type file or the `main.yaml` catch-all; otherwise the
  native editor is kept), mirroring the correct `live-preview.mdx:7` phrasing.
- A relevant hit absent from the reconcile table, or a surviving blanket-takeover phrasing,
  is an `iterate` finding naming the page:line.

## Phase 3 — Truthfulness against ds-10-1

Spot-check that the new prose matches what ds-10-1 shipped (read
`tasks/ds-10-1/handoffs/generator-result-*.md`, latest iteration): `main.yaml` is described
as an apply-to-all catch-all, an unconfigured type keeps its native editor, and the docs do
NOT claim a per-post-type block inside `.sek.yml` (there is none). Prose that contradicts the
shipped gate — e.g. still saying SEK replaces the editor for every post type, or inventing a
`.sek.yml` per-post-type key — is an `iterate` finding.

## Verdict

`pass` only when: docs-build is green, the reconcile table dispositions every swept mention,
no page implies an always-on takeover, the two opt-in levels are distinguished, at least one
page states the per-post-type rule plainly, and the prose is truthful against ds-10-1.
Otherwise `iterate` (`fail` on iteration 3). Capture command output verbatim in the `errors`
array per `.context/praxis/templates/handoff/evaluator-result.md`.

You do NOT modify files, run git state-changing commands, or spawn sub-agents. Write a brief
process reflection to `handoffs/process-reflection-evaluator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
