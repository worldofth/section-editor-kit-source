# Prefer an escaping or prepare fix over an annotation

**What we learned**: Before you disposition a WPCS / Plugin Check `OutputNotEscaped` or `InterpolatedNotPrepared` finding as `annotate`, check whether a code fix exists that the sniff itself recognises:
- WPCS's escaping-function list (`EscapingFunctionsTrait`) counts `wp_json_encode()` as an escaping function. So `echo wp_json_encode($data, JSON_HEX_TAG | JSON_HEX_AMP)` written inline at the echo site is compliant output for a JSON data island. It needs no `phpcs:ignore`.
- `$wpdb->prepare()` supports the `%i` identifier placeholder (WordPress 6.2+). A table or column name passed through `%i` removes the interpolated-table-name finding outright.

A fix the tool accepts beats a suppression a reviewer has to trust. It also leaves nothing for the wp.org review to question.

**Reason audit (when an annotation is the right call)**: an annotation's reason must be true of **every value that can reach the sink**, including values produced by a delegated renderer. Plugin Check verifies placement (the line and the sniff), never the reason. Before writing "escaped at output", open the callee and read its sinks: if the delegated templates print some fields raw (save-time sanitised, or a render contract like `sek_text()`), the reason must say so. Pin the reason in the task handoff verbatim, so the generator, evaluator and documentation step do not each restate a different one.

**Origin story**: plugin-directory-submission Phase 1, pds-1-4, deviation D2. The pds-1-1 baseline dispositioned four rows as `annotate:pds-1-4`: B018 and B030 (JSON data islands echoed after `json_encode`), and B039 and B040 (clipboard table-name interpolation). The pds-1-4 generator fixed all four in code instead. It moved `wp_json_encode` inline at the echo and used `%i` for the table name, with output and SQL semantics unchanged. The phase review confirmed that all four rows were absent from the after-run with no annotation present. That also changes how A6 is likely to close at pds-5-2: table-name interpolation was resolved in code, not by annotation.

**When it applies**:
- Any baseline or sweep row that routes an escaping or SQL-preparation finding to `annotate`.
- Data islands and inline JSON (`<script type="application/json">`, `data-*` attributes carrying JSON).
- Custom-table queries whose only finding is the table or column identifier.

**Counter-examples**:
- The output is a deliberately unescaped, already-safe HTML render (for example a theme template render with `esc_url`/`wp_json_encode` injections). No escaping function fits without corrupting it, so a justified, line-scoped annotation is correct. Open the downstream code the reason cites and check it holds for every input shape. See `phpcs-ignore-on-the-reported-line`.
- The site's minimum WordPress version is below 6.2, so `%i` is unavailable. Use a whitelisted identifier plus an annotation instead.
- `ExceptionNotEscaped` at a throw site. `esc_html()` at the throw is the fix, but then the catch/output site must not double-encode it. Use `esc_html()` there too (it does not re-encode entities), never `htmlspecialchars()` (pds-1-review L2).

- pds-2-review M1 (the reason-audit clause's origin): `starter/page-templates/sek-starter-template.php` echoed `sek_render_sections()` under `// phpcs:ignore …OutputNotEscaped -- section templates escape every field at output`. The starter's own section templates print every `sek_text()` sink raw (save-time-sanitised by `SectionDataSanitizer`, the post-content trust model), and the tag renders whatever templates the theme config names. Pass S passed because the placement was right; nobody had checked the reason, and the generator, evaluator and documentation step each paraphrased it differently. The review-fix reworded it to the real trust model.

**Validation**: One spec (plugin-directory-submission Phase 1: pds-1-4 D2, four rows, confirmed by the pds-1-4 evaluator and the pds-1-review Plugin Check re-run; Phase 2: pds-2-review M1 added the reason-audit clause). Weight 2 until a second sweep (pds-5-2) applies it.
