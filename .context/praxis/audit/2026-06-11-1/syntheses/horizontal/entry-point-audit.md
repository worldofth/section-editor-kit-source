# Horizontal Synthesis — entry-point-audit

**Category:** entry-point-audit
**Audit:** 2026-06-11-1
**Areas in scope (cross_cutting: true):** php-free-plugin, php-pro-plugin
**Areas with at least one verified finding:** 2 of 2
**Areas with zero verified findings:** 0 of 2

---

## 2. Cross-area patterns

### Pattern A — Entry-file hook-registration is partially centralised in both plugins, with centralisation incomplete in each

Both vertical syntheses surface a finding where the plugin entry file functions as the intended canonical hook-registration point but fails to enforce that role consistently across all registered classes.

In php-free-plugin, finding `php-free-plugin-entry-point-audit-1` (`areas/php-free-plugin/handoffs/verifier-entry-point-audit.md`) shows that the entry file (`wp-component-editor.php`) wires `admin_notices` for some classes via method references (lines 72–73) while `ConfigLoader` and `AssetLoader` self-register inline closures inside their own class methods — a split the php-free-plugin vertical synthesis also surfaces in structural pattern 3 as a convergence with the `inconsistent-patterns-3` finding.

In php-pro-plugin, finding `php-pro-plugin-entry-point-audit-1` (`areas/php-pro-plugin/handoffs/verifier-entry-point-audit.md`) is concerned with the REST route schema rather than hook registration per se, but the php-pro-plugin vertical synthesis (structural pattern 3) confirms the same root condition: spec-cycle-layered authoring, where each cycle added to shared files without normalising to the convention established by prior cycles. The permission-callback finding (`php-pro-plugin-inconsistent-patterns-1`) is the clearest expression in that area: three coexisting idioms introduced by three distinct spec cycles (pa-6-4, ifm-6-1, pa-7-3) in a single `RestController::register()` method.

Both areas share the same correlated characteristic: the divergence was introduced incrementally across distinct spec cycles, not in a single authoring session. In php-free-plugin, the split between entry-file-wired and self-registering classes reflects early-cycle vs later-cycle authoring. In php-pro-plugin, the three permission-callback idioms each trace to a different spec cycle. The correlated characteristic is additive spec-cycle authoring without a normalisation pass.

### Pattern B — Public-API and route-schema declaration surfaces are under-specified relative to their runtime contract

Both plugins surface a finding where a callable entry surface (a public function or a REST route arg) is used at runtime under conditions that are not declared or guarded in the schema or signature.

In php-free-plugin, finding `php-free-plugin-entry-point-audit-1` (`areas/php-free-plugin/handoffs/verifier-entry-point-audit.md`) shows that the global `wce()` function has no docblock and no null guard despite a non-nullable return type that depends on `$sectionRenderer` being set at plugin-file global scope. The contrast with the sibling `wce_extension_registry()` function, which has a thorough precondition docblock, is noted by the verifier.

In php-pro-plugin, findings `php-pro-plugin-entry-point-audit-1` and `php-pro-plugin-entry-point-audit-2` (`areas/php-pro-plugin/handoffs/verifier-entry-point-audit.md`) show analogous under-specification at the REST layer: `post_id` on `POST /wce/v1/migrations/apply` lacks a `minimum: 1` constraint (causing `absint` to silently coerce a negative ID to a real post), and `section_path` is read and used by the handler but is absent from the `args` schema entirely. The sibling `batch_size` arg on the rebuild route explicitly declares `minimum: 1` and `maximum: 200`, providing the same within-plugin contrast as `wce_extension_registry()` provides in php-free-plugin.

The correlated characteristic across both areas: a sibling declaration (the `wce_extension_registry()` docblock; the `batch_size` arg schema) demonstrates that the authors knew the correct form — the gap is localised to the specific callable surface, not to the absence of any convention. This makes the under-specification a consistency failure rather than a knowledge gap, and the pattern is structurally equivalent across both areas.

### Pattern C — Undocumented fallthrough or constraint on the handler path

Both plugins have a verified or uncertain finding where a handler's branching logic imposes a constraint or produces a fallthrough that is not surfaced in documentation, arg schema, or test coverage.

In php-free-plugin, finding `php-free-plugin-entry-point-audit-2` (`areas/php-free-plugin/handoffs/verifier-entry-point-audit.md`, confidence medium/uncertain) identifies that the `wce_preview_mode` query-var dispatch in `PreviewController::handleTemplateRedirect()` silently falls through to the 'full' render path for any unrecognised mode value. The verifier downgraded the finding to uncertain because test coverage for fragments and popup modes is present; the contract gap is narrower than originally described but real.

In php-pro-plugin, finding `php-pro-plugin-entry-point-audit-3` (`areas/php-pro-plugin/handoffs/verifier-entry-point-audit.md`, confidence medium) documents that `GET /wce/v1/migrations/preview` enforces a mutual-exclusion constraint ("exactly one of `section` or `content-type`") that is absent from the schema declaration. The handler returns correct 400 WP_Error responses for both violation cases, so there is no runtime failure — the gap is schema incompleteness and missing test coverage.

Both findings are low confidence or uncertain, and both are individually narrow. The shared characteristic is a handler that enforces a branching rule at runtime while the entry-surface schema (query-var dispatch or REST arg schema) provides no declaration of that rule to callers or to schema introspection.

---

## 3. Distribution summary

The entry-point-audit category produced verified findings in both in-scope areas, with neither area returning zero findings. Severity distributes asymmetrically: php-pro-plugin carries one high-severity finding (the `post_id` missing `minimum: 1` constraint on a write endpoint), one medium, and one low; php-free-plugin carries two low-severity findings with one marked uncertain. The high-severity finding in php-pro-plugin is isolated — it concerns a write-endpoint input substitution risk that the free plugin's entry surface (a global accessor function, not a REST write endpoint) does not have an analogue for. The medium- and low-severity findings in php-pro-plugin (schema incompleteness, undeclared mutual-exclusion constraint) are structurally closer to the php-free-plugin findings (missing docblock/guard, undocumented fallthrough). The overall distribution is: php-pro-plugin is the more severe area (1 high finding, qualitatively different from the free plugin's exposure), but the structural patterns of under-specification and additive-authoring divergence are present and comparable in both areas. Neither area is clean; neither is dominated by critical or high findings as a class.

---

## 4. Signal for the overview

The top cross-area signal is **Pattern B — under-specification of public-API and route-schema declaration surfaces** (both php-free-plugin and php-pro-plugin; severity: high in php-pro-plugin, low in php-free-plugin). The `post_id` missing `minimum: 1` constraint in php-pro-plugin is the only high-severity finding in the entry-point-audit category across both areas and carries direct write-endpoint risk (`update_post_meta`, `wp_save_post_revision` called on an unintended post ID). Its structural cousin in php-free-plugin (`wce()` missing docblock and null guard) is lower severity but exhibits the same under-specification shape against a sibling declaration that demonstrates the correct form. The secondary signal is **Pattern A — incomplete centralisation of hook/registration wiring across spec cycles** (both areas), which is low-severity but systemic: both plugins show that spec-cycle-layered authoring has left registration and validation conventions partially applied, with sibling declarations in the same file or method demonstrating the expected form. The overview should surface the high-severity write-endpoint validation gap in php-pro-plugin as a discrete recommendation, and may group the structural Pattern A and Pattern B under-specification findings as a shared maintenance-debt recommendation spanning both sibling plugins.
