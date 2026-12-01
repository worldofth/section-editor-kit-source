# Generator Result — ffr-8-1: Make the `library` route graph-aware (v1)

## What was implemented

Reworked `.frameworks/frontend/routes/library/SKILL.md` so its read locations follow the graph pins `design` (ffr-6-1) now writes into altitude-keyed `design/` folders under `pages/`, `sections/`, and `elements/`, closing the standing `[ffr-6-1] → ffr-8-1` coordination note. Six flat-`library/`-as-pin-store read-location tokens were repointed to the three altitude-keyed globs; the empty-state and Pre-init-Refusal narrative tokens were reconciled to speak of the altitude `design/` folders / "no pinned designs to browse" rather than a flat `library/` place, without touching the refusal trigger or recovery steps. The reference mechanism was surfaced at v1 in three places (Boundaries, Suggested-reuse priority step 2, What This Route Does NOT Do) — the route can now name a pin's `child-references` composition as grounding — paired in each case with an explicit statement that the rich cross-altitude browse UI is deferred. Element 3's eight-key schema block, the anchor-split paragraph, and the hyphenation-discipline paragraph were left byte-for-byte untouched; only the durable-half folder-path sentence beneath the block was repointed. The YAML frontmatter is untouched.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/frontend/routes/library/SKILL.md` — Context Loading step 5 (probe + glob), Pre-init Refusal (intro sentence + message body), Suggestion/Browse-and-Reuse Flow priority step 2 (reuse-by-path-reference language + reference-mechanism surfacing), Element 1 ingestion glob + grouping/read-scope prose, Element 3 durable-half location sentence (schema block itself untouched), Boundaries read-scope sentence + new reference-mechanism paragraph, and a new "What This Route Does NOT Do" v1-scope-deferral paragraph closing AVL A5.

## Deviations

1. **Depth of reference-mechanism v1 surfacing (pre-approved, `budget_counted: false`).** The prompt left the exact depth of "surface the reference mechanism" to this dispatch. I surfaced it in three places rather than one: (a) a new paragraph in Boundaries stating the mechanism ships and pointing to the deferral; (b) an added sentence in Suggested-reuse priority step 2 (the anchor `sections-to-touch.md` names explicitly) naming that a reused pin's `child-references` composition may be cited as further grounding; (c) the formal v1-scope-deferral paragraph in "What This Route Does NOT Do" that AVL A5 closes against. All three describe the same v1 boundary — read the graph pins, name composition edges, do not build a navigable browse UI — expressed at the three anchors `sections-to-touch.md` calls out (Boundaries, Suggestion flow, What-This-Route-Does-NOT-Do).
2. **Exact deferral phrasing (pre-approved, `budget_counted: false`).** `reconciliation-anchors.md` gives the deferral's substance but not verbatim final prose; I wrote it to name the AVL A5 row's own parenthetical text ("A light v1 `library` — reference mechanism ships; rich graph-browse deferred — is acceptable") so the closure statement is traceable to the exact row it closes.
3. **Durable-half location wording (`{pages|sections|elements}/{instance}/design/{pin-id}/`, pre-approved, `budget_counted: false`).** `reconciliation-anchors.md`'s prose for the "new altitude-keyed read locations" section already uses this exact `{pages|sections|elements}/{instance}/design/{pin-id}/` shorthand — I reused it verbatim in Element 3's repointed sentence rather than writing three separate sentences, to keep the parity-adjacent prose compact and match the reconciliation anchor's own phrasing.

No latitude was taken beyond what the prompt and its static-context files pre-approved; every edit maps directly onto an anchor named in `sections-to-touch.md` or `reconciliation-anchors.md`.

## Coordination notes

### Closed by this task

- **`[ffr-6-1]` → `ffr-8-1` (closed: ffr-8-1).** Verbatim origin line (reproduced from `progress/session-017.md`'s `### Coordination Notes` heading, per the Carry-Forward Integrity Check instruction not to paraphrase):

  > COORDINATION-NOTE (open): [ffr-6-1] .frameworks/frontend/routes/library/SKILL.md — still READS pins from the flat library/{pin-id}/ location, but design now WRITES them into the altitude-keyed design/ folders (pages/{page}/design/{pin-id}/ etc.); ffr-6-1 reconciled library's rendered-half naming in-scope but deliberately did NOT rework its read-location (deferred: library's graph-aware read-location rework is Phase 8 / ffr-8-1's to do)

  This task resolves it. `library/SKILL.md` now globs `pages/*/design/*/meta.yaml`, `sections/*/design/*/meta.yaml`, and `elements/*/design/*/meta.yaml` (Context Loading step 5, Element 1) instead of the flat `library/*/meta.yaml`, and every other flat-`library/`-as-pin-store token (Pre-init Refusal empty-state framing, Element 3's durable-half sentence, the Boundaries read-scope sentence, and the Suggestion-flow priority-step-2 reuse path) is repointed to the same altitude-keyed locations. The residue-grep verification below confirms zero live flat-`library/`-as-a-place hits remain. The documentation step for this phase should flip the note above to `(closed: ffr-8-1 …)`, preserving the verbatim origin text per the Carry-Forward Integrity Check.

### Opened by this task

None.

### Standing notes carried forward untouched

Not applicable to this dispatch — this task touches only `library/SKILL.md`, and no standing note in `session-017.md`'s "Standing Notes Carried Forward" or "Closed Coordination Notes" sections names `library/SKILL.md` as a further open dependency of this task.

## Lessons applied

- **`handoff-runtime-read` (weight 5)** — runtime-read `design/SKILL.md`'s live Phase 4 pin-write section and Element 4, `tasks/ffr-6-1/handoffs/generator-result-1.md`, and `progress/session-017.md`'s Coordination Notes heading before drafting, rather than trusting `reconciliation-anchors.md`'s paraphrase alone. The live write paths matched the static-context anchors exactly (`pages/{page}/design/{pin-id}/`, `sections/{section}/design/{pin-id}/`, `elements/{element}/design/{pin-id}/`); no divergence to record.
- **`cross-source-schema-parity` (weight 5)** — applied as a preservation discipline, not a migration: confirmed via `git diff` that zero hunks land on the eight-key definitions, the anchor-split paragraph, or the hyphenation-discipline paragraph inside Element 3. Only the durable-half location sentence beneath the schema block was repointed.
- **`agent-git-discipline` (weight 3)** — no `git commit` was run; the orchestrator owns commits.
- **`test-failures-never-out-of-scope`** — not applicable; this task edits prose in a praxis route SKILL with no build/test/lint gate of its own. The acceptance mechanism is the residue-grep + diff verification recorded below.

## Acceptance Reasoning

### Cold-read pre-flight table

Ran `rg -n -F 'library/' .frameworks/frontend/routes/library/SKILL.md` against the live file before editing. Six hits, classified:

| Line (pre-edit) | Text | Classification | Disposition |
|---|---|---|---|
| 30 (Context Loading step 5) | `Probe .../library/ and glob library/*/meta.yaml` | (b) read-location token | Repointed to three altitude `design/*/meta.yaml` globs |
| 38 (Pre-init Refusal intro) | "there is no `library/` for this route to browse"; "an existing-but-empty `library/`" | (c) empty-state place framing | Reconciled to "no altitude `design/` folders … at all" / "altitude `design/` folders hold no pins yet" |
| 44 (Refusal message body) | "there is no library/ for this route to browse" | (c) empty-state place framing | Reworded to "there are no pinned designs to browse" |
| 93 (Element 1 ingestion glob) | `globs .../library/*/meta.yaml` | (b) read-location token | Repointed to three altitude globs; grouping/read-scope prose updated to "across the three altitude `design/` folders" |
| 128 (Element 3 durable-half sentence) | "three files at `library/{pin-id}/`" | (b) read-location token (NOT inside the eight-key block) | Repointed to `{pages\|sections\|elements}/{instance}/design/{pin-id}/`; `pin-id` scheme sentence kept verbatim |
| 136 (Boundaries read-scope sentence) | "reads `.../library/`" | (b) read-scope token | Repointed to the three altitude `design/` folders |

No hit was type (a) (unavoidable/already-correct) — every bare-`library/` occurrence in the pre-edit file was a residue token needing repoint. All six were handled in this dispatch; none were punted.

### Sections-to-touch / sections-not-to-touch confirmation (surgical-diff scope containment)

`git status --short` and `git diff --stat` (run post-edit) show exactly one file touched: `.frameworks/frontend/routes/library/SKILL.md`. No sibling route SKILL, pin template, or spec Data Model was edited. Within the file, every hunk lands on a section `sections-to-touch.md` names as in-scope: Context Loading step 5, Pre-init Refusal (intro + message body), Suggestion/Browse-and-Reuse Flow priority step 2, Element 1, Element 3 (location sentence only), Boundaries, and What This Route Does NOT Do (insertion). No hunk touches the YAML frontmatter (first hunk starts at file line 27, well past the frontmatter block at lines 1–8), Element 2's dispatch-discipline prose (its one `library/{pin-id}` occurrence was already generalized to a location-agnostic "rendered `.astro` path" phrasing by ffr-6-1's Deviation 4, so no residue remained there to repoint), the Pre-init Refusal trigger/recovery steps (both unchanged — the refusal still fires solely on `.context/frontend/subjects/{subject}/targets/{target}/` absence, and the two-step `/frontend init` → `/frontend design` recovery text is untouched), the zero-write assertions (all three untouched, reconfirmed by re-read), or "Philosophy and Lifecycle Role" (re-checked at the cold-read pre-flight; it carries no bare-`library/` token at all — the section speaks of "the pin library" as a concept, never a folder path — so it required no edit and none was made).

### Read-location residue-grep result (post-edit)

Ran the four commands from `reconciliation-anchors.md` § "Residue grep" after editing:

```
rg -n -F 'library/' .frameworks/frontend/routes/library/SKILL.md          → 0 hits
rg -n -F 'library/{pin-id}' .frameworks/frontend/routes/library/SKILL.md  → 0 hits
rg -n -F 'library/*/meta.yaml' .frameworks/frontend/routes/library/SKILL.md → 0 hits
rg -n 'targets/\{target\}/library/' .frameworks/frontend/routes/library/SKILL.md → 0 hits
```

Zero live flat-`library/`-as-pin-read-store / read-scope / empty-state-place hits remain. The word "library" alone (not followed by `/`) still appears throughout the file as the route's own name and the general concept ("the library", "browse the library") — this is the legitimate, unedited usage `sections-to-touch.md` classifies as out of scope, and the residue grep (anchored on the literal `library/` with the trailing slash) correctly does not flag it.

### Parity-preservation check (eight keys, zero diff hunks)

Ran `git diff .frameworks/frontend/routes/library/SKILL.md` and read every hunk. Confirmed zero hunks land on any of the eight key definitions (`page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`, `budget-profile`, `child-references`, `render-link`), the anchor-split paragraph ("Anchor split: the five original keys anchor to `frontend-framework` Data Models…"), or the hyphenation-discipline paragraph ("`interactivity-flags`, `variant-basis`, … are hyphenated exactly as shown…"). The nearest hunk to the schema block is the durable-half location sentence two paragraphs below the hyphenation paragraph — a permitted edit per `sections-to-touch.md`'s hard-boundary carve-out — and the schema-block lines themselves appear only as unchanged diff context, never inside a `+`/`-` line.

### Group-by-`page`-field discipline preservation confirmation

Element 1's grouping sentence still reads "Pins are grouped for the browse surface by their `meta.yaml` `page` field — never by parsing the `pin-id` string or the containing altitude folder" (the added clause "or the containing altitude folder" strengthens, not weakens, the existing discipline — it makes explicit that the new three-glob read must not accidentally infer page membership from which of `pages/`/`sections/`/`elements/` a pin's `meta.yaml` was found under). The Boundaries and Element 3 sections' cross-references to "the `meta.yaml` `page` field is the authoritative match" are unchanged. Context Loading step 6 (which was not touched — it already read "Group the resulting pins by their `meta.yaml` `page` field, not by the `pin-id` string") remains verbatim and consistent with the reworked step 5's three-glob probe feeding it.

### Reference-mechanism v1 surfacing

Surfaced at three anchors: (1) Boundaries — a new paragraph stating the mechanism ships and reads `child-references` to name composition; (2) Suggestion/Browse-and-Reuse Flow priority step 2 — an added sentence naming that a reused pin's composition edges may be cited as further reuse grounding; (3) What This Route Does NOT Do — the formal v1-scope-deferral paragraph. All three are consistent: library reads the graph pins it already loads (Element 1) and may name composition, but never walks `child-references` as a separate navigable browse surface.

### Deferral log and its relationship to AVL A5

The new "What This Route Does NOT Do" paragraph is headed `**v1-scope deferral (graph-aware library, frontend-flow-restructure Phase 8).**` and states explicitly that the reference mechanism ships while the rich browse-across-altitudes UI (child-references graph traversal, cross-altitude filtering, full graph-browse presentation) is deferred, closing with: "This deferral statement is the durable record `frontend-flow-restructure`'s Assumption Validation Log row A5 … is closed against." This is the durable artefact the phase-review / documentation step can cite when marking AVL A5 Confirmed for Phase 8.

### Path-reference verification (cross-read against `design/SKILL.md` and `composition-model.md`)

Cross-read the live `design/SKILL.md` Phase 4 ("Pin to the Altitude `design/` Folder") and Element 4 ("Pin-Artefact Format") sections at runtime. Confirmed design writes to exactly `.context/frontend/subjects/{subject}/targets/{target}/pages/{page}/design/{pin-id}/` (page altitude), `sections/{section}/design/{pin-id}/` (section altitude), and `elements/{element}/design/{pin-id}/` (element altitude) — byte-identical to the three globs this task authored in `library/SKILL.md`'s Context Loading step 5 and Element 1 (`pages/*/design/*/meta.yaml`, `sections/*/design/*/meta.yaml`, `elements/*/design/*/meta.yaml`). Also cross-read `composition-model.md`'s "Altitude as a folder dimension" section (confirms `pages/`/`sections/`/`elements/` as sibling folders, each page/section carrying `design/`, elements carrying only `design/`) and "The two-tree split and its link key" section (confirms the durable `.context/` half + rendered `.astro` half bound by a link key, which Phase 3/`design`'s Element 4 settled as `render-link`). No divergence found between the live write paths and the read globs this task authored; `reconciliation-anchors.md`'s summary of the write paths was confirmed accurate, not stale.

### Frontmatter no-change confirmation

`git diff .frameworks/frontend/routes/library/SKILL.md` shows the first hunk beginning at line 27; the file's frontmatter block occupies lines 1–8. No hunk touches `name`, `description` (or any of its trigger phrases), `argument-hint`, `user-invocable`, `model`, or `effort`. Frontmatter is verbatim-preserved.
