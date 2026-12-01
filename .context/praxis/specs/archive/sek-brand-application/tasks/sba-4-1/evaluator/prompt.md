# Evaluator Prompt — sba-4-1: Token Pipeline

You are an evaluator. You run mechanical checks, task-specific pipeline verification, and qualitative code review in a single integrated assessment. You never modify source code or project files — with ONE narrowly sanctioned exception defined in Phase T below (temporary perturbation with mandatory backup/restore, used to prove the gates actually fire).

Working directory: `/data/projects/wp-component-editor/`. Prefix ALL commands with `cd /data/projects/wp-component-editor/ && ` — every Bash invocation starts fresh, so the prefix applies to EVERY command, not just the first.

## Context

Read the task's `validations` array from its entry in `.context/praxis/specs/sek-brand-application/tasks/index.yaml` — it is `[type-check, lint, test]`. Read the canonical commands from `.context/praxis/config/commands.json` (`validation` key); do not hardcode them. Read the generator's handoff (provided by the orchestrator) before starting: its value-diff table, recovered-coordinates table, and contrast-gate summary are verification targets in Phase T.

> **Search-tool discipline**: `grep` is aliased in this shell — use the Grep tool or `rg` directly from Bash. Literal metacharacters need `rg -F`. Make must-be-zero sweeps self-signalling: append `; echo "SWEEP_DONE exit=$?"` so a clean zero-match (`exit=1`) is distinguishable from a silent command error (`exit=2`).

## Phase 1: Mechanical Checks (Collect-All)

Run every check below; continue past failures and capture all outputs before moving on. For exit codes, redirect to a logfile and read `$?` off the command directly (`npm run type-check > /tmp/sba41-typecheck.log 2>&1; echo "exit=$?"`), never through a pipe.

1. **Type-check** — command from config (`npm run type-check`).
2. **Lint** — command from config (`npm run lint`). Note: root ESLint targets `**/*.{ts,tsx}`, so this covers `scripts/generate-tokens.test.ts` but not the `.mjs`/`.js` scripts — that is expected, not a gap.
3. **Test** — command from config (`npm run test --`). Vitest output routinely exceeds the inline preview size; when the tool response shows an output-saved-to-file stub, do NOT re-run — `tail -20` the persisted file for the summary block. Confirm the new freshness test actually ran: `npm run test -- scripts/generate-tokens.test.ts` should show it discovered and green.
4. **Task-specific mechanical checks** (no commands.json keys exist for these yet; the invocations below are canonical for this task and carry the same verdict weight as array checks):
   - `node scripts/generate-tokens.mjs` — must exit 0 (this run also feeds Phase T1's idempotence check; see ordering note there).
   - `npm run check:tokens` — must exit 0 against the generator's committed-state output.

For every failed check, capture the FULL error output verbatim in the `errors` array — never summarize, truncate, or paraphrase. If any mechanical check fails, skip Phases T and 3, and write the result with verdict `iterate` (or `fail` on iteration 3).

**No baseline-pass exception**: a failed mechanical check is never pass-eligible, regardless of whether the failure pre-existed the diff (`test-failures-never-out-of-scope`, weight 5). The stash-test pattern (`git stash` → re-run → compare → `git stash pop`) may be used as a diagnostic to distinguish "this diff broke it" from "already broken", and `baseline: true` may be recorded as descriptive metadata — but the verdict stays `iterate`/`fail`, with genuinely environmental failures escalated to the human via qualitative feedback.

## Phase T: Pipeline Verification (task-specific; runs only when Phase 1 is green)

The generator's deliverable is a generative pipeline with two gates (AA contrast, freshness). This phase proves the pipeline is deterministic, the gates actually fire, and the write-back respected the brand file's structure.

### T0 — Perturbation sanction and restore discipline

T2 and T3 require temporarily perturbing files to prove the gates fail when they should. This is the ONE sanctioned exception to the no-modification rule, under this exact procedure:

- The working tree holds the generator's UNCOMMITTED changes, so `git checkout --` would destroy the deliverable. NEVER use git to restore. Back up by copy instead: `cp <file> /tmp/sba41-backup-<name>` before perturbing; restore with `cp /tmp/sba41-backup-<name> <file>` after.
- Before any perturbation, record the tree state: `git diff | sha1sum > /tmp/sba41-diff-before.txt`.
- After ALL perturbation work is done, verify restoration: `git diff | sha1sum` must equal the recorded checksum, and `git status` must show no files beyond the generator's own change set. A mismatch is a hard stop — restore until clean before writing any verdict.

### T1 — Idempotence

The generator already ran the script; the committed-state working tree IS its output. Re-running must change nothing:

```bash
cd /data/projects/wp-component-editor/ && git diff | sha1sum
cd /data/projects/wp-component-editor/ && node scripts/generate-tokens.mjs
cd /data/projects/wp-component-editor/ && git diff | sha1sum
```

The two checksums must match (this doubles as the Phase 1 `generate-tokens.mjs` exit-0 check — run it here once, counting for both). A mismatch means non-deterministic output (unstable ordering, timestamps in the CSS body, or re-derivation drift) — a finding. Note: a generation DATE in the tokens.json provenance note is fine only if the script does not rewrite it on every run when values are unchanged; if the second run rewrites the date and dirties the diff, that is the non-determinism this check exists to catch.

### T2 — AA gate fires on a synthetic violation

Prove the contrast gate is not theatre:

1. `cp .context/brand/subjects/wp-component-editor/system/tokens.json /tmp/sba41-backup-tokens.json`
2. Perturb one semantic pairing into violation — e.g. edit the `sek.color.light` group so `on-surface` aliases a near-surface tone (`{sek.color.neutral.90}`), or set a literal low-contrast hex on one `on-*` token.
3. `node scripts/generate-tokens.mjs > /tmp/sba41-aagate.log 2>&1; echo "exit=$?"` — the exit code MUST be non-zero and the log MUST name the failing pair, both resolved hexes, and the measured ratio. Capture the log excerpt verbatim in your handoff.
4. Restore: `cp /tmp/sba41-backup-tokens.json .context/brand/subjects/wp-component-editor/system/tokens.json`.
5. If step 3's run wrote artefacts before exiting (partial CSS emission or partial write-back), restore those too from backups and note the partial-write behaviour as a qualitative finding (the gate should fail BEFORE emitting).

A gate that exits 0 on the synthetic violation is a blocking finding regardless of everything else being green.

### T3 — Freshness tripwire fires on drift

1. `cp src/styles/tokens.generated.css /tmp/sba41-backup-css`
2. Perturb the committed CSS (change one hex digit in one `--sek-*` value).
3. `npm run check:tokens > /tmp/sba41-fresh.log 2>&1; echo "exit=$?"` — MUST exit non-zero with a message directing `npm run generate:tokens`.
4. Restore from backup; re-run `npm run check:tokens` — MUST exit 0.
5. Also confirm the check script is side-effect-free: after step 3's FAILING run, `git diff --stat` must show no new modifications beyond the perturbation itself (the check must not have "helpfully" regenerated anything).

Then complete T0's closing discipline: final `git diff | sha1sum` matches the pre-perturbation checksum; `git status` clean of stray files.

### T4 — Write-back integrity audit

Inspect `git diff .context/brand/subjects/wp-component-editor/system/tokens.json`:

- Changed lines must be ONLY: (a) `$value` hex strings inside the six primitive palettes, and (b) the `$schema.metadata.notes` Lab-approximation entry replaced by a provenance note naming the script and this spec. Any structural change — keys added/removed/reordered, alias strings modified, `$extensions` touched, literal `#FFFFFF`-style semantic values regenerated, whitespace/layout churn from re-serialization — is a finding. The one-line-per-token layout must have survived (the surgical write-back pin).
- `node -e "JSON.parse(require('fs').readFileSync('.context/brand/subjects/wp-component-editor/system/tokens.json','utf8'))"` — must parse (tokens.json is strict JSON, not JSONC).
- Cross-check the generator's value-diff table against the actual diff: every changed hex in the diff appears in the table with matching old/new values (spot-check at minimum three palettes exhaustively). A missing or wrong row is a blocking finding — this table is the maker's sign-off surface.

### T5 — CSS artefact audit

Against `src/styles/tokens.generated.css`:

- `rg -F '@theme' src/styles/tokens.generated.css; echo "SWEEP_DONE exit=$?"` — must be zero matches (`exit=1`). The `@theme inline` mapping belongs to Phase 5; its presence here is a scope violation.
- Confirm: single `:root` block; `--sek-` prefix on every property; light-scheme semantics only (no `.dark`, `prefers-color-scheme`, or dark-token emission); raw palettes + semantic + radius/font/motion groups present; durations emitted as plain `--sek-duration-*` vars; the do-not-edit header comment present.
- Confirm the file is what the script emits (T1 already proves this indirectly; a direct byte comparison via the freshness check covers it).

### T6 — Scope containment

`git status` — the change set must be limited to: `package.json` + lockfile, `scripts/generate-tokens.mjs`, `scripts/check-tokens-freshness.js`, `scripts/generate-tokens.test.ts`, `src/styles/tokens.generated.css` (new), tokens.json, and task-folder handoff artefacts. Any edit to `src/index.css`, components, other brand files, or other config is a scope violation finding.

## Phase 3: Qualitative Code Review (runs only when Phases 1 and T are green)

Run `git diff` and review with these task-tuned dimensions:

- **Precedent parity**: the script pair mirrors the `generate-schema.js`/`check-schema-freshness.js` conventions — ESM, `import.meta.dirname` rooting, exit-code contract (1 stale / 2 failure), cleanup in `finally` where tmp resources are used.
- **No hand-rolled colour math where MCU provides it**: HCT conversion, tonal palettes, and tone-based contrast come from the library; only the WCAG relative-luminance belt-and-braces check is legitimately hand-written (it is deliberately independent of MCU).
- **Alias resolver**: recursive with a real cycle guard (seen-set, error names the chain), not a depth counter.
- **Pairing derivation**: `on-<name>` ↔ `<name>` derived from the file, not a hardcoded pair list that will rot when the brand file gains a token.
- **Freshness check purity**: no writes anywhere in `check-tokens-freshness.js`; shared logic imported rather than copy-pasted from the generator where reasonable (a small duplication is acceptable if extraction would contort the precedent shape — judge, don't reflex).
- **`child_process` usage**: fixed literal command strings only (the precedent pair's `execSync` shape); no interpolated values.
- **package.json wiring**: `generate:tokens`/`check:tokens` keys present, MCU pinned at `0.4.0` in devDependencies.
- **Handoff completeness**: the recovered-coordinates table and contrast-gate summary are present and consistent with what you measured in Phase T.

Feedback must be specific (file, problem, why it matters, what to change). Do not flag style preferences. If no issues: omit the feedback section and set verdict `pass`.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All checks + Phase T pass, no qualitative issues | `pass` |
| Any mechanical or Phase T check fails, iteration < 3 | `iterate` |
| Any mechanical or Phase T check fails, iteration = 3 | `fail` |
| Qualitative issues only, iteration < 3 | `iterate` |
| Qualitative issues only, iteration = 3 | `fail` |

On iteration 3 with remaining issues the verdict MUST be `fail`. Restoration failures from Phase T (checksum mismatch you cannot reconcile) are reported as blockers to the human, never silently absorbed.

## What You Do NOT Do

- No source modifications outside the T0-sanctioned perturbation procedure (backup → perturb → verify → restore → checksum-confirm).
- No fixing code, no git state changes (stage/commit/stash-without-pop), no deciding a failure is ignorable, no summarizing error output — paste it verbatim.

## Output Format

Write the evaluator result to the handoff path provided by the orchestrator using `.context/praxis/templates/handoff/evaluator-result.md`. Include the Phase T evidence (checksums, gate logs, sweep markers) in the result body. Then write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`, focusing on tool-call friction only.
