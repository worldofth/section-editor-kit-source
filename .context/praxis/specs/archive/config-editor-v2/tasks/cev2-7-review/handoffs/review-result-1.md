# Review Result: Phase 7 — .wce.yml Onboarding

**Decision**: REQUEST_CHANGES  
**Report**: `.claude/specs/config-editor-v2/reviews/phase-7-review.md`

## Summary

Phase 7 is a well-executed single-task phase. The interactive `.wce.yml` creation form in `AdminPages.php` passes all security dimensions (nonce, capability, sanitization, path validation, output escaping, redirect safety). Test coverage is comprehensive with 9 new test methods covering success, auth failures, path validation, and file write failures. All five validation suites pass cleanly.

## Findings

### Blocking (1)

- **H1**: `.wce.yml` renamed to `.wce.yml.bak` and committed — breaks the development environment. Must be restored.

### Non-blocking (3)

- **M1**: Redundant null byte check (subsumed by control character regex)
- **M2**: Tilde validation only checks exact `~`, not `~/` prefix
- **L1**: No `file_exists()` guard before overwriting `.wce.yml`

## Required Actions

1. Rename `site/web/app/themes/sage/.wce.yml.bak` back to `site/web/app/themes/sage/.wce.yml`
2. Optionally address M2 (extend tilde check) and L1 (add existence guard)

## Validation Results

All pass: `make test` (314/314), `npm run type-check`, `npm run lint`, `npm run test` (1540/1540), `npm run build`.
