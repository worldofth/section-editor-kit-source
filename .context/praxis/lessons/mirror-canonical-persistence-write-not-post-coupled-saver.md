# Mirror the canonical persistence write; do not call a `$_POST`-coupled saver programmatically

**What we learned**: When a programmatic path (an importer, a seeder, a migration, a CLI command, a background job) needs to persist to the same storage location that a request-handling saver already owns, it is tempting to reuse that saver "so there is one writer." But the canonical saver is frequently coupled to the request lifecycle — it reads `$_POST`, verifies a form nonce, checks `wp_is_post_autosave` / `wp_is_post_revision`, and gates on a request-scoped capability. None of that applies (or is even satisfiable) in a programmatic context. Calling it there either no-ops silently (the nonce/`$_POST` guards short-circuit) or requires faking a request environment. The correct move is to **mirror the canonical write's byte-shape** — the exact `update_post_meta` / storage call, with the same slashing/encoding wrapping — as a small, deliberate duplication, and to **anchor that duplication with an inline comment naming the canonical writer and identifying the mirrored write by identifier** (the method name plus the call's shape), so the two stay in lockstep under review.

**Origin story**: starterkit-themes Phase 7 (skt-7-1). The demo-content importer (`DemoImporter::import()`) needed to write the seeded, token-remapped fixture into the showcase page's `_sek_data` post meta. The canonical writer for `_sek_data` is `PostMeta::save()`, but that method is entirely `$_POST`-coupled:

```php
// PostMeta::save() — request-lifecycle-coupled, NOT reusable programmatically
public function save(int $postId): void
{
    if (!isset($_POST['sek_data_nonce']) || !wp_verify_nonce($_POST['sek_data_nonce'], 'sek_save_data')) {
        return;
    }
    if (wp_is_post_autosave($postId) || wp_is_post_revision($postId)) {
        return;
    }
    if (!current_user_can('edit_post', $postId)) {
        return;
    }
    if (!isset($_POST['sek_data'])) {
        return;
    }
    $value = wp_unslash($_POST['sek_data']);
    json_decode($value);
    if (json_last_error() !== JSON_ERROR_NONE) {
        return;
    }
    update_post_meta($postId, '_sek_data', wp_slash($value)); // <- the canonical write shape
}
```

Every guard above (`$_POST['sek_data_nonce']`, `$_POST['sek_data']`) is unsatisfiable from the importer. So `DemoImporter` mirrors only the load-bearing final line — `update_post_meta($pageId, '_sek_data', wp_slash(wp_json_encode($fixture)))` — written exactly once after all token remapping is complete, with a class-level docblock that names `PostMeta::save()`, cites the line it mirrors, and states explicitly *why* the saver cannot be reused. This was flagged as the resolved open question in skt-7-review ("is there a reusable canonical `_sek_data` writer?" → no; mirror the write shape) and captured in the phase's `deviation.md`.

**The correct shape**:
1. Identify the canonical write's exact final storage call and its wrapping (`wp_slash(...)`, `wp_json_encode(...)`, serialization).
2. Reproduce *only that* in the programmatic path — not the request guards.
3. Anchor the duplication with an inline/docblock comment: name the canonical writer, cite the mirrored write **by identifier, not by line number** (e.g. "`PostMeta::save()`'s `update_post_meta($postId, '_sek_data', wp_slash(...))`"), and state why the saver itself is not reusable (request-coupling). Line citations drift as the canonical file changes: pds-2-4 found the original "`PostMeta::save()` line 47" citation pointing at the wrong code (the write had moved to around L86/L116) and replaced it with the identifier form. This turns a silent duplication into an auditable, lockstep-maintained mirror.
4. If the wrapping ever drifts (e.g. the canonical writer switches encoding), the comment is the review hook that forces the mirror to follow.

**When it applies**:
- Any WordPress plugin/theme where a request-handling `save`/`update` handler is `$_POST`/nonce/capability-coupled and a programmatic path (importer, seeder, WP-CLI command, cron job, REST-side write) must persist to the same meta/option/table.
- Generalises beyond WordPress to any framework where the canonical persistence method is bound to the request/controller layer (form request objects, CSRF-token-gated controllers, session-scoped guards) and a non-request path needs the same write.

**Counter-examples**:
- If the canonical saver already separates a pure persistence core from its request guards (e.g. `save()` calls a `persist(int $id, array $data)` that has no `$_POST` reads), reuse the pure core directly — there is nothing to mirror. This lesson is specifically for savers that have NOT been so factored, where extracting a shared core is out of scope for the consuming task.
- Do not "make the saver reusable" by adding an `if (defined('DOING_IMPORT'))`-style bypass branch inside the request handler — that couples the two paths in the wrong direction and leaves permanent request-handler baggage. Mirror the write shape instead.

**Validation**: One instance so far (skt-7-1); the cite-by-identifier refinement came from plugin-directory-submission pds-2-4 (endorsed at pds-2-review Section 2 Suggested Action 4). Recorded as an **emerging** lesson (weight 2, category architecture) at skt-7-review per the human decision. Promote if a second WP-integration spec hits the same "programmatic path needs to reuse a `$_POST`-coupled saver" shape; consider consolidating with a broader "extract a pure persistence core when a second programmatic consumer appears" refactor lesson at that point.
