# Review-Fix Result — far-6-review (Phase 6 review)

## Scope Executed

Applied exactly the four changes listed in `human-decision-result-1.md`:

1. M1 code fix to spec.md A4 row
2. Lesson weight bump for `sweep-table-in-handoff` (2 → 3)
3. Two new templates (`generator/content-copy-with-path-rewrites.md`, `evaluator/content-copy-audit.md`)
4. `--pcre2` directive pre-added to `evaluator/prompt.md`

M2 was skipped per human decision. L1 and L2 were no-action per review report. No `context/praxis/` edits made (Phase 6 snapshot is frozen per exclusions).

## Findings Addressed

| ID | Severity | Status | Notes |
|---|---|---|---|
| M1 | Medium | Fixed | `spec.md` line 70 A4 row updated: Current Status now "Validated (Phase 2 route shape + Phase 6 context shape)"; Outcome appended with the Phase 6 evidence paragraph from the review report. |
| M2 | Medium | Skipped (per human decision) | No new `handoff-claim-fidelity` lesson created; `sweep-table-in-handoff.md` content unchanged. The handoff-fidelity drift remains documented in the review report. |
| L1 | Low | No action (per review report) | Header comment substitution with 24 → 23 archive-reference count drop is cosmetic; evaluator already documented it. |
| L2 | Low | No action (per review report) | "57 destination files" off-by-one in review prompt / task-creation-result is upstream documentation drift; no content fix needed. |

## Deferred Findings

None — all in-scope findings were acted on per the human-decision scope.

## Lesson Changes Applied

- **`sweep-table-in-handoff`** — weight bumped from 2 to 3 in `.claude/lessons/index.yaml`.
  - Before: `weight: 2`
  - After: `weight: 3`
  - Detail file frontmatter check: `.claude/lessons/sweep-table-in-handoff.md` has no YAML frontmatter (grep `^weight:|^---` returned zero hits), so no frontmatter update was required. The detail file's content includes a "Validation" paragraph that says "Promoted to weight 2" — per scope "Do NOT amend sweep-table-in-handoff.md content (only weight)", that paragraph is left as-is (historical record of the prior promotion).
  - Source/destination mirroring note: `context/praxis/lessons/index.yaml` is a Phase 6 snapshot and was NOT updated per the review-fix scope exclusion ("Do NOT modify anything in `context/praxis/`"). The source (`.claude/lessons/index.yaml`) is now weight 3; the destination (`context/praxis/lessons/index.yaml`) still shows weight 2. A future re-copy of context will pick up the new weight; until then the two trees diverge by that one integer. This is deliberate per the human-decision scope.

## Template Catalogue Changes Applied

### New file — `.claude/templates/generator/content-copy-with-path-rewrites.md`

Summary: Captures the Phase 1 + Phase 6 content-copy pattern.

Structure:
- Purpose paragraph naming Phase 1 and Phase 6 as the converging pattern
- Context section calling out scope manifest, path-rewrite families, carve-outs, stub-overwrite, predecessor handoffs, runtime-read discipline
- How-to-Work section with directives: read-before-writing, read-all-sources-before-any-write, apply-rewrites-family-by-family, preserve-carve-outs-literally, batching, minimalism, PCRE `--pcre2` note, stub-overwrite discipline, sweep-table-in-handoff, handoff-claim-fidelity, fix-all-errors
- Boundaries (no runtime validation, no source-tree modification, no progress/status writes, no git commits, no sub-agents)
- Output Format with required handoff sections: sweep table schema, path-rewrites summary, runtime-read deviations distinction, acceptance reasoning

Style: mirrors `generator/general.md` and `generator/refactor.md` in tone and section layout (one-line role statement, Your Task / Context / How to Work / Boundaries / Output Format structure, bold directive leads).

Composition-diagram sync note: `composition-diagram.md` is a framework catalogue file; per the scope guidance it needs updating for template additions. Scope as given only lists spec.md, lessons, and the three template edits — no directive to touch `composition-diagram.md`. Flagging for orchestrator awareness in case the composition catalogue needs a subsequent touch; leaving it untouched in this fix per strict scope adherence.

`frameworks/praxis/templates/generator/` mirroring note: the two new templates are framework-generic (they describe a reusable pattern, not a project-specific task). Phase 1 already copied framework-generic generator templates to `frameworks/praxis/templates/generator/`. Per the review-fix prompt (line 79): "if the added/modified template is a framework-generic generator template … remember it will need to be present at both `.claude/templates/generator/` AND at `frameworks/praxis/templates/generator/`". Scope as given does NOT list a mirroring step to `frameworks/praxis/`. Flagging for orchestrator awareness; not mirroring in this fix per strict scope adherence. This is a deviation candidate for the orchestrator to decide: either mirror to keep the two trees in sync, or defer mirroring to a future content-copy pass.

### New file — `.claude/templates/evaluator/content-copy-audit.md`

Summary: Captures the Phase 5 + Phase 6 four-phase structural audit pattern.

Structure:
- Purpose paragraph naming Phase 5 and Phase 6 as the converging pattern; calls out that TypeScript / JavaScript / PHP mechanical checks are stripped
- Your Task / Context paragraphs covering validations array handling, scope manifest read, path-rewrite table read
- How-to-Work section with Search-Tool Discipline (including the `--pcre2` note), working directory prefix, path conventions
- Verdict Rules block
- Phase A — File-Presence Audit (independent re-derivation, index-count + disk-count cross-check)
- Phase B — Path-Rewrite Grep Sweep (three steps: non-carve-out sweep, carve-out-exclusion sweep with `--pcre2`, carve-out preservation count)
- Phase C — YAML/JSON Parse Integrity (parse + real-content + path-field rewrites + count cross-check)
- Phase D — Qualitative Review (seven sub-assessments: sweep-table discipline, handoff claim fidelity, stub-overwrite cleanliness, path-rewrite coverage, carve-out acknowledgment, deviations, two-pass acceptance audit)
- Error Capture + Process Reflection + What-You-Do-Not-Do + Output Format

Style: mirrors `evaluator/prompt.md` and `evaluator/php-evaluator.md` in structure (role statement, variant-relationship note, phase-numbered sections, verdict rules block, error capture, output format).

Composition-diagram / framework-mirror notes: same consideration as the generator template above. Scope as given does not request mirroring; flagging for orchestrator.

### Edit — `.claude/templates/evaluator/prompt.md`

Before (lines 25-27):
```
> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** …
>
> **Literal-brace search**: `rg "{ }"` fails regex parsing. Use `rg -F "{ }"` for literal-brace matches (and any other regex metacharacter).
```

After (lines 25-29): same two notes plus a third bullet:
```
> **PCRE look-ahead/look-behind**: patterns containing `(?!`, `(?=`, `(?<!`, or `(?<=` require the `--pcre2` flag. Example: `rg --pcre2 '\.claude/specs/(?!archive)' context/praxis/`. A look-around without `--pcre2` fails with "look-around not supported". Pre-pend `--pcre2` to the command string when you know the pattern uses look-ahead or look-behind — do not wait for the first retry.
```

This matches the exact wording used in the new `evaluator/content-copy-audit.md`, so the two templates stay consistent.

## Validation Results

Per the review-fix scope note: "none of the target files are TypeScript. You can skip validation. Just confirm file-writes and spec.md edit applied correctly by Read-verifying the output." Completed.

- `spec.md` line 70 — Read-verified: A4 row shows "Validated (Phase 2 route shape + Phase 6 context shape)" in Current Status and the Phase 6 evidence paragraph appended to Outcome.
- `lessons/index.yaml` line 151 — Read-verified: `sweep-table-in-handoff` entry shows `weight: 3`.
- `templates/generator/content-copy-with-path-rewrites.md` — Written, 14k, ls-verified on disk.
- `templates/evaluator/content-copy-audit.md` — Written, 14k, ls-verified on disk.
- `templates/evaluator/prompt.md` — Read-verified: `--pcre2` bullet present on lines 27-29.

No TypeScript / lint / test / build runs required (no runtime code changed).

## Deviations from Standard Scope

None within the explicit human-decision scope. Two flagged items for orchestrator awareness (not executed in this fix due to strict scope adherence):

1. **`composition-diagram.md` sync**: Two new templates were added; `composition-diagram.md` is the catalogue `create-next-task` reads. Scope as given does not list a `composition-diagram.md` edit. Orchestrator may want to add an entry for each new template or defer.
2. **`frameworks/praxis/templates/` mirroring**: Both new templates are framework-generic and, per Phase 1's additive-copy invariant, should eventually live at both `.claude/templates/` and `frameworks/praxis/templates/`. Scope as given does not list this mirroring. Orchestrator may want to mirror or defer to a future content-copy pass.

These are not code issues introduced by the fix; they are follow-up work items surfaced by the act of adding new templates. Flagged here for visibility.

## Files Changed

- `.claude/specs/frameworks-and-routes/spec.md` — A4 row Current Status updated, Outcome paragraph appended
- `.claude/lessons/index.yaml` — `sweep-table-in-handoff` weight 2 → 3
- `.claude/templates/generator/content-copy-with-path-rewrites.md` — new file
- `.claude/templates/evaluator/content-copy-audit.md` — new file
- `.claude/templates/evaluator/prompt.md` — `--pcre2` directive added under Search-Tool Discipline
