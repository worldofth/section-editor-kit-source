# Runbook Result Handoff Format

The record of a main-thread `type: human` runbook step in the gate-only runbook variant (`base/human-gate-pipeline.yaml` rule (i)): the maker works through a handbook chapter's lettered blocks, and the orchestrator writes this file from the transcript, one per iteration, at `handoffs/runbook-result-<n>.md`. Write it with the Write tool, never through a heredoc or a Python string literal (`shared/shell-hazards.md` hazard 11).

Its readers are the dispatched read-only verifier, the documentation step (`documentation/standard.md` Step 3f applies its corrections and deviations to the chapter), later tasks that quote its lines as preconditions, and the phase review. Every section below is shaped so that each of them can grep it instead of re-reading prose.

## Header lines

The file opens with bare `key: value` lines, one fact per line, before any heading: no YAML `---` delimiters, no bullets, no bold. `rg -n '^<key>:' handoffs/runbook-result-<n>.md` then finds each one, and a verifier's Phase 1 table, a review's record table and a later task's precondition check are mechanical.

- **Always present:** `decision: <done|deviated|blocked|abort>` first, `blocks_done: <chapter and block letters>`, `chapter_departures: <n>` (the `D{n}` count), `chapter_corrections: <n>` (the correction-line count), and `routing: <the matched decision's next>` last (`verify`, or `stop` on `blocked`). This `routing:` line is the gate result's routing under rule (c); the verifier's own second line is the bare `next_step: …` with no `routing:` prefix.
- **`decision:` is derived from the record, not from the maker's closing word.** Write `deviated` when the run has any `D{n}` (`chapter_departures` above 0), and `done` only when every block ran as written with no `D{n}`; a chapter correction alone (label or menu-path drift, § Chapter corrections) keeps it `done`. `blocked` and `abort` are the maker's to call. Record the maker's closing reply verbatim on its own header line, `maker_reply: "<words>"`, directly after `decision:`, so a closing "done" never overrides the classification. Origin: go-live gl-8.5-3 (`runbook-result-1.md:1` `decision: done` with six `D{n}`; the orchestrator had said `deviated` was accurate and recorded the maker's "done"; `runbook/prompt.md:71` defines `done` as "as written"); phase-8.5-review L3 and Section 3 Rec 2.
- **Task-specific:** one line per item a block's Record names (a chosen value, a date, a label the live UI showed), each Pass block's exit (`g_pass_exit: 0`), and every value a later task will read as a precondition.
- **Cumulative across iterations.** Iteration `<n>` restates every header line, carrying earlier values forward and updating the ones this iteration changed, so the newest file alone is the full record.
- **No secret values.** Never record a token, key, password or the maker's personal address. Record that it is set, and where: `purge_secret_and_variable: NETLIFY_PURGE_TOKEN secret and NETLIFY_SITE_ID variable present in <owner>/<repo>`. The file is shape-swept before it is registered or committed, with self-match-proof patterns (`evaluator/prompt.md` § Secret checks).

Example (go-live gl-6-5, shortened):

```
decision: deviated
maker_reply: "<the maker's closing words, verbatim>"
blocks_done: accounts G, H, I; site-deploys F; G and I Pass
form_notification: email to support@sectioneditorkit.com
pat_expiry: 2027-11-18; options offered: No expiration, 90 days, Custom (date picker)
posthog_key_set: marketing Production only; docs Production only
g_pass_exit: 1 (chapter block as written); 0 (quote-tolerant variant run beside it, D1)
i_pass_exit: 0
chapter_departures: 1
chapter_corrections: 9
routing: verify
```

## Body

After the header, a `# <task-id> runbook result, iteration <n>` heading and a short paragraph naming who did what: the maker's web steps, and the read-only checks the orchestrator ran after the maker's go. Then:

- `## Preflight`: the iteration number taken from `handoffs/index.yaml` (highest existing plus one), each precondition line quoted from an earlier record with its `file:line`, and the open notes presented to the maker.
- One `## <chapter> Block <X>` section per block: the maker's answers quoted, and each Pass and Record output quoted verbatim in a fenced block.

## Chapter corrections

One line per place where the chapter's text differs from what the maker met, in this form:

```
- <chapter> Block <X> step <n>: chapter says "…"; live UI shows "…"
```

Name the chapter file on every line, even when it is not the task's main chapter: the documentation step's edit boundary is the set of chapters these lines name (Step 3f). A label or menu-path difference alone is a correction, not a departure, and the decision stays `done`. Write `None.` when there are none. The line count equals `chapter_corrections`.

## Deviations

Exactly `None.` or a list of `D{n}` items, each with the two flags the documentation step records (the same shape as `handoff/generator-result.md` § Deviations):

```
- D1: <what departed from the chapter, the maker's reason, and the evidence>
  - pre_approved: true   (the runbook's `deviated` decision sanctions a maker-stated departure)
  - budget_counted: false
```

A maker-accepted departure from a chapter Pass threshold is a `D{n}` that states the maker's reason; the verifier reads it as `pass` and the documentation step writes it into the chapter (rule (i)). The item count equals `chapter_departures`.

**Every unread Record item the chapter still requires is a `D{n}`, the first time.** Before writing the file, walk each run block's `**Record:**` list and match each item to a header line or a quoted output. An item that was not read (a deploy log line not opened, "whether a pushed branch alone built" not checked, a reading declined) gets its own `D{n}` with the maker's reason, in this iteration, not after the verifier asks. Rule (i)'s "Skipped readings" applies to any Record item, not only to usage meters. An item the chapter's current text does not require for this run is not unread and needs no `D{n}`: for example, `operations/site-deploys.md` asks for a **Usage & billing** reading only once around the middle of each month, and before a deploy only when the last recorded reading was at or over 50% of either meter, so a deploy below that line records no reading and no departure. Quote the chapter sentence that makes an item conditional when you leave it out. Origin: go-live phase-8-review Section 3 Rec 5 (gl-8-3b `verify-result-1.md`: one counted iterate for an unread deploy log line; its "whether a pushed branch alone built" item was left unstated too), reconciled with the maker's usage-cadence decision at the gl-8-review gate (2026-11-20).

## Carry-forwards

One line per fact a later owner needs, each beginning `For <task-id>:` (a not-yet-run task or a phase review), so `rg -n '^For ' handoffs/runbook-result-<n>.md` lists them all. The documentation step turns each into a `COORDINATION-NOTE (open):` token (`documentation/standard.md` Step 3d). Address a chapter fix to the next task that edits that chapter, never to a later documentation step with a fixed boundary.

Origin: go-live phase-6-review Section 3 Rec 1. gl-2-1 and gl-6-1 to gl-6-5 each invented this shape per task, and it worked: the greppable header lines made the verifier's Phase 1 tables, the review's record table and gl-6-5's hard stops on gl-6-3's and gl-6-4's records mechanical (phase-6-review § Effective Patterns).
