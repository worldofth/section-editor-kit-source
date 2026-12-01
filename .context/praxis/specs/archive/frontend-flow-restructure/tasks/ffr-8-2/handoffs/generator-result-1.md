# Generator Result — ffr-8-2

## What was implemented

A narrow, surgical touch-up of `.frameworks/frontend/routes/sitemap/SKILL.md` reconciling it to the
altitude `pages/{page}/` directory structure `init` now scaffolds (per `ffr-7-1`) and to the graph-aware
`library` route's altitude vocabulary (per `ffr-8-1`). Two edits, both scoped exactly as prescribed:

1. **Element 4 — the `page` key description** extended (not rewritten) to state that the sitemap `page`
   id also keys the altitude `pages/{page}/` directory under the target, naming the full path shape and
   the three downstream routes (`content-hierarchy`, `wireframe`, `design`) that descend into it. This
   makes explicit the single key that unifies the sitemap entry, the altitude directory, and the pin
   `meta.yaml` `page` field — a binding that was previously implicit (the sitemap-ref / pin
   cross-reference was named, the altitude-directory binding was not).
2. **Pre-init Refusal recovery text** — the stale literal phrase `(wireframes/ and library/)` (retired
   flat-folder naming from before `ffr-7-1`'s rework) repointed to the current altitude structure:
   `(the pages/, sections/, and elements/ altitude collection folders)`.

Both edits are additive/repointing only — no schema keys added, dropped, or reordered; no rewrite of the
refusal message's structure or its two-step recovery path; no frontmatter change.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/frontend/routes/sitemap/SKILL.md` — two edits: (a)
  Element 4's `page` key bullet extended with the altitude `pages/{page}/` directory binding sentence; (b)
  Pre-init Refusal step 1's recovery text repointed from `(wireframes/ and library/)` to `(the pages/,
  sections/, and elements/ altitude collection folders)`.

`git diff --stat` confirms exactly one file changed, 4 insertions / 3 deletions (the wrapped line count
from splitting the Pre-init Refusal sentence, plus the one Element 4 sentence appended).

## Deviations

None beyond the two pre-approved planner divergences named in the task prompt:

1. **Bundled Pre-init Refusal stale-folder fix** (`pre_approved: true`, `budget_counted: false`) — in
   scope per the task prompt's explicit instruction; not a discovered deviation.
2. No additional page-id-keying language beyond Element 4's bullet was needed or added; the task prompt's
   "any page-id-keying language the plan left unlocked" pre-approval was not exercised because Element
   4's single-sentence extension fully satisfied the scope stated in `sections-to-touch.md`.

Nothing else was touched. The cold-read pre-flight (below) found no additional stale flat-folder tokens
in sitemap's own prose beyond the one known Pre-init Refusal hit, so no light-touch elsewhere was applied
(none was needed; `sections-to-touch.md` permits it only if the pre-flight surfaces something, and it did
not).

## Coordination notes

- **`COORDINATION-NOTE (open)`**: `.frameworks/frontend/routes.md` (around line 15, its `init` catalogue
  entry) still describes `init` as creating "the per-target directories (sitemap, wireframes, library)" —
  the same retired-flat-folder drift this task fixed in `sitemap/SKILL.md`, but in a different file. This
  task's scope explicitly excludes `routes.md` (per both the generator prompt's Boundaries section and
  `sections-to-touch.md`'s "Out of scope" section). Deferred to Phase 9's cross-spec/diagram
  reconciliation, or to the `init` route's owner, whichever picks it up first. Not fixed in this
  dispatch — flagging here so the documentation step and Phase 9 planning carry it forward.

No other cross-task file edits or interface assumptions apply; this task's only deliverable is the single
`sitemap/SKILL.md` file, and no sibling task's deliverable was touched.

## Acceptance Reasoning

### Cold-read pre-flight table

Ran the two prescribed greps against the live `sitemap/SKILL.md` before editing:

```
rg -n -F 'wireframes/' .frameworks/frontend/routes/sitemap/SKILL.md
rg -n -F 'library/' .frameworks/frontend/routes/sitemap/SKILL.md
```

Both commands returned exactly one hit each, and both hits were the *same* line (pre-edit line 60):

| Hit | Location | Classification | Disposition |
|---|---|---|---|
| `wireframes/` | Pre-init Refusal recovery text, line 60: "This creates the per-target state tree (wireframes/ and library/) and a" | (b) stale flat-collection token in sitemap's own prose, contradicting `ffr-7-1`'s altitude rework | Fixed — repointed to `pages/`, `sections/`, `elements/` |
| `library/` | Same line 60 (same sentence, second token) | (b) stale flat-collection token, same sentence | Fixed — repointed alongside the `wireframes/` fix (single sentence, single edit) |

No other hits existed anywhere else in the file for either token (confirmed by the single line number
returned per grep). Post-edit re-run of both greps against the live file returns zero hits, confirming
the fix is complete and no stray reference survives.

### Sections-to-touch / sections-not-to-touch confirmation

Touched exactly the two sections named in `sections-to-touch.md`:

- `### Element 4 — Sitemap-Artefact Format` — the `page` key bullet, extended per spec.
- `## Pre-init Refusal` — the recovery text, token-repointed per spec.

Confirmed untouched (verified via `git diff` showing only two hunks, both inside the above two sections):

- YAML frontmatter (`name`, `description` incl. every trigger phrase, `argument-hint`, `user-invocable`,
  `model`, `effort`) — byte-identical, zero diff.
- Element 4's file-shape schema (H1, intro paragraph, per-page `## {Page name}` shape, the fenced-YAML
  key list and its order: `page` / `purpose` / `intent` / `primary-cta` / `user-flow` with nested
  `entry` / `exit`) — no key added, dropped, or reordered; only the `page` bullet's descriptive prose
  gained one trailing sentence.
- Elements 1, 2, 3 — zero diff; the cold-read pre-flight found no stale flat-folder token inside any of
  them (both hits were in the Pre-init Refusal section, not Elements 1–3).
- The four Phase gates and their verbatim gate sentences — zero diff.
- Boundaries and "What This Route Does NOT Do" sections — zero diff.
- `routes.md` and any sibling route SKILL, the sitemap template, or the specs' Data Models — not opened
  for writing; `routes.md`'s stale entry recorded as a coordination note instead (see above).

### Element 4 `page`-key extension detail

The added sentence — "The same `page` id also keys the altitude `pages/{page}/` directory under the
target (`.context/frontend/subjects/{subject}/targets/{target}/pages/{page}/`) that `content-hierarchy`,
`wireframe`, and `design` descend into — the single key unifying the sitemap entry, the altitude
directory, and the pin `meta.yaml` `page` field." — is appended after the existing "stable,
downstream-referenceable slug, not a display title" sentence, which is preserved verbatim and
unmodified. The YAML-block key list itself (the bulleted `page` / `purpose` / `intent` / `primary-cta` /
`user-flow` sequence, and each key's shape) is unchanged — this edit revises only the `page` bullet's
descriptive prose, per the task's explicit instruction not to add/drop/reorder any Element 4 key or
reopen the fr-1-3 artefact-weight question.

### Pre-init Refusal stale-folder fix detail

Located the literal phrase `(wireframes/ and library/)` byte-for-byte (no backticks around the tokens in
the live file, matching the prompt's warning). Replaced with `(the pages/, sections/, and elements/
altitude collection folders)` — naming all three current altitude collection folders `init` scaffolds,
per the live `init/SKILL.md`'s own description (confirmed at `init/SKILL.md` line 16: "the altitude
collection folders `pages/`, `sections/`, and `elements/`, all created empty"). The rest of the recovery
message (the two numbered steps, the `/frontend init {target}` and `/frontend sitemap {target}` command
citations, the "No sitemap was written." closing line) is unchanged — this was a phrase-level carve-out,
not a message rewrite.

### Consistency cross-read against live `library/SKILL.md`

Read the live `library/SKILL.md` (as reworked by `ffr-8-1`) in full before drafting. Confirmed:

- `library/SKILL.md` Element 1 (line 93) and its Context Loading step 5 (line 30) both describe globbing
  `pages/*/design/*/meta.yaml`, `sections/*/design/*/meta.yaml`, `elements/*/design/*/meta.yaml` under
  `.context/frontend/subjects/{subject}/targets/{target}/` — the same three altitude collection folders
  (`pages/`, `sections/`, `elements/`) this task's Pre-init Refusal fix names.
- `library/SKILL.md`'s Suggestion priority step 2 (line 71) names the pin path shape
  `pages/{page}/design/{pin-id}/` (and the section/element siblings) explicitly under the target —
  directly consistent with this task's Element 4 addition naming `pages/{page}/` as the directory the
  sitemap `page` id keys.
- `library/SKILL.md` Element 3 (line 113) states `page` is "a scalar string, the sitemap page id this pin
  belongs to; the load-bearing cross-reference key this route groups pins by" — the same `page`-id-as-key
  framing this task's Element 4 addition uses ("the single key unifying the sitemap entry, the altitude
  directory, and the pin `meta.yaml` `page` field").

No vocabulary drift found between the two routes; sitemap's new prose is consistent with library's live
altitude and page-id-keying language.

### Path-reference verification

Confirmed the cited path shape `.context/frontend/subjects/{subject}/targets/{target}/pages/{page}/`
against two independent live sources:

1. `.frameworks/frontend/references/composition-model.md` § "Altitude as a folder dimension" (lines
   50–59): "Under a target, `pages/`, `sections/`, and `elements/` sit as siblings. Pages and sections
   each carry `wireframes/` and `design/` subfolders..." — confirms `pages/` is a direct child of the
   target root, and pins live below a `{page}` instance folder under it.
2. `.frameworks/frontend/routes/init/SKILL.md` line 109: "the per-`{page}`/`{section}`/`{element}`
   subfolders below them ... are created at runtime by the downstream routes (`content-hierarchy` creates
   `pages/{page}/`, `wireframe` creates the `wireframes/` subfolders, `design` creates the
   `design/{pin-id}/` subfolders), not by `init`." — this is the direct textual confirmation that
   `content-hierarchy` is the route that creates `pages/{page}/`, and that `wireframe`/`design` descend
   from it via subfolders, exactly matching the three downstream routes this task's Element 4 sentence
   names.
3. `library/SKILL.md` line 71 independently corroborates the same shape:
   `pages/{page}/design/{pin-id}/`.

No committed fixture exists to `ls` (the directory is runtime-created, as the task prompt notes); the
cross-read across `composition-model.md`, `init/SKILL.md`, and `library/SKILL.md` is the verification
substrate, and all three agree on the path shape cited in this task's Element 4 edit.

### Frontmatter no-change confirmation

`git diff` shows exactly two hunks, both inside the file body (Pre-init Refusal section and Element 4).
Lines 1–8 (the YAML frontmatter block: `name`, `description`, `argument-hint`, `user-invocable`, `model`,
`effort`) carry zero diff. Sitemap's `name`, every trigger phrase in `description`, and all other
frontmatter fields remain byte-identical to the pre-edit state.

## Lessons applied

- **`handoff-runtime-read`** (weight 5) — read the live `sitemap/SKILL.md`, `library/SKILL.md`, and
  `init/SKILL.md` at runtime rather than trusting the task prompt's stale line-number references (the
  prompt explicitly warned line numbers were stale). The live `library/SKILL.md` read (as reworked by
  `ffr-8-1`) was load-bearing for the consistency cross-read above.
- **`cross-source-schema-parity`** (weight 5) — applied narrowly: confirmed the `pages/{page}/` path
  shape and the `page`-id-as-key framing are byte-consistent across `composition-model.md`,
  `init/SKILL.md`, and `library/SKILL.md` before committing to the exact wording in Element 4's new
  sentence, rather than inventing a path shape independently.
- **`agent-git-discipline`** (weight 3) — no `git commit` was run; all edits left staged/unstaged for the
  orchestrator to commit.
- **`out-of-scope-validation`** (weight 5) — the `routes.md` stale `init` catalogue entry was identified
  during the cold-read but correctly NOT fixed (out of this task's declared scope); surfaced instead as a
  `COORDINATION-NOTE (open)` per the task prompt's explicit instruction, rather than silently expanding
  scope or silently ignoring it.
