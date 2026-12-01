# Classic-Theme Manual `_sek_data` Smoke-Test Note

This document pins the two easy-to-get-wrong facts about hand-constructing the `_sek_data`
post-meta payload for a raw `wp eval`-based smoke test of a classic (`fieldwork-classic`) section
template. Both are invisible from the plugin's public API surface — `sek()->getData()` and the
editor UI abstract them away — but a manual smoke test that writes the meta directly and renders a
page must reconstruct them exactly. Each cost one debug cycle in Phase 6 (skt-6-2 iter-1 and iter-2);
this note exists so Phase 6/7 section tasks never re-pay that cost.

**Scope note.** This document describes how to smoke-test a classic template by hand. It does not
author any template, config, or theme file. It is a testing aide, not a deliverable.

---

## 1. The value must be `wp_json_encode`'d before `update_post_meta`

`update_post_meta( $postId, '_sek_data', $value )` with a **raw PHP array** silently gets
auto-serialized by WordPress (PHP `serialize()`), but the plugin reads the meta back with
`json_decode( ... )`. A serialized-array value therefore decodes to `null` and the render loop sees
no sections.

Always JSON-encode the payload first:

```php
update_post_meta( $postId, '_sek_data', wp_json_encode( $sekData ) );
```

Symptom when you forget: the page renders the theme chrome but zero sections (the decoded data is
`null`), with no PHP error.

## 2. Each section record needs the full `{id, handle, templatePath, values}` envelope

`inc/render.php` reads `templatePath` **directly** off each section record and passes it into the
plugin's `resolveTemplateFile()` gate — there is **no** handle→config lookup that would derive the
template path from the handle. A record shaped `{handle, values}` (omitting `templatePath`) yields a
`Template 'missing' not found` fallback error div for every section.

Each section record must carry the full envelope:

```php
$sekData = [
    'sections' => [
        [
            'id'           => 'sec-1',
            'handle'       => 'hero',
            'templatePath' => 'blocks.hero',   // dot-path the gate resolves to blocks/hero.php
            'values'       => [ /* field values, per the section's .yaml */ ],
        ],
        // ...one record per section under test
    ],
];
```

Symptom when you forget `templatePath`: `Template 'missing' not found` (one per section), because
the record's absent `templatePath` reads as empty and fails the resolve gate.

---

## Why this generalises to Phase 7

Phase 7's demo-content importer reconstructs the same `_sek_data` envelope programmatically (writing
JSON-encoded meta with full per-section records after remapping attachment IDs). The same two facts
— JSON-encode before write, full `{id, handle, templatePath, values}` per record — govern the
importer's payload construction, not just the manual smoke test.
