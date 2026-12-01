# Human Decision — Phase 6: context population

This step pauses the pipeline for human review. The orchestrator presents the Phase 6 review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The Phase 6 review specifically gates entry into Phase 7 (CLAUDE.md and frameworks/README.md), which authors `frameworks/README.md` and rewrites `.claude/CLAUDE.md` against the populated context tree this phase produced. Decisions here have downstream cost: bugs caught now are cheap; bugs surfacing during Phase 7 (a broken `context/praxis/config/commands.json` pointer from CLAUDE.md, missing lessons that future route executions silently lose) are expensive because they manifest as built-on-top-of corruption rather than as direct Phase 6 defects. An archive-reference corruption caught now is trivial (single string restore); caught during Phase 8's grep sweep, it is a regression hunt across a much larger surface.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code, and Phase 7 becomes available for execution.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The populated `context/praxis/` tree is complete, path-rewritten correctly, archive-preserving, and YAML-/JSON-parse-valid
- Phase 7 can author CLAUDE.md and frameworks/README.md against a complete context tree without first having to remediate Phase 6

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation. Phase 7 entry is blocked until the fixes pass.

Use when:
- High-severity findings exist around file-presence (missing destinations), path-rewrite misses, archive-reference corruption, stub-residue in overwritten files, or sweep-table discipline
- Pattern inconsistencies in the copied files would propagate to Phase 7's authoring work (e.g., a broken `config/commands.json` would produce a CLAUDE.md pointer at a stub)
- The review identified issues that would compound — Phase 7 reads this content, Phase 8's end-to-end validation greps it, and a second framework's `init` will copy patterns from it. Path-rewrite misses caught here are cheaper than compound leaks across the README write.

Note: "Fix all" means every severity level — high, medium, and low. Remediation for Phase 6 typically takes the inline-fix path. Path-rewrite misses are fixed in place in the destination file (not by re-running a pipeline). File-presence misses are fixed by copying the missing file(s) from `.claude/` with rewrites applied. Archive-reference corruption is fixed by restoring the archive path byte-for-byte from `.claude/specs/completed.yaml`.

**BLOCK** — Critical issues must be resolved immediately. The far-6-1 task is marked `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- Archive-reference corruption is widespread — archived specs staying physically addressable in `.claude/specs/archive/` is a spec invariant; if the live completed.yaml index silently rewrote archive paths, downstream skills that read the index would break
- Critical content corruption exists (YAML/JSON parse failure in a live index, truncated lesson files, scrambled scaffold templates)
- Path-rewrite discipline fundamentally broke (hundreds of misses scattered across the tree) — indicates the generator misunderstood the path-rewrite families table, and remediation is not tractable as an inline fix
- The scope of change reaches outside the intended additive-only surface (e.g., `.claude/` sources got modified)

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, M2, and all lows")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

Phase 6 is the second major copy-with-path-rewrite phase (after Phase 1) and the first phase to exercise the archive-preservation carve-out at scale. Watch for recommendations around:

- Archive-preservation discipline codified as a reusable pattern (when copy-with-rewrite meets a byte-preserve exception)
- Sweep-table-in-handoff as applied to multi-family copy tasks (does the row schema generalise?)
- Runtime-read discipline for drifting source counts (lesson count drifted from 29-30 plan estimate to 31 at authoring to whatever-it-is at execution) — is this a `handoff-runtime-read` refinement or a new lesson?
- Stub-overwrite cleanliness for init-scaffolded destinations (if placeholder residue is ever found, the pattern is worth recording)

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

List each recommendation by its identifier or short description and your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations.

Phase 6 used `generator/general.md` adapted for a 57-file copy-with-path-rewrite task. The reviewer may surface candidates around:

- A `generator/copy-with-path-rewrite.md` pattern capturing the scope-manifest + path-rewrite-families-table + archive-preservation-carve-out shape that both Phase 1 and Phase 6 used (two confirmed uses — candidate for promotion to a standalone catalogue pattern)
- Adjustments to `composition-diagram.md`'s `generator/general.md` guidance based on Phase 6 experience (when is general.md the right call vs when does the copy-with-rewrite shape warrant its own template?)
- Refinements to `evaluator/prompt.md` guidance for mechanical-check-free tasks (Phase 5 and Phase 6 both stripped all mechanical checks and replaced with a phase-structured audit)

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

List each recommendation by its identifier or short description and your verdict:

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.
