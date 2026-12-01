# ffr-8-1 — Sections to touch / not to touch in `library/SKILL.md`

This is the scope-discipline file for the `library` graph-awareness rework. The companion
file `reconciliation-anchors.md` carries the verbatim flat→altitude location anchors, the
residue-grep commands, and the predecessor coordination-note text. Read both before editing.

The target file is `.frameworks/frontend/routes/library/SKILL.md`. The plan's line numbers
are stale — runtime-read the live file and locate sections by heading, not by line number.

## The one hard boundary — Element 3's eight-key schema block is a PARITY SOURCE

`library/SKILL.md` is the **sixth byte-symmetric parity source** for the pin schema, audited
at `ffr-3-review` under `cross-source-schema-parity` (weight 5). The other five sources are
both governing specs' Data Models, both pin templates (`pin-meta.yaml`, `pin-rationale.md`),
and `design/SKILL.md` Element 4.

Inside **Element 3 — Pin-Schema Read Contract**, the eight-key definition block — the eight
bulleted key entries `page` / `altitude` / `variant-basis` / `interactivity-flags` /
`provenance` / `budget-profile` / `child-references` / `render-link`, their shapes, the
anchor-split paragraph, and the hyphenation-discipline paragraph — is **byte-locked**. Do NOT
add, drop, rename, reorder, or reword any of the eight key definitions or their sub-fields.
Phase 3 (`ffr-3-1`) already migrated this block to the graph schema; touching it here would
break the six-source parity the audit certified. Your Acceptance Reasoning must confirm the
eight-key block has **zero diff hunks**.

What you MAY reconcile inside Element 3 is the **read-LOCATION prose** — the sentence(s) that
name where a pin's durable half lives on disk (currently the flat `library/{pin-id}/`). The
disk location is library's own read-behaviour, NOT one of the eight schema keys, so
repointing it to the altitude-keyed location is a location reconciliation, not a schema
change. Keep the `pin-id` naming-scheme sentence (`{page}-{altitude}-{nn}`) — that is
schema vocabulary settled in Phase 3 and stays verbatim; only the folder path the durable
files sit under changes.

## Sections to TOUCH

- **`## Context Loading on Startup`** (revision) — the `library/*/meta.yaml` glob step
  (step 5 / step 6 region) that locates and reads pin metadata. Repoint the glob from the
  flat `library/` collection folder to the altitude-keyed `design/` folders under
  `pages/` / `sections/` / `elements/`. See `reconciliation-anchors.md` for the exact
  glob shape. **Also reconcile the empty-state framing in step 5**: post-`ffr-7-1` there is
  no flat `library/` folder at all, so "probe `.../library/` and glob `library/*/meta.yaml`;
  zero matches is a valid, non-refusing state" must become "probe the altitude `design/`
  folders and glob them; zero matches across all three is the valid, non-refusing empty
  state" (the target is initialised but nothing is pinned yet). The empty-library path stays
  a non-refusing state — only what it probes changes.
- **`## Pre-init Refusal`** (SCOPED carve-out — bare-`library/`-as-place tokens only) — the
  intro sentence and the refusal message name "there is no `library/` for this route to
  browse" and "an existing-but-empty `library/` inside an initialised target tree". Post-
  `ffr-7-1` there is no flat `library/` folder, so these bare-`library/`-as-a-place tokens are
  stale: reconcile them to name the altitude `design/` folders (or to speak of "no pinned
  designs to browse" / "an initialised target with no pins in the altitude `design/` folders").
  **Do NOT change the refusal TRIGGER** — the refusal still fires only when the target tree
  (`.context/frontend/subjects/{subject}/targets/{target}/`) is absent, and the recovery steps
  (`/frontend init {target}`, then `/frontend design`) are unchanged. This is a token carve-out
  of the empty-state narrative, not a rewrite of the refusal logic.
- **`### Element 1 — Pin-Library Ingestion and Runtime Re-read`** (revision) — the ingestion
  glob and the grouping prose. Repoint the glob as above. Preserve verbatim the
  group-by-`page`-field discipline (never parse `pin-id` for page membership) — that rule is
  unchanged and load-bearing. Make the state-summary inputs altitude-aware across the new
  locations.
- **`### Element 3 — Pin-Schema Read Contract`** (surgical revision of read-LOCATION prose
  ONLY) — repoint the "a pin's durable half is three files at `library/{pin-id}/`" sentence
  to the altitude-keyed location. Do NOT touch the eight-key block (see the hard boundary
  above). This is the section where the parity risk lives — edit only the location sentence.
- **`## Suggestion / Browse-and-Reuse Flow`** (revision) — the suggestion priority steps
  whose reuse-by-path-reference language names the flat `library/{pin-id}/` `.astro` path as
  a manual starting reference (priority step 2 region). Repoint the named path to the
  altitude-keyed `render-link` target. Surface the **reference mechanism** at v1 here: the
  state summary / suggestion may name that a page pin composes from section pins (via
  `child-references`) as grounding, without building a rich cross-altitude browse UI.
- **`## Boundaries`** (revision) AND **`## What This Route Does NOT Do`** (insertion) — two
  edits here. (1) The Boundaries read-scope sentence names
  `.context/frontend/subjects/{subject}/targets/{target}/library/` as what the route reads —
  repoint this read-scope to the altitude `design/` folders (the flat `library/` read-scope is
  the same stale location). (2) Add the explicit **v1-scope deferral log**: the reference
  mechanism ships (library reads the graph pins and can name the composition edges), but the
  rich browse-across-altitudes UI (walking the `child-references` graph as a navigable surface,
  cross-altitude filtering/traversal) is **deferred** and logged as deferred. This is the
  durable record that closes AVL A5.

## Sections NOT to TOUCH (verbatim)

- **YAML frontmatter (lines 1–8)** — `name`, `description` (including every trigger phrase),
  `argument-hint`, `user-invocable`, `model`, `effort`. Library's nature is unchanged; this
  is NOT a frontmatter-override task. A frontmatter diff hunk is a finding.
- **The eight-key definition block inside Element 3** — see the hard boundary above. The only
  permitted Element 3 edit is the read-LOCATION sentence.
- **`## Philosophy and Lifecycle Role`** — unless a single location token appears there (run
  the cold-read pre-flight); if it does, carve out only the token, do not rewrite the section.
- **The Pre-init Refusal TRIGGER and recovery steps** — the refusal fires only on an absent
  target tree, and the `/frontend init` → `/frontend design` recovery steps are unchanged. Only
  the bare-`library/`-as-place tokens in the message reconcile (see the scoped carve-out above);
  the refusal logic is not touched.
- **`### Element 2 — Suggestion / Reuse-Dispatch Discipline`** — the dispatch discipline
  (explicit-acceptance rule, the two anti-patterns, the dispatch shapes) is unchanged, EXCEPT
  where a reuse path names the flat `library/{pin-id}/` location as a manual reference (repoint
  the path token only; preserve the discipline prose around it).
- The zero-write assertion everywhere it appears — library still writes no file under any path.

## Cold-read pre-flight (before applying edits)

Run the retired-location token greps from `reconciliation-anchors.md` § "Residue grep" against
the whole live SKILL — these now include a **bare-`library/`-as-place sweep**
(`rg -n -F 'library/' library/SKILL.md`), not only the anchored `library/{pin-id}` /
`library/*/meta.yaml` patterns, so the empty-state narrative tokens (the Pre-init Refusal
"there is no `library/` to browse" and the step-5 "existing-but-empty `library/`" framing) are
surfaced too. Enumerate every hit and classify each as (a) unavoidable metadata /
already-correct, (b) a read-location or read-scope token needing surgical repoint, or (c) a
structural node whose framing depends on the flat location as a place (the empty-state
narrative is exactly this — prose that describes browsing "the `library/` folder" as a place).
A bare-`library/` hit that names the flat folder as a read store or a browsable place is a
type-(b) or type-(c) reconciliation, NOT already-correct; a hit that is a legitimate sibling
reference (e.g., naming the `library` route itself) is type-(a). Handle (b) and (c) in this
same dispatch — do not punt them to an iterate cycle. Record the pre-flight table in your
handoff's Acceptance Reasoning.
