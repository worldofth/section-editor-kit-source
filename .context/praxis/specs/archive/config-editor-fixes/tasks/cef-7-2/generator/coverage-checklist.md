# Kitchen-Sink Coverage Checklist

Derived from `cef-7-1/handoffs/render-path-audit.md`. Read that audit deliverable at runtime — it is the authoritative scope source. This checklist is a paraphrase to give you a quick mental model.

## What you are creating

Three artefacts:

1. **`site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml`** — a section YAML using one field of every relevant field type. The cef-7-1 audit catalogued 39 field-type YAMLs; this fixture exercises as many as practical (deliberate exclusions are listed below).
2. **`site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`** — a matching Sage block template that reads every field via `$data['handle']` (or the equivalent compound accessor) so cef-7-3's browser validation can verify each value reaches the rendered output.
3. **An edit to the main content-type config** — register the kitchen-sink section as selectable when authoring a page. The exact path is `site/web/app/themes/sage/config/post-types/main.yaml` (verify at runtime).

## Field-type coverage required

These come from the audit's per-type table. Every field type marked `no-consumer` or `partial` should appear in the kitchen-sink, EXCEPT the deliberate exclusions in the next section.

### Quick storage-shape reference

A glanceable map (storage shape determines Blade accessor pattern; **always confirm sub-keys by reading the field-type YAML** before writing accessors):

| Shape | Examples | Blade pattern |
|---|---|---|
| **scalar** | `text`, `number`, `email`, `url`, `password`, `textarea`, `select` (single), `radio`, `switch`, `color`, `icon`, `calendar`, `datetime`, `time`, `oembed`, `wysiwyg`, `hidden`, `file`, `menu`, `user` | `$data['handle']` |
| **repeater-of-strings** | `checkbox`, `gallery`, `select` (multiple), `button-group` (multiple), `sections` (handle list), `post-object` (in content) | `@foreach($data['handle'] as $item)` |
| **compound** | `address`, `link`, `location`, `map`, `block-padding`, `range` (dual), `date-range`, `repeater`, `children` | `$data['handle']['subkey']` — sub-keys vary; read the field-type YAML's `fields:` array |
| **container-only** | `tab`, `tabs`, `sections` (as a YAML), `child-section` | exercised at authoring layer; inner fields appear flat at render time (Sage flattens) — read inner-field handles directly |

### MUST include — render-path is currently unverified

- `address` (compound) — Blade reads `$data['<handle>']['street']`, `['city']`, etc. Consult `address.yaml` for the actual sub-keys.
- `block-padding` (compound — breakpoint→padding map) — Blade reads `$data['<handle>']['mobile']` etc.
- `button-group` (scalar or array if multiple) — Blade reads `$data['<handle>']` (string when single, array when `multiple: true`).
- `calendar` (scalar date string) — Blade reads `$data['<handle>']` (raw ISO date or formatted; emit as text).
- `checkbox` (repeater-of-strings) — Blade iterates `$data['<handle>']` array.
- `color` (scalar hex string) — Blade reads `$data['<handle>']`; emit as text or as a `style` attribute.
- `date-range` (compound start/end) — Blade reads `$data['<handle>']['start']` / `['end']`. Confirm sub-keys via the YAML.
- `datetime` (scalar ISO datetime string) — Blade reads `$data['<handle>']`.
- `email` (scalar string) — Blade reads `$data['<handle>']`.
- `file` (scalar attachment ID or URL) — Blade reads `$data['<handle>']`; for an ID, consider `wp_get_attachment_url($id)` if the helper is available; otherwise emit raw.
- `gallery` (repeater-of-strings, attachment IDs) — Blade iterates and emits raw IDs.
- **`hidden` — CRITICAL** — must declare with an explicit `value: kitchen-sink-section-id` (or similar) config-set value in the section YAML. The Blade MUST read `$data['<handle>']` (e.g., `$data['sectionId']`) so cef-7-3 can verify the config-set value reaches the render layer. This is the headline test for Phase 7. The audit found the existing `showcase.yaml` `sectionId` field has NO `value:` — this kitchen-sink fixes that gap.
- `icon` (scalar identifier) — Blade reads `$data['<handle>']`.
- `link` (compound type/url/page/anchor) — Blade reads `$data['<handle>']['url']` and emits in an `<a href>`. Confirm sub-keys via `link.yaml`.
- `location` (compound address + lat/lng) — Blade reads `$data['<handle>']['lat']` / `['lng']` and `['address']`.
- `map` (compound lat/lng) — Blade reads `$data['<handle>']['lat']` / `['lng']`.
- `number` (scalar) — Blade reads `$data['<handle>']`.
- `oembed` (scalar URL) — Blade reads `$data['<handle>']`; emit raw or via `wp_oembed_get($url)` if available.
- `password` (scalar) — Blade reads `$data['<handle>']`. Note: it's stored as plaintext; just emit it (this is a kitchen-sink, not a security demo).
- `radio` (scalar selected value) — Blade reads `$data['<handle>']`.
- `range` (scalar OR compound dual `{min, max}`) — author both: a single-value `range` field AND a `range` field with `dual: true`. Blade reads each appropriately.
- `repeater` (compound — array of sub-field objects) — author with 2-3 sub-fields (e.g., `text` + `image`); Blade iterates and emits each row's sub-fields.
- **`sections`** (repeater-of-strings, section handles) — completely absent from all existing fixtures. Author with at least one allowed section handle (use `cta-1` since its Blade exists). Blade iterates the array. May need to skip rendering the actual sub-section if Sage's section render helper isn't available; emit the handle string at minimum.
- `select` (scalar or array if multiple) — author at minimum a single-select; consider a `multiple: true` variant too. Blade reads accordingly.
- `switch` (scalar boolean) — Blade reads `$data['<handle>']` and emits "yes"/"no" or `(bool)$data['<handle>']`.
- `tab` + `tabs` (container-only) — author a `tabs` field containing 2 `tab` children, each holding 1-2 inner fields (e.g., a `text` and a `number`). Blade should NOT special-case the tab/tabs structure (they're authoring-time grouping; at render time the inner fields appear flat). The Blade reads the inner fields by handle as if they were top-level. spec-category-assumption-verification — these are NOT skipped; they're exercised as containers.
- `text` (scalar) — Blade reads `$data['<handle>']`.
- `textarea` (scalar multi-line) — Blade reads `$data['<handle>']` with `nl2br()` if you want line breaks.
- `time` (scalar time string) — Blade reads `$data['<handle>']`.
- `url` (scalar) — Blade reads `$data['<handle>']` (emit in an `<a>` if you like).
- `wysiwyg` (scalar HTML) — Blade reads `$data['<handle>']` via `{!! wp_kses_post($data['<handle>'] ?? '') !!}` (the existing pattern in `content-22.blade.php`).

### MUST include — children + child-section round-trip

- `children` (compound — array of inline sections or handle refs) — author with `childrenSections` containing 1-2 inline `child-section` objects, each with a small `fields:` array (e.g., a `text` field and an `image` field). The Blade iterates and emits inner-section content. This exercises the cef-5 inline-section round-trip — if any value loss occurs cef-7-3 will catch it.

### Deliberate exclusions — WP Relational types (require live WP data)

These need real WordPress data (posts, taxonomies, users, menus) that cef-7-3's browser test cannot easily seed. Document in your handoff that they are deliberately excluded and propose covering them in a follow-up if needed:

- `post-object` — needs real posts of the configured `post_type`.
- `taxonomy` — needs real terms.
- `user` — needs real users (admin only is available, plus the `admin` user from credentials).
- `menu` — needs registered nav menus.

If you want to include any of them anyway (e.g., `user` since `admin` exists), do it; just be explicit in the handoff about how cef-7-3 should populate test data.

### Implicit (no field needed in the kitchen-sink)

- `child-section` — `hiddenFromPicker: true`; not directly addable as a field type. It IS exercised via the `children` field's `childrenSections` (see above). No standalone `type: child-section` field is needed.

## Section YAML structural requirements

Read an existing section YAML for the canonical shape — `cta-1.yaml` and `header-5.yaml` are the closest analogues. The kitchen-sink YAML needs:

- `handle: kitchen-sink` (or similar — must be unique)
- `label: Kitchen Sink` (human-readable)
- `category: examples` (matches showcase.yaml's category — keep examples grouped)
- `templatePath: blocks.kitchen-sink` (matches the Blade filename)
- `description:` and `image:` / `icon:` if the section's editor surface needs them
- `fields:` array containing every field per the coverage list above

## Blade template structural requirements

Read `cta-1.blade.php`, `feature-layout-3.blade.php`, `header-5.blade.php`, and `content-22.blade.php` for the canonical shape. Key patterns:

- Sage blocks receive `$data` (or `$block['data']`); use the same accessor as existing blocks
- Wrap output in a top-level container with a unique class
- For each field, emit a labelled section so cef-7-3 can visually identify each value:

  ```blade
  <div class="ks-field" data-handle="HANDLE">
    <h3>HANDLE (TYPE)</h3>
    <pre>{{ $data['HANDLE'] ?? 'EMPTY' }}</pre>
  </div>
  ```

- For compound fields use the right sub-key accessors (verify against the field-type YAML's `fields:` declarations)
- For arrays/repeaters, iterate via `@foreach`
- The hidden field's value should be visible in the rendered output (e.g., `<div data-section-id="{{ $data['sectionId'] ?? '' }}">`) so cef-7-3 can confirm it reached the template

## Main content-type registration

Read `site/web/app/themes/sage/config/post-types/main.yaml`. Add the kitchen-sink section to whatever list of available sections it declares. The exact key shape depends on main.yaml's structure — read it first; the audit didn't trace this layer in detail. If main.yaml uses a `sections:` array with section handles, append `kitchen-sink`. If it uses a different mechanism, follow the existing pattern.

## Out-of-scope discipline

Do NOT fix the cef-7-1 out-of-scope observations (cta.yaml/hero.yaml field-template drift, showcase.yaml missing Blade, sections.yaml common-options gap, etc.). If you notice them while working, log under "Still out-of-scope observations" in your generator-result handoff and leave them. The cef-7-1 audit catalogued them; downstream tasks (or a future spec) decide what to do.

## Build profile awareness

Sage compiles Blade blocks during `npm run build`. The new `kitchen-sink.blade.php` must integrate cleanly:
- File name matches `templatePath` (`blocks.kitchen-sink` → `blocks/kitchen-sink.blade.php`)
- Standard Blade syntax — no novel directives
- No new package dependencies
- Build must pass cleanly

## Verification before handoff

Run yourself before writing the result handoff:

1. `lint:config` passes (the new YAML validates against the section schema)
2. `lint:config:field-types` passes (all field type references resolve)
3. `build` passes (Sage compiles the new block)
4. `git status` shows only the new YAML, the new Blade, the main.yaml edit, plus task-folder bookkeeping — no source code changes
5. Manually review the kitchen-sink YAML for coverage — every MUST-include field type is present (check against the audit's per-type table)
6. The hidden field has an explicit `value:` and the Blade reads it
