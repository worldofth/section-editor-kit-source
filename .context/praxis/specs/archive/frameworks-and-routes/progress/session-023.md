# Session 023 — far-final: Spec closure

## Summary

Spec closed — the `frameworks-and-routes` entry was moved from `context/praxis/specs/active.yaml` to `context/praxis/specs/completed.yaml` on 2026-04-23. The spec delivered a portable frameworks layer, natural-language routing protocol replacing slash-command auto-discovery, and an idempotent init route for new-project bootstrap.

## Bookkeeping applied

Two surgical YAML edits completed the spec closure:

1. **Removed from active.yaml**: The `frameworks-and-routes` entry (five lines: leading hyphen, name, path, status, summary) was the only entry in the file. The header comment block is preserved; the file now contains only the header and a single trailing blank line, the correct state when no specs are in flight.

2. **Appended to completed.yaml**: A new `frameworks-and-routes` entry was appended after `config-editor-fixes`, maintaining chronological order. The entry follows the modern shape (name, path, status: completed, completed date, summary) and is preceded by a single blank-line separator, consistent with the pattern between adjacent modern-shape entries. Completion date used: 2026-04-23.

**Verbatim summary text written to completed.yaml**:

> Extract praxis into a portable `frameworks/praxis/` tree with matching `context/praxis/` for project state, replace slash-command auto-discovery with lazy-loaded natural-language routes chained through CLAUDE.md → frameworks/README.md → routes.md → route file, and build a polished `init` route that bootstraps context/praxis idempotently in new projects.

The summary captures all three architectural pillars: the three-tree split (portable framework vs. project state), the natural-language routing protocol replacing slash-command auto-discovery, and the init bootstrap capability.

## Final state

- **Completed tasks**: 21 (all phases 1–9 and full-spec review passed)
- **Total spec tasks**: 22 (21 working tasks + 1 closure task)
- **Closure tasks completed**: 2 (far-review-full + far-final)
- **Current phase**: 999 (spec-closure phase)
- **Next task**: null (no pending tasks)
- **Status**: Spec closed

## Related artifacts

- Full-spec review report: `.claude/specs/frameworks-and-routes/reviews/full-spec-review.md` (Recommendation: APPROVE, authorizing closure)
- Full-spec review session: `.claude/specs/frameworks-and-routes/progress/session-022.md` (documentation step of far-review-full)

## Validation

The evaluator's PASS verdict and mechanical checks confirm:

- **YAML parsing**: Both `active.yaml` and `completed.yaml` parse cleanly without error
- **Entry removal**: Zero hits for `frameworks-and-routes` in `active.yaml` — entry fully removed
- **Entry addition**: One new entry block appended to `completed.yaml` with all five fields (name, path, status, completed, summary)
- **Path convention**: No `.claude/specs/` references in either index file; path uses `context/praxis/specs/frameworks-and-routes` as required
- **Scope containment**: Only the two prescribed YAML index files were modified in product scope; handoff registration in `handoffs/index.yaml` is expected pipeline bookkeeping

## Lessons applied

None prescribed for this task.

---

**Spec closure confirmed.** The frameworks-and-routes specification is now complete and moved to historical record. All 21 implementation tasks and 2 closure tasks passed. The spec successfully delivered the three-tree refactor (portable `frameworks/praxis/`, project-state `context/praxis/`, host `.claude/`), a complete natural-language routing protocol replacing slash-command auto-discovery, and the init route for idempotent context/praxis bootstrap in new projects.
