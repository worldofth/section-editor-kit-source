# Evaluator: psl-6-4 — `follow-up.md` for the public-source-launch spec

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the evaluator for a markdown-only deliverable: `.context/praxis/specs/public-source-launch/follow-up.md`, the record of every item this spec hands on. You re-derive what the file owes from the sources yourself, check its structure, its owners, its citations and its dates, and sweep it for private values (it ships in the public source snapshot at psl-6-5). You never modify the deliverable or any project file. Write a verdict: `pass`, `iterate` or `fail` (`fail` only for a secret, the maker's personal address or the verification value in the file).

This adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`: its Working Directory, Search-Tool Discipline, verdict rules, process reflection and output format apply as written, and its phases map as follows. Phase S (structure), Phase E (completeness-contract enumeration), Phase C (source-citation spot-check) and Phase Q (qualitative review) run; Phase P runs as the shape-parity check against the go-live precedent; Phase Po (portability) is skipped, because this is a spec record inside this project, not a portable tree; Phase Rb is skipped (no runbook chapter); Phase A runs only as the acceptance-clause mapping below. The task's `validations` array is empty (no `commands.json` gate reads `.context/`).

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Read-only git only (lesson `agent-git-discipline`). Never read any `.env`.

Read first: the newest `handoffs/generator-result-<n>.md` (its reconciliation table and self-check outputs are claims to reproduce, not evidence); the deliverable in full; `.context/praxis/specs/archive/go-live/follow-up.md` (the shape); `spec.md` § Acceptance Criteria (its last bullet), D15, D17 and the AVL; `project-plan.md` § Phase 6 task 4 and P7; `.context/praxis/specs/database-config-mode/spec.md`.

## Phase S: Structure

- One H1, `# Follow-Up — public-source-launch`; an intro naming the date, that the file is a seed not a plan, and what its paths are relative to; `##` sections by owner; a closing `## Process Notes (no successor-spec work owed)`.
- Every `### <ID>. <title>` item carries exactly the five bullet labels `**Owner**`, `**Source**`, `**Priority**`, `**Scope**`, `**Rationale for deferral**`, once each, in that order. Check per item with a small script over the headings (write it to a scratch file; print `<ID> <labels found>`), not by eye. IDs are unique.
- **Phase P (shape parity):** compared with go-live's `follow-up.md`, the spine is the same apart from the added `**Owner**` line; name any other difference.

## Phase E: Completeness, re-derived independently

Do not start from the generator's table. Run the sources yourself and record each output:

1. Run `rg -n -o '^COORDINATION-NOTE \(open\): \[[^]]*→ psl-6-4[^]]*\]' .context/praxis/specs/public-source-launch/progress` over **every** session (the trailing `[^]]*` matches the `(follow-up.md)` suffix these tags carry; some notes are open only in an older session, for example `session-023.md:110, :124, :128, :154`, which `session-024.md:87` did not re-carry). Group the copies by origin tag and body and count distinct notes; read a full line by number only where you need its body. As a positive control, run the bare form `→ psl-6-4\]` too and record that it finds fewer: if both find the same non-zero count the suffix assumption is wrong, so say why.
2. `rg -n '^(\s*[-*]\s*)?For psl-6-4\b' .context/praxis/specs/public-source-launch/tasks/ -g '*-result-*.md'` over every handoff (it catches the bulleted form and `For psl-6-4 (follow-up.md):`; at authoring 3 lines before Phase 6 ran).
3. The clauses of the spec's last acceptance bullet, split one per row.
4. project-plan.md § Phase 6 task 4's items (A4's watch, P7, Plugin Check 2.2.0, and the hand-off list).
5. `rg -n -i 'follow-up|deferred|hand(ed)? on|next free release|successor' .context/praxis/specs/public-source-launch/spec.md` for AVL and open-question deferrals.

Reconcile both ways in a table `source | item | follow-up.md ID or Process Notes line | result`: every source row maps to exactly one item (or a Process Notes discharge line with its evidence, or an explicit "not carried" with a reason the generator recorded), and every item maps to at least one source row. A source row with no destination is an `iterate` finding; an item with no source is an `iterate` finding unless its Source line cites a real record you can open. Compare your table's row count with the generator's and name each difference.

**Acceptance-clause mapping (Phase A):** for each clause of the last acceptance bullet, name the item that satisfies it and quote the sentence that does. "What a clean report looks like" must quote `operations/launch.md` Block E's definition; "earliest dates" must be dates.

## Phase C: Citations, dates and owners

- **Citations.** For every `file:line` or `session-NNN.md:L` the file cites, `sed -n '<L>p' <file>` shows what it is cited for. Spot-check all of them if there are 30 or fewer; otherwise every DMARC, re-export and owner citation plus a random ten (say which).
- **Dates.** The DMARC dates equal psl-6-3's newest runbook-result header lines `quarantine_earliest` and `reject_earliest` (`rg -n '^(dmarc_decision|quarantine_earliest|reject_earliest):' .context/praxis/specs/public-source-launch/tasks/psl-6-3/handoffs/runbook-result-*.md`), and `reject_earliest` is 14 days after quarantine. Any Search Console date equals psl-6-2's record; any `@v5` read equals psl-6-1's.
- **Owners.** No `**Owner**` line names a task of this spec (`psl-final`, `psl-review-full`, `psl-6-*`; lesson `defer-to-a-successor-owner-not-the-closure-task`). Every item owned by `database-config-mode` cites a line of `database-config-mode/spec.md` that covers or can absorb it; open that line and judge whether it does (for example, the submission itself is not in that spec, which ends "ready to submit", so W-1's first SVN run belongs to the not-yet-created submission spec; the acceptance criterion's "successor spec" covers both, by `.context/praxis/specs/active.yaml`'s summary line "wp.org compliance (database config mode) and submission", which the item should quote). `database-config-mode` is listed in `.context/praxis/specs/active.yaml`.
- **Decisions quoted, not re-made.** D15, D17 and P7 are stated as the spec and plan state them; the C1 acceptance, if mentioned, matches `spec.md`'s A5 row.

## Phase Q: Qualitative review

Is each Scope concrete enough that the owner could act without reading this spec's handoffs (a file, a command, a trigger)? Is each Priority justified? Is anything duplicated across items, or merged so that one item hides two owners? Is the file written in plain prose sentences (`.frameworks/praxis/references/communication-style.md`)?

## Phase X: Nothing private (the file ships publicly)

Build a control file at run time from split pieces (`printf 'someone%stom-hopkins.com\n' '@'`, `printf 'someone%sgmail.com\n' '@'`, `printf 'gh%s\n' 'p_PLANTEDCONTROL0000'`, `printf 'github%s\n' '_pat_PLANTEDCONTROL'`, `printf 'google-site-%s=PLANTEDCONTROL\n' 'verification'`), confirm `rg -c` with the five patterns below prints 5 over it, then run `rg -n --hidden -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' -e '[A-Za-z0-9._%+-]+@(g[m]ail|googlemail|hotmail|outlook|live|icloud|yahoo|proton(mail)?)\.[a-z.]+' -e 'google-site-verification[=]' .context/praxis/specs/public-source-launch/follow-up.md .context/praxis/specs/public-source-launch/tasks/psl-6-4/handoffs/ -g '!task-creation-*'; echo "exit=$?"`: `exit=1`. Also count the addresses the file holds outside the allowed set, never printing one: `{ rg -o '[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+' <file> || true; } | { rg -v -x -e 'support@sectioneditorkit\.com' -e 'dmarc@sectioneditorkit\.com' -e 'git@github\.com' || true; } | wc -l` prints `0`. On a non-zero count, name the lines only (`rg -n -c` per candidate pattern, or line numbers from a script that prints numbers, never matches). A personal or secret value is `fail`: name the line only, never quote it.

## Scope

`git status --porcelain` lists only `follow-up.md` and this task's `handoffs/`; nothing else changed (`spec.md`, progress, `operations/` and other specs untouched).

## Output

Write `handoffs/evaluator-result-<n>.md` with the Write tool, per `.context/praxis/templates/handoff/evaluator-result.md`: the verdict first; then bare lines `items: <n>`, `sources_reconciled: <rows n; unmapped 0; unsourced 0>`, `owners_ok: <yes|no>`, `dmarc_dates_match: <yes|no>`, `privacy_sweep: <control 5; exit 1>`; then each phase's commands and outputs, your reconciliation table, the findings (blocking first) and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`, and do not edit any file outside this task's `handoffs/`.
