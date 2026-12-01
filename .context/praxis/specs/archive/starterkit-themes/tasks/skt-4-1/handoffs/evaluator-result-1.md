# Evaluator Result: skt-4-1

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

# Precondition check
validations_array: []  # confirmed empty in tasks/index.yaml (line 248); markdown-only evaluator variant applies
lessons_array: []      # confirmed empty (line 254); no Phase C, no Phase A

## Phase S — Structural Verification

- `git status` shows exactly the expected diff: one untracked new file
  `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` (plus the new
  `vocabulary/` directory), plus this task's own handoff bookkeeping
  (`handoffs/generator-result-1.md`, `handoffs/process-reflection-generator.md`) and a modified
  `handoffs/index.yaml`. No `.php`, `.tsx`, `.astro`, or YAML source-tree file appears in the
  diff. PASS.
- Independently counted the numbered section headings via
  `rg -n "^## [0-9]+\." fieldwork-vocabulary.md`: headings `## 1.` through `## 12.` all present,
  exactly twelve, no gaps or duplicates (Hero, Feature highlights, Media/showreel, Testimonial,
  Team/people, Pricing plans, Job listing, Event/schedule, Tabbed details/FAQ, Related articles,
  Find us, Reusable callout). PASS.

## Phase P — Pattern-Parity (data-shape fidelity)

Read `kitchen-sink.blade.php` in full (328 lines) and spec.md's Data Models section (lines
189-211) and spot-checked every compound/nested shape the doc pins against them:

- `link` `{label, type, url, page, pageTitle, anchor, target}` — matches `kitchen-sink.blade.php`
  line 186 comment and spec.md line 196. PASS.
- `gallery` `[{id, url, alt, thumbnail}]` — matches line 171 comment and spec.md line 197. PASS.
- `file` `{id, url, filename, mime}` — matches line 161 comment and spec.md line 197. PASS.
- `address`/`location` `{formatted, lat, lng, placeId}` — matches lines 199, 219 comments and
  spec.md line 197-198. PASS.
- `map` `{lat, lng, address}` — matches line 209 comment and spec.md line 198. PASS.
- `block-padding` `[{breakpoint, start, end}]` — matches line 229 comment and spec.md line 198.
  PASS.
- `range` (dual) `"min,max"` — matches line 140 comment and spec.md line 199. PASS.
- `date-range` `"start,end"` — matches line 119 comment and spec.md line 199. PASS.
- `children` as `Section[]` accessed at `values.<handle>` — matches lines 298-313 (explicit
  `$child['values']['itemTitle']` access pattern) and spec.md line 200. Doc's warning "never
  `$child['fieldHandle']`" is consistent with the template's actual access pattern. PASS.
- `sections` as `[{handle, values}]` — matches lines 276-295 (`$section['handle']`,
  `$section['values']`) and spec.md line 200. PASS.
- `tabs` nested under tab-handle keys — matches lines 258-273
  (`$ksTabs['tabOne']['tabOneHeading']`) and spec.md line 200-201. PASS.

All eleven pinned compound/nested shapes verified byte-for-byte against both the authoritative
template and the spec's Data Models section. No wrong nesting level, no wrong key name found.

**Five inferred shapes (post-object, taxonomy, user, menu, shortcode)** — confirmed absent from
`kitchen-sink.blade.php` (no `ksPostObject`/`ksTaxonomy`/`ksUser`/`ksMenu`/`ksShortcode` handles
in the 328-line file), so the doc's provenance claim that these are not kitchen-sink-covered
holds. Read all five source files directly and confirmed the TypeScript interfaces match the
doc's stated shapes exactly:
- `PostObjectField.tsx:14` `PostObjectData {id, title, type, url}` — matches doc verbatim.
- `TaxonomyField.tsx:14` `TaxonomyTermData {id, name, slug, taxonomy}` — matches doc verbatim.
- `UserField.tsx:15` `UserData {id, name, avatar}` — matches doc verbatim.
- `MenuField.tsx:19` `MenuData {id, name, slug, locations}` — matches doc verbatim.
- `ShortcodeField.tsx:19` `ShortcodeFieldValue {tag, atts: Record<string,string>, content?}` —
  matches doc verbatim, and independently corroborated against
  `helpers.php`'s `sek_compose_shortcode_value()`.

Field-to-section mapping vs. `content-hierarchy.md`'s per-block prose: manually cross-checked
all twelve blocks' field lists against the per-block "Renders X, Y, Z" prose sentences and demo
bullet lists in `content-hierarchy.md` — every field type assignment in the vocabulary doc
traces correctly to the corresponding block's prose.

**Observation (non-blocking).** `content-hierarchy.md`'s trailing "Field-output coverage" HTML
comment (lines 151-159) is itself internally inconsistent with the file's own per-block prose in
more places than the two instances the generator's Deviations section calls out (e.g., it
attributes `calendar`/`datetime`/`date-range`/`time` to block 5, but block 5's prose is
Team/people with no date fields — those types are described only in block 8's prose,
Event/schedule; it attributes `children` to block 3 rather than block 5). The vocabulary doc's
own field-type→block map (Coverage summary) consistently follows the *current per-block prose*
rather than the stale trailing comment, which is the correct authoritative source per this task's
own briefing ("field-to-section assignment... trace to content-hierarchy.md's per-block prose").
This reads as a pre-existing staleness defect in `content-hierarchy.md`'s own trailing comment
(plausibly left over from an earlier block ordering), not a defect introduced by this task's
deliverable. Flagging for visibility, not as a Phase P finding — the vocabulary doc's mapping is
demonstrably correct against the authoritative prose in every block checked.

## Phase Q — Qualitative Review

- **Block-12 rework: correct and honest.** `rg -n -i 'global-section'
  fieldwork-vocabulary.md` returns 12 hits, all inside the exclusion note, the Coverage summary's
  "35-type count" section, and the Data-shape provenance table's explicit "(excluded, not part of
  this doc's showcased types)" row — never as a live block-12 field. Block 12's field table (lines
  473-477) lists exactly `embeddedCta` (sections), `newsletterForm` (shortcode), `primaryLink`
  (link) — three fields, `global-section` absent. The doc states explicitly, in its own dedicated
  "Block-12 rework (pre-approved, assumption A8)" subsection, that `global-section` "stays premium
  and is intentionally excluded from this free-kit vocabulary," naming the specific premium
  infrastructure it depends on (custom DB table, seven REST routes, repository,
  `ConfigLoader` rejection of nested `global-section`). PASS — not a silent omission.
- **The 35-vs-36 count handling is transparent, not a silent miscount.** The task's briefing
  (this evaluator prompt) directs the doc to record 35 non-`password` types. The doc's Coverage
  summary states the task-directed 35-count derivation (36 content-hierarchy baseline minus the
  one `global-section` exclusion) AND, in a clearly labelled "Honesty note on the exact count"
  subsection, reports that this document's own fresh, independent enumeration of the twelve
  blocks' actual field assignments totals 36 (not 35) — attributing the one-type gap to the same
  trailing-comment staleness in `content-hierarchy.md` noted above (specifically the
  `select-single`/block-3 and `address`/`map`/`location`/block-11 inconsistencies it names
  explicitly), not to a second field-type omission of its own. The load-bearing fact — that
  `global-section` is the one and only type this document deliberately drops — is stated
  unambiguously regardless of which count (35 or 36) is read. This is exactly the honest,
  traced-not-fabricated disclosure the task's Deviations discipline calls for; it is not a
  compliance failure of the "record 35" instruction, since the doc gives the reader both numbers
  and explains the delta rather than silently picking one.
- **Demo content is grounded, not lorem.** Spot-checked pricing (Starter £2,400/Studio
  £6,000+Most popular/Partner custom — matches content-hierarchy.md lines 84-86 exactly), team
  (Sam Ellery/Marco Reyes/Jen Okafor with matching roles, emails, departments — matches lines
  74-76), job listing (role/salary band/contract type/skills — matches lines 94-98), event (date/
  doors/starts/run — matches lines 105-109), related articles (three post titles/tags/author/menu
  — matches lines 125-128), find us (address/email/phone — matches lines 135-138), and callout
  (heading/body/newsletter copy/primary link — matches lines 146-149). All extensions beyond
  content-hierarchy's literal bullets (3 extra gallery shots, the newsletter shortcode tag,
  Find Us's synthetic lat/lng/placeId, date/time string formatting) are called out inline as
  authored/inferred, not silently presented as sourced. PASS.
- **Usability for Phase 5/6.** All twelve blocks carry label, handle, templatePath (Blade dotted
  `blocks.<name>` + classic `blocks/<name>.php` — verified present in every block heading), a
  fields table (handle/type/stored shape/rendered-as), and a demo-content JSON block. Access-
  pattern warnings for compound nesting (`children`, `sections`, `tabs`) are called out explicitly
  where relevant (blocks 5, 9, 12). PASS.
- **Provenance.** The Data-shape provenance table at the doc's close names, per field type, the
  exact source and confidence level; verified above by reading the five named `.tsx` files and
  the PHP helper directly rather than trusting the handoff's claim alone. All five inferred shapes
  matched their cited source verbatim. PASS.
- Rendered-output confirmation: confirmed all twelve pinned `*.astro` files exist under
  `playground/src/components/sections/starterkit/` (Callout, Event, Faq, FeatureHighlights,
  FindUs, Hero, JobListing, Pricing, RelatedArticles, Showreel, Team, Testimonial.astro) — one
  per block, matching the doc's twelve-block structure.

## Phase Po — Skipped

Praxis/spec-internal reference doc (`.context/praxis/specs/starterkit-themes/vocabulary/
fieldwork-vocabulary.md`) authored AT this project FOR this spec's Phase 5/6 template work, not a
cross-project portable artefact. The standard portability grep would surface expected
project-bound identifiers (theme paths under `site/web/app/themes/sage/`, field handles, WordPress
terms like `wp_json_encode`, `ConfigLoader`) that are the doc's actual subject matter, not
portability leakage — flooding the findings list with non-findings would be worse than a
documented skip. Task exempt from `three-layered-portability-discipline` per the evaluator
prompt's own instruction (line 32).

# Qualitative Feedback

- issue: "`content-hierarchy.md`'s trailing 'Field-output coverage' HTML comment (lines 151-159)
    is stale/internally inconsistent against its own per-block prose in several places beyond the
    two the generator's Deviations section names (e.g. date/time types attributed to block 5
    instead of block 8; `children` attributed to block 3 instead of block 5)."
  why: "Not a defect in this task's deliverable — the vocabulary doc correctly followed the
    current per-block prose in every case checked — but the upstream staleness could mislead a
    future reader who consults content-hierarchy.md's trailing comment directly instead of the
    now-canonical fieldwork-vocabulary.md."
  suggestion: "Consider a small follow-up task to correct or remove content-hierarchy.md's
    trailing coverage comment now that fieldwork-vocabulary.md supersedes it as the canonical
    field-to-block reference. Not blocking for skt-4-1."
  files: [".context/frontend/subjects/wp-component-editor/targets/starterkit/pages/showcase/content-hierarchy.md"]

# Verdict
verdict: pass
iteration: 1
