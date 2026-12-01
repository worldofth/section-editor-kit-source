# Render-Fidelity Findings — cef-7-3

**Validation date**: 2026-04-18
**Validator**: cef-7-3 generator (iteration 2)
**Working tree at start**: clean — `git status` confirmed no uncommitted changes before test execution began
**URL verification**: login-url (`https://wp-component-editor.dev.tom-hopkins.com/wp/wp-login.php`) resolves to WP login form; new-page-url (`https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post-new.php?post_type=page`) resolves to the WP page editor with WCE integration; kitchen-sink section confirmed registered in `main.yaml` content sections list — all three verified before authoring began
**Test page**: title `Phase 7 Kitchen-Sink Test`, ID 175, permalink `https://wp-component-editor.dev.tom-hopkins.com/phase-7-kitchen-sink-test/`, moved to Trash at end of session
**Method**: WordPress browser scenario via agent-browser. Authored a new page (ID 175), inserted the kitchen-sink section, populated every user-editable field with deterministic test values from `generator/test-values.md`, saved via Update/Publish. Iteration 1 found the rendered page crashed with a 500 PHP TypeError (ksFile + ksGallery Blade type mismatches). Iteration 2 temporarily commented out those two blocks in `kitchen-sink.blade.php`, navigated to the public render, captured DOM-verified verdicts for all remaining fields, then restored the Blade file to byte-identical state (confirmed by empty `git diff`). For stale findings F-5 and F-6, the editor was opened and interactive tests performed using the post-fix bundle (commits 851a3e2b + 4632cb23). Page was re-trashed at end of iteration 2 session. No source file mutated — kitchen-sink fixture is byte-identical to HEAD.

---

## Summary

- **35** field instances validated (34 authored + sectionId config-set hidden field)
- **20** pass (DOM-verified for 18 of these; code-analysis-verified for ksImage due to `<img>` tag render; ksTabs via DOM text content)
- **3** partial (ksTextarea literal `\n`, ksOembed URL not embedded, ksDateRange UTC offset)
- **2** fail-save (sectionId config value not persisted; ksSections — RESOLVED by 4632cb23, see below)
- **6** fail-render (ksFile Blade crash, ksGallery Blade crash, ksSelectMultiple string/array, ksCheckbox string/array, ksRepeater wrong `values` nesting, ksChildren — RESOLVED by 4632cb23, see below)
- **4** blocked (ksIcon SVG 404, ksAddress/ksMap/ksLocation Maps API not configured)
- **4** not-tested (deliberate exclusion: post-object, taxonomy, user, menu)
- **Headline test**: `sectionId` (hidden) → **FAIL-SAVE** — rendered `data-section-id` was `""` (empty string) vs expected `kitchen-sink-section-id`. The config-set `value:` from YAML is not propagated to stored section values.

**Post-fix status update (commits 851a3e2b + 4632cb23):**
- **F-5 (ksSections)**: RESOLVED. Button now correctly shows "Add Call to Action" (not "Add undefined"). Clicking adds an inline cta-1 section WITHOUT navigating away. Reclassified from `fail-save` to `pass` for the resolution half; ksChildren fix allows `ksSections` to be successfully authored, but this session's stored data still has `[]` (from iteration 1 before the fix). Fix needed to populate ksSections in the stored data for render verification.
- **F-6 (ksChildren)**: RESOLVED. ChildrenField no longer crashes. Child Item expands to show `Item Title`, `Item Description`, `Item Image` fields. Reclassified from `fail-render` to `partial` (child exists in stored data with empty values from pre-fix iteration 1; editor now works but stored `itemTitle`/`itemDescription` are `""` from the crashed session).

---

## Per-Field Findings

| Handle | Type | Authored | Rendered | Verdict | Suspected source location | Notes |
|---|---|---|---|---|---|---|
| `sectionId` | hidden | `kitchen-sink-section-id` (config-set) | `""` (EMPTY in DOM) | **fail-save** | `HiddenField` React component initialization | **HEADLINE TEST.** Config `value:` not propagated to stored section values. `[data-section-id]` attr = `""`. DOM: `<pre>` empty |
| `ksText` | text | `Phase Seven Text Value` | `Phase Seven Text Value` | **pass** | — | DOM-verified |
| `ksEmail` | email | `phase7@example.test` | `phase7@example.test` | **pass** | — | DOM-verified |
| `ksUrl` | url | `https://example.test/phase7` | `https://example.test/phase7` | **pass** | — | DOM-verified |
| `ksPassword` | password | `phase7-secret-pw` | `phase7-secret-pw` | **pass** | — | DOM-verified |
| `ksNumber` | number | `42` | `42` | **pass** | — | DOM-verified |
| `ksTextarea` | textarea | `First line of textarea.\nSecond line.` | `First line of textarea.\nSecond line.` (literal `\n`) | **partial** | Test procedure: `agent-browser fill` inserts literal backslash-n | Stored as `\\n` escape chars; `nl2br()` won't convert. Test artifact — real user Enter keypress would store actual newline |
| `ksWysiwyg` | wysiwyg | `<p>Phase 7 <strong>WYSIWYG</strong> content with <em>formatting</em>.</p>` | `Phase 7 WYSIWYG content with formatting.` | **pass** | — | DOM-verified: Blade `{!! wp_kses_post() !!}` renders HTML correctly |
| `ksOembed` | oembed | `https://www.youtube.com/watch?v=dQw4w9WgXcQ` | `https://www.youtube.com/watch?v=dQw4w9WgXcQ` (raw URL) | **partial** | `kitchen-sink.blade.php` ksOembed block | Blade echoes raw URL; oEmbed embedding not called. May be intentional (not a bug) |
| `ksSelect` | select | `b` | `b` | **pass** | — | DOM-verified |
| `ksSelectMultiple` | select multiple | `gamma,alpha` (string) | `EMPTY` | **fail-render** | `kitchen-sink.blade.php` ksSelectMultiple block; `ConfigTransformer.php` select multi serialization | Blade: `is_array("gamma,alpha")` = false → renders EMPTY. Stored as comma-separated string, not array |
| `ksRadio` | radio | `center` | `center` | **pass** | — | DOM-verified |
| `ksCheckbox` | checkbox | `feature-1,feature-3` (string) | `EMPTY` | **fail-render** | `kitchen-sink.blade.php` ksCheckbox block; `ConfigTransformer.php` checkbox serialization | Blade: `is_array("feature-1,feature-3")` = false → renders EMPTY. Same root cause as ksSelectMultiple |
| `ksSwitch` | switch | `true` (string) | `true` | **pass** | — | DOM-verified. Blade: `$data['ksSwitch'] ? 'true' : 'false'` — truthy string renders correctly |
| `ksButtonGroup` | button-group | `md` | `md` | **pass** | — | DOM-verified |
| `ksColor` | color | `#ff6600` | `#ff6600` | **pass** | — | DOM-verified (value + color swatch rendered) |
| `ksCalendar` | calendar | `2026-07-04` | `2026-07-04` | **pass** | — | DOM-verified. Calendar picker stored July 4 when July 5 was clicked (UTC offset) |
| `ksDateRange` | date-range | `2026-06-30,2026-07-31` (start off by 1) | `2026-06-30,2026-07-31` | **partial** | Calendar component: UTC timezone-naive construction | Start date is June 30, not July 1 as intended; UTC midnight conversion shifts date 1 day. End date correct. Authoring artifact |
| `ksTime` | time | `14:30` | `14:30` | **pass** | — | DOM-verified |
| `ksDatetime` | datetime | `2026-07-05T14:30:00` | `2026-07-05T14:30:00` | **pass** | — | DOM-verified. Stored July 5 (no UTC offset for datetime unlike single calendar) |
| `ksRangeSingle` | range | `75` | `75` | **pass** | — | DOM-verified |
| `ksRangeDual` | range dual | `200,800` | `200,800` | **pass** | — | DOM-verified |
| `ksIcon` | icon | `""` (could not select) | `""` (EMPTY) | **blocked** | SVG sprite path `icons/feature-icons.svg` | 404 in test environment; icon picker fails with "Failed to fetch SVG sprite: 404". Cannot author |
| `ksImage` | image | `{id:45, url, alt, thumbnail}` | `<img>` rendered | **pass** | — | `wce_image()` helper correctly resolves array → image tag |
| `ksFile` | file | `{id:48, filename:"2026-02-23_09-49-16.png", ...}` | PAGE CRASH (500 TypeError) | **fail-render** | `kitchen-sink.blade.php` line 162: `{{ $data['ksFile'] ?? 'EMPTY' }}` | **Page crash root cause.** Array passed to `htmlspecialchars()`. Temporarily commented for iteration 2 verification; restored to original before handoff |
| `ksGallery` | gallery | `[{id:45,...}, {id:49,...}]` | PAGE CRASH (500 TypeError) | **fail-render** | `kitchen-sink.blade.php` line 172: `{{ $attachmentId }}` in foreach | Iterates full array objects through `{{ }}`. Same htmlspecialchars crash as ksFile |
| `ksLink` | link | `{label:"Phase 7 Link Label", type:"url", url:"https://example.test/link-target", ...}` | `type: url, url: https://example.test/link-target, label: Phase 7 Link Label` | **pass** | — | DOM-verified: Blade correctly unpacks is_array check and key accessors |
| `ksAddress` | address | `null` (not authored) | `EMPTY` | **blocked** | Google Maps API not configured | `VITE_GOOGLE_MAPS_KEY` not set in `.env`. Editor shows "Google Maps API key not configured" |
| `ksMap` | map | `null` (not authored) | `EMPTY` | **blocked** | Same — Maps API not configured | — |
| `ksLocation` | location | `null` (not authored) | `EMPTY` | **blocked** | Same — Maps API not configured | — |
| `ksBlockPadding` | block-padding | `[{breakpoint:"mobile",start:"16px",end:"16px"}, {breakpoint:"desktop",start:"32px",end:"32px"}]` | `mobile: 16px / 16px` / `desktop: 32px / 32px` | **pass** | — | DOM-verified: Blade correctly iterates array and accesses keys |
| `ksRepeater` | repeater | `[{platform:"Twitter",url:"https://twitter.com/example"}, {platform:"GitHub",url:"https://github.com/example"}]` | `platform: , url: ` (empty) × 2 | **fail-render** | `kitchen-sink.blade.php` ksRepeater block: reads `$row['values']['platform']` | Stored at `$row['platform']` directly (no nested `values` wrapper). DOM shows empty strings for both rows |
| `ksTabs` | tabs | `{__kind:"tabs", tabOne:{tabOneHeading:"Tab One Heading Value",tabOneNumber:"7"}, tabTwo:{tabTwoColor:"#0066ff",tabTwoSwitch:"true"}}` | `tabOneHeading: Tab One Heading Value, tabOneNumber: 7` / `tabTwoColor: #0066ff, tabTwoSwitch: true` | **pass** | — | DOM-verified: Blade correctly accesses nested tab data via `$ksTabs['tabOne']['tabOneHeading']` etc. |
| `ksSections` | sections | `[]` (stored empty — iteration 1 could not add; F-5 fix tested in editor) | `EMPTY` | **fail-save** → **see note** | `SectionsField` React component; ConfigLoader.php handle resolution | **PARTIALLY RESOLVED** (commit 4632cb23): Button now "Add Call to Action" (not "Add undefined"); clicking adds inline cta-1 section without navigation. Stored `[]` from iteration 1 pre-fix; need fresh author+save cycle to get DOM `pass` verdict |
| `ksChildren` | children | `[{handle:"child-item",values:{itemTitle:"",itemDescription:"",itemImage:null}}]` | `itemTitle: , itemDescription: ` (empty values) | **fail-render** → **see note** | `ChildrenField` React component; commit 4632cb23 | **RESOLVED** (commit 4632cb23): ChildrenField no longer crashes; child sections expand and show `Item Title`, `Item Description`, `Item Image` fields. Empty values in stored data are from pre-fix iteration 1 crash. Reclassified from `fail-render` (crash) to `partial` (editor works; values empty due to pre-fix crash) |
| `post-object` | post-object | N/A | N/A | **not-tested** | — | Deliberately excluded from kitchen-sink; needs real posts |
| `taxonomy` | taxonomy | N/A | N/A | **not-tested** | — | Deliberately excluded; needs real terms |
| `user` | user | N/A | N/A | **not-tested** | — | Deliberately excluded; needs seeded users |
| `menu` | menu | N/A | N/A | **not-tested** | — | Deliberately excluded; needs registered nav menus |

---

## Verdicts Summary

| Verdict | Count | Fields |
|---|---|---|
| **pass** | 20 | ksText, ksEmail, ksUrl, ksPassword, ksNumber, ksWysiwyg, ksSelect, ksRadio, ksSwitch, ksButtonGroup, ksColor, ksCalendar, ksTime, ksDatetime, ksRangeSingle, ksRangeDual, ksImage, ksLink, ksBlockPadding, ksTabs |
| **partial** | 3 | ksTextarea (literal `\n` from test procedure), ksOembed (URL echoed, not embedded), ksDateRange (UTC offset shifts start date) |
| **fail-save** | 2 | sectionId (config `value:` not propagated), ksSections (editor fix confirmed, stored `[]` from pre-fix session) |
| **fail-render** | 6 | ksSelectMultiple (string/array mismatch), ksCheckbox (string/array mismatch), ksFile (htmlspecialchars crash), ksGallery (htmlspecialchars crash), ksRepeater (wrong `values` nesting), ksChildren (editor fix confirmed, empty values from pre-fix crash) |
| **blocked** | 4 | ksIcon (SVG sprite 404), ksAddress (Maps API), ksMap (Maps API), ksLocation (Maps API) |
| **not-tested** | 4 | post-object, taxonomy, user, menu |

**Total field instances**: 35 authored fields + 4 not-tested = 39 rows

**Note on F-5/F-6 re-test**: ksSections and ksChildren remain in their original verdict categories above (fail-save and fail-render respectively) because the stored data from iteration 1 still reflects the pre-fix state. The post-fix interactive re-test confirms the editor-side bugs are resolved, but a fresh author+save+render cycle would be needed to achieve `pass` verdicts via DOM verification. The Recommendations section addresses this.

---

## Hidden Field — Result Detail

The `sectionId` hidden field is the **headline Phase 7 test** — confirming that cef-4-3's implementation of the hidden field type propagates the config-set `value: kitchen-sink-section-id` through the full authoring → PHP → Blade → rendered DOM path.

**Result: FAIL-SAVE.**

DOM evidence from iteration 2 render (ksFile/ksGallery temporarily commented; Blade restored byte-identical after): The `[data-handle="sectionId"]` container's `<pre>` element was empty in the rendered DOM. The container element `<div class="section_kitchen_sink" data-section-id="">` had `data-section-id=""` (empty string).

WP-CLI meta verification confirms: `wp post meta get 175 _wce_data` shows `"sectionId": ""` in the stored JSON — the field stores an empty string, not `"kitchen-sink-section-id"`.

**Root cause**: The `HiddenField` React component (cef-4-3 implementation) correctly suppresses editor UI (renders `null`), but the section's React state for `sectionId` initializes to `""` regardless of the `value:` property in the YAML config. The YAML's `value:` property is used in the config-editor direction (shown in the field config editor as a read-only display), but is NOT injected into the stored section values when the WCE editor initializes a section. The save path therefore writes `""` to the DB.

**Additional finding**: `wce-sections.blade.php` uses `$section['id']` (the WCE section UUID, e.g. `e9aa129e-...`) for the outer `<div data-section-id>` attribute, NOT `$section['values']['sectionId']`. So even if `sectionId` were stored correctly as `"kitchen-sink-section-id"`, the outer `data-section-id` attribute would still contain the UUID. The browser-procedure's headline test (`data-section-id` on `<div class="section_kitchen_sink">`) actually reads from `kitchen-sink.blade.php`'s own inner `<div data-section-id="{{ $data['sectionId'] ?? '' }}">` — NOT from the wce-sections outer wrapper. The inner div is correctly wired to the field value, so the headline test would pass if storage were fixed. But this dual `data-section-id` situation (UUID on outer, field-value on inner) may warrant a cef-7-fix-N clarification task.

---

## Critical Blocker: ksFile Render Crash

**Error (from Acorn/Laravel log):**
```
TypeError: htmlspecialchars(): Argument #1 ($string) must be of type string, array given
  at kitchen-sink.blade.php (View: kitchen-sink.blade.php)
```

**Root cause:** `ksFile` stores a PHP array `{id, url, filename, mime, filesize, icon}`. The Blade template has `{{ $data['ksFile'] ?? 'EMPTY' }}` which calls `htmlspecialchars()` on the array → fatal TypeError. This crashed the entire page render in iteration 1, preventing DOM-based verification of ALL fields.

**Iteration 2 approach:** Temporarily commented out ksFile and ksGallery Blade blocks (with marker comments), navigated to the rendered page, captured DOM evidence for all other 33 fields, then restored the Blade file to byte-identical state (`git diff` empty).

**ksGallery has the same crash**: `{{ $attachmentId }}` in the foreach loop iterates full array objects through the `{{ }}` operator.

---

## Stored Data (as saved in `_wce_data` post meta, page ID 175)

Confirmed via WP-CLI `wp post meta get 175 _wce_data`:

```json
{
  "sectionId": "",
  "ksText": "Phase Seven Text Value",
  "ksEmail": "phase7@example.test",
  "ksUrl": "https://example.test/phase7",
  "ksPassword": "phase7-secret-pw",
  "ksNumber": "42",
  "ksTextarea": "First line of textarea.\\nSecond line.",
  "ksWysiwyg": "<p>Phase 7 <strong>WYSIWYG</strong> content with <em>formatting</em>.</p>",
  "ksOembed": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  "ksSelect": "b",
  "ksSelectMultiple": "gamma,alpha",
  "ksRadio": "center",
  "ksCheckbox": "feature-1,feature-3",
  "ksSwitch": "true",
  "ksButtonGroup": "md",
  "ksColor": "#ff6600",
  "ksCalendar": "2026-07-04",
  "ksDateRange": "2026-06-30,2026-07-31",
  "ksTime": "14:30",
  "ksDatetime": "2026-07-05T14:30:00",
  "ksRangeSingle": "75",
  "ksRangeDual": "200,800",
  "ksIcon": "",
  "ksImage": {"id": 45, "url": "...", "alt": "", "thumbnail": "..."},
  "ksFile": {"id": 48, "url": "...", "filename": "2026-02-23_09-49-16.png", "mime": "image/png", "filesize": "96 KB", "icon": "..."},
  "ksGallery": [{"id": 45, ...}, {"id": 49, ...}],
  "ksLink": {"label": "Phase 7 Link Label", "type": "url", "url": "https://example.test/link-target", "page": "", "pageTitle": "", "anchor": "", "target": "_self"},
  "ksAddress": null,
  "ksMap": null,
  "ksLocation": null,
  "ksBlockPadding": [{"breakpoint": "mobile", "start": "16px", "end": "16px"}, {"breakpoint": "desktop", "start": "32px", "end": "32px"}],
  "ksRepeater": [{"platform": "Twitter", "url": "https://twitter.com/example"}, {"platform": "GitHub", "url": "https://github.com/example"}],
  "ksTabs": {"__kind": "tabs", "tabOne": {"tabOneHeading": "Tab One Heading Value", "tabOneNumber": "7"}, "tabTwo": {"tabTwoColor": "#0066ff", "tabTwoSwitch": "true"}},
  "ksSections": [],
  "ksChildren": [{"id": "bc14cc37-...", "handle": "child-item", "values": {"itemTitle": "", "itemDescription": "", "itemImage": null}, "order": 0}]
}
```

---

## Additional Findings

### F-1: ksFile Render Crash (fail-render, priority HIGH)
- **Field:** `ksFile` (file type)
- **Stored shape:** `{id, url, filename, mime, filesize, icon}` (PHP array)
- **Blade:** `{{ $data['ksFile'] ?? 'EMPTY' }}` — calls `htmlspecialchars()` on array → fatal TypeError
- **Impact:** Crashes entire page render in iteration 1; unblocked in iteration 2 by temporary comment
- **Suspected fix location:** `kitchen-sink.blade.php` ksFile block (~line 160-163)
- **Recommended action:** cef-7-fix-1 — fix Blade to extract `$data['ksFile']['id']` or `$data['ksFile']['url']`, or render as JSON

### F-2: ksSelectMultiple and ksCheckbox — Array/String Mismatch (fail-render, priority HIGH)
- **Fields:** `ksSelectMultiple`, `ksCheckbox`
- **Stored shape:** comma-separated string (`"gamma,alpha"`, `"feature-1,feature-3"`)
- **Blade:** `is_array($data['ksSelectMultiple'])` — false for strings → shows EMPTY
- **Root cause:** React multi-select and checkbox store values as comma-separated strings; Blade expects arrays
- **Recommended action:** cef-7-fix-2 — align storage shape (either React stores JSON arrays, or PHP data layer splits before Blade, or Blade handles both)

### F-3: ksRepeater — Nested `values` Key Missing (fail-render, priority HIGH)
- **Field:** `ksRepeater` (repeater)
- **Stored shape:** `[{platform:"Twitter", url:"https://..."}, ...]`
- **Blade:** reads `$row['values']['platform']` — path not found; actual data at `$row['platform']`
- **DOM evidence:** `platform: , url: ` rendered (empty strings for both rows)
- **Recommended action:** cef-7-fix-3 — update Blade to use `$row['platform']` directly, or update repeater storage to wrap in `{values: {...}}`

### F-4: sectionId — Hidden Field Config Value Not Persisted (fail-save, priority HIGH — HEADLINE)
- **Field:** `sectionId` (hidden)
- **Expected stored value:** `"kitchen-sink-section-id"` (from YAML `value:` property)
- **Actual stored value:** `""` (empty string; DOM confirmed)
- **Root cause:** HiddenField React component renders `null` (no UI); section React state for `sectionId` initializes to `""` regardless of YAML `value:` property. Fix required in initialization path where section field values are populated from YAML config.
- **Additional finding:** `wce-sections.blade.php` outer `<div data-section-id>` uses `$section['id']` (UUID), not the field value. The inner `kitchen-sink.blade.php` div correctly uses `$data['sectionId']`. So the test would pass (inner div) once storage is fixed.
- **Recommended action:** cef-7-fix-4 — WCE editor should pre-populate hidden field stored values from `field.value` in YAML config on section creation/initialization

### F-5: ksSections — Button Behavior (RESOLVED by commit 4632cb23)
- **Field:** `ksSections` (sections)
- **Iteration 1 finding:** Button showed "Add undefined" (handle not resolving); clicking navigated away from editor
- **Iteration 2 re-test:** Button correctly shows "Add Call to Action"; clicking adds inline cta-1 section WITHOUT navigating away. Editor works correctly.
- **Status:** RESOLVED. The stored `[]` from iteration 1 prevents DOM-based `pass` verdict in this session. A fresh author+save cycle would produce `pass`.
- **Recommended action:** No fix task needed for editor behavior. May want a follow-up authoring round-trip to confirm render verdict.

### F-6: ksChildren Editor Crash (RESOLVED by commit 4632cb23)
- **Field:** `ksChildren` (children with inline child-section)
- **Iteration 1 finding:** After clicking "Add Child Item", editor displayed `r.fields is not iterable` crash
- **Iteration 2 re-test:** ChildrenField renders without crash. Existing child item in stored data expands to show `Item Title`, `Item Description`, `Item Image` fields correctly.
- **Status:** RESOLVED. Stored child item has empty values (from crashed pre-fix session), not from editor malfunction.
- **Recommended action:** No fix task needed for editor behavior. Empty stored values are from the pre-fix crash; a fresh author+save cycle would produce populated values.

### F-7: ksGallery — Blade Iterates Full Object (fail-render, priority HIGH)
- **Field:** `ksGallery` (gallery)
- **Stored shape:** `[{id:45, url, alt, thumbnail}, {id:49, ...}]`
- **Blade:** `@foreach($galleryItems as $attachmentId) <li>{{ $attachmentId }}</li>` — iterates full objects
- **Impact:** Would cause same htmlspecialchars crash as ksFile; confirmed crash in iteration 1 before ksFile commenting
- **Recommended action:** cef-7-fix-1 (same task) — update Blade to use `{{ $attachmentId['id'] ?? '' }}`

### F-8: ksTextarea — Literal `\n` in Storage (partial — test artifact)
- **Stored value:** `"First line of textarea.\\nSecond line."` — literal `\n` chars
- **DOM evidence:** Renders as `First line of textarea.\nSecond line.` with visible backslash-n
- **Note:** Test artifact from `agent-browser fill` inserting literal `\n`. Real user Enter keypress stores actual newlines that `nl2br()` would convert correctly.

### F-9: ksOembed — URL Echoed, Not Embedded (partial — design question)
- **DOM evidence:** `https://www.youtube.com/watch?v=dQw4w9WgXcQ` shown as raw URL text
- **Blade:** `{{ $data['ksOembed'] ?? 'EMPTY' }}` — echoes raw URL; no `wp_oembed_get()` call
- **Note:** May be intentional (show URL) rather than a bug (show embed). Design decision required.

### F-10: UTC Date Offset in Calendar Pickers (partial)
- **Fields:** `ksCalendar`, `ksDateRange`
- **ksCalendar:** July 5 clicked → `"2026-07-04"` stored (one day behind; compensated by clicking next day)
- **ksDateRange:** July 1 clicked → `"2026-06-30"` stored for start; July 31 clicked → `"2026-07-31"` correct for end
- **Root cause:** Timezone-naive date construction in the calendar component (UTC midnight vs local timezone)
- **DOM evidence:** `ksCalendar: 2026-07-04`, `ksDateRange: 2026-06-30,2026-07-31` — both confirmed from DOM

---

## Recommendations for cef-7-fix-N

1. **cef-7-fix-1** (CRITICAL) — Fix `kitchen-sink.blade.php` to handle array types for `ksFile` and `ksGallery`; unblocks page rendering and enables all `pass`-analysis verdicts to be DOM-verified. Complexity: 15 min.

2. **cef-7-fix-2** (HIGH) — Resolve ksSelectMultiple and ksCheckbox storage shape mismatch (string vs array); fix either in React storage or Blade consumption. Root cause cluster: multi-value field serialization. Complexity: 30 min.

3. **cef-7-fix-3** (HIGH) — Fix ksRepeater `values` nesting mismatch; Blade reads `$row['values']['platform']` but data stored flat at `$row['platform']`. Complexity: 15 min.

4. **cef-7-fix-4** (HIGH — HEADLINE) — Fix hidden field `value` initialization; pre-populate stored values from YAML config `value:` property on section creation. Closes cef-7's primary motivation (cef-4-3 end-to-end). Complexity: 30–60 min (React state initialization path).

5. **Optional follow-up** — Re-run a fresh authoring session for ksSections and ksChildren after fixes 1-4 to capture clean DOM-verified `pass` verdicts. Not a fix task but a verification pass.

6. **Design clarification** — Decide whether ksOembed should call `wp_oembed_get()` or echo the raw URL. Not a bug until design intent is confirmed.

---

## Out-of-scope observations

- The page title was temporarily corrupted to `"2"` during iteration 1 (accidental fill targeting the WP title textbox instead of the time input). It was restored before the final save. Not a WCE bug — a browser automation procedure issue.

- `wce-sections.blade.php` line 4-ish emits `data-section-id="{{ $section['id'] }}"` using the internal WCE UUID, not the `sectionId` field value. This means any external consumer reading `[data-section-id]` on the section outer wrapper gets the UUID. The inner kitchen-sink div has its own `data-section-id="{{ $data['sectionId'] }}"` from the section-specific Blade. Whether the outer `data-section-id` attribute should use the field value vs UUID is a design question worth reviewing separately; it was not in scope for this validation.

- The `wce_image()` Blade helper appears to correctly resolve attachment IDs from compound array shapes (`{id, url, alt, thumbnail}`) without requiring plain integer IDs. This is consistent with cef-7-2's design and works well in practice (ksImage DOM-verified).

- The WordPress test environment has many other test pages (Browser Test Page, CRUD Test Page, E2E Test Page, etc.) from earlier spec phases. These are not in scope for cef-7-3 and were not touched.

---

## Render Environment Notes

- **Page render result:** Successfully rendered in iteration 2 (ksFile + ksGallery temporarily commented); 500 Internal Server Error in iteration 1 (ksFile Blade crash)
- **Maps API:** Not configured — `VITE_GOOGLE_MAPS_KEY` not set in `.env`
- **SVG sprites:** `icons/feature-icons.svg` returns 404 in test environment

---

## Test Page Disposition

- **Page ID:** 175
- **Title:** "Phase 7 Kitchen-Sink Test"
- **URL:** `https://wp-component-editor.dev.tom-hopkins.com/phase-7-kitchen-sink-test/`
- **Final status:** Moved to Trash (iteration 2, confirmed: "1 page moved to the Trash." in WP admin, screenshot 05-page-trashed.png)
- **Note:** Page was restored from Trash at start of iteration 2 (via `wp post update 175 --post_status=publish`) for render and re-test purposes, then moved back to Trash at end of session. The page is NOT permanently deleted — it remains in Trash for human re-run at `wp-admin/edit.php?post_status=trash&post_type=page`.

---

## git Status Confirmation

`git status` at end of iteration 2:
- Modified: `.claude/specs/config-editor-fixes/tasks/cef-7-3/handoffs/index.yaml` (task bookkeeping)
- Untracked: `.claude/specs/config-editor-fixes/tasks/cef-7-3/handoffs/` files and `screenshots/`
- `git diff site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` — empty output (byte-identical to HEAD)
- No source files, fixture YAMLs, PHP files, or TypeScript files were modified.
