## What was implemented

Three surgical bookkeeping edits closing out the `docs-voice-remediation` spec, whose full-spec
review (`dvr-review-full`) already returned APPROVE and whose closure the human approved. No product
code, spec content, task folder, or progress data was touched — only the two index files and one
cross-spec reference inside a sibling spec's `spec.md`.

1. Removed the `docs-voice-remediation` entry from `active.yaml`, leaving `rest-security-hardening`
   and `in-plugin-docs` as the only active specs.
2. Appended a new completed entry for `docs-voice-remediation` to `completed.yaml`, at the end of the
   file (mirroring the `docs-site` entry immediately above it: `name`, `path`, `status: completed`,
   `completed:` date, folded `summary: >-`). The path stays at
   `.context/praxis/specs/docs-voice-remediation` (not moved to `archive/`), per the recent-completion
   convention observed in `docs-site`, `starterkit-themes`, and the `frontend-*` entries. The summary
   is a condensed, past-tense paragraph drawn from `spec.md`'s Problem Statement and Implementation
   Phases: the 472-em-dash trust-signal repair (427 authored + 45 generated), the two terminology
   leaks (content type -> post type; retired `component` prose incl. the index meta description), the
   Phase 1 root-cause closure (persisted `voice-rulebook.md` + prevention wiring into
   `product-docs-content.md`, `skill-implementation.md`, and the markdown evaluator), the Phase 2
   generator-source fix, the Phase 3 31-page content sweep, the Phase 4 vitest detection gate, the
   APPROVE full-spec-review outcome, and that the spec unblocks `in-plugin-docs` phases 2-5.
3. Renamed all six occurrences of the stale working-title token `docs-voice-rewrite` to
   `docs-voice-remediation` inside `.context/praxis/specs/in-plugin-docs/spec.md` — the phase-table
   dependency cells for phases 2-5 (four occurrences) plus the "run that first" cross-spec dependency
   sentence and the slug-provisionality note (one occurrence each). This discharges Acceptance
   Criterion 6 ("the `in-plugin-docs` dependency reference resolves to this spec's name"). Five
   remaining descriptive two-word phrases ("docs-voice rewrite", not the hyphenated token) at lines
   27, 40, 50, 51, and 133 of `in-plugin-docs/spec.md` were deliberately left untouched — they are
   prose describing the rewrite event, not the cross-spec reference token, and the task scope was the
   exact token only.

## Files changed

- `/data/projects/wp-component-editor/.context/praxis/specs/active.yaml` — removed the entire
  `- name: docs-voice-remediation` block (25 lines: name, path, status, folded summary) plus its
  leading blank-line separator, leaving `rest-security-hardening` and `in-plugin-docs` intact and the
  file ending in a single trailing blank line, matching the original inter-entry separator pattern.
- `/data/projects/wp-component-editor/.context/praxis/specs/completed.yaml` — appended a 25-line
  entry (`name: docs-voice-remediation`, `path: .context/praxis/specs/docs-voice-remediation`,
  `status: completed`, `completed: 2026-09-18`, folded `summary: >-`) immediately after the `docs-site`
  entry at the end of the file. No existing entries were reordered or reformatted.
- `/data/projects/wp-component-editor/.context/praxis/specs/in-plugin-docs/spec.md` — renamed six
  occurrences of `docs-voice-rewrite` to `docs-voice-remediation` at lines 26, 71, 76, 77, 78, 79 (line
  numbers post-edit; content otherwise byte-identical). No other text in the file was touched.

## Deviations

No deviations. The Edit 3 in-plugin-docs rename is a planned deliverable per the task prompt, not a
deviation. All three edits went as specified.

One clarification against the prompt's predicted acceptance-check output: the prompt's Acceptance
Reasoning template predicted `rg -n 'docs-voice-remediation' .context/praxis/specs/active.yaml` would
return no hit after Edit 1. It in fact returns one hit — but that hit is pre-existing text inside the
`in-plugin-docs` entry's own summary (line 40: "...depend on the docs-voice-remediation spec landing
first..."), which was already present in `active.yaml` before this task started and already correctly
named the spec by its real name (unlike the stale `docs-voice-rewrite` token this task fixed in
`in-plugin-docs/spec.md`). This is not a residual `docs-voice-remediation` spec *entry* — the
`^  - name:` grep below confirms only two entries remain — so no further edit was warranted. Flagging
this explicitly so the evaluator does not read the raw grep count as a failure signal.

## Acceptance reasoning

- **active.yaml no longer contains a docs-voice-remediation entry.**
  `rg -n '^  - name:' .context/praxis/specs/active.yaml` returns exactly:
  ```
  6:  - name: rest-security-hardening
  20:  - name: in-plugin-docs
  ```
  Two entries, matching the pre-task set minus `docs-voice-remediation`. (See the Deviations note
  above regarding the one non-entry prose hit for the bare string `docs-voice-remediation`.)

- **completed.yaml gained a well-formed docs-voice-remediation entry.**
  `rg -n -A2 '^- name: docs-voice-remediation' .context/praxis/specs/completed.yaml` returns:
  ```
  1507:- name: docs-voice-remediation
  1508-  path: .context/praxis/specs/docs-voice-remediation
  1509-  status: completed
  ```
  followed by `completed: 2026-09-18` and the folded `summary: >-` block, matching the shape of the
  `docs-site` entry immediately preceding it.

- **The added summary is em-dash-free.**
  `awk '/^- name: docs-voice-remediation$/,0' .context/praxis/specs/completed.yaml | rg -c -- '—'`
  returns no output and exit code 1 (zero matches) — confirmed after authoring, per the em-dash
  discipline that is this spec's whole point.

- **The in-plugin-docs reference now resolves.**
  `rg -c 'docs-voice-rewrite' .context/praxis/specs/in-plugin-docs/` returns no output / exit 1 (zero
  occurrences remain — confirmed via `rg -c` returning nothing for the whole folder, matching the
  before-edit six-occurrence enumeration minus six renames). `rg -n 'docs-voice-remediation'
  .context/praxis/specs/in-plugin-docs/spec.md` shows the six renamed sites at lines 26, 71, 76, 77,
  78, 79 (quoted in full in the Files changed section above), which now resolve to the real
  `completed.yaml` entry created in Edit 2.

Final sanity check: `git status --short` shows exactly three modified files
(`active.yaml`, `completed.yaml`, `in-plugin-docs/spec.md`), and `git diff --stat` reports
25 deletions / 25 insertions / 6 changed-line-pairs respectively — a clean, symmetric move with no
stray edits.

## Lessons applied

The task prescribed no lessons. One load-bearing universal was applied without being explicitly
named: the **static-context-declined discipline** for canonical project files (per the task prompt's
own framing) — `active.yaml`, `completed.yaml`, and `in-plugin-docs/spec.md` were all read live with
the Read tool immediately before editing, rather than trusting any excerpt or prior-session memory of
their contents, since these are hand-maintained indices that could have drifted since the spec was
authored. The **enumerate-then-reconcile-for-completeness-contracts** lesson's spirit also applied to
Edit 3: rather than trusting the prompt's claimed "six occurrences," `rg -n 'docs-voice-rewrite'
.context/praxis/specs/in-plugin-docs/` was re-run at runtime to independently enumerate the actual
occurrence set before editing, and the same grep was re-run after editing to confirm zero residue.
