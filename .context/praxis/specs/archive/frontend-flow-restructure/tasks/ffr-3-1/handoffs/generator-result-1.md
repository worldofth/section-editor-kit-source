# Generator Result — ffr-3-1: Pin-schema graph migration, byte-symmetric across six sources

## What was implemented

The pin schema was migrated from a flat, self-contained node to a **graph node**, in one lockstep
change landed byte-symmetric across all six parity sources plus the seventh anchor-describer file
(`frontend-flow-restructure/spec.md` § Data Models). Two new keys, an altitude reconciliation, and
two pre-existing drift fixes were applied. The pin schema grows from six keys to **eight**.

### The two new keys (field names and shapes I chose)

- **`child-references`** — a **list** of the pin's graph edges. Each entry is the re-pointable
  reference triple `{ altitude, id, variant }`, expressed as three **unhyphenated scalar sub-fields**
  (`altitude` = the child pin's altitude; `id` = the child pin's id; `variant` = which of that
  child's variants fills the slot). A page pin's entries name its section pins; a section pin's
  entries name its element pins; an element pin references nothing below it and carries an empty list
  (`child-references: []`). Re-pointing a reference is editing one entry's `variant` (or `altitude`/
  `id`) in place — a first-class operation, not a rebuild.

  *Rationale for the name/shape:* the existing schema is uniformly hyphenated (`variant-basis`,
  `interactivity-flags`, `budget-profile`); `child-references` continues that discipline and reads
  as "this pin's references to its children," which is exactly the graph-edge semantics. I kept the
  entry to **exactly the three triple fields** the spec's core entity names (`{ altitude, id,
  variant }`) rather than adding a fourth slot-name field, because the anchor spec and the prompt
  both define the reference as precisely that triple, and the unhyphenated sub-field names mirror the
  spec's verbatim `{ altitude, id, variant }` so the anchor spec stays byte-consistent with the
  templates. A single list-of-maps keyed on `meta.yaml` matches the prompt's stated shape ("a list of
  reference entries, each entry carrying the three fields").

- **`render-link`** — a **scalar** path to this pin's rendered `.astro` artefact in the Astro project
  tree, relative to the playground `src/` root. It is the two-tree link key: it binds the pin's
  durable `.context/` half (`rationale.md` / `meta.yaml` / `content.md` / the page's
  content-hierarchy `.md`) to its rendered Astro half, so a route holding either half resolves the
  other.

  *Rationale:* a stable 1:1 path map is the minimal binding that satisfies "a route holding the
  `.context/` half can find its rendered counterpart and vice versa" — the reverse lookup resolves
  because the render path is a stable function of the pin. A scalar (not a map) keeps the link key
  simple and the parity contract easy to audit. `render-link` is hyphenated per the schema's
  discipline and unambiguous under `rg -F`.

Both keys are appended after `budget-profile`, giving the canonical order:
`page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`, `budget-profile`,
`child-references`, `render-link`.

### Altitude reconciliation decision

**The folder-dimension vocabulary wins.** The three encodings are made to agree as follows:

- **Folders** stay `pages/` / `sections/` / `elements/` (the collection folders — fixed by the graph
  model, the anchor spec's Requirements/Architecture, and the Phase-7 `init` scaffold).
- **The `meta.yaml` `altitude` scalar** takes the **singular of the folder name**: `page` |
  `section` | `element`. The former top-altitude value `layout` is **retired** in favour of `page`.
- **The `pin-id` scheme** `{page}-{altitude}-{nn}` uses that same singular altitude token, so a
  top-altitude pin for page `home` is `home-page-01` (the `{page}` prefix is the page id, the
  `{altitude}` segment the singular altitude — the two reading `page` for a top-altitude pin is
  coherent, not a collision; explicitly acknowledged in the schema text).
- **The reference triple's own `altitude` sub-field** draws from the same `page`/`section`/`element`
  vocabulary.

The folder vocabulary wins because the folders are load-bearing across the whole restructure and
fixed by the anchor spec; the scalar is the softer target. `layout` → `page` is the forced
consequence of "make the scalar, the folder names, and the pin-id scheme agree."

### Retained keys

`page`, `variant-basis`, `interactivity-flags`, `provenance`, and `budget-profile` (with its five
axis sub-keys `color-strategy`, `typographic-expression`, `depth-materiality`, `motion`, `delight`
and the `restrained`/`considered`/`maxed` vocabulary) are retained unchanged.

### The two pre-existing drift fixes

1. **Five-vs-six-keys drift in the design SKILL** — Phase-4 line said "Populate `meta.yaml`'s **five
   keys**"; Element 4 said "exactly **six keys**." Both now read **"eight keys"** with the full
   eight-key list, agreeing with each other and with the migrated schema.
2. **Stale parity-count / audit-phase prose** — every "four sources"/"four-source"/"four-way" count
   and every "Phase 7" audit reference across the four framework files (`pin-meta.yaml`,
   `pin-rationale.md`, `design/SKILL.md` Element 4, `library/SKILL.md` Element 3) was rewritten to
   **six sources** and **`frontend-flow-restructure` Phase 3 (`ffr-3-review`)**. Sweep returns zero
   residual hits. (Bonus: the library SKILL's Context-Loading step-6 said "**five-key** metadata
   file" — already stale at the six-key state — fixed to "eight-key" under `fix-all-errors`.)

### The three-way anchor split

Extended and stated in every source: the five original keys anchor to `frontend-framework` Data
Models, `budget-profile` anchors to `frontend-quality-floor-and-budgets` Data Models, and the new
`child-references` and `render-link` keys anchor to **`frontend-flow-restructure`** Data Models. The
concrete field shapes were firmed up in `frontend-flow-restructure/spec.md` § Data Models (the
canonical describer / seventh file), then mirrored byte-symmetric into the six audit sources.

**Anchor asymmetry preserved:** exactly as `budget-profile`'s literal token is absent from
`frontend-framework/spec.md`, the new keys' literal tokens `child-references`/`render-link` are kept
**out of both governing specs** (they anchor to `frontend-flow-restructure`, not to either governing
spec). In the two governing specs the third anchor is named by role ("the graph reference and link
keys the restructure adds anchor to `frontend-flow-restructure` Data Models"), so the six-source
literal-token grep for the new keys returns zero in both specs — mirroring the established
`budget-profile` asymmetry the self-check protects.

## Files changed

- `/data/projects/wp-component-editor/.context/praxis/specs/frontend-flow-restructure/spec.md` —
  (seventh anchor-describer) § Data Models firmed up with the concrete `child-references` and
  `render-link` field names/shapes, the reference-triple definition, the altitude reconciliation
  decision, the eight-key ordered list, and the three-way anchor split.
- `/data/projects/wp-component-editor/.frameworks/frontend/templates/pin-meta.yaml` — (source 3,
  canonical template) header rewritten to six-source/Phase-3/three-way-anchor + altitude
  reconciliation; `altitude` placeholder `layout`→`page`; added `child-references` (list-of-triples)
  and `render-link` (scalar) keys. YAML validated: eight top-level keys in order.
- `/data/projects/wp-component-editor/.frameworks/frontend/templates/pin-rationale.md` — (source 4)
  schema-anchor note rewritten to six-source/Phase-3/three-way-anchor, now describing the pin as a
  graph node and naming the two new keys and the two-tree split.
- `/data/projects/wp-component-editor/.frameworks/frontend/routes/design/SKILL.md` — (source 5)
  Phase-4 five-keys→eight-keys drift fix; Element 4 six-keys→eight-keys with the two new key
  descriptions and `altitude` enum `layout`→`page`; Element 4 parity paragraph → six sources / Phase
  3 / three-way anchor / altitude reconciliation / pin-id example `{page}-layout-01`→`{page}-page-01`;
  two altitude-enum prose tokens (`layout`→`page`) at the route intro and the Phase-1 gate sentence.
- `/data/projects/wp-component-editor/.frameworks/frontend/routes/library/SKILL.md` — (source 6)
  Element 3 parity paragraph → six sources / Phase 3 / "sixth source"; six-keys→eight-keys; `altitude`
  scalar `layout`→`page`; added `child-references` and `render-link` bullets; anchor split → three-way;
  hyphenation note extended to the two new keys and the triple sub-fields; Context-Loading
  "five-key"→"eight-key"; state-summary altitude example `layout`→`page`.
- `/data/projects/wp-component-editor/.context/praxis/specs/frontend-framework/spec.md` — (source 1)
  § Data Models parity sentence → six sources / Phase 3 / three-way anchor (new keys named by role,
  literal tokens kept out to preserve asymmetry) + altitude reconciliation clause. Edited **only** §
  Data Models.
- `/data/projects/wp-component-editor/.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md`
  — (source 2) § Data Models parity sentence → six sources / Phase 3 / three-way anchor (new keys by
  role, literal tokens kept out; `budget-profile` literal retained as its anchor). Edited **only** §
  Data Models.

## Sweep Table — altitude `layout`→`page` vocabulary edits

| Candidate site | Decision | Reason |
|---|---|---|
| `pin-meta.yaml` `altitude` placeholder (schema) | fix | Scalar value enum; folder vocab wins |
| `design/SKILL.md` Element 4 `altitude` scalar enum (schema) | fix | Schema-contract value enum |
| `design/SKILL.md` Element 4 `pin-id` example `{page}-layout-01` (schema) | fix | pin-id must use new altitude token |
| `library/SKILL.md` Element 3 `altitude` scalar enum (schema) | fix | Schema-contract value enum |
| `design/SKILL.md` line 14 route-intro altitude enum ("a whole page's layout, one section, or an element") | fix | Vocabulary-coherence: prose-sweep sub-discipline of `cross-source-schema-parity`; token-only rename, behaviour unchanged |
| `design/SKILL.md` line 75 Phase-1 gate altitude enum ("layout, section, or element") | fix | Same — enumerates altitude tokens; would contradict Element 4 if left |
| `library/SKILL.md` line 64 state-summary example ("a layout altitude in-box") | fix | Same — altitude token in an example |
| `pin-meta.yaml` line 15 + `design/SKILL.md` line 160 "retiring the former `layout` value" | keep | Deliberate reconciliation-decision prose naming the retired value; NOT a stale enum |
| `frontend-framework/spec.md` lines 88/137/159/160/167/234 (`layout` in Considered-Alternatives, phase table, Architecture prose, "layout notes") | skip → COORDINATION-NOTE | Outside § Data Models (my only spec edit surface); some are the general word "layout" not the altitude enum |

## Deviations

The concrete field-shape choices (`child-references` list-of-triples; `render-link` scalar path) and
the altitude-vocabulary decision (folder vocab wins, `layout`→`page`) are **pre-approved planner
divergences** — the plan (Phase 2) deliberately deferred these exact shapes to this task.
`pre_approved: true`, `budget_counted: false`.

One judgement call worth flagging (not a scope departure, but recorded for the evaluator): I applied
the `layout`→`page` altitude rename to three **behaviour-adjacent prose** tokens in the two SKILLs
(design intro, design Phase-1 gate, library state-summary example) in addition to the schema-contract
sections. The boundary reserves "route behaviour (later phases)" for Phase 6/8; I treated these three
as **vocabulary-coherence edits** (token-only renames, no flow/logic change) under the
renamed-identifier prose-sweep sub-discipline, because leaving `layout` there would introduce an
in-file contradiction with the migrated `altitude` scalar. See Coordination notes.

## Coordination notes

- **`index.html` vs `.astro` rendered-half naming (open).** Under the two-tree split the rendered
  artefact is the `.astro` file (`render-link` points at it). The four-file descriptions in both
  SKILLs and the templates still name the rendered half `index.html`. I did **not** rename
  `index.html`→`index.astro` across the sources — that is entangled with the **Phase 6** design-route
  rework ("pin into altitude-keyed `design/` folders under the graph schema") and the boundary
  reserves route behaviour for later phases. `render-link`'s value text correctly names the `.astro`
  artefact; the four-file `index.html` token reconciliation is left to Phase 6. `COORDINATION-NOTE
  (open)` for ffr-6.
- **Governing-spec count/audit prose outside § Data Models (open).** `frontend-framework/spec.md`
  still carries "four sources"/"Phase 7" language in its Testing Strategy (line ~267), Acceptance
  Criteria (line ~292), Review Triggers (line ~303), and the recursive-descent contract note (line
  ~206), and `layout` altitude tokens in non-Data-Models prose. These are **outside § Data Models**,
  which the task boundary makes my only edit surface in the governing specs. Left unedited and routed
  to the broader spec-reconciliation the acceptance criterion "both governing specs are reconciled to
  the new shape" implies (documentation phase / a later reconciliation task). `COORDINATION-NOTE
  (open)`.
- **`composition-model.md` not edited** — stays conceptual per boundary (it locks no schema).

## Lessons applied

- **`cross-source-schema-parity` (weight 5)** — the spine of the task. Applied by: (1) authoring the
  canonical field shapes in the anchor spec first, then mirroring them byte-identically into the six
  sources in one change; (2) running the per-key paired-`rg -Fc` self-check across all six sources at
  authoring time (results in Acceptance Reasoning) and confirming the `budget-profile`-style anchor
  asymmetry holds for the new keys (zero in both governing specs); (3) keeping every key hyphenated,
  never underscored, and extending the library SKILL's hyphenation note to the two new keys and the
  triple sub-fields; (4) the prose-level renamed-identifier sweep — `four sources`→`six sources`,
  `Phase 7`→`Phase 3`, `layout`→`page` — not just the key rows (sub-discipline 4); (5) placing each
  anchor/parity sentence the evaluator will `rg -F` for on a **single physical line** (the canonical
  parity sentence and anchor-split sentence each sit on one line in every source).
- **`enumerate-then-reconcile-for-completeness-contracts` (weight 3)** — I did not certify
  completeness from my own row set. I ran the inventory-independent distinct-hyphenated-key
  enumeration over the three YAML-key sources before and after, and reconciled every distinct form to
  exactly one disposition (list in Acceptance Reasoning). The two new keys appear as new rows;
  everything else maps to schema-key / budget sub-key / enum-value / not-a-schema-key.

## Acceptance Reasoning

### Six-source parity table (verbatim key → sources it must appear in → anchor → observed `rg -Fc` counts)

Sources: FW = `frontend-framework/spec.md`, QF = `frontend-quality-floor-and-budgets/spec.md`,
PM = `pin-meta.yaml`, PR = `pin-rationale.md`, DS = `design/SKILL.md`, LS = `library/SKILL.md`.

| key | anchor | FW | QF | PM | PR | DS | LS | verdict |
|---|---|---|---|---|---|---|---|---|
| `page` | FW | 23 | 4 | 8 | 2 | 39 | 26 | present all six ✓ |
| `altitude` | FW | 9 | 4 | 7 | 1 | 14 | 9 | present all six ✓ |
| `variant-basis` | FW | 1 | 2 | 1 | 2 | 4 | 3 | present all six ✓ |
| `interactivity-flags` | FW | 4 | 1 | 1 | 2 | 4 | 2 | present all six ✓ |
| `provenance` | FW | 1 | 2 | 1 | 2 | 3 | 2 | present all six ✓ |
| `budget-profile` | QF | **0** | 7 | 2 | 4 | 9 | 3 | FW=0 asymmetry preserved ✓ |
| `child-references` | **FFR** | **0** | **0** | 3 | 2 | 3 | 3 | new key; FW=0 & QF=0 mirror `budget-profile` asymmetry ✓ |
| `render-link` | **FFR** | **0** | **0** | 2 | 2 | 3 | 3 | new key; FW=0 & QF=0 mirror asymmetry ✓ |
| `color-strategy` | QF (sub) | 0 | 4 | 1 | 0 | 2 | 2 | budget sub-key; present where budget-profile expands ✓ |
| `typographic-expression` | QF (sub) | 0 | 3 | 1 | 0 | 2 | 2 | budget sub-key ✓ |
| `depth-materiality` | QF (sub) | 0 | 3 | 1 | 0 | 2 | 2 | budget sub-key ✓ |
| `motion` | QF (sub) | 0 | 22 | 1 | 0 | 9 | 2 | common-prose axis word; presence-parity ✓ |
| `delight` | QF (sub) | 0 | 9 | 1 | 0 | 3 | 2 | common-prose axis word; presence-parity ✓ |

(`0` shown where a source legitimately omits an anchor-specific key. The new keys' `FW=0, QF=0`
column is the load-bearing evidence that the migration mirrors the established `budget-profile`
anchor asymmetry rather than leaking literal tokens into the governing specs.)

### Enumerate-then-reconcile — distinct hyphenated `key:` forms across PM + DS + LS (per-form disposition)

| distinct form | disposition |
|---|---|
| `budget-profile:` | byte-symmetric schema key (present in all its sources) |
| `child-references:` | **new** byte-symmetric schema key (PM/PR/DS/LS + anchor spec) |
| `render-link:` | **new** byte-symmetric schema key (PM/PR/DS/LS + anchor spec) |
| `variant-basis:` | byte-symmetric schema key |
| `interactivity-flags:` | byte-symmetric schema key |
| `color-strategy:` | `budget-profile` sub-key |
| `typographic-expression:` | `budget-profile` sub-key |
| `depth-materiality:` | `budget-profile` sub-key |
| `in-box:` | enum value of `variant-basis` (not a schema key) |
| `out-of-box:` | enum value of `variant-basis` (not a schema key) |
| `budget-axes:` | design-contract block name (not a pin-schema key) |
| `argument-hint:` | SKILL YAML frontmatter (not a pin-schema key) |
| `auto-dispatch:` | SKILL frontmatter/prose (not a pin-schema key) |
| `phase-gated:` | SKILL frontmatter (not a pin-schema key) |
| `user-invocable:` | SKILL frontmatter (not a pin-schema key) |
| `subject-scoped:` | prose adjective (not a pin-schema key) |
| `prefers-reduced-motion:` | CSS/motion prose (not a pin-schema key) |

`motion:`/`delight:` and the triple sub-fields `altitude`/`id`/`variant` are single unhyphenated
words and correctly do not appear in the hyphenated-form sweep (covered by the six-source paired-grep
above). No distinct hyphenated form is unaccounted-for, and no form appears in some YAML-key sources
but not others where it should be symmetric. Completeness contract satisfied.

### Drift fixes and anchor-split confirmation

- Design-SKILL count phrases now read "eight keys" in both the Phase-4 line and Element 4 — five-vs-six
  drift resolved; every count phrasing agrees with the eight-key set. Library SKILL reads "eight-key"
  and "eight keys."
- `four source|four-source|four-way|Phase 7` sweep across the four framework files: **zero hits.**
- The three-way anchor split (FW → five originals; QF → `budget-profile`; FFR → the new reference/link
  keys) is stated in all six sources plus the anchor spec, with the literal-token asymmetry preserved
  in the two governing specs.
- `pin-meta.yaml` parses as valid YAML with eight top-level keys in canonical order.
