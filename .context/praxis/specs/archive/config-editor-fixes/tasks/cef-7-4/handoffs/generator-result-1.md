# Generator Result — cef-7-4: Blade fixture fixes (ksFile + ksGallery + ksRepeater)

## What was implemented

Three rendering bugs in `kitchen-sink.blade.php` were fixed in a single coordinated change set. All three failures shared the root cause of Blade template expressions treating compound array values as scalars.

**F-1 (ksFile):** The original `{{ $data['ksFile'] ?? 'EMPTY' }}` expression passed a PHP array (the full attachment descriptor object) directly to Blade's `{{ }}` echo, which calls `htmlspecialchars()` and crashes with `TypeError` when given an array. Fixed using the guarded-array pattern (matching `ksLink`, `ksAddress`, `ksMap`, `ksLocation`): extract into `$ksFile` via `is_array()`, then render `id` and `url` sub-keys. Updated `<h3>` to accurately describe the stored shape as an attachment object.

**F-7 (ksGallery):** The loop variable `$attachmentId` was being passed as a full attachment object, not an integer ID. Same `htmlspecialchars()` crash. Fixed by renaming the loop variable to `$attachment` (clarifying intent) and accessing `$attachment['id']` and `$attachment['url']`. Updated the `<h3>` to reflect that the stored data is an array of attachment objects, not bare IDs.

**F-3 (ksRepeater):** The template was reading `$row['values']['platform']` and `$row['values']['url']`, but the stored repeater row shape is a flat object `{id, handle, platform, url}` — there is no `values` nesting key. Fixed by dropping the `['values']` level and reading `$row['platform']` and `$row['url']` directly. Updated the `<h3>` to describe the actual flat shape.

The sweep found no additional array-risk cases beyond the three named findings.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` — Three targeted fixes: ksFile (lines 160-168), ksGallery (lines 170-182), ksRepeater (lines 243-255); plus `<h3>` label updates in all three blocks.

## Sweep Table

Every `{{ ... }}` expression in the file was classified. Rows marked `safe` had no array-risk; rows marked `fix` were corrected in this task.

| Line (post-fix) | Expression | Source value shape | Array-risk? | Decision |
|---|---|---|---|---|
| 10 | `$data['sectionId'] ?? 'EMPTY'` | hidden scalar string | No | safe |
| 16 | `$data['ksText'] ?? 'EMPTY'` | text scalar string | No | safe |
| 21 | `$data['ksEmail'] ?? 'EMPTY'` | email scalar string | No | safe |
| 26 | `$data['ksUrl'] ?? 'EMPTY'` | url scalar string | No | safe |
| 31 | `$data['ksPassword'] ?? 'EMPTY'` | password scalar string | No | safe |
| 36 | `$data['ksNumber'] ?? 'EMPTY'` | number scalar | No | safe |
| 41 | `nl2br(e($data['ksTextarea'] ?? ''))` | textarea string; `e()` wraps htmlspecialchars | No | safe |
| 46 | `wp_kses_post($data['ksWysiwyg'] ?? '')` | wysiwyg HTML string; `{!! !!}` unescaped | No | safe |
| 51 | `$data['ksOembed'] ?? 'EMPTY'` | oembed URL string | No | safe |
| 57 | `$data['ksSelect'] ?? 'EMPTY'` | select single scalar string | No | safe |
| 66 | `$item` (in foreach over `$selectMultiple`) | array of strings; `$item` is string | No | safe |
| 75 | `$data['ksRadio'] ?? 'EMPTY'` | radio scalar string | No | safe |
| 86 | `$item` (in foreach over `$checkboxItems`) | array of strings; `$item` is string | No | safe |
| 95 | `$data['ksSwitch']` (boolean cast, no echo of array) | boolean | No | safe |
| 100 | `$data['ksButtonGroup'] ?? 'EMPTY'` | button-group scalar string | No | safe |
| 106 | `$data['ksColor'] ?? 'EMPTY'` | color hex string | No | safe |
| 108 | `$data['ksColor']` (in style attr, guarded by `!empty`) | color hex string | No | safe |
| 115 | `$data['ksCalendar'] ?? 'EMPTY'` | calendar date string | No | safe |
| 120 | `$data['ksDateRange'] ?? 'EMPTY'` | date-range "start,end" string | No | safe |
| 125 | `$data['ksTime'] ?? 'EMPTY'` | time string | No | safe |
| 130 | `$data['ksDatetime'] ?? 'EMPTY'` | datetime string | No | safe |
| 136 | `$data['ksRangeSingle'] ?? 'EMPTY'` | range number/string | No | safe |
| 141 | `$data['ksRangeDual'] ?? 'EMPTY'` | range "min,max" string | No | safe |
| 147 | `$data['ksIcon'] ?? 'EMPTY'` | icon name string | No | safe |
| 154 | `wce_image($data['ksImage'], ...)` (`{!! !!}`; guarded by `!empty`) | image ID; entire block guarded | No | safe |
| 164 | `$ksFile['id'] ?? ''`, `$ksFile['url'] ?? ''` | sub-keys of attachment object; `$ksFile` already `is_array`-guarded | No | **fixed (F-1)** |
| 176 | `$attachment['id'] ?? ''`, `$attachment['url'] ?? ''` | sub-keys of attachment object; was `$attachmentId` (array) | **YES** | **fixed (F-7)** |
| 189 | `$ksLink['type']`, `$ksLink['url']`, `$ksLink['label']` | sub-keys of link object; guarded by `is_array` | No | safe |
| 191 | `$ksLink['url']`, `$ksLink['target']`, `$ksLink['label']` | sub-keys; same guard | No | safe |
| 202 | `$ksAddress['formatted']`, `['lat']`, `['lng']` | sub-keys of address object; guarded | No | safe |
| 207 | `$ksMap['lat']`, `['lng']`, `['address']` | sub-keys of map object; guarded | No | safe |
| 217 | `$ksLocation['formatted']`, `['lat']`, `['lng']` | sub-keys of location object; guarded | No | safe |
| 229 | `$bpEntry['breakpoint']`, `['start']`, `['end']` | sub-keys of block-padding entries; iterated from is_array-guarded array | No | safe |
| 249 | `$row['platform'] ?? ''`, `$row['url'] ?? ''` | flat keys of repeater row; was `$row['values']['platform']` (wrong nesting) | No | **fixed (F-3)** |
| 262 | `$tabOne['tabOneHeading']`, `$tabOne['tabOneNumber']` | sub-keys of tab group; guarded by nested `is_array` | No | safe |
| 266 | `$tabTwo['tabTwoColor']`, `$tabTwo['tabTwoSwitch']` | sub-keys of tab group; guarded | No | safe |
| 277 | `$sectionHandle` (in foreach over `$ksSections`) | sections field: array of strings; `$sectionHandle` is string | No | safe |
| 292 | `$child['values']['itemTitle']`, `$child['values']['itemDescription']` | children field: rows DO have a `values` nesting key (different from repeater) | No | safe |
| 294 | `$child['values']['itemImage']` | sub-key of children values; guarded by `!empty` | No | safe |

**Note on ksChildren vs ksRepeater nesting:** The `ksChildren` block correctly reads `$child['values']['itemTitle']` because the children field stores sections with a `values` wrapper. The `ksRepeater` field (type `repeater`) stores flat rows without a `values` wrapper — hence F-3 was a genuine key mismatch, not a blanket anti-pattern.

## Per-finding verdict

### F-1 — ksFile (CLOSED)

Old Blade:
```blade
<div class="ks-field" data-handle="ksFile">
  <h3>ksFile (file) — attachment ID</h3>
  <pre>{{ $data['ksFile'] ?? 'EMPTY' }}</pre>
</div>
```

New Blade:
```blade
<div class="ks-field" data-handle="ksFile">
  <h3>ksFile (file) — attachment object {id, url, filename, mime}</h3>
  @php $ksFile = is_array($data['ksFile'] ?? null) ? $data['ksFile'] : null; @endphp
  @if($ksFile)
    <pre>id: {{ $ksFile['id'] ?? '' }}, url: {{ $ksFile['url'] ?? '' }}</pre>
  @else
    <pre>EMPTY</pre>
  @endif
</div>
```

Confirmation: `$data['ksFile']` is now extracted via `is_array()` guard and rendered as sub-keys — `htmlspecialchars()` crash is eliminated.

### F-7 — ksGallery (CLOSED)

Old Blade (inner loop line):
```blade
@foreach($galleryItems as $attachmentId)
  <li>{{ $attachmentId }}</li>
@endforeach
```

New Blade (inner loop):
```blade
@foreach($galleryItems as $attachment)
  <li>id: {{ $attachment['id'] ?? '' }}, url: {{ $attachment['url'] ?? '' }}</li>
@endforeach
```

Also updated `<h3>` from `"array of attachment IDs"` to `"array of attachment objects {id, url, alt, thumbnail}"`.

Confirmation: loop variable renamed to `$attachment`; sub-keys extracted — the array object no longer hits `{{ }}` echo directly.

### F-3 — ksRepeater (CLOSED)

Old Blade (row render line):
```blade
<li>platform: {{ $row['values']['platform'] ?? '' }}, url: {{ $row['values']['url'] ?? '' }}</li>
```

New Blade:
```blade
<li>platform: {{ $row['platform'] ?? '' }}, url: {{ $row['url'] ?? '' }}</li>
```

Also updated `<h3>` from `"array of rows with {id, handle, values}"` to `"array of rows with {id, handle, platform, url}"`.

Confirmation: `['values']` nesting level dropped; reads flat keys matching the actual stored shape — rows will render non-empty `platform:` and `url:` values.

## Sibling fixes discovered

None beyond the three named findings. The sweep found no additional `{{ }}` expressions that risk passing an array to `htmlspecialchars()`.

## Deviations

None. Followed the task plan exactly. The guarded-array pattern modelled on `ksLink` was applied to `ksFile` as specified. `ksGallery` loop variable was renamed from `$attachmentId` to `$attachment` to better reflect the actual shape — this is a clarifying change not specified in the task but consistent with intent.

## Lessons applied

**fix-all-errors:** Applied by walking every `{{ ... }}` expression in the entire file and building the sweep table above. No additional cases beyond F-1, F-7, F-3 were found, confirming the fix set is complete at file scope.

**browser-crash-fallback-via-analysis:** Not needed — no crashes were encountered during build verification. The build passed cleanly on the first attempt (`npm run build` exit 0). This lesson was noted as a fallback option but did not need to be exercised.

## Acceptance evidence for the evaluator

The evaluator should DOM-verify the following selectors after rendering the kitchen-sink page as a logged-in admin:

- **`[data-handle="ksFile"]`** — `<pre>` inside should contain `id: <integer>, url: <https://...>` (non-empty). Previously crashed the page; if it shows data, F-1 is closed.
- **`[data-handle="ksGallery"]`** — `<ul>` inside should contain one `<li>` per selected gallery attachment, each showing `id: <integer>, url: <https://...>`. Previously crashed (same `htmlspecialchars()` error as F-1).
- **`[data-handle="ksRepeater"]`** — `<ul>` inside should contain one `<li>` per repeater row with non-empty `platform: <value>, url: <value>`. Previously rendered `platform: , url: ` (both blank) due to wrong nesting key.

Build status: `npm run build` passes cleanly. Git diff confirms only `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` was modified.
