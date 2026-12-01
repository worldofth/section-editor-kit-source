# Sweep Targets — wpi-3-2

This is the **frozen file inventory** for the Sage block-template sweep. The mechanical-sweep contract (per `templates/generator/mechanical-sweep.md`) requires both the catalogue and the inventory to be authored at task-creation time, NOT re-derived at sweep time. If a referenced file no longer exists at sweep time, halt and surface — the inventory is stale and the task should be re-scoped.

## The frozen catalogue (rewrite rule)

For every Blade emission site whose paired YAML field-definition has `type: text`, `type: textarea`, or `type: wysiwyg`:

```blade
{{ $data['handle'] ?? '' }}        →  {!! wce_text($data['handle'] ?? '') !!}
```

Variations to handle:

- **Inside `@foreach` loops** (e.g., children-typed wrappers):

  ```blade
  {{ $entry['values']['label'] ?? '' }}   →  {!! wce_text($entry['values']['label'] ?? '') !!}
  ```

- **Inside tabs-typed wrappers** (where the field handle is nested under a tab handle):

  ```blade
  {{ $tabOne['tabOneHeading'] ?? 'EMPTY' }}  →  {!! wce_text($tabOne['tabOneHeading'] ?? 'EMPTY') !!}
  ```

  (the `?? 'EMPTY'` debug-display default is preserved verbatim; the rewrite changes ONLY the `{{ ... }}` → `{!! ... !!}` wrap and the inner expression.)

- **Existing `wp_kses_post()` direct call** (only appears at `content-22.blade.php:13`):

  ```blade
  {!! wp_kses_post($data['content'] ?? '') !!}  →  {!! wce_text($data['content'] ?? '') !!}
  ```

  The rewrite consolidates on `wce_text` which internally calls `wp_kses_post` after `do_shortcode`. The existing kses call sees the raw value (no shortcode expansion); the new `wce_text` call expands shortcodes first then applies kses — strictly more permissive without losing the kses gate.

The rewrite rule does NOT apply to:

- Fields whose YAML `type` is anything other than `text`, `textarea`, or `wysiwyg` (e.g., `email`, `url`, `password`, `number`, `oembed`, `select`, `radio`, `checkbox`, `switch`, `color`, `calendar`, `time`, `datetime`, `range`, `icon`, `image`, `file`, `gallery`, `link`, `address`, `map`, `location`, `block-padding`, `hidden`, `repeater`'s inner non-text-typed fields).
- Debug-display Blade sites that show the raw stored value in a `<pre>` block for diagnostic purposes (the kitchen-sink template is the canonical case — its `<pre>` wrap around text/textarea/wysiwyg fields is a DEBUG visualisation, not a content render).
- Sites that are part of the editor preview iframe's structural shell, not content emission (e.g., `<div data-section-id="...">` opening tags).
- Field handles inside compound-field internals (e.g., `link` field's `url`, `pageTitle`, `anchor` sub-keys — those are compound-field implementation details, not free-form user content).

## The frozen file inventory

Six Blade templates are in scope. Each entry below lists every text/textarea/wysiwyg field emission site that needs the rewrite, plus any in-file confounder that the generator must surface but NOT rewrite.

### 1. `site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php`

Paired YAML: `cta-1.yaml`. Sites in scope (4):

| Line | Current shape | Field handle | Field type (per YAML) | Action |
|------|---------------|--------------|----------------------|--------|
| 9 | `{{ $data['heading'] ?? '' }}` | `heading` | `text` | Rewrite |
| 11 | `{{ $data['description'] ?? '' }}` | `description` | `textarea` | Rewrite |
| 14 | `{{ $data['primary_button_text'] ?? '' }}` | `primary_button_text` | `text` | Rewrite |
| 15 | `{{ $data['secondary_button_text'] ?? '' }}` | `secondary_button_text` | `text` | Rewrite |

Confounders in this file:

- Line 14: `href="{{ $data['primary_button_url'] ?? '#' }}"` — handle is `primary_button_url`, type `url` per the YAML. **Do NOT rewrite.** URLs use HTML-attribute escaping (the existing `{{ }}` is correct); shortcode expansion in a URL would corrupt the link.
- Line 15: `href="{{ $data['secondary_button_url'] ?? '#' }}"` — same as above. **Do NOT rewrite.**
- Line 20: `{!! wce_image($data['image'] ?? '', ...) !!}` — already raw via the `wce_image` helper. **Do NOT rewrite.** Not a text-typed field; not in scope.

### 2. `site/web/app/themes/sage/resources/views/blocks/header-5.blade.php`

Paired YAML: `header-5.yaml`. Sites in scope (4):

| Line | Current shape | Field handle | Field type (per YAML) | Action |
|------|---------------|--------------|----------------------|--------|
| 8 | `{{ $data['heading'] ?? '' }}` | `heading` | `text` | Rewrite |
| 10 | `{{ $data['description'] ?? '' }}` | `description` | `textarea` | Rewrite |
| 13 | `{{ $data['primary_button_text'] ?? '' }}` | `primary_button_text` | `text` | Rewrite |
| 14 | `{{ $data['secondary_button_text'] ?? '' }}` | `secondary_button_text` | `text` | Rewrite |

Note: `header-5.yaml` declares the field handle as `primary_button_text_2` (with a `_2` suffix per a prior migration), but the Blade template still references `$data['primary_button_text']`. This data-shape mismatch is pre-existing (not introduced by Phase 3) and is OUT OF SCOPE for this sweep — do NOT correct it. Surface the mismatch as a Note in the sweep table but apply the rewrite to the Blade-side handle that's actually emitted (`primary_button_text`), so the rewrite continues to match the existing render behaviour.

Confounders:

- Lines 13, 14: button URL `href="{{ $data['...primary_button_url'] ?? '#' }}"` — URL field, **do NOT rewrite**.
- Line 24: `wce_image()` call — image, **do NOT rewrite**.

### 3. `site/web/app/themes/sage/resources/views/blocks/feature-layout-3.blade.php`

Paired YAML: `feature-layout-3.yaml`. Sites in scope (2):

| Line | Current shape | Field handle | Field type (per YAML) | Action |
|------|---------------|--------------|----------------------|--------|
| 9 | `{{ $data['heading'] ?? '' }}` | `heading` | `text` | Rewrite |
| 11 | `{{ $data['description'] ?? '' }}` | `description` | `textarea` | Rewrite |

Confounders:

- Line 14: `wce_image()` — **do NOT rewrite**.

### 4. `site/web/app/themes/sage/resources/views/blocks/content-22.blade.php`

Paired YAML: `content-22.yaml`. Sites in scope (4):

| Line | Current shape | Field handle | Field type (per YAML) | Action |
|------|---------------|--------------|----------------------|--------|
| 8 | `{{ $data['heading'] ?? '' }}` | `heading` | `text` | Rewrite |
| 13 | `{!! wp_kses_post($data['content'] ?? '') !!}` | `content` | `wysiwyg` | Rewrite (consolidation — replace `wp_kses_post` with `wce_text`; the helper already includes `wp_kses_post` after `do_shortcode`) |
| 22 | `{{ $entry['values']['label'] ?? '' }}` | `meta_tags[].label` (children-nested) | `text` | Rewrite |
| 23 | `{{ $entry['values']['value'] ?? '' }}` | `meta_tags[].value` (children-nested) | `text` | Rewrite |

Note on line 13: this is the ONLY site in the inventory where the existing shape is `{!! wp_kses_post(...) !!}` (raw, kses-gated) rather than `{{ ... }}` (escaped). The rewrite replaces `wp_kses_post($data['content'] ?? '')` with `wce_text($data['content'] ?? '')` — strictly more permissive (it adds shortcode expansion before kses) without losing the kses gate. This is the "existing-shape-was-different" case the sweep table must document explicitly.

Note on lines 22-23: these are inside an `@foreach($metaTags as $entry)` loop. The `$entry` shape is the standard children-row shape `{id, handle, templatePath, values, order}` per the children-field React component (`ChildrenField.tsx`). The `values` key is the row's nested field values; `label` and `value` are text-typed handles per the children's section definition in `content-22.yaml` lines 27-35. Per the `sweep-table-in-handoff` lesson's stored-shape-confirmation refinement, this classification is grounded in the React field component, not in Blade static analysis alone.

### 5. `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`

Paired YAML: `kitchen-sink.yaml`. Kitchen-sink is the project's field-type verification harness — it displays every field type's stored value for diagnostic purposes. **Most sites are debug-display, NOT content emission.** Treat with care.

Sites in scope (1):

| Line | Current shape | Field handle | Field type (per YAML) | Action |
|------|---------------|--------------|----------------------|--------|
| 46 | `{!! wp_kses_post($data['ksWysiwyg'] ?? '') ?: 'EMPTY' !!}` | `ksWysiwyg` | `wysiwyg` | Rewrite to `{!! wce_text($data['ksWysiwyg'] ?? '') ?: 'EMPTY' !!}` (consolidation — same as content-22.blade.php line 13; replace `wp_kses_post` with `wce_text` and preserve the `?: 'EMPTY'` fallback) |

Sites out of scope (debug-display, do NOT rewrite):

| Line | Current shape | Field handle | Field type | Reason |
|------|---------------|--------------|-----------|--------|
| 16 | `<pre>{{ $data['ksText'] ?? 'EMPTY' }}</pre>` | `ksText` | `text` | Debug-display inside `<pre>`. The kitchen-sink template's purpose is to show the RAW STORED VALUE for verification. Shortcode-expanding it would defeat the diagnostic purpose. |
| 41 | `<pre>{{ nl2br(e($data['ksTextarea'] ?? '')) ?: 'EMPTY' }}</pre>` | `ksTextarea` | `textarea` | Debug-display. The `nl2br(e(...))` wraps escape AND newline-convert for diagnostic display — this is intentional inside a `<pre>`. Rewriting to `wce_text` would lose the `nl2br` and break the visual line-break preservation. |
| 267 | `<pre>tabOneHeading: {{ $tabOne['tabOneHeading'] ?? 'EMPTY' }}, ...</pre>` | `tabOneHeading` (tabs-nested) | `text` | Debug-display inside `<pre>`. The template concatenates the field value with a label prefix for diagnostic readout. |
| 304 | `<pre>itemTitle: {{ $child['values']['itemTitle'] ?? 'EMPTY' }}, itemDescription: {{ $child['values']['itemDescription'] ?? 'EMPTY' }}</pre>` | `itemTitle` / `itemDescription` (children-nested) | `text` / `textarea` | Debug-display inside `<pre>`. |

The kitchen-sink template's distinction: **content-render sites use `<div>` or `<span>` wrappers and render the value as user-facing content; debug-display sites use `<pre>` blocks and render the value as raw inspection text.** Line 46 (`ksWysiwyg`) uses a `<div>` wrapper around the kses-gated value because the wysiwyg field's purpose IS content emission, even in the diagnostic template. Other text-typed handles in kitchen-sink are wrapped in `<pre>` for raw display.

Confounders in kitchen-sink:

- Many `wce_image` / `wce_image()` calls (image fields). **Do NOT rewrite.**
- Compound field internals (link's `url`, address's `formatted`, map's `lat`, etc.). **Do NOT rewrite.**

### 6. `site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php`

Paired YAML: **none** (this file has NO paired `mass-migration-test.yaml` in `views/blocks/`). The template is a synthetic test fixture used by Phase 7+ inactive-fields-and-migrations work; its data shape is defined in test fixtures, not in a standard section YAML.

**Action**: Confounder — do NOT rewrite. Document the file's presence in the sweep table with the explicit rationale "no paired YAML; synthetic test fixture; out of scope for the Sage block-template sweep". Surface as an out-of-scope residual in the handoff.

Sites in the file (for completeness):

| Line | Current shape | Action |
|------|---------------|--------|
| 3 | `{{ $data['heading'] }}` | Do NOT rewrite (confounder) |
| 5 | `{{ $data['title'] }}` | Do NOT rewrite (confounder) |
| 8 | `{{ $data['body'] }}` | Do NOT rewrite (confounder) |

If Phase 3's later browser test reveals that mass-migration-test sections also need shortcode pass-through (unlikely — they are migration test fixtures, not user-facing content), surface as a deferred follow-on item in the handoff. Do NOT rewrite in this sweep.

## Sweep verification grep contract

After each file's rewrite, run the per-file grep:

```
rg -Fn "wce_text" <file-path>
```

Expected: one hit per rewritten emission site (matching the table above). A hit count that differs from the expected by ±1 means the sweep missed an instance OR rewrote a confounder; diagnose before moving on.

After all files are rewritten, run the full-tree post-sweep grep:

```
rg -Fn "wce_text(" site/web/app/themes/sage/resources/views/blocks/
```

Expected hit total: **15** (sum of in-scope rewrites: 4 in cta-1 + 4 in header-5 + 2 in feature-layout-3 + 4 in content-22 + 1 in kitchen-sink = 15). A mismatch indicates a sweep error.

If the helper's name changes during runtime read of `wpi-3-1`'s handoff (e.g., a deviation landed `wpce_text` instead), substitute the name everywhere in the contract and re-derive the expected count.

## Sweep table — what to include in the handoff

The generator handoff's "Sweep verification outcomes" section MUST embed a table with one row per emission site (or per file, if the file has many sites). Columns:

| File | Line | Pre-sweep shape | Field handle | Field type | Action | Reason |
|------|------|-----------------|--------------|-----------|--------|--------|

For the in-scope rewrites, list each individually. For the confounders, group by file with a single "Confounder: <file>" row naming the disposition. The `mass-migration-test.blade.php` confounder is its own row.

Per the `sweep-table-in-handoff` lesson (weight 3), this table is the load-bearing audit surface — it makes the sweep verifiable by structure rather than by careful re-reading of the diff.
