# Write-callsite map — where the sanitizer must be wired

This is the recon-verified (2026-09-25) map of the four `_sek_data` / `section_data` write
callsites you must wire the sanitizer into. Line numbers are advisory anchors — several
**drifted** since the plan was written (flagged below). Relocate every site by its structural
marker (method name, the `update_post_meta`/`wp_json_encode` call) and treat the live file as
authoritative. Read `handoffs/index.yaml` in this folder plus rsh-2-1's
`generator-result` handoff for the exact `SectionDataSanitizer::sanitize()` signature BEFORE
you wire anything — the entry-point argument shape is defined by rsh-2-1, not by this file.

## The pattern at every callsite

Decode (if the value is still a JSON string) → resolve the field config for that scope →
gate on `!current_user_can('unfiltered_html')` → `SectionDataSanitizer::sanitize($decoded, $resolvedFields)`
→ re-encode → persist with the site's existing slashing. Hook the **canonical persistence
write** (the `update_post_meta` / `wp_json_encode` line), not a `$_POST`-coupled saver
(lesson `mirror-canonical-persistence-write-not-post-coupled-saver`).

## Reachability — one callsite is the active surface, three are defense-in-depth

Read this before writing the tests. After Phase 1 (rsh-1-1) raised the global-section writes
to `manage_options`, and given migrations were already `manage_options`, three of the four
callsites are **admin-only** through the live REST surface:

- **Callsite 1, `PostMeta::save`** — reachable by any role that can `edit_post` (Author,
  Contributor via a front-end/membership plugin). This is the **active XSS-defense surface**:
  a non-`unfiltered_html` user really can write here, so the gate really fires and the
  sanitizer really runs. This is the callsite the browser reality-test exercises live.
- **Callsites 2–4, `writePostData` / `GlobalSectionsRepository::create` / `::update`** —
  reachable only by `manage_options` callers. A `manage_options` user always has
  `unfiltered_html`, so the `!current_user_can('unfiltered_html')` gate is **always false**
  there through the live REST surface — the sanitizer never fires via a real request. Wiring
  them is legitimate **defense-in-depth**: it future-proofs the write path if a capability is
  ever lowered, and it makes the boundary uniform. Wire the gate + sanitizer at all four
  anyway — but understand callsites 2–4 cannot be exercised live by a Contributor.

Consequences for your tests (Step 4 of the prompt): the PostMeta callsite is testable both by
unit test and by the live browser matrix. Callsites 2–4 must be exercised by a PHPUnit test
that `wp_set_current_user`s a **non-admin** user and calls the repository/handler **directly**
(bypassing the REST capability gate) so the sanitize branch is reached — state in your handoff
that this is a direct-call unit exercise of a defense-in-depth branch, NOT live Contributor
coverage, so the phase review's coverage matrix reads it correctly.

## Callsite 1 — free plugin: `PostMeta::save()` (the one raw-string writer)

`site/web/app/plugins/section-editor-kit/includes/PostMeta.php`

- `save(int $postId): void` spans lines ~19–48; the write is at **line 47** (accurate):
  `update_post_meta($postId, '_sek_data', wp_slash($value));`
- This is the ONLY callsite that currently persists an **undecoded** string: `save()` does
  `$value = wp_unslash($_POST['sek_data'])`, `json_decode($value)` **only to validate**
  (it discards the decoded result), then writes `$value` verbatim. To sanitize, you must
  `json_decode($value, true)` into an array, resolve config via
  `ConfigLoader::getConfigForPostType(get_post_type($postId))`, sanitize (gated), then
  `wp_json_encode` → `wp_slash` → `update_post_meta`. Preserve the existing nonce /
  autosave / `edit_post` guards above it verbatim — you are inserting sanitization, not
  restructuring the saver.
- `ConfigLoader` is a free-plugin service; confirm how `PostMeta` already reaches it (it may
  need the loader injected — read the class constructor and the bootstrap wiring in
  `section-editor-kit.php`). Do NOT reach for a bootstrap global inside a request handler;
  use the instance the class already holds or inject it.

## Callsite 2 — pro plugin: `RestController::writePostData()` (migrations apply + apply-all)

`site/web/app/plugins/section-editor-kit-pro/includes/RestController.php`

- **DRIFT:** `writePostData(int $postId, array $runnerResult, array $dataToWrite): array` is
  now at **line ~2288** (plan said 2258). The persist call is at **lines ~2310–2314**
  (plan said 2280–2284):
  `update_post_meta($postId, '_sek_data', wp_slash(wp_json_encode($dataToWrite)));`
- `$dataToWrite` is already a **decoded array** here — sanitize it before `wp_json_encode`.
- This one method covers BOTH the single `/migrations/apply` (callers at ~2044 / ~2069 / a
  return path at ~2266) and `/migrations/apply-all` (via ~2187) — wiring it once covers both.
- Resolve config via `ConfigLoader::getConfigForPostType(get_post_type($postId))` (the post
  being written). `ConfigLoader` is a free-plugin dependency the pro `RestController` already
  receives by constructor injection (lesson `wp-cross-plugin-hook-contract`, constructor-
  injection sub-pattern) — confirm the property and reuse it.

## Callsite 3 — pro plugin: `GlobalSectionsRepository::create()`

`site/web/app/plugins/section-editor-kit-pro/includes/GlobalSectionsRepository.php`

- `create(array $data): string` at **line ~189** (accurate). The `section_data` encode is at
  **line ~211** (`$encoded = wp_json_encode($section_data);`), slashed at ~215, inserted as
  `'section_data' => $slashed` at ~223.
- `section_data` arrives as a **decoded array** — sanitize before `wp_json_encode`.
- Config resolution for a global section is by the section's own handle:
  `ConfigLoader::getSection($handle)` (ConfigLoader.php:~49). Decide the layer to sanitize at:
  either here (if the handle/config is in scope) or in the pro handler
  `handleCreateGlobalSection` (**line ~812**, was 808; repo call at ~838) before the repo call —
  pick whichever layer has the section handle in scope so the sanitizer is field-type-aware.
  State your choice in the handoff.

## Callsite 4 — pro plugin: `GlobalSectionsRepository::update()`

Same file as callsite 3.

- `update(string $unique_id, array $data): bool` at **line ~268** (accurate). The
  `section_data` branch is at **lines ~300–305**:
  ```php
  if ($field === 'section_data') {
      $encoded = wp_json_encode($data[$field]);
      ...
      $set_data['section_data'] = wp_slash($encoded);
  }
  ```
- `$data['section_data']` is a decoded array — sanitize before `wp_json_encode`. The
  companion handler is `handleUpdateGlobalSection` (**line ~876**, was 881; repo call at ~911).
  Resolve config via `getSection($handle)` at whichever layer has the handle in scope.

## A1 — config-loadability (validate at runtime, do not assume)

The spec's assumption A1 is that config is loadable at every write callsite. Confirm it live at
each of the four. If any callsite genuinely cannot resolve the section/post-type config
(e.g. a global section whose handle has no config), do NOT skip sanitization — fall back to a
conservative all-leaf pass: `wp_kses_post` on every string leaf plus `esc_url_raw` on anything
that looks like a URL field. Record the fallback as a Deviation
(`pre_approved: true, budget_counted: true` unless the phase's deviation budget says otherwise
— check the plan's Deviation Budget section). A resolvable config at all four callsites
Confirms A1; a fallback at any callsite is the documented A1 exception, not a failure.

Implementation surface of the fallback: rsh-2-1 built `SectionDataSanitizer::sanitize()` as a
config-driven transform ONLY — it has no config-less mode. So the fallback is a small **inline**
recursive `wp_kses_post` + `esc_url_raw`-on-url-shaped-leaf walk at the callsite, NOT a second
mode of `SectionDataSanitizer` (do not modify the rsh-2-1 class). Keep it inline and minimal;
it fires only in the A1-exception case, which is not expected to occur.

## The unfiltered_html gate (introduced here for the first time)

`current_user_can('unfiltered_html')` does not appear anywhere in the SEK codebase today
(recon-confirmed). You introduce it at each callsite: administrators (who have the cap) bypass
sanitization so their raw HTML round-trips intact, matching WP core's `the_content` semantics;
everyone else is sanitized. The gate is at the callsite, NOT inside `SectionDataSanitizer`
(rsh-2-1 built the transform gate-free on purpose).

## Cross-plugin availability

The pro callsites (2, 3, 4) call the **free** `SEK\SectionDataSanitizer`. It is reachable via
Composer autoload + the `plugins_loaded` priority contract (free registers at 5, pro at 10,
version-compat guard at 20 — see `section-editor-kit-pro/section-editor-kit-pro.php`). Because
the pro code only runs after the priority-10 guard passes, the class will be loaded — but a
defensive `class_exists(\SEK\SectionDataSanitizer::class)` guard at the pro callsites is
advisable (lesson `wp-cross-plugin-hook-contract`). Do not lazy-load via a service locator
(reintroduces the autoload-fatal trap).

## Do NOT touch

`site/web/app/plugins/section-editor-kit/includes/helpers.php` `sek_text()` (lines ~85–90) —
the render-time pass-through. Adding kses/escaping there re-breaks CF7 and every shortcode (the
`wpi-6-4` regression); `test_wce_text_preserves_form_elements` pins it. The sanitizer belongs
at SAVE time (these four callsites), never at render time.
