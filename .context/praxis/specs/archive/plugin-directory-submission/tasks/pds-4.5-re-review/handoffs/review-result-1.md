# Review Result: pds-4.5-re-review (iteration 1)

```yaml
agent_step: review
task_id: pds-4.5-re-review
review_type: phase-review
phase: 4.5
report: .context/praxis/specs/plugin-directory-submission/reviews/phase-4.5-re-review.md
re_review: true
scope: "monorepo 302abf75..HEAD (bc1c3e04 [pds-4.5-review], 29f6cb94 [pds-4.5-2]); docs-site 41e9cb4..HEAD (c5ec576 [pds-4.5-review], 07527e1 [pds-4.5-2])"
recommendation: REQUEST_CHANGES
recommendation_basis: >-
  pds-4.5-2's own deliverable is APPROVE-grade.
  REQUEST_CHANGES rests on M1 alone.
  M1 is a pre-existing defect that pds-4.5-2 recorded and this review confirmed with the real client code.
  It meets the human-decision prompt's bar: a save path that silently deletes keys the author wrote.
  If the maker defers it as a stated limitation (route (a)), the recommendation becomes APPROVE with a small review-fix.
review_fix_load: >-
  3 items. ~medium with M1 route (b) (new task pds-4.5-3); ~small with route (a).
  M1 (Medium; routed from session-026 notes 3 and 4, disposition (b)):
  a mounted Save Config corrupts form-less field types (auto-uuid, migration-path, section-picker; all public catalogue types).
  For those types, handle becomes the type name and type: is deleted.
  The same save deletes a children field's handle-reference sections: list.
  Cause: reconcile turns a form-less entry into a lost stub with no values,
  and transformFieldEntryToConfig()'s flat fallback (ConfigTransformer.php:399-403) cannot restore handle or type
  (the stub's own handle shadows the orphan in $values += $orphans, :418).
  The children cause is reconcileFields() matching items by handle (sectionsDataLayer.ts:270).
  Pre-existing: the pre-fix transformer also lost label.
  The schema guard skips the reconciled round trip for types with no form (ConfigTransformerTest.php:2366).
  Route (a): state both cases in config-editor.mdx and update notes 3/4 with the probe evidence (deferral past the maker's bar).
  Route (b): new task, PHP lost-stub reconstruction (small, same boundary) plus client keeps handle-ref children; reviewer leans (b).
  L1: config-editor.mdx:59-62 field-level exception list is incomplete.
  L1 detail: marker-named keys (id, _id, _inline, __kind, lostValues, _filePath; probe dropped id: my-id) are not kept.
  L1 detail: a field-level {} is written back as [].
  L2: session-026.md:38 says the docs edit is "uncommitted" (it is docs-site 07527e1).
  L2 also: live-config-editor-before-save.png and -after-save.png are byte-identical (sha256 67bbaffb…), and nothing records why.
findings:
  critical: 0
  high: 0
  medium: 1
  low: 2
previous_findings:
  M1: RESOLVED   # pds-4.5-2, field-level write-back at the boundary; 48/48 domain cells
  L1: RESOLVED   # c5ec576, config-editor.mdx:49-53 true
  L2: RESOLVED   # comment names sections:, test renamed
  L3: RESOLVED   # session-024.md:39 names 41e9cb4
validation:
  php-test: pass          # free 835 tests / 6260 assertions / 1 skipped (817 + 18); premium 317 / 1659
  check-pot: pass
  type-check: pass
  lint: pass
  test: pass              # 136 files, 2250 tests (2247 + 3)
  build-free: pass
  build-premium: pass
  playwright: "spot-check-free 25 passed 2 skipped, then spot-check-premium 33 passed (first run); output dirs test-results/pds-4.5-re-review/{free,premium}"
  package: "package:free exit 0 (410 files, 473 zip entries, sha256 bfa50ec9…); check:package exit 1, placeholder-urls only, hit section-editor-kit.php:31 only, source-parity + freshness PASS; --allow-placeholder-urls exit 0, BYPASSED :31 only"
  docs: "docs-site test 101/101, type-check 0/0/0, check:field-reference 43 up to date, build 34 pages"
  free_site_state: "starterkit-classic active; twentytwentyone absent; sek_starter_install ABSENT; git status -- site/web/app/themes/ empty; both repos clean after all runs"
domain_probe: >-
  Steps: real AdminPages::renderEditPage() output, then the real client pre-mount path run in node via jiti from the scratchpad
  (reconcileValues, migrateAfterReconcile, migrateFieldsLevel, HiddenInput shape rule), then the real handleSubmission → writeFile → readFile
  in the free php-cli container on a throwaway /tmp theme (removed).
  Domain: {wrapped, flat mounted, flat unmounted} × {section, post-type} × {top-level field, repeater→field, tabs→tab→field, children inline→field} × {unknown scalar, unknown map}.
  Result: 48/48 PARSE-EQUAL with no leak; tab own key and inline-section own key also kept.
  Leak probes: type change number→text via the real reconcileSections() leaked nothing; 15 injected editor names leaked nothing, only x_ok written.
  Sub-objects: options, validation rule, showWhen and adornment unknown keys dropped (documented).
  Edge: id and dotted keys dropped; {} → [] (L1).
  D1: shortcode placeholder fine mounted and unmounted; section-picker OK unmounted only (M1).
  Corpus round trip, 45 files: equal=45 differ=0.
reversion_reproof: "Scratch copy /tmp/pds45rr-sek (premium php-cli, sek-core symlink re-pointed). Control (fixed bf7f40d1…): OK 20 tests / 1525 assertions. Pre-fix (bc1c3e04 version, 348d3ecb…): exit 2, Errors 3, Failures 15, so all 18 new cases fail; the 2 passing are pds-4.5-1's original round-trip cases. The copy was deleted and the working tree was never touched."
live_evidence: "seeded vs saved YAML parse equal (True, 7 keys); state dumps diff empty (STATE-IDENTICAL, also equal to pds-4.5-1's before dump); after-save screenshot viewed: x_note in the Eyebrow card's Inactive Fields, x_inner in the nested Title card's; before-save PNG byte-identical (L2)"
out_of_pipeline_sweep: "monorepo 302abf75..HEAD | rg -v '[pds-' empty; docs-site 41e9cb4..HEAD empty; marketing-site has no commits after 1c50813"
coordination_notes:
  found_closed_verified: ["[pds-4.5-1 → pds-4.5-2] (closed: pds-4.5-2) at session-024.md:53 and session-025.md:90; no (open) copy left"]
  routed_as_findings: ["[pds-4.5-2 → pds-review-full] children handle-reference (session-026.md:75) -> M1", "[pds-4.5-2 → pds-review-full] form-less field types (session-026.md:77) -> M1"]
  re_carried: ["[pds-4.5-2 → pds-review-full] sub-object keys (:71)", "[pds-4.5-2 → pds-review-full] form-handle-named/dotted keys (:73)", "[pds-4-review → pds-review-full] svgPath", "[pds-4-review → pds-5-2]", "[pds-3-1 → pds-5-2]", "[pds-1-4 → pds-5-2 / A6]", "[pds-3-review → pds-5-2]", "[pds-3-2 → pds-6-1]", "[pds-4-2 → pds-6-1]", "[pds-3-review → pds-6-1]", "[pds-4-2 → pds-6-2]", "[pds-2-2 → pds-6-2]", "[pds-1-review → pds-6-2]", "[pds-3-review → pds-6-2]", "[pds-2-5 → pds-6-3]", "[pds-2-2 → pds-6-4]", "[ms-6-2] (spec.md:171, session-025.md:83)"]
  superseded_copies: "sessions 004/005/007/009/012/015/016/017/018/020/023 and spec.md:171 mirror, dispositioned once against session-025/026"
  token_flips_by_this_review: none   # the review-fix landing M1's route updates or flips notes 3 and 4
avl: "No AVL row targets Phase 4.5; spec.md unchanged across 302abf75..HEAD; no flip due"
section_2: >-
  (1) Sharpen lossless-transform-boundaries-pass-unknown-keys-through and raise its weight 2→3:
  enumerate the client's entry classes (form, no form/lost stub, reference items), produce mounted payloads with the real client code,
  and note that a guard skipping a class is blind there.
  (2) Sharpen capture-evidence-verified-not-re-run-for-asset-gates: hash-compare before/after captures; identical files must be explained.
section_3: >-
  3 recommendations.
  (1, medium) review-fix.md § Compose Task Folders → "Data-loss tasks": add the entry-class dimension and real-client mounted payloads (jiti recipe).
  (2, low) documentation/standard.md § Step 1: never record a nested-repo edit as "uncommitted"; name the orchestrator's docs commit subject.
  (3, low) generator/general.md § Shell (zsh) hazards: run npm run type-check right after writing a .ts test.
signoff_points:
  avl: "No assumption validates in 4.5; no row flipped. Accept."
  field_level_orphans_ui: >-
    An Inactive Fields (n) accordion inside the field's own card, below the Content/Options tabs, collapsed by default.
    Nested orphans show in the nested card (repeater sub-field, tab, inline child section).
    A collapsed card shows no indicator.
    The docs are accurate for what they list, with three caveats:
    the incomplete exception list (L1);
    inline child-section cards also list the editor's _inline marker (pre-existing);
    form-less types get no card at all (M1).
  D1: >-
    Recommend confirming as approved: schema-valid keys found by the schema guard, one case per direction, tested.
    Caveat: the section-picker half only takes effect unmounted until M1 is fixed. pre_approved stays false; budget_counted stays true.
```

## Notes for the orchestrator

- **Format.** The report follows `.context/praxis/templates/review/phase-review.md` in re-review mode, checked against the template rather than the previous report:
  - the four pre-spine headers, plus `## Re-Review Status` with Previous Findings Verification and New Issues;
  - the three-section spine with all its sub-headers;
  - severity-prefixed findings and `### Observations (no action)`;
  - the appendices after Section 3;
  - a Recommendation line that states the review-fix load, followed by `### Sign-off points for the human-decision gate`.
- **Decision 1 needs one maker choice: M1 route (a) or (b).** The human-decision prompt's own bar puts M1 above "deferrable Low", and the reviewer leans to (b). L1 and L2 are small truth edits.
- **D1** is presented as an explicit sign-off point.
- **Files changed.** No source or project file was changed. The only new files are the report and this handoff, both untracked and not committed.
  - Container temp files were removed: `/tmp/pds45rr*` in the free php-cli, and `/tmp/pds45rr-sek` and `-old` in the premium php-cli.
  - `build/section-editor-kit/` and `plugins/section-editor-kit/dist` were rebuilt in place by `package:free` and `check:package`. Both are gitignored, and `git status` is otherwise clean in both repos.
  - The probe and gate scripts and logs are in the session scratchpad under `pds45rr/`.
- **Handoff index.** `tasks/pds-4.5-re-review/handoffs/index.yaml` was not edited. Register this handoff there per the pipeline convention.
