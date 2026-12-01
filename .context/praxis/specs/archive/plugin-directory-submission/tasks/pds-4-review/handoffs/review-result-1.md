# Review Result: pds-4-review (iteration 1)

```yaml
agent_step: review
task_id: pds-4-review
review_type: phase-review
phase: 4
report: .context/praxis/specs/plugin-directory-submission/reviews/phase-4-review.md
re_review: false
scope: "pds-4-1 961a615c, pds-4-2 587b342b, pds-4-3a 6346cd85 (+ docs-site b2f1d58), pds-4-3 4a1542f1 (+ docs-site 0ae2cd9); pre-phase commit cda43dd3"
recommendation: REQUEST_CHANGES
review_fix_load: >-
  7 items, ~medium; H1 gates closure.
  H1: readme.txt:96-98 FAQ 'Only to Google' is false on the embed-field path; also add an External services paragraph for it.
  The path is useOEmbedPreview.ts:34-36 → WordPress /oembed/1.0/proxy → the provider's oEmbed endpoint, then OEmbedField.tsx:112 injects the provider iframe.
  M1: readme.txt:59 'never overwrites an existing file' is false when the page.php edit is ticked (StarterInstaller.php:232); qualify the sentence.
  M2 (routed from [pds-4-3 → pds-4-review]): screenshot-4 product copy, then a retake for the maker.
  M2 parts: 'Add a section' on the config editor's field-list add button (strings/editor.ts:32,124); 'Block Padding' label (block-padding.yaml:1, the maker picks the word);
  the em dash in the Migrations description (AdminPages.php:485,525); 'Inactive Fields 1' = the starter's top-level description: key, which the section config editor (AdminPages.php:503-532) does not expose (maker picks: add the field or drop the key).
  M2 gates: make-pot, check-pot, the e2e string sweep, both Playwright projects.
  L1: Makefile WP_TESTS_LIB_ENSURE should assert EXTRACTED_DIR=wordpress-develop-$TAG in the install log (install-wp-tests.sh:71 head -1 pick).
  L2 (routed from [pds-4-2 → pds-4-review]): add validate_callback rest_validate_request_arg to section_handle (RestController.php:76-82), plus a PHPUnit case for 65 vs 64 characters.
  L3 (routed from [pds-4-2 → docs-site]): docs-site install.mdx:92 says the sek CLI can scaffold, but cli/ is stripped and private; qualify the sentence.
  L4: write tasks/pds-4-3a/manifest.yaml and handoffs/task-creation-result.md.
findings:
  critical: 0
  high: 1
  medium: 2
  low: 4
validation:
  docker: "make isAccessible free + premium exit 0; core version 7.1.2 on both"
  wp_currency: "composer show -a: * 7.1.2 highest stable; version-check API offers upgrade 7.1.2; pin still latest"
  test_library: "marker 7.1.2 in both php-cli containers; container logs refs/tags/7.1.2, trying trunk 0; the 4 handoff logs have 0 trunk lines; no stale /tmp/wordpress-develop-*"
  composer_lock: "git diff cda43dd3..HEAD moves only roots/wordpress, roots/wordpress-no-content (6.9.1→7.1.2) and roots/wordpress-core-installer (3.0.0→v4.0.0), plus content-hash and require lines"
  php-test: pass        # free 799/4641/1 skipped (798 + pds-4-3a test), premium 317/1659; only the known core wp_is_block_theme notices
  testdox: "DocsLinksTest ✔ Sek version is 1 2 0 OK(19); VersionGateTest ✔ 1 2 0 + ✔ requires 1 1 0 OK(2)"
  type-check: pass
  lint: pass
  test: pass            # 136 files, 2237/2237
  build-free: pass      # main-D5rPvyjM.js
  build-premium: pass   # main-DhljsxRG.js
  docs: "build 34 pages, test 101/101, type-check 0 errors, check:field-reference 43; built demo-sections renders first-run-install-confirmation inside 'What the install writes'; manifest reconcile 30 records / 17 pages / 39 embeds / 0 problems"
  check-pot: pass
  check-wporg-assets: pass
  build-wporg-assets: "x2 exit 0, hashes identical to each other and to HEAD blobs; git status wporg-assets empty"
  playwright: "spot-check-free 25 passed 2 skipped, then spot-check-premium 33 passed (= pds-4-1)"
  plugin_readme: "exit 0, No errors found"
  pass_s: "exactly B004, B005, B044; B043 gone"
  package: "package:free exit 0 (zip sha256 6aafecf6…); check:package exit 1 placeholder-urls only, on section-editor-kit.php:31; --allow-placeholder-urls exit 0, BYPASSED hit list :31 only; cmp readme exit 0; wporg not in zip (rg exit 1)"
  free_site_state: "independent $wpdb dump before and after the whole run (incl. Playwright): diff empty; starterkit-classic, twentytwentyone absent, sek_starter_* ABSENT, _sek_demo_content=1 x16, pages 10, attachments 12, max ID 42 (= pds-4-3 recorded before); themes git status empty"
asset_gate_proofs: >-
  Dimension gate, own cases (exported renderAssets):
  (1) viewBox 0 0 256 256 with width=256 height=200 hits the gate-2 intrinsic-size throw;
  (2) a valid icon row plus a banner row at 772x251 hits the gate-1 viewBox throw;
  the output dir held 0 files both times.
  Freshness, own cases (exported checkAssets against a scratch copy, so the repo is untouched):
  a truncated icon-128 plus a deleted banner-1544 return 1 with both named, the second as '(missing)';
  the clean copy returns 0.
brand: >-
  Colours extracted by attribute from icon.svg, banner.svg and icon-alternative.svg: 8 distinct, every one a token in tokens.generated.css.
  0 amber, orange or tertiary. Green #486455 only on the identity tile.
  Wordmark Bitter 600 with -0.025em per size (92→-2.3, 60→-1.5, 64→-1.6), matching SiteHeader.astro.
  Body line in Manrope; banner lower-left third empty.
  Fonts cmp = 0 (3 files) against marketing-site/scripts/og-source/fonts/.
  Script: fontconfig is set before the dynamic sharp import; explicit SOURCES; exit codes documented; subprocess sweep hits comments only.
lockfile: "lockdiff.cjs cda43dd3: 53 lines = 50 @img/*, sharp 0.34.5→0.35.5, nested astro/node_modules/sharp 0.34.5, @emnapi/runtime 1.11.1→1.11.3 (sharp-wasm32 dependency, optional dev; other dependents satisfied); no other package moved"
screenshots: "readme 102-105 ↔ screenshot-1..4 two-way; each viewed and shows its caption; screenshot-3 is byte-identical to pds-4-3a's independent live-frontend-hero.png"
out_of_pipeline_sweep: "monorepo: only cda43dd3 [ce] (task folders, no source); docs-site: b2f1d58 (pds-4-3a docs, no [pds-4-3a] prefix), reviewed as phase material, content correct"
coordination_notes:
  found_closed_verified: ["[pds-1-1 → pds-4-2] x5 (B043 gone in my Pass S)", "[pds-2.5-1 → pds-4-3] x3 (built page renders the image)", "[pds-4-3a → pds-4-3] (screenshot-1 viewed)"]
  routed_as_findings: ["[pds-4-3 → pds-4-review] session-022:87 -> M2", "[pds-4-2 → pds-4-review] session-020:67 -> L2", "[pds-4-2 → docs-site] session-020:65 -> L3"]
  re_carried_new_owner: ["[pds-4-1 → pds-4-review] session-019:50 -> the documentation step re-emits it as [pds-4-review → pds-review-full] (relative svgPath is a product decision outside the spec; the wp.org artifact is unaffected; the starter-kit theme YAML is affected)"]
  re_carried: ["[pds-4-2 → pds-6-1]", "[pds-4-2 → pds-6-2]", "[pds-3-2 → pds-6-1]", "[pds-3-review → pds-5-2]", "[pds-3-1 → pds-5-2]", "[pds-1-4 → pds-5-2 / A6]", "[pds-2-2 → pds-6-4]", "[pds-2-2 → pds-6-2]", "[pds-2-5 → pds-6-3]", "[pds-1-review → pds-6-2]", "[pds-3-review → pds-6-1]", "[pds-3-review → pds-6-2]", "[ms-6-2] (spec.md:171)"]
  token_flips_by_this_review: none   # all closures were already flipped by pds-4-2/pds-4-3; review-fix flips M2/L2/L3 notes when it lands them
avl: "No AVL row targets Phase 4; spec.md unchanged in the phase; no flip due"
appendix_a: "AC5 (a) MET on Plugin Check plugin_readme as the local proxy for the online validator; (b) MET, with Contributors provisional ([pds-4-2 → pds-6-2]) and docs links deferred ([pds-4-2 → pds-6-1]); (c) MET (8 PNGs, exact sizes, 4↔4 screenshots, tokens only). Success-criteria line MET with the same split; Tested up to and Stable tag are readme-only by wp.org convention"
section_2: "new lesson wp-test-library-follows-core-pin (platform, w2); sharpen trace-docs-claims-per-execution-path (this product's code / same-origin proxy data flow / never-only vs opt-in paths), weight 3→4; sharpen capture-evidence-verified-not-re-run-for-asset-gates (a capture must show the feature working), weight 2→3"
section_3: "8 recommendations: (1, high) evaluator prompt.md Docs Truthfulness Audit + product-docs-content.md Discipline 3: data-flow sweep of client endpoints incl. same-origin proxies; (2) product-docs-content.md Selection Guidance: wp.org readme adaptation; (3) node-build-script.md Discipline 4: committed-artefact --check variant + rasteriser worked example; (4) composition-diagram.md Pipeline Types: maker visual-approval gate catalogue note; (5) evaluator prompt.md Search-Tool Discipline + general.md zsh hazards: quoted-command loop; (6, low) deviation.md section map; (7, low) work-next E.2: inserted-task records + nested-repo commit prefix; (8, low) deviation.md Step 3b: note owners must be tasks"
signoff_points:
  tags: "approve as they are (none banned; Plugin Check clean); page editor is the closest to the builder category but names the function"
  contributors: "keep tomhopkins; [pds-4-2 → pds-6-2] open at session-020:63 carries it"
  dos_faq: "enough as is; the filter is a pro developer seam with no user-facing doc anywhere; an optional note to a future pro-docs owner is harmless"
  wp_currency: "no newer release; proceed; pds-5-x should re-check the version before Plugin Check (a 7.2 release brings B043 back)"
  gate_shape: "yes, catalogue note (Rec 4)"
  alternative_icon_files: "lean delete (review-fix item incl. the README:29-31 edit); keeping is harmless; maker's call"
observations_no_action: "stale VersionGateTest.php:6 docblock (route with the next pro release) and pro header SEK tested up to 1.1.0 (leave for pro release); b2f1d58 prefix-less; dev artefacts in screenshots accepted by the maker; child-block-theme edge; manual setup ignores DISALLOW_FILE_MODS (no readme claim; pds-5-2 triage candidate); hard-coded English config-editor labels; stale manifest header schema summary"
source_files_modified: none
git_commits: none
scratch: "/tmp/tmp.ej7mTvx3sN (logs, state dumps, lockdiff.cjs, gate-proof scratch; container /tmp/rv-state.php removed)"
```

## Summary

Phase 4 is coherent and every gate is green on WordPress 7.1.2, which is still the latest stable release. The test library is aligned by marker with no trunk fallback. Playwright counts equal pds-4-1's. B043 is gone, the version three-way agrees, and the listing has no Pro mention. The PNGs rebuild byte-identically and both asset gates fire on my own cases. The artwork is token-only with no amber. Every screenshot shows its caption, and the free site's state is unchanged.

My own claim trace of the readme found two claims that are false on one path:

- **H1.** The FAQ's "Only to Google" misses the embed field. The editor previews an embed URL through WordPress's oEmbed proxy, which fetches from the embed's provider, and then loads the provider's iframe.
- **M1.** "Never overwrites an existing file" is false when the optional `page.php` edit is ticked.

Three open notes addressed to this review are routed as findings:

- M2: screenshot-4's product copy and a retake;
- L2: the inert REST `maxLength`;
- L3: the docs-site CLI claim.

The svgPath note is re-carried to the closure task as out-of-spec product work. Two Lows cover a Makefile guard (L1) and the missing pds-4-3a records (L4).

The recommendation is REQUEST_CHANGES with a medium review-fix, gated by H1.
