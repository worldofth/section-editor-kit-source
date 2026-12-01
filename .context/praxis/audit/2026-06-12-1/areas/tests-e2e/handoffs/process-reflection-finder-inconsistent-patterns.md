# Process Reflection: finder — tests-e2e / inconsistent-patterns

**Audit run:** 2026-06-12-1
**Agent:** finder (inconsistent-patterns)
**Date:** 2026-06-12

---

## Tool-call friction patterns

### rg flag discovery loop (1 retry)

The catalogue entry's pre-filter commands use `rg -n '...' src/ | head -100` without the `-g` glob flag. First invocations tried `--include='*.ts'` (following instinct from grep syntax), which failed immediately with `rg: unrecognized flag --include`. Corrected to `-g '*.ts'` per the project CLAUDE.md note on ripgrep conventions. One-retry cost; no data lost.

### LSP findReferences required character-position calibration (2 retries)

Initial findReferences calls on `docker-config.ts` lines 32 and 35 pointed at character offsets 14 and 21 (the `export const` keyword region) and returned only the declaration site — not the import sites. The LSP server returns caller-side results only when the cursor is on the identifier token. Resolved by calling findReferences from an import site in a consuming file (`premium/kitchen-sink.spec.ts:55:12`) rather than from the declaration file. That call returned 4 references across 2 files correctly. Two extra LSP calls were needed to diagnose the cursor-position sensitivity.

### No other friction

- All Read calls succeeded on first attempt; file paths were confirmed via `find` before reading.
- The pre-filter rg commands executed cleanly once the `-g` flag correction was applied.
- Directory creation (`mkdir -p`) for the new `tests-e2e/handoffs/` path was one extra step (the directory did not yet exist, unlike the other already-created area directories).
- The baseline outputs were read once for context; no re-runs of baseline tools were attempted.

---

## No deviations from procedure

The finder procedure was followed in order: read catalogue entry → run pre-filter → apply prompt-fragment judgment → write findings. No steps were skipped or reordered.
