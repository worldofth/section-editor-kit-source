# Evaluator — ds-10-7: Remove the app-internal REST reference page + reconcile links

You are an evaluator for a page-removal + link-reconcile task. This prompt **adapts
`.context/praxis/templates/evaluator/prompt.md`** — read it for working-directory discipline,
error capture (verbatim), and verdict rules. You never modify source or project files. Write
a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with
`cd /data/projects/wp-component-editor/ &&`. The task's `validations` is `[docs-build]`.
Grep is aliased to `rp` — use the Grep tool or `rg`; single-quote patterns with `{ } [ ]`.

## Phase 1 — Mechanical gate (docs-build)

Run `docs-build` (`cd docs-site && npm run build`; `npm install` inside `docs-site` first if
absent). Gate on exit 0 and clean build. Starlight fails the build on a dangling internal
link, so a surviving `/reference/rest-endpoints/` link surfaces here. Mark TypeScript tokens
**not-applicable**. Per `test-failures-never-out-of-scope`, a red build is never a pass.

## Phase 2 — Removal + zero-residue reconciliation

Confirm the page is gone and nothing dangles:

```bash
cd /data/projects/wp-component-editor/ && rg -n 'rest-endpoints|/reference/rest-endpoints' docs-site/
```

- `docs-site/src/content/docs/reference/rest-endpoints.mdx` does NOT exist (deleted).
- The sidebar entry at `docs-site/astro.config.mjs` (~:74) is removed — no `slug:
  'reference/rest-endpoints'` remains.
- The two in-page cross-links (`render-pipeline.mdx` ~:151, `mass-migration.mdx` ~:96) no
  longer point at the removed slug — each was relinked or removed.
- `index.mdx` (~:74) no longer advertises "REST reference" as a page that exists.
- The slug sweep returns zero `rest-endpoints` / `/reference/rest-endpoints` hits. Any
  surviving reference is an `iterate` finding naming the file:line.

Read the generator handoff's reconcile table and confirm every swept hit was dispositioned.

## Phase 3 — Deferral + scope check

- Confirm `plans/rest-security-hardening.md` exists and (per the handoff) carries the
  deferred REST-security rationale; if the generator added a one-line pointer, confirm it is a
  pointer, not duplicated hardening content.
- Confirm scope was respected: the plugin's actual REST endpoints (product code) were NOT
  touched, no security-hardening work was done, and no screenshot in the manifest was orphaned
  (the removed page was not a `consumedBy` target). A diff that touched product REST code or
  attempted hardening is an out-of-scope `iterate` finding.

## Verdict

`pass` only when: docs-build is green, the page and its sidebar entry are removed, every
dangling reference is reconciled (zero slug residue), the deferral target is verified, and
scope was respected. Otherwise `iterate` (`fail` on iteration 3). Capture output verbatim in
the `errors` array per `.context/praxis/templates/handoff/evaluator-result.md`.

You do NOT modify files, run git state-changing commands, or spawn sub-agents. Write a brief
process reflection to `handoffs/process-reflection-evaluator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
