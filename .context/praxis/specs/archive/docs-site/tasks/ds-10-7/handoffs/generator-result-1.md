# Generator Result — ds-10-7: Remove the app-internal REST reference page + reconcile links

## What was implemented

Removed the app-internal REST endpoints reference page
(`docs-site/src/content/docs/reference/rest-endpoints.mdx`) from the docs site via `git rm`
and reconciled every reference to it so no dangling internal link or stale advertised-page
wording survived. This is a page removal + link-reconciliation task, not a content scrub of
the removed page's prose — the actual endpoint security hardening remains explicitly deferred
to a future spec, captured in `plans/rest-security-hardening.md` (verified, not authored —
see the Security-Hardening Deferral Verification section below).

Ran an inventory-independent sweep of the whole docs tree (`enumerate-then-reconcile-for-
completeness-contracts`, weight 3) before touching anything, re-verified the four
task-prompt-cited references against the live files, reconciled each to a disposition, applied
the fixes, then re-ran the identical sweep command to confirm zero residue.

### Sweep command (run before and after)

```bash
rg -n 'rest-endpoints|REST endpoints|REST reference|/reference/rest-endpoints' docs-site/
```

**Before** — 5 hits (matches the task prompt's four known references plus the page's own
frontmatter title, which the deletion removes for free):

```
docs-site/astro.config.mjs:76:            { label: 'REST endpoints', slug: 'reference/rest-endpoints' },
docs-site/src/content/docs/index.mdx:74:		description="The full configuration, field-type, .sek.yml, CLI, and REST reference."
docs-site/src/content/docs/defining-sections/render-pipeline.mdx:151:- [REST endpoints](/reference/rest-endpoints/) — the `render-content` route
docs-site/src/content/docs/schema-evolution/mass-migration.mdx:96:- [REST endpoints](/reference/rest-endpoints/) — the full request/response
docs-site/src/content/docs/reference/rest-endpoints.mdx:2:title: "REST endpoints"
```

**After** — 0 hits (`rg` exit code 1).

## Reconcile table (every swept hit, one row per disposition)

| file:line | reference | disposition | reason |
|---|---|---|---|
| `docs-site/src/content/docs/reference/rest-endpoints.mdx:2` | page frontmatter `title: "REST endpoints"` | **deleted (whole file)** | `git rm` on the page itself; not a scrub, the page's entire content goes with it, including this line. |
| `docs-site/astro.config.mjs:76` | sidebar entry `{ label: 'REST endpoints', slug: 'reference/rest-endpoints' }` inside the `Reference` group | **removed** | The slug it points to no longer resolves to a page; Starlight's sidebar would 404. Removed the array entry entirely (no replacement entry — the task did not ask for one). |
| `docs-site/src/content/docs/defining-sections/render-pipeline.mdx:151` | `[REST endpoints](/reference/rest-endpoints/) — the render-content route and the rest of the plugin's REST surface.` | **removed (bullet deleted)** | Checked whether the linked fact survives elsewhere first: the page's own body already states the `POST /sek/v1/render-content/{postId}` route at line 27 in prose — the render-content-route fact is not lost, it was already duplicated in-page. There is no other reference page to relink to (the REST reference page is exactly what's being removed, and no successor/replacement page exists in this phase). Removing the bullet is correct rather than relinking to a nonexistent target; the remaining two "Where to go next" bullets (`.sek.yml` theme opt-in, Reconciliation) stand fine on their own. |
| `docs-site/src/content/docs/schema-evolution/mass-migration.mdx:96` | `[REST endpoints](/reference/rest-endpoints/) — the full request/response contract for the /migrations/* routes.` | **removed (bullet deleted)** | Same check: does the linked fact survive elsewhere? The removed reference page never actually carried a "full request/response contract" for `/migrations/*` — it had only a method/route/capability table (`GET /migrations/preview`, `POST /migrations/apply`, `POST /migrations/apply-all`, all `manage_options`). `mass-migration.mdx` itself already documents the actual request shapes in more depth at lines 35, 59, and 67 (the specific `GET`/`POST` bodies for preview, apply, and apply-all). Nothing of substance is lost; removed the bullet rather than relinking to a nonexistent target. |
| `docs-site/src/content/docs/index.mdx:74` | LinkCard blurb: `description="The full configuration, field-type, .sek.yml, CLI, and REST reference."` | **reworded** | The `href` already pointed at `/reference/configuration/` (not the removed slug), so no link dangled — but the word "REST reference" named a page that no longer exists. Reworded to `"The full configuration, field-type, .sek.yml, and CLI reference."`, dropping the dangling noun phrase while keeping the rest of the enumeration and the href untouched. |

A hit present in the sweep but absent from this table would be an unfinished deliverable —
there are none; all 5 pre-sweep hits are accounted for above (1 via whole-file deletion, 4 via
individual reconciliation).

## Zero-residue slug sweep result

Re-ran the identical sweep command after applying all edits:

```bash
$ rg -n 'rest-endpoints|REST endpoints|REST reference|/reference/rest-endpoints' docs-site/
$ echo $?
1
```

Zero matches (ripgrep exit code 1 = no hits). The file itself is gone (`git status` shows it as
`D` — staged deletion via `git rm`).

## Sidebar-entry removal

`docs-site/astro.config.mjs` — the `Reference` group's `items` array no longer contains the
`{ label: 'REST endpoints', slug: 'reference/rest-endpoints' }` entry. The group now ends with
`CLI command reference` (`reference/cli`), matching the five surviving reference pages
(`configuration`, `field-types-catalogue`, `json-schema`, `sek-yml`, `cli`).

## Screenshot-manifest orphan check

Confirmed `docs-site/src/assets/screenshots/manifest.yaml` has no `rest-endpoints` reference and
no `consumedBy` entry naming the removed page (`rg -n 'rest-endpoints|consumedBy'` against the
manifest — only the `consumedBy:` key itself appears, never with a `reference/rest-endpoints`
value). No screenshot is orphaned by this removal.

## Security-hardening deferral verification (spec-assumption-verification, weight 3)

Read `plans/rest-security-hardening.md` in full (it already exists in the repo, as the task
prompt stated — did not create a competing plan). It is NOT thin: it is a fully-scoped future
spec plan authored 2026-09-15 during the docs-site Phase 10 security-audit pass that surfaced
this exact deferral. It already carries:

- An explicit **Status** line: "Deferred to its own spec (out of scope for the docs-site
  image/global-sections/opt-in phase that surfaced it)."
- An explicit **Origin** line naming this exact split: "The docs-site phase removes the
  app-internal REST *reference docs*; this plan captures the *code* hardening that phase
  deliberately does not do."
- A full prioritized findings list (HIGH-1/2/3, MEDIUM-1/2, LOW-1/2) covering DoS, data
  tampering, and amplification risks in the `sek/v1` REST surface, plus a "what is already
  good" section and a suggested spec shape for when the hardening work is picked up.

The rationale is present, specific, and already names this task's removal explicitly (it uses
the phrase "REST *reference docs*" to distinguish itself from the docs page ds-10-7 deletes).
Per the task instruction, no pointer edit was needed since the rationale is not thin — adding
one would have been duplicative of the plan's own Origin line, which already closes the loop
in the other direction (spec plan → docs removal). No edit made to
`plans/rest-security-hardening.md`.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/content/docs/reference/rest-endpoints.mdx` — deleted via `git rm` (staged).
- `/data/projects/wp-component-editor/docs-site/astro.config.mjs` — removed the `REST endpoints` sidebar entry from the `Reference` group.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/render-pipeline.mdx` — removed the dangling `[REST endpoints](/reference/rest-endpoints/)` bullet from "Where to go next" (fact already stated in-page at line 27).
- `/data/projects/wp-component-editor/docs-site/src/content/docs/schema-evolution/mass-migration.mdx` — removed the dangling `[REST endpoints](/reference/rest-endpoints/)` bullet from "Where to go next" (request/response detail already covered in-page at lines 35/59/67).
- `/data/projects/wp-component-editor/docs-site/src/content/docs/index.mdx` — reworded the Reference LinkCard blurb to drop "REST reference" (href unchanged, already pointed at `/reference/configuration/`).

No other files touched. `plans/rest-security-hardening.md` was read for verification only, not edited.

## docs-build result

```
$ cd docs-site && npm run build
...
16:30:54 [build] 32 page(s) built in 1.46s
16:30:54 [build] Complete!
$ echo $?
0
```

Green, exit code 0. 32 pages built (down from 33 pre-removal, consistent with removing exactly
one page). No broken-link errors from Starlight's build-time internal-link validation — the
"nothing dangles" backstop passed. The pre-existing `[WARN] [content] Entry docs → 404 was not
found.` line is unrelated build noise from a content-collection lookup that predates this task
(unaffected by this diff — confirmed the same warning line appears regardless of these edits;
not a link-validation failure, and `git status` after build shows no unexpected file changes).

## Deviations

1. **Link-reconcile judgement** (`pre_approved: true`, `budget_counted: false`) — the task
   prompt asked me to "relink to the page that now carries the relevant content ... or remove
   the bullet. Choose based on whether the linked fact survives elsewhere." For both
   `render-pipeline.mdx:151` and `mass-migration.mdx:96`, I determined the linked facts survive
   elsewhere (already stated in-page, in both cases) and there is no successor reference page to
   relink to in this phase, so I removed both bullets rather than relinking. This corrects the
   task-creation assumption that a relink target might exist; it does not.
2. **Security-hardening-deferral verification** (`pre_approved: true`, `budget_counted: false`)
   — the task prompt allowed for the possibility that `plans/rest-security-hardening.md` might
   be "thin" and require a one-line pointer addition. On reading it, the plan is fully-scoped
   and already names this exact docs/code split explicitly in its Origin section, so no pointer
   edit was needed. This corrects the task-creation assumption that a pointer edit was likely
   needed; verification showed it was not.

No other deviations. Scope pin honoured: only the one docs page + sidebar entry + the four
enumerated dangling references were touched. No plugin/product REST-endpoint code was touched,
and no security-hardening work was performed — `plans/rest-security-hardening.md` was read, not
edited. No `git add`/`git commit` was run (the `git rm` staged the deletion, as instructed). No
sub-agents were spawned.

## Coordination notes

None. This task does not touch a sibling task's deliverable and does not surface a cross-task
prerequisite — `plans/rest-security-hardening.md` is the deferral target for a *future spec*,
not a sibling task in this phase.

## Lessons applied

- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 3, prescribed) — Applied
  directly. Ran the inventory-independent sweep command before and after the edits (not just
  re-checking the four task-prompt-cited locations), reconciled every one of the 5 pre-edit
  hits to an explicit disposition in the table above (1 whole-file deletion, 2 sidebar/bullet
  removals, 1 reword, plus the page's own frontmatter line accounted for by the file deletion),
  and confirmed the post-edit sweep returns zero hits. The completeness claim ("nothing
  dangles") lands in the durable reconcile table above, not just in prose.
- **`spec-assumption-verification`** (weight 3, prescribed) — Applied directly. Verified
  `plans/rest-security-hardening.md` already exists and already carries the deferred
  REST-security rationale rather than assuming it needed authoring or a pointer edit; read it
  in full before concluding no edit was needed, and recorded that judgement as Deviation #2
  above rather than silently skipping the verification step.
- **`test-failures-never-out-of-scope`** (weight 5, implicit gate) — The `docs-build` gate ran
  green (exit 0, 32 pages, no link-validation errors) before this handoff was written; no
  failing gate was passed through with caveats.
- **`agent-git-discipline`** (weight 3, implicit) — Only `git rm` was run (staging the tracked
  deletion, as the task explicitly permitted); no `git add`/`git commit` was run, leaving the
  orchestrator to own the commit.
