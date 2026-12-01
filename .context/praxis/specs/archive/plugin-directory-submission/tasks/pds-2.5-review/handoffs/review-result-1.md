# Review Result: pds-2.5-review (iteration 1)

```yaml
agent_step: review
task_id: pds-2.5-review
review_type: phase-review
phase: 2.5
report: .context/praxis/specs/plugin-directory-submission/reviews/phase-2.5-review.md
re_review: false
recommendation: REQUEST_CHANGES
review_fix_load: "8 items, ~small, all prose (no code): M1 render-pipeline.mdx:78-81 error-message claim; M2 render-sections-template-tag.mdx:72-73 'any template previews live' scope (optional comment-only helpers.php:124-126 docblock alignment); M3 install.mdx step 4 + your-first-section.mdx Blade tab: Sage opt-in sentence; M4 session-014.md: re-emit deferred-screenshot note as a line-start COORDINATION-NOTE (open) token with the human-chosen owner + self-grep; L1 demo-sections undo-incomplete clause; L2 kept-files card state; L3 'no editor markup' wording; L4 session-014 record fixes (:38, :48, :64) + lessons_applied in session-014 and progress/index.yaml:127"
findings:
  critical: 0
  high: 0
  medium: 4
  low: 4
appendix_a: "21 claim groups re-traced independently: 2 FALSE on part of domain (M1, M2), 2 overstated (L1, L3), rest TRUE"
appendix_b: "old-default sweep 0 hits (docs-site + marketing-site, positive control present); audience sweep finds install.mdx:81,89 and your-first-section.mdx:107-129 address Sage authors without the opt-in (M3)"
validation:
  docs-build: pass                  # 34 pages; both new pages built; sidebar links + anchors verified in dist
  docs-test: pass                   # 3 files, 101/101
  docs-type-check: pass             # 14 files, 0/0/0
  docs-check-field-reference: pass  # 43 fragments up to date
  monorepo-gates: not-applicable    # git diff --name-only 79cdbe20..HEAD | rg -v '^\.context/' -> exit 1; both trees clean
out_of_pipeline_sweep: "monorepo 79cdbe20~1..HEAD and docs-site de24602..HEAD: no non-[pds-] commits; marketing-site last commit 1c50813 predates phase"
coordination_notes:
  found_closed: ["session-009.md:72", "session-009.md:74", "session-009.md:76", "session-012.md:72"]   # (closed: pds-2.5-1), verified against 4adb9f6
  routed_as_findings: ["[pds-2.5-1 → docs-site] deferred screenshot: not tokenised in session-014.md:69 -> M4"]
  re_carried: ["session-009.md:78 (→ pds-6-4)", "session-009.md:80 (→ pds-6-2)", "session-012.md:73 (→ pds-6-3)", "Phase 1 x8 (session-001:102,104; session-002:82,84,86; session-004:108; session-007:84 / spec.md:171 ms-6-2; session-007:85)"]
avl: "No row targets Phase 2.5; spec.md untouched since 79cdbe20; no row flipped (correct)"
signoff_points:
  avl: "confirmed: no assumption validates in 2.5; no row flipped"
  screenshots: "deferred note has no realistic owner (docs-site, no task) and is not in the register; recommend pds-4-3 scope addendum (it already captures the confirmation screen after a starter install), fallback: spec-closure follow-up.md"
  marketing_site: "0 render-mode default claims; 'YAML file plus a Blade template' framing at MechanismGrid.astro:37, MechanismSpine.astro:60, ArticleReadingBody.astro:38 (+ CompareMatrix.astro:89) - report only, human call"
source_files_modified: none
git_commits: none
```

## Summary

Phase 2.5 (pds-2.5-1, docs-site `4adb9f6` + monorepo `12e065d7`) is coherent. All four docs gates are green on my runs, scope is clean in both repos, and the four routed notes are correctly closed. The first-run page accurately documents the post-review-fix behaviour, and its UI strings are quoted exactly.

I re-traced every claim myself and found:

- **M1.** The no-opt-in error message is said to name the template path. It does not on the preview-fragment path (`PreviewController.php:610-614`).
- **M2.** "Any template that calls the tag previews live" is wrong. The full-page preview renders only the assigned page template, then `page.php`, `singular.php`, `index.php` (Blade: the page/singular/index views). So `front-page.php` and similar templates never preview. The claim was inherited from the `helpers.php` docblock via the generator prompt.
- **M3.** `install.mdx` and `your-first-section.mdx` address Sage authors but never mention the now-required opt-in.
- **M4.** The new deferred-screenshot note is a bullet, not a `COORDINATION-NOTE (open)` token, so it is not in the register. Its owner `docs-site` also has no task.

There are also four Lows (precision and record fixes).

The recommendation is REQUEST_CHANGES with a small, prose-only review-fix.

Section 3 Recommendation 1 (high) raises the documentation-step model from haiku to sonnet for register work. This is the third haiku register/AVL failure in this spec, against one clean sonnet run.
