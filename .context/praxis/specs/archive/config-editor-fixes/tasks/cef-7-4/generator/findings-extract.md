# Findings Extract — cef-7-4

Verbatim extract of the three findings cef-7-4 must close. Full context lives in
`.claude/specs/config-editor-fixes/tasks/cef-7-3/handoffs/render-fidelity-findings.md`.

## F-1 — ksFile Render Crash (priority HIGH, fail-render)

- **Field**: `ksFile` (type `file`)
- **Stored shape**: PHP array `{id, url, filename, mime, filesize, icon}` (WCE file field stores the full attachment descriptor, not a bare ID)
- **Current Blade** (`kitchen-sink.blade.php:160-163`):
  ```blade
  <div class="ks-field" data-handle="ksFile">
    <h3>ksFile (file) — attachment ID</h3>
    <pre>{{ $data['ksFile'] ?? 'EMPTY' }}</pre>
  </div>
  ```
- **Failure mode**: Blade's `{{ }}` escapes via `htmlspecialchars()`, which throws
  `TypeError: Argument #1 ($string) must be of type string, array given` when the
  value is an array. This crash took down the entire page render in cef-7-3
  iteration 1.
- **Fix direction**: read from the compound object. Reasonable choices:
  - `$data['ksFile']['id']` (integer ID — matches the `<h3>` sub-title)
  - `$data['ksFile']['url']` (public URL — useful for verification)
  - Render a summary line like `id: {{ ... }}, url: {{ ... }}` using the same
    guarded-array pattern the neighbouring fields use (see `ksLink` at
    ~line 180, `ksAddress`, `ksMap` for examples).
- **Acceptance evidence**: the rendered page (when viewed by a logged-in admin)
  shows a non-empty value for `ksFile`. A DOM excerpt under
  `[data-handle="ksFile"]` shows actual data, not `EMPTY`.

## F-7 — ksGallery Iterates Full Attachment Objects (priority HIGH, fail-render)

- **Field**: `ksGallery` (type `gallery`)
- **Stored shape**: array of attachment objects — `[{id, url, alt, thumbnail}, {id, url, alt, thumbnail}, ...]`
- **Current Blade** (`kitchen-sink.blade.php:165-177`):
  ```blade
  <div class="ks-field" data-handle="ksGallery">
    <h3>ksGallery (gallery) — array of attachment IDs</h3>
    @php $galleryItems = is_array($data['ksGallery'] ?? null) ? $data['ksGallery'] : []; @endphp
    @if(count($galleryItems) > 0)
      <ul>
        @foreach($galleryItems as $attachmentId)
          <li>{{ $attachmentId }}</li>
        @endforeach
      </ul>
    ...
  ```
- **Failure mode**: `$attachmentId` is a full attachment array, not an ID. The
  `{{ $attachmentId }}` expression triggers the same `htmlspecialchars()` crash
  as F-1. In cef-7-3 iteration 1, this crashed the page before the ksFile block
  was even reached.
- **Fix direction**: iterate keys off the object — `{{ $attachmentId['id'] ?? '' }}`
  (integer ID) or `{{ $attachmentId['url'] ?? '' }}` (public URL). The h3 says
  "array of attachment IDs" which no longer reflects reality; update the h3 to
  describe what's actually rendered, or generalise to "array of attachment
  objects".
- **Acceptance evidence**: the rendered page shows the expected number of list
  items (one per selected attachment), each with a real ID or URL.

## F-3 — ksRepeater Nested `values` Key Mismatch (priority HIGH, fail-render)

- **Field**: `ksRepeater` (type `repeater`)
- **Stored shape**: `[{id, handle, platform, url}, {id, handle, platform, url}, ...]`
  — repeater rows are flat objects with `id`, `handle`, and each sub-field's
  key at the row's top level. There is **no** `values` nesting key.
- **Current Blade** (`kitchen-sink.blade.php:238-250`):
  ```blade
  <div class="ks-field" data-handle="ksRepeater">
    <h3>ksRepeater (repeater) — array of rows with {id, handle, values}</h3>
    @php $repeaterRows = is_array($data['ksRepeater'] ?? null) ? $data['ksRepeater'] : []; @endphp
    @if(count($repeaterRows) > 0)
      <ul>
        @foreach($repeaterRows as $row)
          <li>platform: {{ $row['values']['platform'] ?? '' }}, url: {{ $row['values']['url'] ?? '' }}</li>
        ...
  ```
- **Failure mode**: `$row['values']['platform']` resolves to `null`; the Blade
  renders `platform: , url: ` (both blank) for every row. The stored data has
  real values — the Blade is reading from a nested key that doesn't exist.
- **Fix direction**: read flat keys — `{{ $row['platform'] ?? '' }}`,
  `{{ $row['url'] ?? '' }}`. Update the h3 to describe the actual shape
  (`{id, handle, platform, url}` not `{id, handle, values}`).
- **Acceptance evidence**: every populated repeater row renders a non-empty
  `platform: …, url: …` pair.

## Scope fence

- **Only** `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`
  may be edited by this task.
- No WCE plugin source (`site/web/app/plugins/wp-component-editor/`) changes.
- No React source changes.
- No kitchen-sink.yaml changes.
- No main.yaml changes.

## Sweep table requirement

Per the `coordinated-fix.md` pattern and the `fix-all-errors` lesson, the
generator must walk every `{{ ... }}` expression in the file and classify
whether the value at that point can be an array. Any additional cases
discovered (beyond F-1, F-7, F-3) must be closed in the same change set,
documented in the sweep table in the handoff. Do not leave sibling bugs
for a later task.
