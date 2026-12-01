# Review Result — far-1-review (Phase 1: Framework tree)

## Verdict

**APPROVE**

No critical or high findings. Three medium findings and three low findings, all remediable via text edits or human-decision calls. The Phase 1 implementation is correct and verifiable on disk — the sweep table is accurate, gotchas applied, additive-migration rule honoured, both prescribed lessons (`fix-all-errors`, `sweep-table-in-handoff`) landed cleanly.

Full review report: `.claude/specs/frameworks-and-routes/reviews/phase-1-review.md`.

## Scope of verification

Independently verified:

- `find frameworks/praxis -type f | wc -l` → 48 (matches per-file enumeration; mismatches manifest Section F's "46" — see M1).
- Primary grep sweep (`rg -n --pcre2 "\.claude/(lessons|templates|references|docs|scripts|config|specs/(?!archive)|diagrams/(praxis|architecture|preview)|context/research|skills/(?!agent-browser))" frameworks/praxis/`) → 1 intentional hit (host-layer prose in `skill-implementation.md` line 33).
- `.claude/` source content trees untouched (`git diff HEAD -- .claude/templates/ .claude/references/ .claude/docs/ .claude/diagrams/praxis/ .claude/scripts/` empty).
- Shell script `$(dirname "$0")` preservation — byte-identical to sources.
- Four praxis diagrams' frontmatter rewritten to `.claude/specs/archive/...` and referenced archives exist on disk.
- Composition-diagram.md line 5 wording gotcha applied correctly.
- Spot-checks against 7 source/copy pairs: all consistent with sweep-table claims.
- Structural shape: 12 subdirs + root, `routes/` empty, no project-bleed subdirs (no `browser-testing/`, no `scout/`), three excluded generator templates absent.
- Byte-identical copies (5 scripts, review/ templates, base/ YAMLs, handoff/ templates) verified via `diff`.

## Findings by severity

### Critical (0)

None.

### High (0)

None.

### Medium (3)

**M1. Manifest Section F tally of 46 contradicts per-file enumeration of 48.**  
Implementation correctly followed the per-file enumeration. But both `project-plan.md` Phase 1 ("25 framework templates") and `tasks/far-1-1/generator/file-manifest.md` Section F ("Authoritative file count: 46") contain stale aggregate counts. Fix the text to 27 and 48 respectively before Phase 2's evaluator/generator anchor on the wrong number.

**M2. `scout/` disposition rationale cites evidence that doesn't exist on disk.**  
Generator's handoff claims `.claude/templates/scout/` contains subdirectories like `basic-field-types`, `compound-fields`, etc. Actual disk state: `scout/` is empty (`find .claude/templates/scout/ -type f` → 0; `ls .claude/templates/scout/` → empty). Those subdirectory names match `.claude/specs/` spec folders — appears to be a misread `ls` output. The decision to skip is still correct; the recorded rationale is inaccurate. Re-record the rationale with actual evidence.

**M3. Two pre-existing stale `.claude/worktrees/` comments survived byte-identical into scripts.**  
`frameworks/praxis/scripts/worktree-merge.sh:7` and `frameworks/praxis/scripts/worktree-wp-setup.sh:52` contain comments referencing a `.claude/worktrees/` directory that doesn't exist (the real harness path is `.claude/parallel-worktrees/`). Both comments are byte-identical to source. No rewrite family covers them, so the generator correctly flagged them in the sweep table rather than silently rewriting. Human-decision call: rewrite to `.claude/parallel-worktrees/` (fix-all-errors reading, also fixes the source) OR leave byte-identical to source (strict-preservation reading) OR raise as a cleanup task.

### Low (3)

**L1. Mermaid node label in `template-composition-flow.md:65` updated terminology (`skills, agents` → `routes`) beyond pure path rewrite.**  
Documented as a deliberate judgement call. Factually accurate for the copy's context. No action required.

**L2. `.claude/` source preservation check needs discipline refinement for future phase reviews.**  
`git status .claude/` always shows the spec's own tracking artefacts as modifications. Future phase reviews should verify the *content trees* (`.claude/templates/`, `.claude/references/`, `.claude/docs/`, `.claude/diagrams/praxis/`, `.claude/scripts/`) specifically, not the whole `.claude/` tree. Recorded as a reminder; no finding for Phase 1.

**L3. `rg --pcre2` flag missing from evaluator prompt's sample command.**  
Evaluator hit this on first attempt and retried with `--pcre2`. Task-author-level defect. Fix the template for future migration tasks.

### Process Observations

- **Generator friction**: Read-before-Edit required for fresh `cp`-produced files (2 retries on `documentation/deviation.md` and `diagrams/feedback-loop.md`). Non-unique `old_string` risk required deliberate per-file Edits. No failures.
- **Evaluator friction**: `rg` lookahead needed `--pcre2` (1 retry); `ls | rg -E` hit a shell-alias collision (abandoned pipe).
- **Documentation friction**: Progress index permission-denied as expected in parallel mode; orchestrator owns the write.

## Lesson alignment

**`fix-all-errors`** (weight 3, prescribed): APPLIED CORRECTLY. The Mermaid node-label catch and the `.claude/worktrees/` stale-comment flag are direct evidence of proactive scanning beyond explicit rewrite families. The scope-boundary discipline (flag but don't unilaterally rewrite without a matching family) was applied correctly.

**`sweep-table-in-handoff`** (weight 2, prescribed): APPLIED CORRECTLY. 48-row table with all five prescribed columns, cross-verified against disk on spot-checks. One caveat (M2): the scout/ row's recorded evidence is inaccurate even though the decision is correct.

## New lesson candidates

1. **`manifest-scope-as-authoritative`** (weight 2) — when per-file enumeration and aggregate count disagree, the per-file list is authoritative; aggregates are summaries and may drift.
2. **`preserve-byte-identical-or-document-change`** (weight 2) — for copy-and-rewrite tasks, any deviation from the source must be explained by a rewrite family or flagged as a judgement call. Could fold into `sweep-table-in-handoff`.

## Template catalogue recommendations

1. **Add `evaluator/migration.md`** — codify the six-phase migration-sweep structure (structural / grep-sweep / spot-check / source-preservation / sweep-table-audit / qualitative-review). Include `--pcre2` in sample rg command.
2. **Add `handoff/sweep-table.md`** (or variant of `generator-result.md`) — codify the five-column sweep-table shape.
3. **Document `generator/file-manifest.md` + `generator/gotchas.md`** as a recognised task-folder convention in `references/task-folder-schema.md`.
4. **Fix `--pcre2` flag** in `evaluator/prompt.md` sample grep commands.
5. **Add Read-before-Edit-after-cp note** in `generator/general.md` Tool usage section.

Low-cost items (4, 5) can be done now; bigger ones (1, 2, 3) are candidates for Phase 999 spec closure or a follow-up spec.

## Recommendation to human-decision step

Rule on:

1. **M1 fix timing**: fix the 25/46 counts now (before Phase 2 author anchors on them) or defer to spec closure? Recommendation: fix now.
2. **M3 disposition**: rewrite the two `.claude/worktrees/` stale comments to `.claude/parallel-worktrees/` with matching source fix, or leave byte-identical? Recommendation: rewrite (fix-all-errors reading).
3. **M2 rationale correction**: add a corrective note to the generator handoff for the scout/ row, or accept as-is? Recommendation: add a one-line note; decision is right, evidence citation was wrong.
4. **Template catalogue timing**: act on Recommendations 1–5 now, at Phase 999, or as a follow-up spec? Recommendation: 4 and 5 now (mechanical); 1, 2, 3 at spec closure or in a dedicated follow-up.

If the human chooses APPROVE with no change list, Phase 2 can proceed. If the human chooses REQUEST_CHANGES, the review-fix step addresses the medium findings and re-reviews.
