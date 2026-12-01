## What was implemented

Final closure bookkeeping for the `rest-security-hardening` spec, following the full-spec review's APPROVE (after the A3-flip review-fix). This is a YAML-only task — no source code, no tests, no folder move.

The spec's entry was removed from `.context/praxis/specs/active.yaml` (it was the sole entry, so the `specs:` list is now `[]`), and a faithful completed-index entry was appended to `.context/praxis/specs/completed.yaml`, authored from evidence in `spec.md` (problem statement, Acceptance Criteria, and the Assumption Validation Log), `reviews/full-spec-review.md` (executive summary, findings, closure re-walk, AVL terminal-state audit, coordination-note sweep, final recommendation), and `tasks/index.yaml` (`meta.deviation_tracking`, the six phase entries, and the per-task deviation records). The spec folder was left in place at `.context/praxis/specs/rest-security-hardening/` per the current in-place convention (matching every sibling completed since 2026-08: `content-generation`, `frontend-framework`, `frontend-quality-floor-and-budgets`, `frontend-flow-restructure`, `starterkit-themes`, `docs-site`, `docs-voice-remediation`, `in-plugin-docs`, `string-registry-and-php-floor`).

The completed-index summary covers: the five-CVE-category framing (stored XSS as the genuine highest exposure; broken access control on three global-section writes; unbounded per-request work; a Blade traversal gap; CSRF/output-escaping hygiene) and what shipped per phase (P1 `manageOptionsPermission()` raise; P2 the shared field-type-aware `SectionDataSanitizer` wired at all four `_sek_data`/`section_data` write callsites, gated on lacking `unfiltered_html`, with the render path staying pure pass-through; P3 input-bounding — `ids[]` cap, `value_override` validate_callback, list `LIMIT`s, and offset/batch pagination reusing the `usage/rebuild` pattern; P4 Blade `view()` traversal parity + `ConfigFileManager` `.yaml`/`.yml` whitelist; P5 CSRF confirmation, DoS-responsibility readme docs, and the starter-kit escaping sweep; P6 the pre-ship verification sweep); the explicit out-of-scope decisions (SQL injection — surface confirmed clean; rate-limiting — replaced entirely by input-bounding); the A5 constraint holding (zero React/TypeScript edits across the whole spec diff, independently re-verified at the full-spec review); the AVL's six rows all closing Confirmed (including A3's stale-`Pending`-at-closure story — the full-spec review's sole REQUEST_CHANGES gate, M1, resolved by review-fix flipping the row with its Phase 6 evidence cited); the deviation count (1 budget-counted, against an expected-per-10-tasks budget of 3; several further deviations were pre-approved completeness findings or stale-briefing corrections, not counted); and the full-spec review's outcome (REQUEST_CHANGES → review-fix → APPROVE) plus the validation-gate state at HEAD (both PHPUnit suites green: free 665 tests, premium 313 tests, fully run).

No numbers were fabricated — every count (665/313 test totals, the deviation-budget figures, the AVL row count, the phase count) is quoted or directly derived from `full-spec-review.md` or `tasks/index.yaml`.

## Files changed

- `/data/projects/wp-component-editor/.context/praxis/specs/active.yaml` — Removed the entire `rest-security-hardening` entry from the `specs:` list, leaving `specs: []`. The file's header comment block was left intact.
- `/data/projects/wp-component-editor/.context/praxis/specs/completed.yaml` — Appended a new `rest-security-hardening` entry at the end of the file, following the recent in-place convention: `path: .context/praxis/specs/rest-security-hardening` (no trailing slash, matching sibling formatting), `status: completed`, `completed: 2026-09-29`, and a multi-paragraph `summary: >-` block.

The appended completed-index entry (verbatim):

```yaml
- name: rest-security-hardening
  path: .context/praxis/specs/rest-security-hardening
  status: completed
  completed: 2026-09-29
  summary: >-
    Six-phase hardening of the sek/v1 REST surface (plus the _sek_data write path
    and the Blade/preview render path) to marketplace-defensible standard, closing
    all five scanner-real CVE categories a 2026-09-17 research pass identified as
    the genuine exposure once the plugin runs on an uncontrolled fleet of sites:
    stored XSS (the highest-priority gap — _sek_data is post meta with no
    save-time sanitization, unlike post_content's wp_filter_post_kses), broken
    access control on three site-wide global-section writes, unbounded per-request
    work, a Blade view() path-traversal gap, and CSRF/output-escaping hygiene.
    SQL injection was confirmed clean (every $wpdb call site prepared/typed/
    literal) and rate-limiting was deliberately rejected as the wrong tool,
    replaced entirely by input-bounding — both recorded as explicit non-goals
    rather than gaps.

    Phase 1 raised global-section create/PATCH/DELETE from edit_posts to
    manage_options via a manageOptionsPermission() callable, leaving reads,
    clipboard, and render-content untouched; a role matrix confirmed the React
    editor's admin-screen flows kept working while lower roles were rejected.
    Phase 2 built the shared, field-type-aware SectionDataSanitizer — one helper
    recursing the section config tree by the same sections/children/tabs/repeater
    discriminators reconcileFields uses, neutralizing each leaf per its field type
    (wp_kses_post for wysiwyg/textarea, esc_url_raw for url/oembed, sanitize_hex_color
    for color, sanitize_text_field default) — and wired it into all four
    _sek_data/section_data write callsites (PostMeta::save; migrations apply/
    apply-all; global-sections create/update), gated on the user lacking
    unfiltered_html so administrators retain raw-HTML capability matching
    the_content semantics. The render path (sek_text) stayed a deliberate pure
    pass-through, preserving the earlier CF7/shortcode fix rather than
    reintroducing render-time kses. Phase 3 bounded per-request work in place of
    rate-limiting: a max-length cap on resolve's ids[], a validate_callback on
    value_override, LIMITs on the clipboard and global-sections list queries, and
    offset/batch pagination on migrations/preview and apply-all reusing the
    usage/rebuild pattern — resolved through a three-outcome diagnostic to an
    inert-when-absent design that bounds server-side work without any React
    change. Phase 4 ported the classic branch's containsDangerousToken + realpath
    traversal confinement to the default Sage/Blade view() render path (confirmed
    live-reachable, not theoretical) and added a .yaml/.yml extension whitelist to
    ConfigFileManager writes. Phase 5 confirmed nonce verification on the non-REST
    admin_post handlers, documented network-level DoS as a host/edge
    responsibility in the readme, and swept starter-kit template escaping
    (esc_url on hrefs, hex-validated color-in-style) across the sage, starterkit,
    and starterkit-classic themes as pedagogy backstopped by the save-time
    sanitizer. Phase 6 ran the pre-ship verification sweep: a grep for any
    in-codebase programmatic caller of the raised routes (none found), a walk of
    the five-part scanner checklist, and an end-to-end Contributor/Author/Editor/
    Admin role matrix confirming no legitimate caller regressed.

    The A5 hard constraint — zero React/TypeScript changes, the hardening is
    entirely server-side — held across the whole spec diff, independently
    re-verified at closure. The Assumption Validation Log closed all six rows
    (A1-A6) Confirmed: config is loadable at every write callsite (A1);
    wp_kses_post is a sufficiently permissive allowlist while stripping script/
    form (A2); save-time-only sanitization with no migration sweep of
    already-stored content is acceptable for v1, mirroring the_content's
    save-only semantics (A3, flipped from a stale Pending at the full-spec
    review after its Phase 6 role-matrix evidence had already landed); raising
    the three writes to manage_options breaks no legitimate caller (A4); no
    React/TS changes were required (A5); and the Blade view() traversal exposure
    was genuinely live-reachable before the fix, not theoretical (A6). One
    budget-counted deviation was recorded (rsh-3-2's deliberate omission of a
    default key on the new pagination params, required to preserve the
    inert-when-absent wire contract) against an expected-per-10-tasks budget of
    3; several further deviations across rsh-3-2, rsh-5-2, and rsh-6-1 were
    pre-approved completeness findings or stale-briefing corrections, not
    counted. Both PHPUnit suites were green at every phase boundary and at HEAD
    (free 665 tests, premium 313 tests, fully run, not skipped).

    The full-spec review (rsh-review-full) found the security substance complete,
    coherent, and marketplace-defensible — all five CVE categories closed with a
    landed artefact and a guarding test verified against live source, all six
    phase reviews APPROVE, no Critical or High finding, no open coordination note
    survived into closure — and returned REQUEST_CHANGES solely on the stale A3
    bookkeeping row (M1), a documented non-security gating pattern carried from
    an earlier spec's precedent. The review-fix flipped A3 to Confirmed with its
    Phase 6 evidence cited, added the missing round-trip test for a compound
    value_override (L1), added a docblock note on the inert offset-pagination's
    concurrent-mutation caveat (L2), authored a new process lesson on flipping an
    assumption's AVL row in the same task that validates it rather than deferring
    to closure, and added a template checkpoint enforcing that going forward. The
    spec then closed APPROVE. Spec folder retained at
    .context/praxis/specs/rest-security-hardening (in-place, per the current
    completed-spec convention; no archive move performed).
```

Confirmation: `active.yaml`'s `specs:` list is now empty (`specs: []`), and the spec folder at `.context/praxis/specs/rest-security-hardening/` was left fully in place — no `git mv`, no folder relocation. Verified both files parse as valid YAML after the edits.

## Deviations

None.

## Lessons applied

No lessons were prescribed for this task (`lessons: []` in `tasks/index.yaml`). Applied `handoff-runtime-read` opportunistically even though it wasn't prescribed: read `full-spec-review.md`, `spec.md`'s AVL table, and `tasks/index.yaml`'s deviation records directly rather than trusting a summary-of-a-summary, so the completed-index entry's numbers (665/313 tests, 1 budget-counted deviation, six AVL rows) are grounded in the live artefacts rather than inferred.
