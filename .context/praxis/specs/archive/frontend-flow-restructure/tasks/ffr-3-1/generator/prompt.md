# Generator — ffr-3-1: Migrate the pin schema to the graph model, byte-symmetric across all six parity sources

You are a generator performing the single most schema-sensitive change in the `frontend-flow-restructure` spec: migrating the pin schema from a flat self-contained four-file node to a **graph node** — a page pin cites its section pins, a section pin cites its element pins, each reference names a re-pointable child variant, and a link key binds the pin's durable `.context/` half to its rendered Astro half. You add the reference keys, the link key, and reconcile altitude-as-folder with the existing `meta.yaml` scalar and `pin-id` scheme, and you do it in **one lockstep change that stays byte-symmetric across all six parity sources**. You also fix two pre-existing drifts.

Working directory: `/data/projects/wp-component-editor/`. All file operations use this as the base. This is a markdown/YAML deliverable — there is no code to build or run; the byte-symmetric parity audit is the gate.

`grep` is aliased to `rp` in this shell — use the Grep tool, or call `rg` directly; use `rg -F` for literal-brace/metacharacter matches.

## The load-bearing discipline: byte-symmetric across six sources, in one change

This task is governed by `cross-source-schema-parity` (weight 5). The pin schema is held **byte-symmetric across six parity sources**. Every key you add, rename, or reshape must land in ALL SIX in the same change, with identical key names (hyphenated, never underscored), identical value shapes, and identical list-vs-scalar-vs-map forms. A key that lands in five sources and not the sixth is the exact failure this discipline exists to prevent — a downstream reader inherits whichever source it happens to follow.

The six byte-symmetric parity sources are:

1. `.context/praxis/specs/frontend-framework/spec.md` § Data Models — **canonical anchor for the five original keys** (`page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`)
2. `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` § Data Models — **canonical anchor for `budget-profile`**
3. `.frameworks/frontend/templates/pin-meta.yaml`
4. `.frameworks/frontend/templates/pin-rationale.md`
5. `.frameworks/frontend/routes/design/SKILL.md` Element 4 (the pin-artefact format)
6. `.frameworks/frontend/routes/library/SKILL.md` Element 3 (the pin-schema read contract)

Templates (sources 3–4) are canonical; the two SKILLs (5–6) align to the templates; each spec's Data Models is canonical for the keys anchored to it. Never edit a template or a Data Models section to match a SKILL — align the SKILL to the templates and Data Models.

## What the migration must accomplish

Ground every decision in the live composition model and both specs' Data Models (read them at runtime — see the runtime-read list). The graph migration adds, across all six sources in lockstep:

- **Reference keys.** A page pin carries references to its section pins; a section pin carries references to its element pins. Each reference expresses the spec's core entity — the triple `{ altitude, id, variant }` — naming a specific child pin (by altitude and id) and which of that child's variants fills a slot. A reference is re-pointable: aiming a parent's slot at a different child variant is a first-class operation. **You decide the concrete field name and YAML shape** (a list of reference entries on `meta.yaml`, each entry carrying the three fields) — choose hyphenated key names consistent with the existing schema's hyphenation discipline, and apply your chosen shape byte-identically across all six sources. Elements do not reference children (a button references nothing below it); pages reference sections, sections reference elements.

- **The link key.** A pin splits across two trees: its rendered artefact (the `.astro` page/component) lives in the Astro project tree; its durable text (the page's content-hierarchy `.md`, and each pin's `rationale.md` / `meta.yaml` / `content.md`) lives under `.context/`. A **link key** binds the two halves so a route holding the `.context/` half can find its rendered counterpart and vice versa. Choose the link key's field name and shape and land it byte-symmetric across all six sources.

- **Altitude reconciliation.** Today `altitude` is a first-class `meta.yaml` scalar (values `layout` / `section` / `element`) that is also echoed in the `pin-id` scheme `{page}-{altitude}-{nn}`. The graph model promotes altitude to a **folder dimension** (`pages/` / `sections/` / `elements/` siblings under a target; pages and sections carry `wireframes/` and `design/`, elements carry only `design/`). Reconcile the three encodings coherently: the folder-encoded altitude, the `meta.yaml` `altitude` scalar, and the `pin-id` ordinal scheme. Resolve the vocabulary tension explicitly (the folder dimension reads `pages`/`sections`/`elements` while the current scalar reads `layout`/`section`/`element`) — state which vocabulary wins and make the scalar, the folder names, and the `pin-id` scheme agree. Record the reconciliation identically across all six sources.

- **Retain the existing keys.** `page`, `variant-basis`, `interactivity-flags`, `provenance`, and `budget-profile` (with its five expressive-axis sub-keys `color-strategy`, `typographic-expression`, `depth-materiality`, `motion`, `delight` and the `restrained`/`considered`/`maxed` level vocabulary) are retained unchanged. Do not drop or reshape them.

## The three-way anchor-split (extend it, do not relax byte-symmetry)

The anchor split names which source is canonical for which keys; it does NOT relax byte-symmetry — every key still appears in every source. Under the graph model the split becomes three-way:

- Original five keys (`page` through `provenance`) → anchored to `frontend-framework/spec.md` Data Models.
- `budget-profile` → anchored to `frontend-quality-floor-and-budgets/spec.md` Data Models.
- **The new reference keys and link key → anchored to THIS spec (`frontend-flow-restructure/spec.md`) Data Models.**

Because the new keys anchor to this spec, `frontend-flow-restructure/spec.md` § Data Models is the **canonical describer** for their exact field shapes — and Phase 2 deliberately deferred those shapes to you. So this task edits a **seventh file** beyond the six-source audit set: firm up the reference-key and link-key field shapes in `frontend-flow-restructure/spec.md` § Data Models as the canonical anchor, then land those exact shapes byte-symmetric across the six audit sources. Extend the anchor-split note in each of the six sources so it names the third anchor (this spec) for the new keys, exactly as the note today names the framework spec for the five and the quality-floor spec for `budget-profile`. The six-source byte-symmetric audit stays six-source; `frontend-flow-restructure/spec.md` is the anchor-describer that the six mirror for the new keys, parallel to how the two governing specs anchor the existing keys.

## Two pre-existing drifts to fix in this same change

Both are called out in the plan and the research doc; fix them as part of the lockstep migration:

1. **Five-vs-six-keys drift in the design SKILL.** `.frameworks/frontend/routes/design/SKILL.md` line ~113 (Phase 4 — Pin to the Library) says "Populate `meta.yaml`'s **five keys** (`page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`)" — omitting `budget-profile`. Element 4 (line ~156) correctly says "exactly six keys". Update the Phase-4 line so its key count and key list agree with Element 4 (and with whatever the new total becomes once the reference/link keys are added). Every count phrasing across the SKILL must agree with the actual key set.

2. **Stale parity-count / audit-phase prose.** All four framework files (`pin-meta.yaml` header, `pin-rationale.md`, `design/SKILL.md` Element 4, `library/SKILL.md` Element 3) still say the schema stays byte-symmetric across **"four sources"** and is "audited in **Phase 7**". The true count is six sources (both governing specs' Data Models are two distinct sources, not one), and the audit is THIS spec's Phase 3 (the `ffr-3-review` parity audit), not the closed governing specs' Phase 7. Update every "four sources"/"four-source"/"four-way" count and every "Phase 7" audit reference to the correct six-source count and this spec's Phase-3 audit, byte-symmetric across all four files. This is the renamed-identifier prose sweep sub-discipline of `cross-source-schema-parity` — sweep the count language in prose, not just the key rows.

## Six-source parity table and pre-publish self-check (fold-in from the parity-briefing template)

This spec authors no separate `context-references.md`; the parity briefing lives here in the prompt. Before you publish, you MUST run a paired-grep self-check confirming every schema key resolves in every source it belongs to.

Build the parity table as you author. For each key in the final schema, record: the verbatim key string, the six sources it must appear in, and its anchor spec. Then run a self-check of this shape (one paired-grep per key, extended to your new keys):

```bash
cd /data/projects/wp-component-editor/
echo "=== Six-source pin-schema parity self-check ==="
for key in page altitude variant-basis interactivity-flags provenance budget-profile \
           <your-new-reference-key> <your-new-link-key> \
           color-strategy typographic-expression depth-materiality motion delight; do
  echo "--- $key ---"
  rg -Fc "$key" \
    .context/praxis/specs/frontend-framework/spec.md \
    .context/praxis/specs/frontend-quality-floor-and-budgets/spec.md \
    .frameworks/frontend/templates/pin-meta.yaml \
    .frameworks/frontend/templates/pin-rationale.md \
    .frameworks/frontend/routes/design/SKILL.md \
    .frameworks/frontend/routes/library/SKILL.md
done
# anchor-split + count-fix prose sweep
rg -n 'four source|four-source|four-way|Phase 7' \
  .frameworks/frontend/templates/pin-meta.yaml .frameworks/frontend/templates/pin-rationale.md \
  .frameworks/frontend/routes/design/SKILL.md .frameworks/frontend/routes/library/SKILL.md
rg -n 'five keys|six keys|seven keys' .frameworks/frontend/routes/design/SKILL.md
```

Every key must return a non-zero count in each source it belongs to (the two anchor-specific keys legitimately live in their own anchor spec plus the templates and both SKILLs — `budget-profile` is NOT in `frontend-framework/spec.md` at all, and the five originals are NOT *anchored* in `frontend-quality-floor-and-budgets/spec.md`, though they may appear there incidentally in Architecture prose; mirror that established asymmetry for the new keys' anchor spec). The "four source"/"Phase 7" sweep must return zero hits after your fix; the design-SKILL count-phrase sweep must show every count agreeing with the real key set. Fix any zero-hit-where-expected or leftover-stale-count before publishing — a drift caught here is one the evaluator will otherwise flag.

Note `rg -Fc` counts matching lines, not occurrences; two hits on one line count as 1. That is fine for presence-parity. For the common-prose axis words `motion` and `delight`, a non-zero count is presence-parity, not an exact-count contract.

## Enumerate-then-reconcile (completeness of the key surface)

This task also carries `enumerate-then-reconcile-for-completeness-contracts` (weight 3). Your migration claims exhaustive, symmetric coverage of the pin-schema key surface — a completeness contract. A sample cannot certify it. Before publishing, run an inventory-INDEPENDENT distinct-key enumeration over the six sources and reconcile every distinct hyphenated key form to exactly one disposition (a byte-symmetric schema key present in all its sources / an anchor-specific key / a sub-key of `budget-profile` / a deliberately-not-a-schema-key match such as prose using a hyphenated word). Do not seed the enumeration from your own row set — sweep the sources directly:

```bash
cd /data/projects/wp-component-editor/
rg -oI '[a-z][a-z-]*-[a-z][a-z-]*:' \
  .frameworks/frontend/templates/pin-meta.yaml \
  .frameworks/frontend/routes/design/SKILL.md \
  .frameworks/frontend/routes/library/SKILL.md | tr -d ' ' | sort -u
```

This sweep intentionally covers the three YAML-key-bearing sources (the two templates and the two SKILLs express keys as `key:` YAML/inline forms — `library/SKILL.md` and `design/SKILL.md` both list the keys inline; `pin-meta.yaml` is native YAML). It deliberately omits `pin-rationale.md` (which carries the schema as `##` section headers, not YAML keys) and both specs' Data Models (prose) — those are covered by the six-source paired-grep above. The distinct-key enumeration is thus complementary to, not a substitute for, the six-source presence-parity check; it is not a six-source enumeration gap. Reconcile each distinct form; an unaccounted key form that appears in some sources but not others is exactly the drift the discipline targets. Record the reconcile output (the per-key disposition list) in your handoff's Acceptance Reasoning so the evaluator and reviewer can replay it — "the sweep ran" is not "the tail was reconciled".

## Predecessor Output — the current schema state (read the live files before drafting)

Phase 2 (ffr-2-1) authored `.frameworks/frontend/references/composition-model.md`, which describes the reference entity `{ altitude, id, variant }`, the link key, and altitude-as-folder **conceptually** and deferred every concrete field name to you — it locks no schema and must NOT be edited into a seventh parity source. Phase-2 review Appendix A returned READY: `pin-meta.yaml` still has no reference/link keys, and both governing specs' Data Models sections are unchanged. You start from an unpinned schema.

The current pin schema, verbatim (confirm against the live files — they are authoritative over this snapshot):

- `pin-meta.yaml` top-level keys, in order: `page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`, `budget-profile`. `budget-profile` sub-keys: `color-strategy`, `typographic-expression`, `depth-materiality`, `motion`, `delight` (each `{restrained|considered|maxed}`).
- `pin-rationale.md` sections, in order: `## Why this one won`, `## Tokens and decisions it embodies`, `## Interactivity carried forward`, `## Provenance`.
- `frontend-framework/spec.md` § Data Models describes the five original keys and still says the schema is byte-symmetric across "four sources" audited "in Phase 7". Its Architecture Overview already carries the ffr-2-3 reopened-composition narrative (the triple, altitude-as-folder, two-tree split, all deferred to Phase 3) — that narrative is context, not a locked schema.
- `frontend-quality-floor-and-budgets/spec.md` § Data Models anchors `budget-profile` and describes the five expressive axes; same "four sources"/"Phase 7" staleness.
- `design/SKILL.md`: Element 4 (line ~152–160) is the canonical six-key description; line ~113 carries the stale "five keys" phrasing to fix; the `pin-id` scheme `{page}-{altitude}-{nn}` is stated at Element 4.
- `library/SKILL.md`: Element 3 (line ~107–128) is a pure-consumer six-key read contract; consistent "six keys" throughout; carries the hyphenation-discipline note.
- `frontend-flow-restructure/spec.md` § Data Models (this spec) describes the reference entity, the pin's new reference/link keys, and the three-way anchor split at a Data-Models level, with the exact field shapes deferred to this task — this is your canonical anchor to firm up.

Read the current state of every one of these files before making changes — do not assume contents from this description. Line numbers drift; the live file wins.

## Runtime-read list (empty context array), live-files-win override

The `context` array for this step is intentionally empty. Read every file below at the start of your session and treat the live file as authoritative over any excerpt in this prompt. If a source has drifted since this prompt was written, the live source wins — proceed against it, do not fail.

- The six parity sources (listed above) — the migration targets and audit set.
- `.context/praxis/specs/frontend-flow-restructure/spec.md` — the anchor for the new keys (edit its Data Models to lock the shapes); also Architecture Overview + Requirements + the Assumption Validation Log (row **A4** is the row this migration and the Phase-3 audit exercise).
- `.frameworks/frontend/references/composition-model.md` — the conceptual model (the triple, link key, altitude-as-folder, two-tree split) you turn into concrete field shapes. Do NOT edit it.
- `.context/praxis/research/frontend-flow-restructure-research.md` § 3 — the six-source enumeration, the anchor-split discipline, and the "page is the sole cross-artefact join key / reference keys exist in zero files today" analysis.
- `.frameworks/frontend/routes/design/adversarial-pre-read.md` and any pin-consuming prose — only to confirm you are not leaving a downstream reader pointed at an old shape (do not edit; Phase 6 owns the design route rework).

## Boundaries

You edit exactly the six parity sources plus `frontend-flow-restructure/spec.md` § Data Models (the seventh anchor file). You do NOT edit `composition-model.md` (it stays conceptual), the `init/SKILL.md` inline infra mirrors (Phase 7 / ffr-7-1 owns those), the wireframe/content-hierarchy/design/library route *behaviour* (later phases), the gate scripts, or any `.ts`/`.tsx`/`.php`/playground file. You do not run git staging or commits — the orchestrator commits. You may run `git diff` / `git log` to ground yourself. You do not spawn sub-agents.

If a finding seems to require editing a file outside this set, stop and record it as a `COORDINATION-NOTE (open):` for the documentation step to carry forward, rather than expanding scope.

## Lessons to apply

Two lessons are prescribed; embed them, do not copy them verbatim:

- **`cross-source-schema-parity` (weight 5)** — the whole spine of this task. Cross-check parity at authoring time (paired-grep self-check per key across all six sources); pin each anchor with a single-line "anchored to `<spec>`; any drift is a finding" sentence in the appropriate sources; keep key names hyphenated never underscored; sweep the prose-level count language (`four sources` → `six sources`, `Phase 7` → this spec's Phase-3 audit), not just the key rows. Single-line pin discipline: any pin/anchor sentence the evaluator will `rg -F` for must sit on one physical line.
- **`enumerate-then-reconcile-for-completeness-contracts` (weight 3)** — certify the completeness of the key surface with an inventory-independent distinct-key enumeration reconciled row-by-row, and put the reconcile OUTPUT in your handoff.

## Output format

Write your result to `handoffs/generator-result.md` per `.context/praxis/templates/handoff/generator-result.md`: what was migrated and why; the exact new reference-key and link-key field names/shapes you chose and the rationale; the altitude reconciliation decision (which vocabulary won across folder / scalar / `pin-id`); every file changed (the six sources + `frontend-flow-restructure/spec.md`); the two drift fixes; a **Deviations** section (the concrete field-shape and altitude-vocabulary choices are pre-approved planner divergences — the plan deferred them to you — record them `pre_approved: true`; any further departure is a runtime deviation); a **Lessons-applied** section naming both prescribed lessons with evidence; and an **Acceptance Reasoning** section carrying the per-key six-source parity table (with paired-grep counts), the enumerate-then-reconcile per-key disposition list, and confirmation that both drifts are fixed and the three-way anchor-split is stated in every source.

After completing all migration work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only, not what you migrated.
