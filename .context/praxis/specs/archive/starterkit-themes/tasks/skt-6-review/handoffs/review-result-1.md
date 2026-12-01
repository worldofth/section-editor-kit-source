# Review Result: skt-6-review — Phase 6 (Classic PHP starter kit + preview conformance)

**Recommendation: APPROVE** (light review-fix recommended for M1/L1/L2).

Full report: `.context/praxis/specs/starterkit-themes/reviews/phase-6-review.md`.

## Headline

Phase 6 delivered `fieldwork-classic` (the classic plain-PHP twin of the Sage `fieldwork` kit) and
was the first live conformance test of the Phase 3 theme-agnostic preview refactor. The refactor
**held under live fire with zero latent preview bugs**: the entire phase touched no plugin source
and no sibling-theme file — the only non-theme, non-`.context` edits are `package.json`
(lint:config glob) and `site/.gitignore` (theme negation). Independent cross-engine parity audit of
all thirteen template pairs came back fully byte-symmetric. No Critical, no High findings.

## Findings

- **M1 (Medium)** — spec.md AVL rows **A3** (two-theme parity) and **A6** (header-comment accuracy)
  still read `Pending`. This review is their designated closure trigger; the twelve-section parity
  table certifies both as **Confirmed** (13/13 pairs byte-symmetric, all comments accurate). Fix =
  flip the two Current-Status cells + Outcome clauses `Pending → Confirmed`. Routed to review-fix
  (decision-gate discipline — not pre-applied).
- **L1 (Low)** — `tasks/index.yaml:34` `deviation_tracking.tasks_with_deviations: [skt-3-3,
  skt-4-1]` is stale; omits skt-1-3, skt-2-2, skt-5-1, skt-5-2, skt-6-1 (all carry non-empty
  `deviations`). `current_count: 0` is defensible (all budget_counted:false); the task list is not.
- **L2 (Low)** — spec.md AVL A1 evidence cell says "514 assertions free"; actual is 514 tests /
  1604 assertions free (257 tests / 1342 assertions premium). Count mislabel; fix alongside M1.

## Verified this review (independently)

- **Cross-engine parity (13/13 MATCH)** — every `blocks/<handle>.php` field access is byte-
  symmetric with its `<handle>.blade.php` twin: team `$member['values'][…]`, faq
  `$data['detailTabs']['<tab>'][…]`, callout `$instance['values'][…]` (3 fields, no global-section),
  event `"start,end"` string, testimonial single-range `rating`, 4 related-articles relational
  fields, feature/pricing repeaters, showreel gallery. Zero divergent keys, zero divergent nesting.
- **Render-loop fidelity** — `inc/render.php` mirrors the Sage `sek-section`/`sek-sections`
  reference walker exactly (`data-sek-sections` wrapper, `__global_wrapper__` branch with
  `do_action_ref_array('sek/render_global_section')` + `sekAttr=''` recursion, allow-gate, `$data`+
  `$sekAttr`-only include, fallback error div); recurses by discriminator, not fixed locations;
  reuses the plugin's `isAllowedPath()`/`resolveTemplateFile()` gate rather than hand-rolling.
- **`<?= $sekAttr ?>` on every root** — all 13 blocks confirmed.
- **A1/A2/A4/A5/A8 Confirmed** with live evidence (render-mode flip, traversal-vector rejection,
  keyless static map [only benign fonts.googleapis + a comment], build-optional shipped assets,
  callout three-field set). **A3/A6 certified Confirmed** (finding M1 to flip in spec.md).
- **lint:config re-run** — 37/37 block pass (includes all 13 classic YAMLs), 5/5 post-type pass
  (includes `fieldwork-classic/config/post-types/main.yaml`). The `package.json` glob extension
  works; the Phase-5-flagged config-lint gap is closed.
- **Boundary containment** — zero edits to `themes/sage/`, `themes/fieldwork/`, or `plugins/`.
- **agent-browser as the conformance gate** — no Playwright authored in any Phase 6 task.
- **Parity tables** embedded in every section generator handoff (Sage line | React component |
  confirmed shape | PHP access), React source-of-truth cited per loop shape.
- **Validations correctness** — skt-6-1 `[php-test, lint-config, browser]` ran both PHPUnit suites
  green as the regression guard; skt-6-2…6-5 `[lint-config, browser]` with the conditional php-test/
  TS gate correctly skipped (pure template ports, no plugin/bundle fix). skt-6-2's single retry was
  a stale-CSS catch (test-failures-never-out-of-scope working), not a design defect.

## Coordination-note dispositions

- session-012 (skt-3-3 → skt-6-1, `page.php` wp_footer/`</body>`) — **RESOLVED-IN-PHASE**; token
  **flipped to `(closed: phase-6-review)`** in `session-012.md` as part of this review.
- session-021 ×2 (skt-5-2, `useSvgSprite.tsx` plugin-TS bug + icon-picker/manifest overlap) and
  session-023 (skt-5-4, sage `kitchen-sink.blade.php` `ksSwitch` truthy check) — **RE-CARRIED**
  (targets lie outside Phase 6's theme-only boundary; correctly still deferred). Survive to the
  full-spec review sweep.

## Lesson alignment

All prescribed lessons evidenced. skt-6-1: recursive-descent (loop shape), discovery-first
(vacuous-correct — no plugin bug to fix), bundle-rebuild (theme-CSS form, lpl-4-1 sub-clause via
skt-6-2 stale-CSS), agent-browser-not-Playwright — all applied. skt-6-2…6-5:
cross-source-schema-parity applied and demonstrably effective (zero audit divergences). No new
lessons recommended; no weight changes. skt-6-review's own `lessons` array is empty (noted, no
self-alignment finding invented).

## Files this review modified

- `progress/session-012.md` — flipped one resolved coordination-note token (template step (a)).
- `reviews/phase-6-review.md` — the review report (created).
- `tasks/skt-6-review/handoffs/review-result-1.md` — this handoff.

(spec.md AVL A3/A6 flip + L1/L2 left for review-fix per the decision-gate discipline.)

## Next

Next spec-designated trigger is the full-spec review at close (`skt-review-full`), which depends on
this review.
