# Generator Result — ds-4-1

## What was implemented

Authored the two contracts that make SEK docs-site screenshots a drift-resistant,
reproducible deliverable, per the spec's Data Models section and the plan's §6
"Screenshots — major deliverable" brief. No captures were taken (that's ds-4-2) and no
docker stack was brought up.

**The manifest** (`docs-site/src/assets/screenshots/manifest.yaml`) is a single top-level
`captures:` list of 23 draft records, each carrying all six required fields (`id`,
`description`, `source.url`, `source.viewport`, `source.selector`,
`source.reducedMotion`, `path`, `consumedBy`). Every family named in the plan's draft set
is represented by at least one concrete entry:

- **Editor states** (6): empty state, populated section list, an expanded section's
  fields, drag-handle reorder, duplicate/remove confirm, add-section picker.
- **Nesting** (3): `children`, `tabs`, `repeater` expanded in the editor.
- **Field UX** (3, representative per the prompt's "small representative set" guidance):
  `post-object` (compound/relational), `wysiwyg` (rich text), `select` (closed choice —
  ties to the existing worked page from ds-3-2).
- **Lost values** (1): the Inactive Fields panel.
- **Source view** (1) and **undo/redo** (1): the JSON source view and the undo/redo
  toolbar.
- **Live preview** (1): the 40/60 split-pane.
- **Config Editor admin UI** (2): the section list and a section's Content/Options
  field-editor tabs (free plugin's `sek-config` menu, confirmed in research).
- **Premium admin surfaces** (3): Section Usage (`#sek-section-usage-list`), Mass
  Migration (`#sek-mass-migration-admin`), Global Sections — all sourced from the premium
  showcase (`sek.dev.tom-hopkins.com`), all with product-tier-label-only descriptions.
- **Frontend render** (2): one shot per showcase stack (free classic-theme hero, premium
  Sage-theme CTA-block-after-scroll), demonstrating the render works on both stacks.

Default viewport across the draft set is `1920x1080`; no per-shot exceptions were needed
at this stage. Selectors are `full` throughout except the two premium surfaces with
research-confirmed DOM ids — I deliberately did not fabricate CSS selectors for shots
whose DOM structure wasn't verified against live source (see Deviations).

**The recipe** (`docs-site/src/assets/screenshots/RECIPE.md`) documents, in order: the
manifest schema (field table + how to add a record + the `consumedBy` convention), the
determinism rule (`agent-browser set media reduced-motion` first, non-negotiable), the
screenshot command's absolute-path/`--full`-before-path discipline (citing
`commands.json` `browser-testing.screenshot` as the source of truth), interaction
discipline (`snapshot -i` first, `-s` scoping for wysiwyg), one-stack-at-a-time guidance
naming both stacks and their base URLs, pointers to the two canonical command references
instead of re-deriving every flag, and a closing "Known gaps for ds-4-2 to confirm"
section naming the three places this draft manifest made a best-guess rather than a
verified claim.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/manifest.yaml` —
  new file. 23 draft capture records covering every family named in the plan's draft set
  plus the three confirmed premium admin surfaces.
- `/data/projects/wp-component-editor/docs-site/src/assets/screenshots/RECIPE.md` — new
  file. The reproducible capture procedure: schema doc, determinism rule, path/flag
  discipline, interaction discipline, one-stack-at-a-time guidance, canonical-reference
  pointers, and a known-gaps section for ds-4-2.

`docs-site/src/assets/` did not exist before this task; both files live under the new
`docs-site/src/assets/screenshots/` directory, outside the routed
`docs-site/src/content/docs/` collection, per the task's directive.

## Deviations

None from the task's core instructions, but I want to surface three places where I
deliberately chose an honest best-guess over a fabricated-looking precise value, all
called out explicitly in RECIPE.md's "Known gaps for ds-4-2 to confirm at capture time"
section rather than silently baked into the manifest:

1. **`config-editor-field-tabs-content-options`** guesses the section handle `hero` in
   its URL query string (`&section=hero`) — the research doc doesn't name the Fieldwork
   demo's actual section handles, only that "hero" and "cta" appear as example handles
   elsewhere in the codebase's test fixtures (`preview.test.ts`). Flagged for ds-4-2 to
   confirm against the live Config Editor section list before capturing.
2. **Frontend render selectors use `full`, not a scoped CSS selector.** I traced
   `$sekAttr` through the render pipeline (`rg sekAttr`) and confirmed via
   `SectionRenderServiceTest::test_renderSectionInstance_always_passes_empty_sekAttr` and
   the README's "`data-section-id` ... renders only inside the preview iframe" note that
   there is no stable `data-section-id` anchor on a direct front-end page render — only
   inside the preview iframe path. Rather than fabricate a plausible-but-unverified
   per-block CSS class, I used `full` (a documented valid value) and described the
   intended crop in prose, with a note in RECIPE.md that a block's own wrapper class may
   be a better scope once inspected live.
3. **The free showcase's Fieldwork demo post id is unconfirmed** in research (only the
   premium showcase's id `4` is). `editor-empty-state` sidesteps this entirely by using a
   fresh `post-new.php?post_type=page` URL (also documented in `commands.json` as
   `wordpress.new-page-url`) instead of guessing a free-showcase post id — which also
   happens to be the semantically correct choice for an "empty state" shot. All other
   editor-state/nesting/field-UX/lost-values/source-view/undo-redo/live-preview shots use
   the confirmed premium showcase post 4, since the SEK editor UI for these families is
   shared code between editions (only `global-section` is premium-gated per the
   research's Field boundary section) and post 4 is the one confirmed populated-Fieldwork
   post id available.

No schema field was shaped differently than specified — all six fields
(`id`/`description`/`source{url,viewport,selector,reducedMotion}`/`path`/`consumedBy`)
match the spec's Data Models section and the prompt's field list verbatim.

## Lessons applied

The task's prescribed `lessons` array is empty (not stated explicitly in the prompt body,
but no lessons were named in the task briefing beyond the load-bearing project
conventions cited throughout). One universal shaped the work regardless:
`test-failures-never-out-of-scope` (weight 5) — the prompt's acceptance-gate self-check
required the manifest to parse as YAML before declaring done; I ran the parse check via
`docs-site/node_modules/yaml` (resolved by absolute path after an initial relative-path
`MODULE_NOT_FOUND`), verified all 23 records carry all six required fields programmatically
(not just by eye), verified there are no duplicate `id`s, and did not declare the task
done until that check passed green.

`spec-assumption-verification` was also load-bearing in spirit even though it's not in
this task's lesson set: rather than assume a plausible frontend section-scoping selector
or a plausible Config Editor query-param shape, I traced the `$sekAttr` mechanism through
source (`SectionRenderServiceTest.php`, README.md) before deciding how to represent the
frontend-render selectors, and confirmed the `sek-config` menu slug against the research
doc rather than guessing it.
