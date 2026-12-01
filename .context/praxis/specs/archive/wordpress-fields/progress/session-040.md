## Session 40 - 2026-02-27T23:00:00Z

### Task: wf-6-3 - Add dev harness showcase entries for content fields
**Status**: passed
**Complexity**: 15min

### What was done

Added showcase entries for the two content field types (`wysiwyg` and `oembed`) to both the dev harness and WordPress plugin showcase configs. Each config file received a new "WordPress Content Fields" section comment followed by two field entries: "Rich Text Editor" for the wysiwyg type and "Embed Preview" for the oembed type.

The dev harness entries in `src/dev/configs/showcase.yaml` note that these fields are disabled in the dev harness, consistent with the pattern established for all WordPress-dependent fields. The WordPress plugin entries in `site/web/app/plugins/wp-component-editor/configs/components/showcase.yaml` describe the live functionality: TinyMCE Visual/Code editing modes for wysiwyg and live oEmbed proxy preview for oembed.

### Decisions Made

- Followed the same sectioning pattern used for media and relational fields, adding a comment divider before the content fields group. This keeps the showcase configs navigable as the field count grows.
- Descriptions in the dev harness version are concise and explicitly flag the disabled state, while the WordPress version describes the real behavior. This mirrors the convention from Phase 4 and Phase 5 field entries.

### Validations
- Type-check: PASS
- Tests: PASS (1044 tests across 72 files)
- Browser: PASS (both fields render in disabled mode in dev harness, wysiwyg shows "No editor available" placeholder, oembed shows "No URL set", no console errors)

### Learnings

- Phase 6 is now complete. All three content field tasks (wf-6-1 WysiwygField, wf-6-2 OEmbedField, wf-6-3 showcase entries) passed on first attempt. The provider abstraction pattern proved well-suited for content fields that depend heavily on WordPress infrastructure, with the `useWordPress` hook cleanly gating TinyMCE and oEmbed proxy access.

### Next action

- Proceed to Phase 7, which covers permission gating and capability-restricted fields.

---
