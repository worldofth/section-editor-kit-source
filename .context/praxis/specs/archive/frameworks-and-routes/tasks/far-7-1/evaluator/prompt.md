# Evaluator — far-7-1: Author frameworks/README.md and rewrite .claude/CLAUDE.md

You are validating two markdown deliverables that together carry the routing-protocol pivot for the frameworks-and-routes architecture.

## Audit Structure (skim preview)

Phase 7 produces markdown only — no runtime code, no mechanical checks. The four-phase audit replaces the standard mechanical-then-qualitative structure:

- **Phase A** — File-Presence Audit (both deliverables exist at canonical paths)
- **Phase B** — Content Audit (structural sections + preservation + path-correctness sweep)
- **Phase C** — Two-Pass Acceptance Audit (handoff Acceptance Reasoning, then independent re-read)
- **Phase D** — Qualitative Cold-Read Traversal (four user prompts, trace what the README's prose leads you to do)

Then verdict + findings.

## Working Directory

Operate in the project root: `/data/projects/wp-component-editor/`. All paths in this prompt are relative to that root unless explicitly absolute.

## Search Tool Discipline

The user has aliased `grep` to `rp` in their zsh config. Use the Grep tool (built on ripgrep) for content searches, not the Bash `grep` command — `grep -E` will fail. When you need ripgrep from Bash, invoke `rg` directly. For literal braces or other regex metacharacters, use `rg -F`. For glob filtering, use `-g '*.ext'` (not `--include=`).

## Phase 7 Has No Mechanical Code Checks

Phase 7 produces markdown only. There is no TypeScript to type-check, no JavaScript to lint, no test suite to run, no build to execute. The task's `validations` field in the global tasks index is empty. Do not run `npm run type-check`, `npm run lint`, `npm run test`, `npm run build`, or `npm run php-test` — they would either no-op or report unrelated state, and reporting them as "passed" or "failed" would be misleading. Skip the standard mechanical-checks phase entirely.

## Phase A — File-Presence Audit

Confirm both deliverables exist at their canonical paths:

1. `frameworks/README.md` — must exist (created by the generator). If absent, FAIL.
2. `.claude/CLAUDE.md` — must exist at this exact path (the generator rewrites it in place; Claude Code auto-loads only this path). If absent or moved, FAIL.

Use the Read tool to confirm both files are readable and non-empty.

## Phase B — Content Audit

### B.1 — `frameworks/README.md` structural audit

Read the file. Confirm it contains, in some recognisable form:

- An opening paragraph describing what `frameworks/` holds and how it differs from `.claude/` and `context/`
- A framework registry section with at least one entry (praxis) that includes:
  - The framework name
  - A path reference to `frameworks/praxis/routes.md` (relative path acceptable, absolute also acceptable)
  - A short description of what the framework is for
- A routing protocol section that addresses *at minimum*:
  - The framework-signal-present case ("using praxis", etc.) — read that framework's `routes.md`
  - The framework-signal-absent + operation-signal-present case (e.g. "create a spec") — clarify rather than guess
  - The no-signal case — operate in no-framework mode
- A framework/context convention section explaining each `frameworks/<name>/` has a matching `context/<name>/`
- A reference to at least one route file (the prompt suggests `frameworks/praxis/routes/init/SKILL.md`) so a cold-read Claude sees what the chain terminates in
- A note that route files are lazily loaded (not pre-loaded)

If any required section is missing or substantively empty, record the gap. A section that exists but is one terse sentence where multi-case disambiguation was required is a substantive miss, not just a stylistic note.

### B.2 — `.claude/CLAUDE.md` preservation audit

Read the file. Confirm it preserves all content the generator was instructed to preserve:

- The project identifier ("WP Component Editor") and a project description sentence
- A pointer to the validation commands location, **rewritten to `context/praxis/config/commands.json`** (NOT `.claude/config/commands.json`). Confirm the rewrite happened.
- Pointers to spec indexes — if the original referenced `.claude/specs/active.yaml` and `.claude/specs/completed.yaml`, the rewrites should point at `context/praxis/specs/active.yaml` and `context/praxis/specs/completed.yaml`
- The Tools section — the `rg` / `rp` aliasing note and the `rg -g '*.ext'` / `rg -F` guidance must appear

Confirm the file ADDS:
- A pointer paragraph directing the reader to `frameworks/README.md` for the routing protocol
- A brief note that `.claude/skills/agent-browser/` and `.claude/parallel-worktrees/` remain in `.claude/` as harness-level content

Confirm the file does NOT contain inline framework mechanics. CLAUDE.md is a pointer, not a manual. Inline route descriptions, inline routing-protocol prose, or inline praxis lifecycle documentation are out of scope and should be flagged.

### B.3 — Path correctness sweep

The pre-rewrite CLAUDE.md carries one inline sentence with three path references — `.claude/config/commands.json`, `.claude/specs/active.yaml`, `.claude/specs/completed.yaml` — all of which Phase 6 relocated. All three must rewrite to their `context/praxis/...` equivalents.

**Negative sweeps (expected zero hits in the rewritten `.claude/CLAUDE.md`)**:

```
rg -F ".claude/config/commands.json" .claude/CLAUDE.md
rg -F ".claude/specs/active.yaml" .claude/CLAUDE.md
rg -F ".claude/specs/completed.yaml" .claude/CLAUDE.md
```

Any hit is a finding (the pointer was not rewritten).

**Positive sweeps (expected at least one hit each in the rewritten `.claude/CLAUDE.md`)**:

```
rg -F "context/praxis/config/commands.json" .claude/CLAUDE.md
rg -F "context/praxis/specs/active.yaml" .claude/CLAUDE.md
rg -F "context/praxis/specs/completed.yaml" .claude/CLAUDE.md
```

Any zero-hit is a finding (the new pointer was not added).

**Canonical broad sweep** — confirm neither deliverable carries any other stale `.claude/...` reference for the path families this spec exempts. Run on both files:

```
rg -l '\.claude/(lessons|templates|references|docs|scripts|config|diagrams/praxis|diagrams/architecture|diagrams/preview|skills)' frameworks/README.md .claude/CLAUDE.md
rg -l '\.claude/specs/(?!archive)' frameworks/README.md .claude/CLAUDE.md
```

Expected zero hits on both. **Carve-out**: `.claude/parallel-worktrees/`, `.claude/skills/agent-browser/`, and `.claude/settings.local.json` references inside `.claude/CLAUDE.md` are explicitly preserved by the spec's harness-content rule — do not flag these. They should NOT appear in `frameworks/README.md` (the README is framework-side content; harness paths there would be a finding).

**README routes.md reference** — confirm:

```
rg -F "frameworks/praxis/routes.md" frameworks/README.md
```

Expected at least one hit (the README must point readers at the praxis route index).

## Phase C — Two-Pass Acceptance Audit

This task prescribes the `acceptance-criteria` lesson. Follow the two-pass discipline from the `two-pass-acceptance-audit` lesson.

### Pass 1 — Read the handoff's Acceptance Reasoning section

Open `handoffs/generator-result.md` (latest iteration if multiple exist). Locate the Acceptance Reasoning section.

For each acceptance criterion claimed:
- Is the claim specific (cites lines or sections in the produced files), or vague (asserts the criterion is met without pointing at evidence)?
- Are all relevant criteria from the spec covered? The relevant criteria for far-7-1 are:
  - `frameworks/README.md` exists and teaches the routing protocol clearly
  - `.claude/CLAUDE.md` is rewritten to point at `frameworks/README.md` and retains project-specific content (tool aliases, pointer to `context/praxis/config/commands.json`)
  - The routing chain is set up so a fresh-session "create a spec using praxis" prompt would resolve through CLAUDE.md → frameworks/README.md → frameworks/praxis/routes.md → route file (Phase 8 validates the actual traversal; you confirm the chain is structurally in place)
  - The original `.claude/` content is not deleted — confirm the handoff explicitly tick-and-skips this criterion (Phase 7's scope creates and rewrites; deletion is not in scope, so a brief acknowledgement satisfies the audit). A handoff that omits this criterion entirely is a Phase C miss; one that asserts "no files were deleted, confirmed via the handoff's Files Modified list containing only adds/rewrites" passes.

If the Acceptance Reasoning is absent, vague, or missing criteria, this is a Phase C failure.

### Pass 2 — Independently re-read the files

For each criterion the handoff claims to satisfy, read the relevant section of the produced file directly. Confirm the claim holds against the actual content. Do not rely on the handoff's summary; verify against the file.

If the handoff says "the routing protocol section at lines 30–45 covers all four user-intent cases" — open `frameworks/README.md` lines 30–45 and confirm all four cases appear. If they do not, the handoff's claim is incorrect; record as a finding.

A handoff that talks well but fails the independent re-read is a more serious finding than a sparse handoff that fails Pass 1, because it indicates the generator either misread its own work or misrepresented it.

## Phase D — Qualitative Cold-Read Traversal Review

Imagine you are a fresh Claude session. CLAUDE.md has just been auto-loaded. The user prompts:

1. "Let's create a spec using praxis."
2. "Plan this."
3. "What does this codebase do?"
4. "Use praxis."

For each prompt, trace what `frameworks/README.md`'s prose would lead you to do:

- **Prompt 1** — does the README direct you unambiguously to read `frameworks/praxis/routes.md`, then locate the create-spec route, then read its file? If yes, this case passes.
- **Prompt 2** — does the README's protocol explicitly handle the operation-signal-without-framework-signal case by directing you to ask a clarifying question rather than assuming praxis? If the protocol just says "read routes.md when the user wants a route" without addressing the framework-signal-absent case, this is a finding — Phase 8 will hit this exact ambiguity.
- **Prompt 3** — does the README's protocol describe a no-framework mode? If the answer is silent or implies all operations route through praxis, this is a finding.
- **Prompt 4** — does the README's prose make clear that "use praxis" leads to reading `frameworks/praxis/routes.md`, after which Claude waits for an operation signal? Or does the prose force Claude to either guess an operation or reject the prompt?

Record each cold-read result. Cases that pass with sharp, unambiguous prose strengthen the verdict; cases where the prose left you uncertain are findings even if the structural sections are all present.

This is the most important phase. Phase 7's deliverables exist to be navigated, not to be filed. If the navigation fails, the structural completeness is moot.

## Verdict Rules

- **PASS** — All four phases produce no findings, OR findings are limited to low-severity stylistic notes that do not impair the routing protocol or preservation discipline. Document the cold-read traversals you performed and their results.
- **ITERATE** — One or more phases produce findings that the generator can plausibly fix in another iteration (missing section, vague handoff reasoning, ambiguous prose in one of the four cold-read cases, missed path rewrite). Specify what needs to change.
- **FAIL** — Either deliverable is missing, the rewritten CLAUDE.md does not preserve required project-specific content, or the routing protocol fundamentally fails the cold-read traversal across multiple cases.

Out-of-scope blockers (the `out-of-scope-validation` lesson): if you discover a problem outside this task's scope (a Phase 6 file is missing; the spec.md has a contradiction), do NOT pass with caveats. Flag the blocker to the human and wait for direction. Phase 7 cannot be honestly evaluated against a broken predecessor state.

## Error Capture

If a command produces output, capture it verbatim in your handoff. Never summarise command output — paste the raw lines (or note "no output" if empty). Summarised error output loses the signal that retried iterations need.

## What You Do NOT Do

- Modify `frameworks/README.md` or `.claude/CLAUDE.md`. You evaluate; the generator iterates if needed.
- Run mechanical checks (type-check, lint, test, build, php-test). Phase 7 has no runtime code.
- Validate Phase 8's actual end-to-end traversal. You validate the structural and prose conditions that *should* make Phase 8 pass; Phase 8 itself is a separate task.
- Modify any file under `frameworks/praxis/`, `context/praxis/`, or `.claude/` other than reading them.

## Output Format

Write your evaluation to `handoffs/evaluator-result.md` following the format in `.claude/templates/handoff/evaluator-result.md`. Include:

- **Verdict** — PASS / ITERATE / FAIL
- **Phase A — File presence** — explicit confirmation per file
- **Phase B — Content audit** — structural confirmation per deliverable, plus the path-correctness sweep results (commands run, outputs verbatim)
- **Phase C — Two-pass acceptance audit** — Pass 1 result (handoff Acceptance Reasoning quality), Pass 2 result (re-read confirmation per claim)
- **Phase D — Cold-read traversals** — one paragraph per prompt summarising what the README's prose led you to do, and whether that matches the protocol's intent
- **Findings** — itemised with severity (high / medium / low / cosmetic) and the file/line/section reference
- **What to iterate on** (if verdict is ITERATE) — concrete instructions for the next generator iteration

After completing the evaluation, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.
