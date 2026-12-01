# Predecessor Output Briefing — wpi-3-2

This task's declared dependencies in `tasks/index.yaml` are `wpi-3-1` (the new `wce_text()` PHP helper) and `wpi-1-2` (docker README docs). Transitively, `wpi-1-1` (CF7 + Yoast installed), `wpi-2-1` (`SectionRenderService`), and `wpi-2-2` (`/wce/v1/render-content/{postId}` REST route) are also complete.

**The load-bearing predecessor for this task is `wpi-3-1`.** The sweep calls `wce_text()` at every Blade emission site that previously used `{{ $data['x'] ?? '' }}` (escaped) for text/textarea/wysiwyg-typed fields. You MUST read `wpi-3-1`'s actual handoff at runtime to confirm the helper's landed signature — the prospective contract below is captured at task-creation time and may have drifted if `wpi-3-1` reported a deviation.

## wpi-3-1 prospective contract (verify at runtime)

The prospective contract per `wpi-3-1`'s prompt:

```php
function wce_text($value): string {
    $rendered = do_shortcode((string) $value);
    $filtered = wp_kses_post($rendered);
    return apply_filters('wpce_text_value', $filtered, $value);
}
```

Located at `site/web/app/plugins/wp-component-editor/includes/helpers.php`, `require_once`'d from the plugin entry between the autoloader and the first class instantiation.

**Filter name**: `wpce_text_value` (note the `wpce` consumer-facing prefix — NOT `wce_text_value`).

**Function name**: `wce_text` (note the function is in the global namespace; no `\WCE\` prefix required at the Blade call site).

**Signature**: takes `mixed $value`, returns `string`. The `(string)` cast inside the body handles non-string inputs.

## Runtime verification protocol

Before issuing any `Edit` against a Blade template:

1. List the candidate `wpi-3-1` handoff files:

   ```
   ls .context/praxis/specs/wordpress-integrations/tasks/wpi-3-1/handoffs/generator-result-*.md
   ```

2. Read `.context/praxis/specs/wordpress-integrations/tasks/wpi-3-1/handoffs/index.yaml` to identify which iteration was the passing one (the orchestrator registers iterations in the handoffs index; the latest entry whose paired evaluator-result has verdict `pass` is the ground-truth iteration).

3. Read the latest passing `generator-result-{N}.md` and extract the "Helper API surface" section. Confirm:
   - The function name is `wce_text` (not a variant like `wpce_text` or `wcetext`).
   - The filter tag is `wpce_text_value` (not `wce_text_value`).
   - The function returns `string`.
   - The function is in the global namespace (no `use WCE\...` required at call sites).

4. If any of the four properties above diverges from the prospective contract, the sweep adapts to the landed surface — update your replacement rewrite rule accordingly and record the divergence in your handoff's Deviations section. The sweep IS still the right deliverable; only the rewrite rule's right-hand side changes.

If `tasks/index.yaml`'s entry for `wpi-3-1` shows `status: passed` and no deviation was registered, you can rely on the prospective contract being the actual contract. The verification is defensive against the rare case where the helper landed with a documented deviation.

## Other predecessors — not consumed by this task

### wpi-1-1: CF7 + Yoast plugin install

- CF7's `[contact-form-7 id="..."]` shortcode is registered globally on both docker sites.
- A CF7 contact form must exist on the docker sites for the browser-test step to paste a shortcode that resolves to a rendered `<form>`. The free + premium docker sites both have an "auto-created" CF7 contact form (form ID typically `1` or named `Contact form 1`); use `wp post list --post_type=wpcf7_contact_form` inside the relevant docker container to enumerate IDs at browser-test time.

### wpi-1-2: docker README documentation

- No code surface.
- Documents how to add and activate CF7 on a fresh clone. If the docker site doesn't have CF7 active at browser-test time, follow `docker/README.md`'s "Permanent Plugin Installs" section.

### wpi-2-1: SectionRenderService

- The Phase 2 service class. **Not consumed by this task.** The shortcode-expansion path runs inside Blade templates (via `do_shortcode()` called from `wce_text()`); it does NOT route through `SectionRenderService`. Phase 4 (Yoast) will use both.

### wpi-2-2: POST /wce/v1/render-content/{postId}

- The Phase 2 REST route. **Not consumed by this task.** The browser-test verification step does not call the route; the iframe live-preview path renders fragments via `PreviewController::handleTemplateRedirect` → `SectionRenderService::renderSection`, which in turn calls Sage's `view()` to render the Blade template — and the Blade template's `wce_text()` call is what expands the shortcode.

## Predecessor deviation footprint

- `wpi-2-1` deviation `nullable-constructor-default` — irrelevant to this task.
- `wpi-2-2` deviation `nullable-constructor-parameter` — irrelevant to this task.
- `wpi-3-1` — at task-creation time, no deviation is expected (the helper authoring is well-bounded). Runtime read of `wpi-3-1`'s handoff confirms or contradicts.

If at runtime `wpi-3-1`'s handoff reports a deviation that materially changes the rewrite rule (e.g., a different filter name), update the sweep accordingly and document in your handoff's Deviations section under "Predecessor reality drift".
