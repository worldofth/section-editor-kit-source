# Horizontal Synthesis — entry-point-audit
## Audit: 2026-06-12-1
## Category: `entry-point-audit`
## Areas in scope: `php-free-plugin`, `php-pro-plugin`
## Area count with ≥1 verified finding: 2 of 2 | Areas with zero findings: 0

---

## 2. Cross-area patterns

### Operative preconditions undocumented at the route/boundary declaration — both areas

Both areas surface the same structural gap: an entry-point precondition that is behaviorally enforced (or assumed) downstream but absent from the formal boundary declaration. In `php-free-plugin`, finding `php-free-plugin-entry-point-audit-2` (`vertical/php-free-plugin.md`) identifies `$_GET['type']` passed through `renderEditPage()` to four branch points without an allowlist guard, and finding `php-free-plugin-entry-point-audit-1` identifies the `wce()` global accessor lacking the null-guard and timing-contract documentation that the sibling `wce_extension_registry()` carries. In `php-pro-plugin`, finding `php-pro-plugin-entry-point-audit-2` (`vertical/php-pro-plugin.md`) identifies `section_path` read and used by the migrations/apply handler but absent from the route's `args` schema, and finding `php-pro-plugin-entry-point-audit-3` identifies the `section` XOR `content-type` mutual-exclusion precondition runtime-enforced in the handler but not declared at the args level. The pattern is the same in both areas: a sibling boundary carries the contract explicitly, and the target boundary carries it implicitly or not at all. This asymmetric treatment of structurally equivalent boundaries is the dominant cross-area signal for this category.

### Input coercion creating silent wrong-target writes vs. silent fall-through to unsafe output — both areas

Both areas include a medium-or-higher severity finding where an unguarded input reaches a consequential downstream operation through a path that produces no visible error. In `php-free-plugin`, `php-free-plugin-entry-point-audit-2` (`vertical/php-free-plugin.md`) has an unsanitised `$_GET['type']` value propagating to a hidden form field that drives `handleSubmission()` — a form-field echo that shapes a subsequent admin write. In `php-pro-plugin`, `php-pro-plugin-entry-point-audit-1` (`vertical/php-pro-plugin.md`) has a negative `post_id` silently coerced to a positive integer by `absint` on the migrations/apply write endpoint, potentially targeting a real unintended post for `update_post_meta` and `wp_save_post_revision`. Both findings involve an unvalidated parameter reaching a write path without triggering an error or guard; neither finding has a sibling catch that surfaces the bad input.

---

## 3. Distribution summary

The `entry-point-audit` category manifests in both in-scope areas with comparable finding counts (3 per area) and a similar severity profile: `php-free-plugin` produces 1 medium and 2 low findings, while `php-pro-plugin` produces 1 high, 1 medium, and 1 low. No area returns zero findings. The severity difference between areas is meaningful: `php-pro-plugin`'s high-severity finding (`php-pro-plugin-entry-point-audit-1`) involves a write endpoint where `absint` coercion could direct a mutation to an unintended post — a directly actionable input-substitution risk — while `php-free-plugin`'s medium finding is a form-flow concern with lower operational immediacy. Both areas show low-severity findings that are confidence-downgraded due to structural mitigations (URL rewrite regex in `php-free-plugin-entry-point-audit-3`; correct 400 returns in `php-pro-plugin-entry-point-audit-3`), indicating both verifiers applied consistent calibration. The undocumented-precondition pattern is diffuse across both areas (four of six total findings) and is not concentrated in a single file type or boundary kind — it appears at REST route declarations, admin page GET handlers, and global accessor functions alike.

---

## 4. Signal for the overview

The cross-area signal for `entry-point-audit` is: **undeclared boundary preconditions are a systemic pattern across both PHP plugin areas, not isolated oversights.** Four of six total findings (across `php-free-plugin` and `php-pro-plugin`) describe a structurally identical gap — a precondition that is enforced or assumed downstream but absent from the formal boundary declaration (route args schema, function docblock, or allowlist guard) — with a sibling boundary in each case that carries the contract explicitly. The highest-severity item is `php-pro-plugin-entry-point-audit-1` (high): a missing `minimum: 1` constraint on a write-endpoint `post_id` where `absint` silently coerces negatives to a positive integer that may address a real post. The overview should surface both the systemic undeclared-precondition pattern (medium severity, both areas) and the write-endpoint input-substitution risk (high severity, `php-pro-plugin`) as warranting remediation recommendations.
