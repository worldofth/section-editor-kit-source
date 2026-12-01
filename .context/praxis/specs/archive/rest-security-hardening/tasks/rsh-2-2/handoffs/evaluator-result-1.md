# Evaluator Result: rsh-2-2 — Wire sanitizer into write callsites + reality-test

```yaml
# Mechanical Results
status:
  typecheck: not-applicable   # no TypeScript touched (A5); not in validations array
  lint: not-applicable        # not in validations array
  test: passed                # php-test — both suites green
  build: not-applicable       # PHP-only diff; not in validations array
  browser: passed             # mandatory Phase 2 reality-test — all 5 checkpoints verified LIVE
  overall: passed

# Verdict
verdict: pass
iteration: 1
```

## Phase 1 — Mechanical check (`php-test`)

**Docker preflight (all green):**
- `make up SITE=free` → all free containers Up.
- `make up SITE=premium` → all premium containers Up.
- `make isAccessible` → `OK: https://sek.dev.tom-hopkins.com returned HTTP 200`.
- `make isAccessible SITE=free` → `OK: https://free.sek.dev.tom-hopkins.com returned HTTP 200`.

**`make test` — command `make test` — exit 0 — both suites green:**
- Free suite: **643 tests / 3267 assertions, 1 skipped** (the single skip is pre-existing and unrelated to this diff).
- Premium suite: **298 tests / 1577 assertions, 0 failures** (the `strpos/str_replace` "Passing null" and `wp_is_block_theme` notices are pre-existing WP-core deprecation/`_doing_it_wrong` output, not introduced by this diff).

No red anywhere — no `baseline: true` classification needed (lesson `test-failures-never-out-of-scope` satisfied cleanly).

**Named-test confirmation (`--testdox`), load-bearing cases present and passing:**

Free `PostMetaTest.php`:
- ✔ Non admin script neutralized at top level
- ✔ Non admin script neutralized at nested depth  *(load-bearing nested-depth case)*
- ✔ Non admin legitimate rich content survives  *(A2 permissiveness)*
- ✔ Admin rich html round trips intact  *(load-bearing admin-bypass case)*
- ✔ A1 fallback neutralizes when config unresolvable

Premium `SanitizationWiringTest.php` (7 tests across callsites 2/3/4):
- ✔ WritePostData non admin neutralizes top level wrapper shape
- ✔ WritePostData non admin neutralizes nested section flat shape  *(nested)*
- ✔ WritePostData admin html round trips intact  *(admin-bypass)*
- ✔ Create non admin neutralizes top and nested  *(nested)*
- ✔ Create admin html round trips intact  *(admin-bypass)*
- ✔ Update non admin neutralizes top and nested  *(nested)*
- ✔ Update admin html round trips intact  *(admin-bypass)*

All 12 new tests ran by name; the nested-depth and admin-bypass cases the prompt flagged as non-negotiable are present at every callsite.

## Phase 2 — Browser reality-test (`browser`) — MANDATORY Phase 2 gate — ALL LIVE

`agent-browser` ran directly from the main thread with NO permission denial — no code-analysis fallback was used for any checkpoint. All five checkpoints were exercised through **real authenticated browser requests** on the free Docker site (`free.sek.dev.tom-hopkins.com`), which forces the **classic editor** for SEK-configured post types (`shouldUseBlockEditor` → false), so the SEK metabox `sek_data` hidden field + `sek_data_nonce` submit through `post.php` → `save_post` → `PostMeta::save` with the *actual* logged-in user's caps. Live roles used: **author `sam-ellery-demo`** (confirmed `unfiltered_html`=0) for the non-admin surface; **`admin`** (`unfiltered_html`=1) for the bypass. Payloads were placed into the editor's own hidden `sek_data` serialization target and submitted via the real **Update** button — a stronger adversarial test of the *server* boundary than typing into TinyMCE (it proves neutralization even when a malicious client sends raw `<script>`, which is the actual threat model). The stored `_sek_data` was then read back via the `$wpdb`/`wp eval-file` fallback, and the front end rendered and probed for live script execution.

The free post-type config is `page_tabs`(tabs) → `content_tab`(tab) → `content`(sections) → section instances, so the sanitizer descent is exercised through the real tabs→sections walk. Live checkpoint post: `post` #29 (author-owned), rendered at `/rsh-2-2-author-reality-test/`; admin checkpoint post: `post` #30.

```yaml
browser_checkpoints:
  - description: "CP1 — Author (no unfiltered_html) stores <script> in a text field (testimonial.attribution) AND a wysiwyg field (testimonial.quote), top level. Real classic-editor Author save."
    status: passed
    screenshot: ".context/praxis/specs/rest-security-hardening/tasks/rsh-2-2/handoffs/screenshots/cp1-3-5-author-frontend.png"
    observed: >
      Stored _sek_data readback: RAW_HAS_SCRIPT=NO. quote (wysiwyg) → <script> tag
      stripped by wp_kses_post, '<p>Legit quote body cp1</p>' preserved; attribution
      (text) → fully stripped to 'Jane Doe' (sanitize_text_field). Front end: window
      globals __XSS_CP1_QUOTE / __XSS_CP1_ATTR are null; liveScripts=0 in section DOM
      — no script executed (removed <script> text remains as inert text node, expected
      wp_kses_post behaviour, non-executing).
  - description: "CP2 — Same Author, <script> at nested depth: callout.embeddedCta (sections) → cta instance → heading (text) + description (textarea). Recursive descent must reach it."
    status: passed
    screenshot: ".context/praxis/specs/rest-security-hardening/tasks/rsh-2-2/handoffs/screenshots/cp1-3-5-author-frontend.png"
    observed: >
      Nested cta.heading → script stripped to 'Nested CTA Heading'; cta.description
      (textarea) → <script> stripped, '<strong>Keep nested cta</strong>' preserved.
      Front end: __XSS_CP2_HEAD / __XSS_CP2_DESC null. Depth-invariant neutralization
      confirmed through a section-inside-a-section instance.
  - description: "CP3 — Same non-admin role stores legitimate rich wysiwyg content (h2, a[href], em, strong, ul/li) — validates A2 allowlist permissiveness. wp_kses_post must PRESERVE it."
    status: passed
    screenshot: ".context/praxis/specs/rest-security-hardening/tasks/rsh-2-2/handoffs/screenshots/cp1-3-5-author-frontend.png"
    observed: >
      Stored quote for the legit testimonial retained <h2>Heading CP3</h2>, <p>, <a
      href="https://example.com">link</a>, <em>emphasis</em>, <strong>bold</strong>,
      <ul><li>Item one</li><li>Item two</li></ul> byte-intact. Front end renders the
      heading, emphasised/bold text, and list. A2 met — legitimate content survives
      the sanitized (non-admin) path.
  - description: "CP4 — Administrator (unfiltered_html) stores rich HTML incl. markup wp_kses_post WOULD strip (<script>, <form>, style attr). Gate must BYPASS — the_content parity."
    status: passed
    screenshot: ".context/praxis/specs/rest-security-hardening/tasks/rsh-2-2/handoffs/screenshots/cp4-admin-editor-saved.png"
    observed: >
      Stored quote readback for post #30: ROUND_TRIP_EXACT=YES-INTACT. HAS_SCRIPT=YES,
      HAS_FORM=YES, HAS_STYLE_ATTR=YES — the exact string
      '<script>...</script><form action="/submit" method="post"><input.../></form>
      <p style="color:red">Admin styled paragraph</p>' round-tripped byte-for-byte.
      Admin-bypass branch verified, distinct from CP3.
  - description: "CP5 — CF7 [contact-form-7] shortcode stored by the non-admin in a wysiwyg/shortcode field (callout.newsletterForm) still renders a working <form> at render (do_shortcode) — wpi-6-4 intact."
    status: passed
    screenshot: ".context/praxis/specs/rest-security-hardening/tasks/rsh-2-2/handoffs/screenshots/cp1-3-5-author-frontend.png"
    observed: >
      CF7 plugin activated on the free site (was installed-inactive) and form id=31
      created. Stored newsletterForm = '[contact-form-7 id="31" title="RSH Test Form"]'
      untouched by save-time kses (shortcode → sanitize_text_field default leaves the
      bracket text). Front end materialised a real <form.wpcf7-form> with your-name /
      your-email inputs + Submit button (10 inputs, action set). Shortcode TEXT
      untouched at save, form materialised at render. LIVE — no PHPUnit-pin fallback
      needed.
```

Supporting screenshots also saved: `screenshots/cp-author-editor-context.png` (author classic-editor + SEK metabox context), `screenshots/cp4-admin-editor-saved.png` (admin editor post-save).

**Reachability note honoured:** the live matrix ran against `PostMeta::save` (the only non-`unfiltered_html`-reachable callsite after Phase 1's `manage_options` raise), using an `author` (not `editor`, which holds `unfiltered_html` on single-site). Callsites 2–4 are `manage_options`-only defense-in-depth and were exercised by the generator's direct-call/reflection unit tests (green above), as the coverage matrix intends — not claimed as live non-admin coverage.

## Phase 3 — Qualitative review

All acceptance dimensions hold; no blocking findings.

- **All four callsites wired at the canonical write.** `PostMeta::save` sanitizes the decoded array before the canonical `update_post_meta(_sek_data,…)`; `writePostData` sanitizes `$dataToWrite` immediately before its canonical `update_post_meta` migration write; `handleCreateGlobalSection` / `handleUpdateGlobalSection` sanitize `section_data` at the handler (where the section configs are in scope) before `repository->create()` (line 844) / `update()` (line 919) — the repository is pure data-access with no config, so the handler is the correct layer. No parallel writer introduced. Grep confirms the only other production `_sek_data` writer is `DemoImporter::130`, which imports theme-shipped fixtures (trusted, developer-authored, admin-triggered) — correctly out of scope; sanitizing it would strip legitimate theme HTML. Not a finding.
- **Gate correctness.** Every callsite bypasses for `current_user_can('unfiltered_html')` (trusted → verbatim / unchanged) and sanitizes otherwise — branch direction correct at all four; no over-sanitization of admins (CP4 proves it) and no inverted gate. `PostMeta::save` also stores verbatim for a non-array payload (no field structure to descend) — sound.
- **Config resolution / A1.** Callsites 1 & 2 resolve `getConfigForPostType(get_post_type($postId))['fields']` via the injected `ConfigLoader`; 3 & 4 resolve the allowed section configs from `$this->globalConfig`. A1 confirmed at all four — no Deviation. The conservative config-less fallback (`wp_kses_post` all leaves + `esc_url_raw` on url-shaped keys) neutralizes rather than skips and is test-covered (`test_a1_fallback_neutralizes_when_config_unresolvable`) — not dead code.
- **Render path untouched.** `helpers.php` `sek_text()` byte-unchanged (empty git diff); no render-time kses added — `wpi-6-4` not reintroduced (CP5 corroborates end-to-end).
- **Cross-plugin guard.** Pro callsites guard with `class_exists(\SEK\SectionDataSanitizer::class)` and reach `ConfigLoader` via constructor injection (`$this->configLoader`), not a bootstrap global.
- **No out-of-scope edits.** `SectionDataSanitizer.php` unchanged (empty diff — rsh-2-1 owns it); no `.ts`/`.tsx` touched (A5); no Playwright spec authored.

**Non-blocking observations (informational, not iteration-triggering):**
- The private static `conservativeSanitize()` is duplicated verbatim in both `PostMeta` (free) and `RestController` (pro). This is a deliberate cross-plugin trade-off — the pro class cannot call the free class's private method, and the fallback is intended never to fire in practice — so inlining per-class is defensible. Worth a one-line note for a future consolidation pass, not a change request here.
- The global-section `sections`-wrapper approach (wrapping the `Section[]` list under a synthetic `sections`-type field to reuse the shared descent) is a clean way to avoid re-implementing the recursive walk; verified correct by CP-equivalent unit tests (create/update non-admin neutralize top+nested green).

## Environment artefacts left on the free Docker site (reality-test seed)
- CF7 plugin **activated** (was installed-inactive) + CF7 form post id=31.
- Test posts: `post` #29 (author-owned, sanitized data) and #30 (admin, round-tripped raw HTML).
- Author `sam-ellery-demo` password set to a known value for the browser login.

These are dev-site test artefacts; flagged here so the orchestrator/next task is aware.
