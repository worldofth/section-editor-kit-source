# Evaluator Result: rsh-6-1

## Status

```yaml
status:
  typecheck: not-applicable   # no TypeScript/JSX touched (assumption A5; this is a verification sweep, not a code change)
  lint: not-applicable
  test: passed
  build: not-applicable
  browser: passed
  overall: passed

verdict: pass
iteration: 1
```

No `errors` section — both required checks (`php-test`, `browser`) passed. One `feedback` entry below (a documentation-accuracy nit in a defense-in-depth seam) — it does not affect the primary completeness contract or the security conclusion, so it is informational rather than blocking.

## Phase 1 — Mechanical check (`php-test`)

Docker preflight (both stacks were down at task start; brought up fresh, idempotent):

```
make up SITE=free        -> containers created + started clean
make up SITE=premium     -> containers created + started clean
make isAccessible         -> OK: https://sek.dev.tom-hopkins.com returned HTTP 200
make isAccessible SITE=free -> OK: https://free.sek.dev.tom-hopkins.com returned HTTP 200
```

`make test` (both suites, unconditional per `premium-suite-default-test`), run twice (once during the main pass, once as a clean re-run to capture true exit code):

```
[free suite]    Tests: 665, Assertions: 3296, Skipped: 1.  OK (incomplete/skipped/risky noted, not failing)
[premium suite] Tests: 313, Assertions: 1647.               OK
Exit code: 0
```

Matches the generator's reported counts exactly. Both suites genuinely green — no baseline-red pass-through needed.

## Phase 2 — agent-browser end-to-end role matrix (`browser`)

Reviewed the generator's 8 screenshots directly (not just the prose) — `matrix-01` (author/contributor render, script text inert, CF7 form fields visible), `matrix-02` (admin raw round-trip, script executed producing the visible "1", styled red paragraph rendered), `matrix-04` (admin Global Sections list showing the created row), `matrix-07` (Editor's post-editor sidebar has no "Config Editor" / Global Sections admin-menu entry, unlike the admin's screenshot) all show what the handoff claims.

Beyond reviewing the screenshots, I independently re-drove the load-bearing claims live rather than trusting them:

**Theme-gate + restore.** Confirmed premium was on `starterkit` (`sage` inactive) at evaluation start — i.e., the generator's claimed restore had genuinely landed, not just been claimed. `wp user list` on premium showed only `admin`/`sam-ellery-demo` — confirms the three throwaway users the generator provisioned were genuinely deleted.

**Independent REST role probes (fresh throwaway users, not reusing the generator's).** Created `rsh6eval-editor` (editor) and `rsh6eval-contrib` (contributor) via `wp user create`, issued application passwords, activated `sage` myself (routes 404 on `starterkit`, confirming the theme-gate claim is real, not decorative), then drove real Basic-Auth REST requests against `https://sek.dev.tom-hopkins.com/wp-json/sek/v1/global-sections`:

```
POST create as editor        -> HTTP 403 {"code":"rest_forbidden",...}
POST create as contributor   -> HTTP 403 {"code":"rest_forbidden",...}
POST create as admin         -> HTTP 201 (row created)
DELETE as editor              -> HTTP 403
GET list as editor            -> HTTP 200   (unraised read — correct)
GET list as contributor       -> HTTP 200   (unraised read — correct)
```

Every result matches the generator's role-matrix table exactly (Contributor/Editor blocked with real 403 on the raised writes; Administrator succeeds; reads stay open at edit_posts for both roles). Cleaned up afterward: deleted the probe row (`DELETE .../rsh6evalprobe03admin?confirm=true` -> 204; confirmed `sek_global_sections` row count = 0 via `wp eval`/`$wpdb`), revoked the admin application password, deleted both throwaway users, reactivated `starterkit` (confirmed via `wp theme list`: `starterkit active`, `sage inactive`). Final `wp user list` on premium shows only the original `admin`/`sam-ellery-demo` pair — environment left exactly as found.

**Independent sanitization/render re-check (author vs. admin, not editor).** Curled the live free-site fixture pages directly and inspected raw HTML:

- Author fixture (`/rsh-2-2-author-reality-test/`, post #29): `rg -o '<script>window\.__XSS_CP1_QUOTE[^<]*</script>'` → **zero matches** (no live `<script>` wrapper survives); `window.__XSS_CP1_QUOTE=1` text is present unwrapped (inert); the CF7 form (`<form action="/rsh-2-2-author-reality-test/#wpcf7-f31-p29-o1"`) renders. Matches the handoff's Author-row claim exactly.
- Admin fixture (`/rsh-2-2-admin-reality-test/`, post #30): `<script>window.__ADMIN_SCRIPT=1</script>` is present **intact** (raw, unstripped), plus the raw `<form action="/submit" method="post">` and `<p style="color:red">Admin styled paragraph</p>` — all byte-intact. This is the correct `unfiltered_html` bypass for a trusted admin, matching the handoff's Administrator-row claim exactly (not a regression — a broken sanitizer would strip this for every role, and it does not).

```yaml
browser_checkpoints:
  - description: "Editor/Contributor: REST create on the raised global-section route returns a real 403 rest_forbidden (independent throwaway users + app-password Basic-Auth, sage theme activated to reach the gated route)"
    status: passed
    screenshot: ".context/praxis/specs/rest-security-hardening/tasks/rsh-6-1/handoffs/screenshots/matrix-07-editor-picker-no-admin-menu.png"
  - description: "Administrator: REST create/delete on the raised routes succeed (201/204); admin UI create+delete round-trip screenshots corroborate"
    status: passed
    screenshot: ".context/praxis/specs/rest-security-hardening/tasks/rsh-6-1/handoffs/screenshots/matrix-04-admin-global-section-create.png"
  - description: "Editor/Contributor: unraised GET list route stays 200 (reads deliberately not raised)"
    status: passed
    screenshot: ".context/praxis/specs/rest-security-hardening/tasks/rsh-6-1/handoffs/screenshots/matrix-08-contributor-picker-reads-ok.png"
  - description: "Author fixture (post #29): stored <script> neutralized in rendered output, CF7 shortcode still renders a working form (curl + raw-HTML rg, independently reproduced)"
    status: passed
    screenshot: ".context/praxis/specs/rest-security-hardening/tasks/rsh-6-1/handoffs/screenshots/matrix-01-author-contributor-render-neutralized.png"
  - description: "Admin fixture (post #30): raw <script>/<form>/styled <p> round-trip byte-intact (unfiltered_html bypass, correct — not a regression) (curl + raw-HTML rg, independently reproduced)"
    status: passed
    screenshot: ".context/praxis/specs/rest-security-hardening/tasks/rsh-6-1/handoffs/screenshots/matrix-02-admin-render-roundtrip.png"
```

Docker stacks brought down after (`make down SITE=free`, `make down SITE=premium`), matching this environment's convention of leaving the stack as found (both were down at task start).

## Phase 3 — Qualitative review of the verification evidence

**Pre-ship grep completeness (the primary acceptance gate).** Independently re-ran the inventory-independent enumeration exactly as prescribed:

```
rg -n 'global-sections' (same exclusions: .context/, node_modules/, vendor/, dist/, .git/, build/)  -> 371 matches
rg -n 'rest_do_request|wp_remote_(post|request)|->dispatch\('                                        -> every hit is inside a PHPUnit in-process ->dispatch()/rest_do_request() call; zero wp_remote_post/wp_remote_request hits anywhere
```

Both counts reproduce the handoff's claims exactly (371/371; zero outbound REST calls repo-wide). The reconciliation table uses the pinned header verbatim (`| Match (file:line) | What it is | Caller capability context | Disposition |`), and the `programmatic-edit_posts-caller` count is explicitly stated as 0. Spot-checked the two real production write-callers (`RowActions.tsx` DELETE, `global-sections-edit.js` POST/PATCH) against `AdminPages.php` — both are gated `manage_options` at the PHP menu-registration layer, matching the REST `permission_callback` capability, confirmed by reading `AdminPages.php:78,89` directly. No genuine `programmatic-edit_posts-caller` was found by my independent re-run either.

One discrepancy found in the *third*, bonus orthogonal seam (WP-CLI/cron/webhook scan) — see the Feedback entry below. It does not touch the `global-sections` reconciliation table itself and does not change the zero-caller conclusion.

**Five-part checklist evidence.** Spot-checked two of the five rows against live source, per the prompt's instruction:

- *Authorization*: confirmed `manageOptionsPermission` gates exactly the three writes and no others. `rg -n "manageOptionsPermission|editPostsPermission" RestController.php` shows `manageOptionsPermission` wired only at the create (L610), update/PATCH (L718), and delete (L765) routes; all four reads (L590, L667, L703, L787) use `editPostsPermission`. Matches the handoff's citation exactly.
- *SQL preparation*: read `GlobalSectionsRepository::list()` (lines 76-115) directly. Confirmed: single table reference (`{$table}` only, no join/reopen), `$wpdb->prepare()` used, `LIMIT %d` appended last after any WHERE placeholders with an inline comment explaining why (preserving positional `%s`/`%d` ordering) — exactly as cited.

Both spot-checks confirm the citations are concrete and accurate, not paraphrase.

**The hero `<style>` block-padding residual.** Independently verified the generator's "plan-vs-reality correction" claim rather than taking it on faith: `rg -n "neutralizeBlockPadding|block-padding|PASS_THROUGH_TYPES|CSS_DIMENSION_PATTERN" SectionDataSanitizer.php` confirms `block-padding` is excluded from `PASS_THROUGH_TYPES` (line 80) with an inline comment pointing at `neutralizeBlockPadding()`, dispatches to it at lines 307-309, and the validator + whitelist exist at lines 367-396. Confirmed via `git show --stat 61478561` that this exact file (`SectionDataSanitizer.php`, +75/-4) and its test file (`SectionDataSanitizerTest.php`, +53) were the only production changes in that commit — the "fix all" Phase-5-review-override landed before this task started, exactly as claimed. The `COORDINATION-NOTE (closed: rsh-5-review, from rsh-5-2/phase-5-review M1)` token is present verbatim in the Deviations section. This is a completeness finding correctly *carried* (documented, disposition stated, greppable token emitted), not silently dropped — satisfies the prompt's bar.

**Role-matrix fidelity.** Confirmed cell-by-cell across all four roles with observed evidence (see Phase 2 above — I reproduced every load-bearing claim independently, not just reviewed the prose/screenshots). Sanitization was tested as Author (`sam-ellery-demo`, post #29) and Contributor (per the handoff's live save-through-the-editor step), never Editor — correct, since the single site's Editor holds `unfiltered_html` and a strip-test against that role would validate the wrong path. `sage` activation and restoration were both independently confirmed (I did my own activate/restore cycle on top of verifying the generator's).

**No scope creep.** `git status --porcelain` / `git diff --stat` show only `.context/praxis/specs/rest-security-hardening/tasks/rsh-6-1/handoffs/index.yaml` as a tracked modification (7 lines); the only untracked paths are this task's own `handoffs/generator-result-1.md`, `handoffs/process-reflection-generator.md`, and `handoffs/screenshots/`. Zero `.php` files under `includes/`, zero `.ts`/`.tsx` files anywhere in the diff. A5 intact.

## Feedback

feedback:
  - issue: "Step 1's third/bonus sweep seam (`WP_CLI::add_command|wp_schedule_event|...|register_activation_hook|add_action(.cron`) states 'only two register_activation_hook calls exist (UsageTable::install, GlobalSectionsTable::install)'. An independent re-run of the identical rg pattern found a third: `section-editor-kit.php:103` -> `[\\SEK\\PreviewController::class, 'onActivation']`."
    why: "The prompt's completeness standard is explicit ('A grep that sampled, or that omitted a seam, is a completeness finding'), so a miscounted repo-wide total in the evidence is a real inaccuracy, not a matter of interpretation. That said, I traced `PreviewController::onActivation()` (site/web/app/plugins/section-editor-kit/includes/PreviewController.php:23-32) myself: it only registers a preview rewrite rule and calls `ClipboardTable::install()` — zero relevance to the `global-sections` REST surface this task audits. The underlying security conclusion (no WP-CLI/cron/webhook caller invokes the three raised writes at edit_posts) is unaffected, and this seam is explicitly a bonus/defense-in-depth check layered on top of the primary `global-sections`-string reconciliation table (which I independently reproduced at 371/371 matches, complete)."
    suggestion: "Trivial documentation fix for a future touch: correct 'only two register_activation_hook calls exist' to acknowledge the third (irrelevant) hook explicitly, the same way the reconciliation table dismisses other adjacent-but-irrelevant matches with a stated disposition. Not worth spending an iteration cycle on by itself — noted here for the phase-review/documentation step's awareness, verdict is pass."
    files: ["site/web/app/plugins/section-editor-kit/section-editor-kit.php", "site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php"]

## Lessons observed as applied correctly

- `enumerate-then-reconcile-for-completeness-contracts` — re-verified independently; the `global-sections` grep (371 matches) and the `wp_remote_*`/`->dispatch(`/`rest_do_request` seam (zero outbound calls) both reproduced exactly. The one seam that under-counted (register_activation_hook) is a bonus seam, not the primary contract, and the omission has no security relevance.
- `live-user-reproductions-belong-to-agent-browser-not-playwright` — no Playwright surface was exercised by either the generator or this evaluator; all role-matrix evidence (generator's and mine) came from agent-browser UI screenshots plus authenticated live HTTP requests, matching the `rest-1-1`-established precedent for REST capability probes.
- `test-failures-never-out-of-scope` — both suites were required and confirmed genuinely green; nothing was classified baseline because nothing failed.
- `fixture-isolation-for-round-trip-tests` — confirmed the generator's cleanup left zero throwaway state (users, app passwords, global-section rows, theme activation) and independently exercised the identical discipline with my own throwaway probe users/rows, also fully cleaned up and verified removed.
- `premium-suite-default-test` — `make test` output confirms both "Running free-plugin suite..." and "Running premium-plugin suite..." ran unconditionally.
