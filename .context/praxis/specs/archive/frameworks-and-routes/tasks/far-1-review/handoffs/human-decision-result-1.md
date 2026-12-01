# Human Decision — far-1-review

**Decision:** REQUEST_CHANGES
**Timestamp:** 2026-04-21T15:15:00Z
**Reviewed by:** human (tomh)

## Findings acted upon

### M1 — File-count mismatch in manifest (FIX)

Update `project-plan.md` Phase 1 section and `.claude/specs/frameworks-and-routes/tasks/far-1-1/generator/file-manifest.md` Section F: change "46" → "48" to match the authoritative per-file enumeration.

### M2 — Skipped `templates/scout/` cited wrong evidence (REMOVE SOURCE)

Root-cause fix: remove the empty `.claude/templates/scout/` directory entirely. It's a remnant from a previous spec that removed the scout content but left the empty folder. Removing it eliminates future confusion and makes the "skip" decision obviously correct (nothing to skip — the directory no longer exists). Done in the main tree, not under `frameworks/`.

Also update the sweep table rationale in the generator handoff to reflect the corrected reality (optional — mostly historical record at this point; skip unless trivial).

### M3 — Stale `.claude/worktrees/` comments in scripts (REWRITE — Option A)

Rewrite `.claude/worktrees/` → `.claude/parallel-worktrees/` in both shell scripts in `frameworks/praxis/scripts/`:

- `worktree-merge.sh:7`
- `worktree-wp-setup.sh:52`

Also backport the same fix to the original source files in `.claude/scripts/` so the source stays consistent with the migrated copies. `.claude/worktrees/` is no longer used anywhere in the project.

## Findings deferred / declined

### Low findings

- Mermaid node-label change in `template-composition-flow.md`: skip. Documented as intentional in generator handoff.

### Lesson recommendations

- Skipped. Neither `manifest-scope-as-authoritative` nor `preserve-byte-identical-or-document-change` added at this time.

### Template-catalogue recommendations

- Skipped. Evaluator template promotion and other recommendations deferred — may be revisited after Phase 8 retrospective.

## Outcome

Proceed to `review-fix` step with the three actions scoped above (M1 text, M2 directory removal, M3 path rewrites + source backport).
