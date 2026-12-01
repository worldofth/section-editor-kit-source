# Review-Fix Result — ar-3-review (Phase 3: sectionPath / PreviewFailure contract hygiene)

## Scope executed

Applied EXACTLY the human-decision scope from `handoffs/human-decision-result-1.md`:

- **Decision 1 (Code Findings): APPROVE — no code remediation.** No `src/` file, no PHP file, no
  `ar-3-1` deliverable was touched. The single Low (L1, fixture `input.sectionPath?` typed structurally)
  was accepted as-is; no edit.
- **Decision 2 (Lessons): no recommendations — nothing to apply.** No `lessons/` change.
- **Decision 3 (Template Catalogue): APPROVE ALL — T1 + T2 applied inline.** Both template edits made,
  matching each template's existing voice, plus the corresponding `composition-diagram.md` sync entries
  per the base template's "Update composition-diagram.md" requirement (following the ar-1-review (T1)
  precedent of appending a dated Template Reference changelog bullet for a same-template directive add).

## Findings addressed

| ID | Source | Disposition | Status |
|----|--------|-------------|--------|
| Code C/H/M | review §1 | None existed | n/a — APPROVE, no remediation |
| L1 | review §1 Low | Accepted as-is per Decision 1 | No action (informational) |
| Lessons | review §2 | No recommendations | No action |
| T1 | review §3 Rec 1 | Applied | Done |
| T2 | review §3 Rec 2 | Applied | Done |

## Template changes applied

**T1 — `templates/generator/refactor.md`** (+10 lines)
- Added a new **Interface-Extension Pre-Sweep** subsection immediately after **Deletion List as
  Authorisation Contract**, framed as the extension-case twin of that sweep. It directs: when a refactor
  *extends* a shared interface (adds a required field that object literals construct), run
  `rg -l "<InterfaceName>" src/` before the first edit to enumerate every consumer — production AND test
  fixtures — so the type-check fixup set is known up front rather than discovered one TS error at a time.
  Generalises the existing deletion-list-as-authorisation-contract discipline to the extension direction
  (deletion sweep: no consumer still references a removed symbol; extension sweep: every consumer
  satisfies an added requirement). Cites the ar-3-1 `PreviewFailure` TS2739 friction as the worked
  example; priority/value framed as efficiency (one fewer type-check → fix → re-run cycle), not
  correctness — matching the review's stated rationale.

**T2 — `templates/evaluator/prompt.md`** (+2 lines)
- Added a one-line exit-code-capture note to the **Error Capture** subsection (Phase 1): redirect the
  command's output to a logfile and read `$?` directly off the command
  (`npm run type-check > /tmp/type-check.log 2>&1; echo "exit=$?"`, then Read the logfile) rather than
  piping to `tail` and reading `PIPESTATUS` — a `cmd | tail -30` chain reports `tail`'s exit code and
  `${PIPESTATUS[0]}` reads back empty in this shell, costing a re-run. Placed in the canonical home for
  exit-code capture (the section that already prescribes "check name, command, exit code, full output").

**Composition-diagram sync** (`templates/composition-diagram.md`, +3/-1)
- Appended a dated "As of the ar-3-review update (… T2)" changelog bullet to the `evaluator/prompt.md`
  Template Reference entry (mirroring the existing ar-1-review (T1) bullet's voice).
- Extended the `generator/refactor.md` catalogue subsection's "What it contains" line with a dated
  "As of the ar-3-review update (… T1)" note describing the new Interface-Extension Pre-Sweep subsection,
  keeping the subsection's descriptive voice.

No template was added or removed, so no catalogue subsection was added/removed and no Template Reference
entry was created or deleted — only the existing entries were updated in place.

## Validation outcome

These are markdown/prompt-only edits (template files + the diagram catalogue); no runtime surface was
touched. Per the base review-fix template, lesson/template changes are applied inline regardless of the
code-fix path and are metadata edits. The code-validation gates (`type-check`, `lint`, `test`, `build`,
`php-test`) cover the `src/`/PHP surface, which this change does not touch — they were not re-run because
nothing in their scope changed (Decision 1 was APPROVE with no code remediation).

`git diff --stat` confirms the template diff is confined to exactly the three intended files:
`composition-diagram.md` (+3/-1), `evaluator/prompt.md` (+2), `generator/refactor.md` (+10). No `src/`,
PHP, fixture, or `lessons/` file appears in the diff. No `git commit` was run (the orchestrator commits
after the documentation step).

## Recommendation

A re-review is not warranted for the code surface (Decision 1 was a clean APPROVE; nothing changed). The
two template edits and their two diagram sync entries are the entirety of the remediation and match the
recorded scope and each template's voice. The orchestrator should advance to the documentation step,
which records the Phase 3 review pass and the applied T1/T2 template edits, then commit.
