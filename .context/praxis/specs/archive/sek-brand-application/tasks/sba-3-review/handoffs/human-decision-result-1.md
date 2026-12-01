# Human Decision Result — sba-3-review (iteration 1)

Recorded from the main-conversation human-decision gate, 2026-07-10.

## Decision 1: Code Findings

**Verdict: REQUEST_CHANGES — "fix all"**

Scope: every severity level per the human's response ("code: fix all"):

- **H1 (High)** — `ConfigFormHandler.php:27,32` inline `wp_die('Security check failed.')` / `wp_die('Insufficient permissions.')` literals not extracted; byte-identical store methods (`Strings::securityCheckFailed()`, `insufficientPermissionsBare()`) already exist. Route both call sites through the store.
- **M1 (Medium)** — `src/strings/fields.ts:126` `menuLocationsSuffix` leading-space byte deviation (`" — "` vs original `"— "`). Restore byte-identity to the original compiled output.
- **L1 (Low)** — text-domain consolidation drops WP-core `'default'` translation fallback on localised installs. Spec-sanctioned and byte-identical in English; apply whatever remediation the review report prescribes for "fix all" scope (at minimum, record for the future `.pot` author as the report specifies).

## Decision 2: Lessons

**Verdict: Approve (all lesson recommendations as written)** — human response: "lessons: approve changes"

- Bump `cross-category-schema-parity-via-predecessor-read` weight 3 → 4 (two clean applications this phase).

## Decision 3: Template Catalogue

**Verdict: Approve (all template recommendations as written)** — human response: "templates: approve changes"

- Codify the thrice-repeated hand-rolled "extraction form" of `generator/refactor.md` into a template variant closing both blind spots (esbuild JSX-whitespace verification + bare-literal sweeps in in-scope files).
- Add a `cli-test` key to `.context/praxis/config/commands.json` (flagged by sba-3-3, needed by sba-7-1).

## Routing

Decision 1 REQUEST_CHANGES → review-fix step runs with the recorded scope above. Decision 2/3 approvals → review-fix applies lesson-index and template-catalogue edits inline. review-fix honours these decisions; it does not re-ask.
