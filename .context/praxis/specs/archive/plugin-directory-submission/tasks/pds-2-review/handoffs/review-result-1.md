# Review Result: pds-2-review (iteration 1)

```yaml
agent_step: review
task_id: pds-2-review
review_type: phase-review
phase: 2
report: .context/praxis/specs/plugin-directory-submission/reviews/phase-2-review.md
re_review: false
recommendation: APPROVE
review_fix_load: "10 items, ~small (M1 page-template annotation reword; L1-L3 admin copy/naming/title polish + flip session-012.md:74-76; L4 renderPage docblock deltas; L5 page.php provider rows + symlink test; L6 manifest originalSha1 + one test; L7 stray ';'; L8 spec.md A3 Validated When cell; L9 session-009.md:76 owner tag)"
findings:
  critical: 0
  high: 0
  medium: 1
  low: 9
appendix_a_verdicts:   # AC 3, free site, twentytwentyone, reviewer's own browser re-run
  a_screen_itemises_every_change: MET    # plan() 8 items == screen 8 items
  b_writes_and_creates_demo: MET         # +7 files +2 dirs; page 127 + 1 attachment ('starter' marker = 2)
  c_sections_render: MET                 # both sek-starter- roots, 0 errors, live preview /fragments 200 via assigned template
  d_removal_reverses_all: MET            # THEME-IDENTICAL (242/242), starter markers/options 0/ABSENT
  e_read_only_degrades: MET              # 555 -> blocker, no Confirm, create-config form; restored 755
appendix_b: "renderPage parity: MATCH on wrapper, sekAttr, global wrapper, allow-gate, value source, nested stop, empty-preview; 3 unstated deltas vs theme loops (orphan-skip, templatePath precedence, missing-file error text) -> L4"
validation:
  php-test: pass          # free 782 (1 pre-existing skip), premium 317
  check-pot: pass         # msgid-set +56 / -0
  type-check: pass
  lint: pass
  test: pass              # 135 files / 2123 tests
  build:free: pass
  build:premium: pass
  playwright-spot-check-free: pass     # 25 passed, 2 skipped (sequential)
  playwright-spot-check-premium: pass  # 33 passed (after free)
  plugin-check-pass-s: pass            # exactly B004, B005, B043, B044
  installer-spot-run: pass             # throwaway theme: install/uninstall byte-identical; rollback at writes 1,3,7,8,9 identical; symlink refused; realpath containment
  browser: pass                        # state diff STATE-IDENTICAL; themes restored (free starterkit-classic, premium starterkit)
coordination_notes:
  routed_as_findings: ["session-012.md:74 -> L1", "session-012.md:75 -> L2", "session-012.md:76 -> L3"]
  re_carried: ["session-009.md:72", "session-009.md:74", "session-009.md:76 (owner wrong -> L9)", "session-009.md:78", "session-009.md:80", "session-012.md:72", "session-012.md:73", "Phase 1 x8 (session-001:102,104; session-002:82,84,86; session-004:108; spec.md:171 ms-6-2; session-007:84)"]
  found_closed: ["session-010.md:95", "session-011.md:78"]
avl: "A1 exact closed-with-deferral string; A2/A4 Confirmed (terminal); A3 Pending with pds-6-3 deferral, Validated When cell mis-targeted (L8); A5-A7 unchanged"
source_files_modified: none
git_commits: none
artifacts:
  - .context/praxis/specs/plugin-directory-submission/tasks/pds-2-review/handoffs/screenshots/rv-01..rv-07 (untracked)
```

## Summary

Phase 2 is coherent. I re-ran the core browser steps myself on the free site with `twentytwentyone`: install, front-end render, live preview through the assigned template, remove, and read-only. All five AC 3 clauses are MET with enumerated domains. The full gate set is green.

A throwaway-theme spot-run via `wp eval-file` confirmed the installer's safety properties:
- install then uninstall leaves the theme byte-identical;
- rollback at five failure points (including the backup and `page.php` writes) leaves the theme identical;
- a symlinked config dir is refused before any write;
- realpath containment holds through a symlinked theme dir.

Writes go only through `WP_Filesystem`. Plugin Check Pass S shows exactly the four owned rows. The four pre-existing render functions are byte-identical to before the phase. The renderMode test file was renamed and flipped, going from 5 to 6 tests.

## Findings (numbered = review-fix scope)

- **M1:** `starter/page-templates/sek-starter-template.php:21`. The `OutputNotEscaped` reason claims "section templates escape every field at output", but the starter's own `sek_text()` sinks are deliberately raw (save-time sanitised). Reword the reason to the real trust model and re-run Pass S.
- **L1:** The blocked install screen prints the intro and the full item list above the blockers (`AdminPages.php:1195-1205`). Suppress them or make the wording conditional. Flip `session-012.md:74`.
- **L2:** The install intro names `get_template()` (the parent), while the remove screen and notices name `manifest['stylesheet']` (`get_stylesheet()`, the child). Record the target theme in the manifest and use one helper; `themeDisplayName()` is duplicated in two classes. Flip `session-012.md:75`.
- **L3:** The remove-mode tab title reads "Install demo sections", and a no-manifest POST shows the "removed" notice. Fix the title with the `admin_title` filter and pick the notice from the `remove()` result. Flip `session-012.md:76`.
- **L4:** The `renderPage()` docblock (`SectionRenderService.php:156-191`) claims to reproduce the theme loops but does not state three deltas: orphan-skip, config `templatePath` precedence, and the missing-file error text.
- **L5:** Add `notOfferedPagePhpProvider` rows for a wrong-case call, qualified and relative names, and a function declaration, plus a symlinked-`page.php` test. The behaviour is correct (spot-run); the regression net is not there.
- **L6:** `uninstall()` restores `page.php.sek-backup` without an integrity check. Record `originalSha1` at install and verify it before restoring.
- **L7:** Stray `;` in the `sek-hero.php:79` CTA annotation.
- **L8:** `spec.md:60`: A3's `Validated When` cell still says Phase 2 (pds-2-5). Retarget it to Phase 6 (pds-6-3).
- **L9:** `session-009.md:76` addresses a docs-site item to pds-2-3. Re-address it to `[pds-2-2 → docs-site]`, keeping the body verbatim.

## Sign-off points (human decision)

- **A4 aesthetic:** see `rv-04`/`rv-05`. My read is that the sections look convincing. Points for you to weigh:
  - the CTA "Open the editor" links to `#sek-features`;
  - the desktop hero padding is heavy;
  - the font is `system-ui`.
- **A3 `page.php` path:** I recommend keeping it for submission, since it is opt-in, strictly gated, backed up and reversible, and keeping the template-only fallback ready for pds-6-3.
- **Child themes:** writing into the parent is acceptable. Fix the naming (L2), and stop offering the `page.php` edit when a child theme overrides `page.php`.
- **Docs-site notes:** I recommend scheduling one docs-site task now. `render-pipeline.mdx` still says the default is `'sage'`, which would leave Sage themes without the now-required opt-in.

## Lesson / catalogue candidates (for Decisions 2 and 3)

- **Lessons:**
  - a reason-audit clause for `prefer-escaping-fix-over-annotation` (from M1);
  - the narrower-visited-set facet for `section-callsites-…` (endorsed);
  - a `wp_insert_post` `page_template` platform note (endorsed);
  - cite the mirrored write by identifier, for `mirror-canonical-…` (endorsed);
  - raise `playwright-concurrent-dispatch-…` from 2 to 3.
- **Catalogue (Recommendations 1-7):**
  - the iframe selector in the `commands.json` capture snippet;
  - a strict-json shape note in `pcp-baseline.md` § 2;
  - positive-form shell hazards and the no-host-php / no-container-rg notes in `general.md`;
  - a stash-free baseline in `php-evaluator.md`;
  - a state-bracketed live-install section plus a Pass S carry-check snippet;
  - a create-plan delegate-target contract read;
  - owner-shape and owner-not-passed checks for `deviation.md` Step 3b.
