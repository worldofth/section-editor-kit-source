# ffr-8-2 — Sections to touch / not to touch in `sitemap/SKILL.md`

Scope-discipline file for the `sitemap` altitude-keying touch-up. The anchor set is small and
lives inline in the generator prompt. The target file is
`.frameworks/frontend/routes/sitemap/SKILL.md`. Runtime-read the live file — locate sections by
heading, not by the plan's stale line numbers.

## What this touch-up settles

The sitemap `page` id is the load-bearing cross-reference key the rest of the pipeline descends
from. It already keys the priority-guide `sitemap-ref` field and the pin `meta.yaml` `page`
field (Element 4 states this). What it does NOT yet state is that the same `page` id keys the
**altitude `pages/{page}/` directory** under the target — the folder that `content-hierarchy`
writes `content-hierarchy.md` into, and that `wireframe` and `design` descend from via their
`wireframes/` and `design/` subfolders. This task adds that binding, so the sitemap page id is
named as the single key that unifies the sitemap entry, the altitude directory, and the pin
`page` field.

## Sections to TOUCH

- **`### Element 4 — Sitemap-Artefact Format`** (revision of the `page` key description) — the
  `page` bullet currently names it as the downstream cross-reference key that the priority-guide
  `sitemap-ref` and pin `meta.yaml` `page` point back to. Extend it to state that the `page` id
  also keys the altitude `pages/{page}/` directory under the target
  (`.context/frontend/subjects/{subject}/targets/{target}/pages/{page}/`) that the downstream
  content-hierarchy / wireframe / design routes descend into. Keep the existing "stable,
  downstream-referenceable slug, not a display title" guidance verbatim — you are adding the
  altitude-directory binding, not rewriting the key's contract.
- **`## Pre-init Refusal`** (surgical stale-ref fix) — the recovery-path text describes what
  `init` creates using the literal phrase `(wireframes/ and library/)` (quoted here without
  backticks to match the live file byte-for-byte — the live text carries no backticks around
  those tokens). `ffr-7-1` retired those flat folders in favour of the
  `pages/` / `sections/` / `elements/` altitude collection folders. Repoint this description to
  the current altitude structure. This is a token/phrase carve-out, not a rewrite of the refusal
  message or its recovery steps.

A light touch elsewhere is acceptable ONLY if the cold-read pre-flight surfaces another live
`wireframes/`-or-`library/`-as-flat-collection token in sitemap's own prose that contradicts the
altitude structure; repoint the token and record it. Do not go looking for prose to rewrite.

## Sections NOT to TOUCH (verbatim)

- **YAML frontmatter (lines 1–8)** — `name`, `description` (including every trigger phrase),
  `argument-hint`, `user-invocable`, `model`, `effort`. Sitemap's nature is unchanged. A
  frontmatter diff hunk is a finding.
- **Element 4's file-shape schema** — the H1, intro paragraph, per-page `## {Page name}` shape,
  and the fenced-YAML block key list (`page` / `purpose` / `intent` / `primary-cta` /
  `user-flow` with nested `entry` / `exit`). You revise the *prose describing the `page` key's
  role*; you do NOT add, drop, or reorder any YAML block key, and you do NOT reopen the
  artefact-weight question fr-1-3 settled (light Markdown + one YAML block per page).
- **Elements 1, 2, 3** — re-entry detection, sibling-context ingestion, whole-site map
  ownership — unchanged, unless the cold-read pre-flight surfaces a stale flat-folder token in
  one of them (then carve out only the token).
- **The four Phase gates and their verbatim gate sentences** — unchanged.
- **The Boundaries and What-This-Route-Does-NOT-Do sections** — unchanged (sitemap still writes
  only the one `sitemap.md` artefact, reads sibling context, authors nothing below the sitemap
  altitude).

## Out of scope — surface as a coordination note, do NOT fix

`routes.md` line ~15 (the `init` catalogue entry) still says init creates "the per-target
directories (sitemap, wireframes, library)" — the same retired-flat-folder drift, but in a
DIFFERENT file (`routes.md`, not `sitemap/SKILL.md`). Fixing it is out of this task's
surgical scope. Surface it as a `COORDINATION-NOTE (open)` naming `routes.md` and the drift,
deferred to Phase 9's cross-spec/diagram reconciliation (or the init route's owner). Do not edit
`routes.md` in this task.

## Cold-read pre-flight (before applying edits)

Grep sitemap's own file for the retired flat-folder tokens and enumerate every hit:

```
cd /data/projects/wp-component-editor && rg -n -F 'wireframes/' .frameworks/frontend/routes/sitemap/SKILL.md
cd /data/projects/wp-component-editor && rg -n -F 'library/' .frameworks/frontend/routes/sitemap/SKILL.md
```

Classify each hit: (a) already-correct / unavoidable metadata, (b) a stale flat-collection token
in sitemap's own prose needing surgical repoint (the Pre-init Refusal recovery text is the known
one), or (c) a downstream-route reference that is legitimately naming a sibling route's folder
(e.g., prose naming the `wireframe` or `library` route by name is fine — only a claim that
`init` lays down flat `wireframes/`/`library/` collection folders is stale). Handle (b) hits in
this dispatch. Record the pre-flight table in your handoff's Acceptance Reasoning.
