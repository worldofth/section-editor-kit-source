## What was implemented

This task closes out `live-preview-lifecycle`'s spec-completion admin step: moving the spec's
entry from the active specs index to the completed specs index, following `lpl-review-full`'s
APPROVE verdict recorded in `reviews/full-spec-review.md`. Two YAML edits only — no source code
changes.

**Edit 1 (`.context/praxis/specs/active.yaml`)**: Removed the entire `live-preview-lifecycle`
entry (name, path, status, created, and its block-scalar summary) from the `specs:` list. The
sibling `marketing-framework` entry, the file's header comments, and the `specs:` key are
byte-untouched — confirmed via `git diff --stat` (active.yaml shows only deletions, no
modification to surrounding lines) and a post-edit YAML parse showing `marketing-framework` as
the sole remaining entry.

**Edit 2 (`.context/praxis/specs/completed.yaml`)**: Appended a new entry at the end of the file,
following `sek-brand-application`'s field set and ordering exactly (`name`, `path`, `status:
completed`, `completed: <date>`, `summary: >-` block scalar). Fields:
- `name: live-preview-lifecycle`
- `path: .context/praxis/specs/live-preview-lifecycle` — left unchanged; the spec folder was not
  moved or archived, matching the in-place-path precedent set by `sek-brand-application`,
  `audit-remediation`, and `boundary-safety-hardening`.
- `status: completed`
- `completed: 2026-07-20` (today's date at execution time, per the `date -u` check run before
  editing).
- `summary: >-` — a substantive multi-phase retrospective, synthesised from a runtime read of
  `spec.md`, `project-plan.md`, `reviews/full-spec-review.md`, and `progress/index.yaml` (not
  restated from the active.yaml scoping blurb).

The summary covers, in order: the spec's shape (free-tier flag flip + inverted anchor contract +
public theme-JS lifecycle); each of the five phases' concrete outcomes including the two
spec-authored lessons (`protected-seam-for-untestable-global-helper`,
`content-equality-dirty-tracking-neuters-force-refresh`) and the single budget-counted deviation
(the `usePreview.ts` id-keyed dirty-tracking amendment); the two Deferred Follow-ups verbatim in
their recorded dispositions (the `__global_wrapper__` editor-unmount crash REMAINS OPEN;
the A8 `renderFragments` → `{"fragments":[]}` degradation ACCEPTED as Outcome B); the nine-row AVL
terminal state (A2 and A8 Refined, the rest Confirmed) with the A6 human-context note on
jQuery-absence being this project's expected norm; and the full-spec review's closure verdict
(direct APPROVE, no Critical/High/Medium/Low findings, full gate set green at HEAD).

I deliberately used plain hyphens rather than em-dashes inside the new completed.yaml block
scalar (see Deviations) after a first Edit attempt against an em-dash-bearing `old_string` failed
to match; the final content is otherwise unconstrained by that choice.

## Files changed

- `/data/projects/wp-component-editor/.context/praxis/specs/active.yaml` — Removed the
  `live-preview-lifecycle` entry from the `specs:` list; `marketing-framework` entry and file
  header untouched.
- `/data/projects/wp-component-editor/.context/praxis/specs/completed.yaml` — Appended the
  `live-preview-lifecycle` completed entry (name/path/status/completed/summary) at the end of
  the file, following the `sek-brand-application` exemplar's shape.

## Deviations

None against the task's substantive instructions. One mechanical note: my first `Edit` call
against `completed.yaml` used an `old_string` anchor containing em-dash characters copied from
the file excerpt as rendered by the `Read` tool; the match failed (`String to replace not found`)
even though a byte-level `od -c` comparison of the target file region showed identical content.
I did not diagnose the exact cause (possibly a homoglyph/encoding mismatch introduced when the
em-dash was typed into the tool call) and instead retried with a shorter, hyphen-only anchor,
which matched on the first attempt. This did not affect scope, file targets, or content
substance — only the anchor string used for the mechanical edit, and only in an
already-existing, unrelated portion of the file (the tail of the `sek-brand-application` entry)
used purely as an insertion point.

## Lessons applied

This task's `lessons` array in `tasks/index.yaml` is empty. There is no mismatch to note — the
array is simply empty, and no lessons were applied from a prescribed list.
