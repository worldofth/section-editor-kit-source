# Init SKILL Coordinated Edits

The init SKILL edit is the largest single-file rewrite in this sweep, and the
edits are interdependent. Treat the changes named here as one atomic group —
applying some but not others leaves init in a structurally inconsistent state
where the file count claimed in Step 3 prose does not match the file count
verified in Step 4b's table, which in turn does not match the file count
reported in Step 5's success message.

Apply every edit in this file; verify the count arithmetic is consistent
across Step 3 / Step 4b / Step 5 before declaring the init SKILL done.

## Edit 1 — Lifecycle Role prose (line 10 area)

Current prose (line 10):

> The first is adoption: a project picks up the discovery framework for the
> first time and needs an empty-but-correct context tree — schema stubs,
> template placeholders, the 13-framework registry, and the seeded question
> corpus — so the workshop skills (`discovery`, `discovery-identity`,
> `discovery-positioning`, `discovery-audience`, `discovery-messaging`) have
> somewhere to read from and write to.

Rewrite: drop the four category-SKILL names from the parenthetical. The
workshop skill list becomes `discovery` and `discovery-framework`. The new
prose reads:

> The first is adoption: a project picks up the discovery framework for the
> first time and needs an empty-but-correct context tree — schema stubs,
> template placeholders, the 13-framework registry, and the seeded question
> corpus — so the workshop skills (`discovery` and `discovery-framework`)
> have somewhere to read from and write to.

## Edit 2 — Step 3 prose count (line 79 area)

Current prose (line 79 area):

> Step 3 has two parts. First, write the **nine** inline files with the
> exact content shown in the code block beneath each heading; each file
> lives at the stated path, relative to the project root.

Rewrite: change `nine` to `eight`. The new prose:

> Step 3 has two parts. First, write the **eight** inline files with the
> exact content shown in the code block beneath each heading; each file
> lives at the stated path, relative to the project root.

## Edit 3 — File-2-of-9 inline write, session-template prose (line 205)

The File 2 of 9 inline write produces the session.md template content
verbatim. Line 205 (inside the inline write, mirroring the session.md
template's line 20 hit) reads:

> When confidence in an answer is low, flag it here and carry the open
> question forward into the structured appendix's question-ledger reference.

Rewrite: delete the second clause. The new sentence:

> When confidence in an answer is low, flag it here.

The same edit is applied symmetrically in
`.context/discovery/templates/session.md` (see sweep-targets.md target #5).
Both surfaces must read identically because the init SKILL's File 2 inline
write IS the canonical source of the template's content; drift between them
breaks the byte-for-byte expectation the scaffold-then-edit contract relies on.

## Edit 4 — File-2-of-9 inline write, skipped-frameworks appendix block (line 228)

Inside File 2's inline session-template, lines 228 onward (approximately)
contain the `skipped-frameworks: []` field plus a four-line entry-shape
comment block:

> ```
> skipped-frameworks: []
> # Entry shape (only populated if the session spanned multiple frameworks in
> # a category and one or more were skipped):
> #   - framework-id: {id}
> #     reason: "Why the subject or facilitator chose to skip"
> ```

Rewrite: delete the entire five-line block. The structured appendix's other
fields (`questions-deployed`, `lenses-touched`, `session-retrospective-notes`,
`re-entry-markers`) remain in place.

The same edit is applied symmetrically in
`.context/discovery/templates/session.md` (see sweep-targets.md target #5).

## Edit 5 — File-5-of-9 inline write, whole block deletion (lines 372 onward)

The File 5 of 9 block consists of:

- H3 heading at line 372: `### File 5 of 9 — .context/discovery/templates/question-ledger.yaml`
- A one-paragraph introduction beneath it ("Question-ledger schema — tracks
  open questions that surfaced during sessions with low-confidence answers,
  plus their state transitions over time.")
- A fenced ```yaml code block containing the full template content (subject,
  total_open, schema comment, entries array).
- The `---` H-rule separator beneath the block.

Rewrite: delete the entire File 5 of 9 block — H3 heading, introductory
paragraph, fenced YAML block, and the `---` separator. The File 4 of 9 block
above it (brand-foundation.md) ends with its own `---` separator; that
separator survives and becomes the separator between File 4 and what is now
the renumbered File 5 (the former File 6, questions-index.yaml).

## Edit 6 — File 6/7/8/9 heading renumbering

Currently the headings read:

- `### File 6 of 9 — .context/discovery/templates/questions-index.yaml`
- `### File 7 of 9 — .context/discovery/templates/question-detail.md`
- `### File 8 of 9 — .context/discovery/templates/framework-detail.md`
- `### File 9 of 9 — .context/discovery/config/preferences.yaml`

After File 5's deletion, renumber:

- `### File 5 of 8 — .context/discovery/templates/questions-index.yaml`
- `### File 6 of 8 — .context/discovery/templates/question-detail.md`
- `### File 7 of 8 — .context/discovery/templates/framework-detail.md`
- `### File 8 of 8 — .context/discovery/config/preferences.yaml`

And update File 1, 2, 3, 4's headings from `of 9` to `of 8`:

- `### File 1 of 8 — .context/discovery/frameworks/index.yaml`
- `### File 2 of 8 — .context/discovery/templates/session.md`
- `### File 3 of 8 — .context/discovery/templates/category-synthesis.md`
- `### File 4 of 8 — .context/discovery/templates/brand-foundation.md`

All eight headings should consistently end with `of 8`.

## Edit 7 — File-9-of-8 inline write, preferences-block deletion (line 559 area)

After Edit 6's renumbering, the file at line ~559 is now File 8 of 8
(preferences.yaml). Inside its inline write, the four-comment-line block:

> ```
> # auto-open-question-ledger-on-session-start
> #   Whether the category skills should surface the subject's question
> #   ledger at the start of a session so the facilitator can carry open
> #   questions forward. Boolean.
> #   Default when unset: false
> ```

…must be deleted as a block. The three preference blocks above it
(`facilitator-tone`, `question-weight-bump-increment`,
`prompt-for-session-notes-at-close`) remain unchanged.

The same edit is applied symmetrically in
`.context/discovery/config/preferences.yaml` (see sweep-targets.md target #6).

## Edit 8 — Step 4b verification table row 5 deletion (line 638)

The Step 4b verification table currently has 11 rows. Row 5 reads:

> | 5 | `.context/discovery/templates/question-ledger.yaml` | yes — contains schema comment block and `entries: []` |

Rewrite: delete row 5 entirely. The table now has 10 rows. Renumber the
remaining rows so the row-number column reads 1, 2, 3, 4, 5, 6, 7, 8, 9, 10
top-to-bottom (rows 6-11 become rows 5-10).

## Edit 9 — Step 4c parse-check prose (line 648)

Current prose (line 648):

> Parse each YAML file (`frameworks/index.yaml`,
> `templates/question-ledger.yaml`, `templates/questions-index.yaml`,
> `config/preferences.yaml`, and the 13 copied-in
> `questions/{framework-id}/index.yaml` files) as YAML.

Rewrite: drop `templates/question-ledger.yaml` from the list. The new prose:

> Parse each YAML file (`frameworks/index.yaml`,
> `templates/questions-index.yaml`, `config/preferences.yaml`, and the 13
> copied-in `questions/{framework-id}/index.yaml` files) as YAML.

## Edit 10 — Step 5 success report — inline scaffold list (line 675 area)

The Step 5 success report's code block lists the inline scaffolds. Current
text includes:

> Created 6 directories and wrote 9 scaffold files inline plus copied
> 13 framework-definition files and 13 framework question corpora from
> .frameworks/discovery/templates/.
>
>   Inline scaffolds: frameworks/index.yaml, templates/session.md,
>                     templates/category-synthesis.md,
>                     templates/brand-foundation.md,
>                     templates/question-ledger.yaml,
>                     templates/questions-index.yaml,
>                     templates/question-detail.md,
>                     templates/framework-detail.md,
>                     config/preferences.yaml

Rewrites:

- Change `wrote 9 scaffold files inline` to `wrote 8 scaffold files inline`.
- Drop the `templates/question-ledger.yaml,` line from the inline-scaffolds
  list. The list now reads:
  - `frameworks/index.yaml, templates/session.md, templates/category-synthesis.md, templates/brand-foundation.md, templates/questions-index.yaml, templates/question-detail.md, templates/framework-detail.md, config/preferences.yaml`.

## Edit 11 — Step 5 success report — category-SKILL name drops (lines 685-686)

Current text:

> Next step: no further setup is required — the four category skills
> (discovery-identity, discovery-positioning, discovery-audience,
> discovery-messaging) can load the registry, load any framework's
> question corpus, and run a session.

Rewrite: drop the four category-SKILL names and the "four category skills"
framing. Replace with the orchestrator and unified discovery-framework SKILL.
The new prose:

> Next step: no further setup is required — the discovery orchestrator
> (`discovery`) can load the registry and dispatch the unified
> `discovery-framework` SKILL to run a session against any framework in the
> registry.

## Atomic-group verification at completion

Before declaring the init SKILL done, run the consistency checks:

1. Read Step 3 prose: count says `eight` (Edit 2).
2. Read every File-N-of-M heading: every heading ends with `of 8` (Edit 6).
3. Read Step 4b verification table: the table has 10 rows, none mention
   `question-ledger.yaml` (Edit 8).
4. Read Step 4c parse-check prose: list contains three named YAML files
   plus the 13 framework-id index files, no question-ledger (Edit 9).
5. Read Step 5 success report: code-block list has 8 inline scaffolds, no
   question-ledger; the surrounding prose says `wrote 8 scaffold files`
   (Edit 10).
6. Read Step 5 final paragraph: workshop skills named are `discovery` and
   `discovery-framework`; no category-SKILL names appear (Edit 11).

Drift between any of these six checks indicates an incomplete edit. Fix and
re-verify before declaring the file done.

## Out-of-scope inside init

The four category-SKILL names appear in init at line 685 ("discovery-identity,
discovery-positioning, discovery-audience, discovery-messaging"). Edit 11
removes them. The Lifecycle Role prose at line 10 also names them — Edit 1
removes them there. **No other category-SKILL references inside init are in
scope for this task.** If a grep for any of the four names finds a hit
outside the lines named by Edit 1 and Edit 11, surface as a confounder per
out-of-scope.md's framing or surface as a real miss for in-scope remediation —
diagnose before declaring done.
