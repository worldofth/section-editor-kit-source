# Test Values Dictionary — cef-7-3 Browser Validation

Deterministic values for every user-editable field in `kitchen-sink.yaml`. Use these exact values when populating the page in the WordPress editor — they are recognisable in the rendered output and give the per-field verdicts a clean expected-vs-actual comparison.

The kitchen-sink fixture file is at `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml`. Read it at runtime to confirm field handles and `options:` declarations have not drifted (you are reading the canonical source — this dictionary is a paraphrase).

## Hidden field — config-set value (NO UI fill)

| Handle | Type | Value | Notes |
|---|---|---|---|
| `sectionId` | hidden | `kitchen-sink-section-id` | **Already config-set in kitchen-sink.yaml line 15.** Do NOT attempt to fill via the editor (the editor surface for `hidden` is a description-only display, not an input). The browser test reads the value from the rendered DOM at `[data-section-id]` on the section container `<div>` AND at `[data-handle="sectionId"] pre`. This is the **headline Phase 7 verification** — if it fails, cef-4-3's hidden-field implementation is broken. |

## Text-like scalars

| Handle | Type | Value to author |
|---|---|---|
| `ksText` | text | `Phase Seven Text Value` |
| `ksEmail` | email | `phase7@example.test` |
| `ksUrl` | url | `https://example.test/phase7` |
| `ksPassword` | password | `phase7-secret-pw` |
| `ksNumber` | number | `42` |
| `ksTextarea` | textarea | `First line of textarea.\nSecond line.` (literal newline if the input accepts; otherwise paste two lines) |
| `ksWysiwyg` | wysiwyg | `<p>Phase 7 <strong>WYSIWYG</strong> content with <em>formatting</em>.</p>` (the WYSIWYG editor will accept HTML or formatted typing) |
| `ksOembed` | oembed | `https://www.youtube.com/watch?v=dQw4w9WgXcQ` |

## Selection scalars

| Handle | Type | Value to author |
|---|---|---|
| `ksSelect` | select (single) | Pick option `b` (label "Option B") |
| `ksSelectMultiple` | select (multiple: true) | Pick `alpha` AND `gamma` |
| `ksRadio` | radio | Pick `center` (label "Center") |
| `ksCheckbox` | checkbox | Tick `feature-1` AND `feature-3` |
| `ksSwitch` | switch | Toggle ON |
| `ksButtonGroup` | button-group | Pick `md` (label "Medium") |

## Color

| Handle | Type | Value to author |
|---|---|---|
| `ksColor` | color | `#ff6600` (or any vivid distinctive colour — record the actual value used) |

## Date & Time

| Handle | Type | Value to author |
|---|---|---|
| `ksCalendar` | calendar | `2026-07-04` |
| `ksDateRange` | date-range | Start `2026-07-01`, End `2026-07-31`. Stored as comma-separated string `"2026-07-01,2026-07-31"`. |
| `ksTime` | time | `14:30` |
| `ksDatetime` | datetime | `2026-07-04T14:30` (or whatever the picker emits — capture the actual value) |

## Range sliders

| Handle | Type | Value to author |
|---|---|---|
| `ksRangeSingle` | range (single) | `75` |
| `ksRangeDual` | range (dual: true) | `200,800` (set min to 200, max to 800; stored as scalar `"200,800"`) |

## Icon

| Handle | Type | Value to author |
|---|---|---|
| `ksIcon` | icon | Pick `star` (label "Star") |

## Media — special considerations

The WordPress test environment may need media seeded before the browser test runs. If the media library is empty, upload a small placeholder image at the start of the scenario (use any small PNG — `agent-browser screenshot` outputs are valid PNGs you could re-upload, or the WP install may already have at least one attachment from earlier test cycles).

| Handle | Type | Value to author |
|---|---|---|
| `ksImage` | image | Pick the first available media item (or a freshly-uploaded one) |
| `ksFile` | file | Pick the first available file (any type) |
| `ksGallery` | gallery | Pick at least 2 images |

For each, record the attachment ID(s) used so the verdict can compare expected vs actual at render.

## Compound fields

These require Google Maps API access for `address`, `map`, `location`. If Maps isn't configured in the test environment, the verdict for those three is `blocked` (not `fail`) — flag in the deliverable.

| Handle | Type | Value to author |
|---|---|---|
| `ksLink` | link | Type `url`, URL `https://example.test/link-target`, label `Phase 7 Link Label` |
| `ksAddress` | address | Search `1600 Amphitheatre Parkway, Mountain View` and pick the first suggestion. Record `{formatted, lat, lng, placeId}` after selection. |
| `ksMap` | map | Click the map at any visible point or accept the default centre `{lat: 51.5074, lng: -0.1278}`. Record the resulting `{lat, lng, address}`. |
| `ksLocation` | location | Search `Trafalgar Square, London` and pick the first suggestion. Record `{formatted, lat, lng, placeId}`. |
| `ksBlockPadding` | block-padding | Use the defaults provided in kitchen-sink.yaml (`mobile: 16px/16px`, `desktop: 32px/32px`). Stored as array of `{breakpoint, start, end}` objects. |

## Repeater

| Handle | Type | Value to author |
|---|---|---|
| `ksRepeater` | repeater | Add 2 rows: row 1 = `{platform: "Twitter", url: "https://twitter.com/example"}`, row 2 = `{platform: "GitHub", url: "https://github.com/example"}`. |

## Tab container

The `ksTabs` field has 2 tab children. Fill all four sub-fields:

| Tab | Sub-field handle | Type | Value |
|---|---|---|---|
| `tabOne` | `tabOneHeading` | text | `Tab One Heading Value` |
| `tabOne` | `tabOneNumber` | number | `7` |
| `tabTwo` | `tabTwoColor` | color | `#0066ff` |
| `tabTwo` | `tabTwoSwitch` | switch | Toggle ON |

The PHP-level storage uses `__kind: 'tabs'` discriminator + nested object: `$data['ksTabs']['tabOne']['tabOneHeading']` etc. The Blade reads via that path. The browser test reads from the rendered DOM at `[data-handle="tabOneHeading"] pre` etc.

## Sections field

| Handle | Type | Value to author |
|---|---|---|
| `ksSections` | sections | The kitchen-sink declares `sections: [cta-1]` as the allowed handles. Pick `cta-1` from the picker. Stored as array of handle strings. The Blade emits the handle list (or attempts to render the sub-section if Sage's helper is wired — capture whichever shape appears). |

## Children + child-section round-trip

The `ksChildren` field declares one inline child-section type called `child-item` with three fields. Add 2 child instances:

| Child instance | Sub-field handle | Type | Value |
|---|---|---|---|
| 1 | `itemTitle` | text | `Child Item One Title` |
| 1 | `itemDescription` | textarea | `Child Item One Description` |
| 1 | `itemImage` | image | Pick any media item |
| 2 | `itemTitle` | text | `Child Item Two Title` |
| 2 | `itemDescription` | textarea | `Child Item Two Description` |
| 2 | `itemImage` | image | Pick any media item |

This exercises the cef-5 inline-section round-trip on the children field. The Blade iterates and emits each child's sub-fields; the browser test reads from `[data-handle="ksChildren"]` (or per-child markers if the Blade emits them).

## Deliberate exclusions (from cef-7-2)

These four field types are NOT in kitchen-sink.yaml because they need real WP data the test environment may not have. If the test environment happens to have the relevant data, the agent may opt to manually exercise them and record findings; otherwise leave them out of scope.

- `post-object` (needs real posts of configured `post_type`)
- `taxonomy` (needs real terms)
- `user` (the `admin` user exists but no other roles seeded)
- `menu` (needs registered nav menus)

Document in the deliverable that these four are explicitly out of scope for cef-7-3.

## Test page identity

Author all the above into a NEW WordPress page with the title `Phase 7 Kitchen-Sink Test`. Do NOT use an existing published page (avoids contaminating real content). Record the page ID and URL so the verdict and the cleanup step can both reference it.

After the verdict is captured and the deliverable is written, the page should be moved to Trash (not permanently deleted — leaving it in Trash gives the human a re-runnable artefact for debugging). Record the trash action in the deliverable.
