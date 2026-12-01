# ffr-8-1 — Reconciliation anchors: flat `library/` → altitude-keyed `design/` read locations

This file carries the verbatim anchors, the exact glob shapes, the residue-grep verification
commands, and the predecessor coordination-note text. Its companion `sections-to-touch.md`
carries the scope discipline. Everything here describes what `design` now WRITES (from
`ffr-6-1`) so `library` can be repointed to READ it.

## Predecessor output — what Phase 6 actually built (runtime-read to confirm)

`ffr-6-1` reworked `design/SKILL.md` so pins are pinned into **altitude-keyed `design/`
folders** under an existing target tree. Runtime-read `design/SKILL.md` (the Phase 4 pin-write
section / Element 4) and `tasks/ffr-6-1/handoffs/generator-result-*.md` before drafting, and
confirm the live write paths — the live file wins over this summary. As of ffr-6-1 the write
paths are:

```
.context/frontend/subjects/{subject}/targets/{target}/pages/{page}/design/{pin-id}/
.context/frontend/subjects/{subject}/targets/{target}/sections/{section}/design/{pin-id}/
.context/frontend/subjects/{subject}/targets/{target}/elements/{element}/design/{pin-id}/
```

Each holds the pin's durable half — `rationale.md`, `content.md`, `meta.yaml` — plus its
rendered `.astro` half in the Astro tree, bound by the `meta.yaml` `render-link` key.

`ffr-3-1` (Phase 3) settled the eight-key schema and the altitude vocabulary
(`page` / `section` / `element`; `layout` retired). That schema block in Element 3 is
**locked** — see `sections-to-touch.md` § "The one hard boundary". `render-link` naming
(`.astro`, not `index.html`) was already reconciled across all sources in ffr-6-1; only the
read *location* remains flat in `library/SKILL.md`.

## The retired flat location (what to replace)

The live `library/SKILL.md` reads pins from the flat per-target `library/` collection folder:

```
.context/frontend/subjects/{subject}/targets/{target}/library/*/meta.yaml
```

and describes a pin's durable half as three files at `library/{pin-id}/`. Every live
occurrence of this flat-`library/`-as-pin-store reading is a read-location token to repoint.

## The new altitude-keyed read locations (what to replace it with)

`library` must glob the three altitude-collection `design/` folders for pin `meta.yaml`:

```
.context/frontend/subjects/{subject}/targets/{target}/pages/*/design/*/meta.yaml
.context/frontend/subjects/{subject}/targets/{target}/sections/*/design/*/meta.yaml
.context/frontend/subjects/{subject}/targets/{target}/elements/*/design/*/meta.yaml
```

A pin's durable half is now three files at `{pages|sections|elements}/{instance}/design/{pin-id}/`
(`rationale.md`, `content.md`, `meta.yaml`) plus its rendered `.astro` half bound by
`render-link`.

Two invariants survive the repoint unchanged and must be stated as still-true:

1. **Group by the `meta.yaml` `page` field, never by the folder or the `pin-id` string.** A
   section-altitude pin at `sections/hero/design/home-section-01/` may carry `page: home` — its
   page membership is the `page` field, not its folder. The repoint changes only WHERE library
   reads; the group-by-`page`-field discipline is verbatim-preserved.
2. **The `pin-id` scheme stays `{page}-{altitude}-{nn}`.** Only the containing folder moves from
   flat `library/` to the altitude `design/` folder.

The Pre-init Refusal probe still keys on the **target tree** existence
(`.context/frontend/subjects/{subject}/targets/{target}/`), not on any collection folder — do
not change the refusal trigger.

## Reference-mechanism surfacing (v1) — what "graph-aware" means here

The schema already carries `child-references` (the graph edges: a page pin names its section
pins, a section pin names its element pins). For v1, "surface the reference mechanism" means:
library READS the graph pins from the altitude locations and MAY name a pin's composition
(e.g., "the `home` page pin composes two section pins") as grounding in a state summary or an
on-demand pin detail. It does NOT build a navigable cross-altitude browse UI that walks the
`child-references` graph — that is the deferred rich-browse surface (below).

## The v1 deferral to log (closes AVL A5)

Add an explicit, durable deferral statement (in Boundaries or What-This-Route-Does-NOT-Do):
the **reference mechanism ships in v1** (library reads the graph pins across altitudes and can
name their composition edges), but the **rich browse-across-altitudes UI is deferred** —
walking the `child-references` graph as a navigable surface, cross-altitude filtering, and a
full graph-browse presentation are explicitly out of v1 scope and logged here as deferred.
This statement is what AVL row A5 ("A light v1 `library` — reference mechanism ships; rich
graph-browse deferred — is acceptable") is closed against.

## The coordination note this task CLOSES

`ffr-6-1` left this standing open note (design WRITES altitude-keyed pins but library still
READS flat). This task resolves it, and the documentation step flips it to `(closed: ffr-8-1 …)`.

**Reproduce the VERBATIM origin line — do NOT trust a paraphrase.** The note's authoritative
origin text lives in the origin progress session (`progress/session-017.md`, the ffr-6-1
session, in its `### Coordination Notes` heading) and in ffr-6-1's
`handoffs/documentation-result-*.md`. Read the origin line there and reproduce its
`<one-line drift description>` and `[ffr-6-1]` origin tag verbatim when flipping the token to
`(closed: ffr-8-1 …)` — per the Carry-Forward Integrity Check, a re-worded closure is the exact
`ffr-3-review` M1 failure shape. The origin note captures a nuance a paraphrase drops (ffr-6-1
reconciled library's rendered-half *naming* in-scope but deliberately did NOT rework the
*read-location*); preserve it.

For orientation only — NOT to copy verbatim — the drift is roughly: library still READS pins
from the flat `library/{pin-id}/` location while design now WRITES them into the altitude-keyed
`pages|sections|elements /design/{pin-id}/` folders, so library cannot discover design's new
pins. Read the origin session for the exact string; this gloss is a pointer, not the text.

## Residue grep (cold-read pre-flight + post-edit verification)

Enumerate every live flat-`library/` occurrence before editing, and confirm zero live
read-location / read-scope / empty-state-place hits remain after. The bare-`library/` sweep is
the load-bearing one — the anchored patterns alone miss the empty-state narrative (the Pre-init
Refusal "there is no `library/` to browse" and the step-5 "existing-but-empty `library/`"
framing) and the Boundaries read-scope sentence:

```
cd /data/projects/wp-component-editor && rg -n -F 'library/' .frameworks/frontend/routes/library/SKILL.md
cd /data/projects/wp-component-editor && rg -n -F 'library/{pin-id}' .frameworks/frontend/routes/library/SKILL.md
cd /data/projects/wp-component-editor && rg -n -F 'library/*/meta.yaml' .frameworks/frontend/routes/library/SKILL.md
cd /data/projects/wp-component-editor && rg -n 'targets/\{target\}/library/' .frameworks/frontend/routes/library/SKILL.md
```

Expected after the repoint: zero bare-`library/` hits that describe the flat location as the
pin READ store, the route's read-SCOPE, or an existing/empty browsable PLACE (the Pre-init
Refusal and step-5 empty-state framing, and the Boundaries read-scope, all reconcile to the
altitude `design/` folders). A surviving bare-`library/` hit is legitimate ONLY if it names the
`library` route itself (not the flat folder) or describes the retired location historically —
read each hit in context; a bare pin-read / read-scope / browsable-place reference to the flat
`library/` folder is residue.

Then confirm the eight-key parity block is untouched — the schema-key bullets in Element 3
show zero diff hunks:

```
cd /data/projects/wp-component-editor && git diff .frameworks/frontend/routes/library/SKILL.md
```

Read the diff and confirm no hunk lands on the `page` / `altitude` / `variant-basis` /
`interactivity-flags` / `provenance` / `budget-profile` / `child-references` / `render-link`
key definitions, the anchor-split paragraph, or the hyphenation-discipline paragraph.
