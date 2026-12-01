## Session 8 - 2026-04-22T02:30:00Z

### Task: far-4-1 - Author init route with polish (scaffolds context/praxis idempotently)
**Status**: passed
**Complexity**: 2hr

### What was done

The generator authored `frameworks/praxis/routes/init/SKILL.md`, a self-contained bootstrap route that scaffolds a fresh `context/praxis/` tree without any external dependencies. The implementation embeds all 13 seed-set file payloads inline as code blocks, structured as directory creation, file writing, and verification steps.

The generator initially missed one typo: the `commands.json` file heading read "File 12 of 12" instead of "File 13 of 13", creating an internal inconsistency despite correct numbering elsewhere (Step 3 intro, file list 1–12, Step 4b verification table with 13 rows, Step 5 success report). The evaluator identified this as a Medium finding and flagged a second Low finding: the refusal message pointed to "the seed-set manifest at `frameworks/praxis/routes/init/`" which does not resolve to a named file since all content is embedded inline in SKILL.md itself.

The generator then addressed both findings in iteration 2. The heading was corrected to "File 13 of 13", and the refusal message's remedy 2 now precisely references `frameworks/praxis/routes/init/SKILL.md` and points explicitly to "the inline code blocks in Step 3" for content reference. The evaluator confirmed all findings resolved and passed the task in iteration 2.

### Decisions Made

The generator chose an embed-inline approach rather than sourcing scaffold payloads from separate template files. This keeps the init route self-contained — a Claude reading SKILL.md in a fresh project session needs no `.claude/templates/` or `frameworks/praxis/templates/` dependencies. This matters because init is meant to bootstrap a project from zero, so all its content must travel with it.

The idempotence logic distinguishes three states: (a) directory absent — proceed; (b) directory exists but empty — proceed (common after a bare `mkdir -p context/praxis`); (c) directory exists and non-empty — refuse with a listing of actual entries plus two actionable remedies (delete and re-run, or write specific files by hand). The empty-directory edge case was explicit in the manifest's contract, so the implementation had to handle it.

The file count inherent in the seed set (13 files, though the manifest heading incorrectly said "(12)") was preserved consistently in every enumeration: Step 3 intro, file headings 1–13, Step 4b table, and Step 5 success report. This consistency was checked in the evaluator's two-pass audit (Phase D.2) to ensure no discrepancies between the handoff's assertions and the actual SKILL.md content.

### Lessons Applied

**`acceptance-criteria` (weight 4)**: The lesson requires that acceptance criteria actually verify the stated goal. The init route's goal is "produces the documented seed set exactly + refuses gracefully on populated target." The generator applied this by structuring verification as enumeration rather than vague checking. Every directory is confirmed individually in a numbered list (Step 4a). Every file is confirmed in a row-per-file table (Step 4b) with explicit non-empty criteria. YAML and JSON payloads are parse-checked by name (Step 4c). Crucially, Step 4d halts and names the specific failing path on any check failure, rather than continuing to the success report.

The idempotence contract in the manifest explicitly required "identify existing entries by listing them" and "explain two safe remedies" — the refusal message provides both: a `<entries>` slot Claude fills with the actual directory listing, and two numbered remedy blocks with concrete commands. The empty-directory case was explicitly stated in the manifest ("or exists but contains no entries"), and the implementation explicitly handles it: "If `context/praxis/` does not exist, or exists but contains no entries (is an empty directory): proceed to Step 2."

The lesson was reinforced in iteration 2 when the evaluator's two-pass audit (Phase D.2) exposed that the generator's handoff assertion ("1 of 13 … 13 of 13 throughout") did not hold for the `commands.json` heading. This is the exact failure mode the two-pass audit exists to catch — the handoff's plausible-sounding claim contradicted the actual file content. Correcting the heading meant SKILL.md now matches its handoff's assertion exactly.

### Validations

Type-check: not-applicable
Lint: not-applicable
Tests: not-applicable
Build: not-applicable
Browser: not-applicable

Evaluator assessment: passed (iteration 2, all findings from iteration 1 resolved)

### Issues encountered and fixed

**Iteration 1 finding — File heading typo (Medium)**: The `commands.json` file heading read `### File 12 of 12 —` instead of `### File 13 of 13 —`, contradicting the generator's explicit handoff assertion that numbering was consistent throughout ("heading, file numbering (1 of 13 … 13 of 13), verification table (13 rows), and success report").

Why it happened: The heading template was likely copied from the 12th file and not updated when the file list was finalized at 13 total. The adjacent context (Step 3 intro, Step 4b row 13, Step 5 "13 files") all correctly numbered 13, but this one heading slipped.

How fixed: Changed line 327 from `### File 12 of 12 —` to `### File 13 of 13 —`, restoring internal consistency.

Learning: The two-pass audit (handoff assertion + independent re-read) catches discrepancies that are easy to miss when reading the file sequentially. The plausibility of "1 of 13 … 13 of 13" made the incorrect heading seem likely to match until explicitly checked.

**Iteration 1 finding — Ambiguous manifest reference (Low)**: Remedy 2 in the Step 1 refusal message directed users to "the seed-set manifest at `frameworks/praxis/routes/init/`" — no named file exists there, only SKILL.md. The inline payloads are embedded in SKILL.md, not in a separate manifest file.

Why it happened: The remedies were written at a high level without accounting for how the payload content is actually located. The remedy intended to point users to the content reference, but the phrasing did not resolve to a concrete file name.

How fixed: Changed the reference from "using the seed-set manifest at `frameworks/praxis/routes/init/` as your reference for the exact content each file should contain" to "using `frameworks/praxis/routes/init/SKILL.md` as your reference — the inline code blocks in Step 3 show the exact content each file should contain." The new wording names the exact file and points the user to the section.

Learning: Remedy messages for users should specify the exact file and section, not abstract references. "The seed-set manifest" sounded reasonable in context but was vague; "SKILL.md, Step 3 inline code blocks" is unambiguous.

### Next action

The init route SKILL.md is complete and ready. Phase 4 continues with far-4-2: update frameworks/praxis/routes.md to insert the init entry under the Bootstrap group. After that, far-4-review will conduct a phase 4 review before moving to phase 5 (validate init).
