# Review Result: pds-4.5-review (iteration 1)

```yaml
agent_step: review
task_id: pds-4.5-review
review_type: phase-review
phase: 4.5
report: .context/praxis/specs/plugin-directory-submission/reviews/phase-4.5-review.md
re_review: false
scope: "pds-4.5-1 302abf75 (monorepo) + docs-site 41e9cb4; pre-phase commit 75b686c1"
recommendation: APPROVE
review_fix_load: >-
  4 items, ~small.
  M1 (routed from [pds-4.5-1 → pds-4.5-review]): unknown keys inside a field config are still silently deleted on save.
  M1 cause: buildFieldValues() at ConfigTransformer.php:956 and transformFieldEntryToConfig() at :327 are whitelists at every depth.
  M1 options for the maker:
  (a) state the limitation in config-editor.mdx and re-route the note to pds-review-full (the reviewer leans to this);
  (b) a new pds-4.5-2 task that writes back each content entry's lostValues recursively, never unconsumed form values, which delays Phase 5.
  L1: config-editor.mdx:46-49 says an orphaned top-level key is "written back unchanged", with three unstated silent exceptions:
  an empty list or map value (client reconcile skips it, sectionsDataLayer.ts:407);
  a key named content or _filePath (EDITOR_RESERVED_KEYS);
  field-level keys (M1).
  L2: the ConfigTransformer.php:182-183 comment cites "schema-valid image on a post type" as passthrough, but image is a transformed SCALAR_KEY and not a PostTypeConfig key; use sections.
  L2 also: the test at ConfigTransformerTest.php:1783 is misnamed "section_only_key" (it uses the post-type key sections), and its inline comment mentions a label the fixture lacks.
  L3: session-024.md:39 says the docs edit is "uncommitted"; it is docs-site 41e9cb4.
findings:
  critical: 0
  high: 0
  medium: 1
  low: 3
validation:
  php-test: pass          # free 817 tests / 4751 assertions / 1 skipped (805 + 12); premium 317 / 1659
  check-pot: pass
  type-check: pass
  lint: pass
  test: pass              # 136 files, 2247 tests (2244 + 3)
  build-free: pass
  build-premium: pass
  playwright: "spot-check-free 25 passed 2 skipped, then spot-check-premium 33 passed (first run; the evaluator's mass-migration flake did not recur); output dirs test-results/pds-4.5-review/{free,premium}"
  package: "package:free exit 0 (410 files, 473 zip entries, sha256 b201cde7…; release-input git status unchanged); check:package exit 1 with placeholder-urls the only FAIL rule, its only hit section-editor-kit.php:31; --allow-placeholder-urls exit 0, BYPASSED list :31 only"
  docs: "docs-site gates (config-editor.mdx changed in 41e9cb4): test 101/101, type-check 0 errors, check:field-reference 43 up to date, build 34 pages"
  free_site_state: "starterkit-classic active; twentytwentyone absent; sek_starter_install ABSENT; git status -- site/web/app/themes/ empty"
domain_probe: >-
  Real save path (handleSubmission → writeFile → readFile) in the free php-cli container, on a throwaway /tmp theme that was removed afterwards.
  Cells: S1 wrapped section; S2 wrapped section with image as an orphan; S3 flat unmounted section; S4 flat mounted section;
  P1 wrapped post-type (sections, label, image, unknown keys); P2 flat post-type; E1 a hostile _filePath posted as an orphan.
  Result for S1-S4, P1, P2 and E1: all PARSE-EQUAL, with no _id, _filePath, $sekWrapper or lostValues key leaked.
  Precedence: E2 values x_dup wins over the orphan; E3 values icon '' wins, so icon is omitted.
  E4: an x_empty [] orphan is written by PHP, so its loss is client-side (L1). F1: a field-level x_note is dropped (M1).
  Corpus round trip over 45 committed section and post-type YAMLs: equal=45 differ=0.
reversion_reproof: "Scratch copy /tmp/pds45r-sek (premium php-cli, sek-core symlink re-pointed) with only ConfigTransformer.php set to pre-fix 61382b65…: the 12 new tests gave exit 2, Errors 4, Failures 7 (11/12 fail; the AdminPages image test passes because AdminPages was not reverted). Fixed file restored to the copy: OK (12 tests, 78 assertions). The copy was deleted and the working tree was never touched."
live_evidence: "seeded vs saved YAML parse equal (True, 10 keys each); diff of the state dumps empty (STATE-IDENTICAL); screenshot viewed: Image populated, Inactive Fields 2 (x_custom_note, x_custom_map), each with a remove control"
out_of_pipeline_sweep: "monorepo 302abf75~1..HEAD empty; docs-site 91e5e9c..HEAD empty (only 41e9cb4 [pds-4.5-1]); marketing-site has no commits after 1c50813"
coordination_notes:
  found_closed_verified: ["[pds-4-review → pds-4.5-1] (closed: pds-4.5-1) at session-023.md:107, its only progress copy; no (open) copy in progress/ or spec.md"]
  routed_as_findings: ["[pds-4.5-1 → pds-4.5-review] session-024.md:53 -> M1"]
  re_carried: ["[pds-4-review → pds-review-full] svgPath", "[pds-4-review → pds-5-2]", "[pds-3-1 → pds-5-2]", "[pds-1-4 → pds-5-2 / A6]", "[pds-3-review → pds-5-2]", "[pds-3-2 → pds-6-1]", "[pds-4-2 → pds-6-1]", "[pds-3-review → pds-6-1]", "[pds-4-2 → pds-6-2]", "[pds-2-2 → pds-6-2]", "[pds-1-review → pds-6-2]", "[pds-3-review → pds-6-2]", "[pds-2-5 → pds-6-3]", "[pds-2-2 → pds-6-4]", "[ms-6-2] (spec.md:171, session-023.md:102)"]
  token_flips_by_this_review: none   # the review-fix that lands M1's route flips [pds-4.5-1 → pds-4.5-review]
avl: "No AVL row targets Phase 4.5; spec.md unchanged in 302abf75; no flip due"
section_2: "new lesson lossless-transform-boundaries-pass-unknown-keys-through (architecture, w2): probe load and save transforms with every payload shape; pass unknown keys through by default under a stated precedence rule. No weight changes."
section_3: >-
  3 recommendations.
  (1, medium) review-fix.md § Task Creation Path → Compose Task Folders: data-loss task contexts must probe both transform directions and every payload shape.
  (2, low) evaluator/prompt.md: name the PHP namespace for wp eval probes, plus the eval-file scoping note.
  (3, low) phase-review.md Context Loading item 9: disposition re-carried notes once, against the newest copy.
signoff_points:
  avl: "No assumption validates in 4.5; no row flipped. Accept."
  image_field: "Added: a section-editor Image text field after Icon. The right call (schema-valid SectionConfig.image, used as the picker thumbnail; preservation without the field is still tested). Caveat: a plain text path field, not a media picker, the same as icon."
```

## Notes for the orchestrator

- The report follows `.context/praxis/templates/review/phase-review.md`:
  - the four pre-spine headers;
  - the three-section spine with all its sub-headers;
  - severity-prefixed findings;
  - Observations (no action);
  - an appendix block after Section 3;
  - a Recommendation line that states the review-fix load.
- Decision 1 needs one maker scoping choice: M1 route (a) or (b). The other three findings are small truth edits.
- No source or project file was changed. The only new file is the report, which is untracked and not committed. Container temp files (`/tmp/pds45r*` in both php-cli containers) were removed. `build/section-editor-kit/` and `plugins/section-editor-kit/dist` were rebuilt in place by `package:free` and `check:package`; both are gitignored, and the git status is otherwise clean.
