# Generator — ds-10-7: Remove the app-internal REST reference page + reconcile links

You are a generator removing the app-internal REST endpoints reference page from the docs
site and reconciling every reference so nothing dangles. A human review decided the
REST-endpoints page documents an app-internal surface that should not be public docs; the
actual security hardening of those endpoints is deferred to a future spec.

Working directory: `/data/projects/wp-component-editor/`.

## The removal

Delete `docs-site/src/content/docs/reference/rest-endpoints.mdx` (tracked — use `git rm`).
This removes the page; it is NOT a scrub of prose within it.

## The reconciliation (nothing may dangle)

Apply `enumerate-then-reconcile-for-completeness-contracts` (weight 3). "Nothing dangles" is
a completeness claim — sweep the whole docs tree inventory-independently and reconcile every
hit to a disposition (`file:line | reference | disposition | reason`):

```bash
rg -n 'rest-endpoints|REST endpoints|REST reference|/reference/rest-endpoints' docs-site/
```

Known references (recon — re-verify and reconcile each):
- `docs-site/astro.config.mjs:74` — the sidebar entry
  `{ label: 'REST endpoints', slug: 'reference/rest-endpoints' }` inside the Reference group.
  Remove it.
- `docs-site/src/content/docs/defining-sections/render-pipeline.mdx:151` — an in-page
  cross-link `[REST endpoints](/reference/rest-endpoints/)`. The page is gone, so this link
  must not dangle: either relink to the page that now carries the relevant content (if the
  `render-content` route info moved) or remove the bullet. Choose based on whether the linked
  fact survives elsewhere; explain the choice.
- `docs-site/src/content/docs/schema-evolution/mass-migration.mdx:96` — same shape
  (`[REST endpoints](/reference/rest-endpoints/)`). Reconcile the same way.
- `docs-site/src/content/docs/index.mdx:74` — a LinkCard blurb mentioning "…CLI, and REST
  reference." Its `href` already points at `/reference/configuration/` (NOT the removed
  slug), so no link dangles — but the WORD "REST reference" now names a page that no longer
  exists. Reword the blurb so it does not advertise the removed page.

A hit present in the sweep but absent from the reconcile table is an unfinished deliverable.
Starlight validates internal links at build, so a surviving `/reference/rest-endpoints/` link
fails docs-build — that is your backstop, not your only check.

## The security-hardening deferral (spec-assumption-verification)

The security hardening of the REST endpoints is deferred to `plans/rest-security-hardening.md`
for a future spec. That file ALREADY EXISTS in the repo — verify it, do not create a
competitor. Read it and confirm it carries the deferred REST-security rationale (why the
endpoints need hardening, deferred to a future spec). If the rationale is present, cite it in
your handoff. If it is thin or does not mention this deferral, add a concise pointer noting
that the app-internal REST reference docs page was removed in ds-10-7 and the endpoint
hardening remains for a future spec — a one-line pointer, not duplicated content.

## Scope pin (do not over-reach)

This removes the app-INTERNAL REST reference DOCS PAGE only. Do NOT touch the plugin's actual
REST endpoints (product code), and do NOT perform the security hardening — it is explicitly a
future spec. Confirm the screenshot manifest does not `consumedBy` the removed page (recon
says it does not) so no shot is orphaned.

## docs-build

```bash
cd docs-site && npm run build
```

(Run `npm install` inside `docs-site` first if absent.) Must be green
(`test-failures-never-out-of-scope`) — a dangling internal link to the removed page fails
here, which is exactly the "nothing dangles" gate.

## Boundaries

- Delete the one page, remove its sidebar entry, reconcile the enumerated links/blurb, and
  (if needed) add a one-line pointer to `plans/rest-security-hardening.md`. No other page
  rewrites, no plugin/source edits, no security-hardening work.
- Do NOT run `git add` / `git commit` (`git rm` for the tracked-file deletion is fine — it
  stages the removal for the orchestrator's commit). Do NOT spawn sub-agents.

## Output

Write your implementation summary to `handoffs/generator-result.md` per
`.context/praxis/templates/handoff/generator-result.md`: the `git rm`, the full reconcile
table for every swept reference, the zero-residue slug sweep result, the sidebar-entry
removal, the security-hardening-deferral verification (what `plans/rest-security-hardening.md`
already carries + any pointer added), and the docs-build result. Record the deferral
verification and any link-reconcile judgement as deviations (`pre_approved: true`,
`budget_counted: false`) where they corrected a task-creation assumption. Enumerate each
prescribed lesson by id and how it fired. Then write a process reflection to
`handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
