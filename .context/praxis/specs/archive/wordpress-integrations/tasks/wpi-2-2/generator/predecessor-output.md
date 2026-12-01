# Predecessor Output Briefing — wpi-2-1's SectionRenderService

This static-context briefing names the PROSPECTIVE API surface of `\WCE\SectionRenderService` (authored by predecessor task `wpi-2-1` in this same phase). Because `wpi-2-1` runs before `wpi-2-2` but is authored at the same task-creation time as `wpi-2-2`, the briefing reflects what `wpi-2-1`'s prompt instructed the generator to ship — NOT what `wpi-2-1` has actually landed at your runtime.

**You MUST read `wpi-2-1`'s actual handoff before consuming any surface this briefing describes** (lesson `handoff-runtime-read`, weight 5).

The handoff path follows the iterated pattern `handoffs/generator-result-{N}.md`. At the time this briefing was written, the expected starting iteration was 1, so the candidate file is:

```
.context/praxis/specs/wordpress-integrations/tasks/wpi-2-1/handoffs/generator-result-1.md
```

If `wpi-2-1` required multiple iterations (the evaluator returned `iterate` and the generator re-ran), the LATEST PASSING iteration is the authoritative source. Discover it mechanically:

1. List the candidate iterations:

   ```
   ls .context/praxis/specs/wordpress-integrations/tasks/wpi-2-1/handoffs/generator-result-*.md
   ```

   Expected output: one or more files named `generator-result-1.md`, `generator-result-2.md`, `generator-result-3.md`.

2. Cross-reference against the handoff index `tasks/wpi-2-1/handoffs/index.yaml` — its entries record which iteration passed evaluation.

3. Pick the highest-numbered file whose evaluation handoff (`evaluator-result-{N}.md` at the same iteration number) carried a `pass` verdict. If only one `generator-result-1.md` exists and the corresponding `evaluator-result-1.md` is missing, `wpi-2-1` is not yet complete — `wpi-2-2` should not be running. Surface this as a `verdict: needs-help` handoff to the orchestrator.

4. If `wpi-2-1`'s task entry in `tasks/index.yaml` has `status: passed` but the highest-iteration handoff seems suspect (e.g., it reports a deviation but the index records no deviations), prefer the index's `status: passed` signal as ground truth and use the highest-iteration handoff for the surface contract.

A common failure mode is reading `generator-result-1.md` when `generator-result-2.md` is the actual passing iteration — the iteration-1 handoff may describe a contract that was later corrected. Do NOT skip the iteration-discovery step.

The handoff's "Service API surface" section quotes the constructor + `render()` signature + any additional public methods the generator settled on. Trust the handoff over this briefing. If the briefing and the handoff disagree, the handoff wins — record a deviation in your handoff naming the divergence so the evaluator and reviewer can see your adaptation was grounded in reality, not in the briefing's prescription.

## Prospective contract (per `wpi-2-1`'s prompt)

All paths are relative to `/data/projects/wp-component-editor/`.

### Class location

```
site/web/app/plugins/wp-component-editor/includes/SectionRenderService.php
```

Namespace `WCE`. Class name `SectionRenderService`. Not static-only; instance-based with constructor-injected dependencies.

### Constructor

```php
namespace WCE;

class SectionRenderService
{
    public function __construct(ConfigLoader $configLoader, SectionRenderer $sectionRenderer);
}
```

Both dependencies live in the same `WCE\` namespace (no `use` statements needed). The instance is created once at Bootstrap (`site/web/app/plugins/wp-component-editor/wp-component-editor.php`) after `$configLoader` and `$sectionRenderer` are both in scope, and is then passed to `PreviewController` (via constructor injection) and — after YOUR Bootstrap edit — to `RestController` (also via constructor injection).

### Primary public method

```php
/**
 * Render all section instances in the post's values record into concatenated
 * section-body HTML (no theme wrap, no <html> envelope).
 *
 * @param int   $postId       The post whose config drives the descent.
 * @param array $valuesRecord The post's values tree (the React editor's
 *                            current state OR the stored _wce_data record).
 * @return string Concatenated section-body HTML.
 */
public function render(int $postId, array $valuesRecord): string;
```

This is the method YOUR REST route's handler calls. The route receives `{values: object}` in the request body, coerces `$values` to an array, and calls `$this->sectionRenderService->render($postId, $values)`. The return is wrapped as `{html: <return-value>}` and returned via `\WP_REST_Response`.

### Possible additional public method (design-latitude)

The `wpi-2-1` prompt gave the generator latitude to expose a per-section primitive in addition to `render(...)`. If exposed, the signature is:

```php
public function renderSection(string $templatePath, array $values): string;
```

Used by `PreviewController::renderFragments` for per-id keyed rendering. YOUR REST route does NOT need this method; the route consumes only the higher-level `render($postId, $valuesRecord)` entry point. If the predecessor exposed this primitive, ignore it for `wpi-2-2`'s purposes (but record in your handoff that the surface includes more than you consume).

### Behaviour contract (what `render()` returns)

- For a post whose resolved post-type config has NO `sections`-type fields: returns an empty string.
- For a post with top-level sections: returns concatenated rendered HTML, one section after another, with no separator.
- For sections inside `tabs` / `children` wrappers: recursively descends and includes them in the concatenated output.
- For section instances whose `handle` does not resolve to a known section config (orphans): silently skipped (no error div, no missing-handle marker).
- For section instances whose `templatePath` fails `SectionRenderer::isAllowedPath()`: an inline `<div class="wce-preview-error" ...>` block is emitted in place of the section's HTML.
- For section instances whose Blade render throws: an inline `<div class="wce-preview-error" ...>` block is emitted in place.

The exact error-decoration HTML shape may differ slightly from `PreviewController::renderFragments`' current emission — the predecessor's handoff will quote the exact shape if it deviated. YOUR REST route does NOT need to special-case error divs; they pass through in the concatenated string.

### Edge cases

- `$valuesRecord` is an empty array `[]`: behaviour is governed by the predecessor's design choice (the prompt asked the generator to pick a semantic and pin it in a test). Read the predecessor's handoff to learn which semantic was chosen:
  - **Empty-record-means-no-sections** semantic: returns an empty string.
  - **Empty-record-means-load-from-post-meta** semantic: falls back to `SectionRenderer::getData($postId)` (reads `_wce_data` post-meta).
- `$postId` is 0 or refers to a non-existent post: the predecessor's behaviour is to fall back via `SectionRenderer::getData($postId)` which returns `[]` for missing posts, so the result is an empty string. Your route's permission_callback (`current_user_can('edit_post', $postId)`) will reject before reaching the handler if the postId is invalid in WordPress's view, so this edge case is rare.

### What you do NOT do with the service

- You do NOT bypass the service by calling `view($templatePath, ['data' => ...])->render()` directly. The whole point of the extraction is that the service is the single source of section-rendering truth for non-preview consumers (and the per-section primitive for the preview consumer).
- You do NOT modify the service. If your route needs a different behaviour, surface that need as a deviation candidate for the phase review; do not unilaterally edit the service.
- You do NOT instantiate a fresh `SectionRenderService` inside your route handler. The instance is constructor-injected once at Bootstrap; reuse it via `$this->sectionRenderService`.

## Runtime-read directive

Before you write any code in this task:

1. Open `.context/praxis/specs/wordpress-integrations/tasks/wpi-2-1/handoffs/generator-result-1.md` (or the latest iteration). Search for the section labelled "Service API surface" — that section quotes the verbatim signatures the predecessor settled on.
2. If the predecessor's surface differs from this briefing's prospective contract, adapt your route handler to the LANDED surface. Do not write code against this briefing if the landed surface differs.
3. If the predecessor's handoff is missing or unreadable (network failure, file move, etc.), do not invent. Surface the gap as a `verdict: needs-help` handoff with the question for the orchestrator.

The briefing is your starting hypothesis; the handoff is the ground truth. Trust the handoff.
