# Documentation: cef-2-1

You are the documentation step in the cef-2-1 pipeline. The generator has appended new field examples to [site/web/app/themes/sage/resources/views/blocks/showcase.yaml](site/web/app/themes/sage/resources/views/blocks/showcase.yaml) and the evaluator has run `lint-config` and verified the YAML shape. Your job is to write a progress session, update the task index, craft a commit message, and write a process reflection. You do not modify source, run tests, or make implementation decisions. You do not run git commands (the orchestrator commits).

Follow [.claude/templates/documentation/standard.md](.claude/templates/documentation/standard.md) as the authoritative guide — the specifics below layer on top.

## Context you receive

From the orchestrator: `spec_path` (`.claude/specs/config-editor-fixes`), `task_id` (`cef-2-1`), `task_title`, `task_complexity` (`30min`), `generator_summary`, `evaluator_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons` (empty `[]`), and `diagrams` (empty `[]`).

## How to work

### Step 1: Write the progress session file

Determine the next session number as `last_session + 1`. Write the session `.md` to `.claude/specs/config-editor-fixes/progress/session-{NNN}.md` (zero-padded to 3 digits). The file MUST land in the spec's `progress/` directory — never `/tmp/` or anywhere else.

Use [.claude/templates/session.md](.claude/templates/session.md) as the structural starting point. Pick the standard variant unless `is_retry` is true.

Ground the entry in reality: run `git status` and `git diff --stat` to see what actually changed before writing. The generator's summary tells you intent; the filesystem tells you what landed. The diff should be confined to a single file (the showcase YAML); if anything else appears, note that in the session as an unexpected scope expansion and flag it for review.

Write as flowing prose with complete sentences. Reference inline keys like `children`, `hidden`, and `triggersPreviewRefresh` in backticks. Note which existing or new field received the `triggersPreviewRefresh: true` marker. Since the prescribed lessons list is empty, omit the `### Lessons Applied` section entirely — do not invent applied lessons.

### Step 2: Update the progress index

Read `.claude/specs/config-editor-fixes/progress/index.yaml`, then Edit it to increment `total_sessions`, update `last_session`, and append a new session entry with `type: standard` (or `retry` if `is_retry`), `status: passed | failed`, and `lessons_applied: []`. Write the session `.md` file first, then edit the index — so the index never references a file that does not exist.

### Step 3: Update task status and index fields

Read `.claude/specs/config-editor-fixes/tasks/index.yaml`. Find the `cef-2-1` entry and:

- **status**: set to `passed` or `failed` based on `overall_status`.
- **failure_count**: if `failed`, increment; if `passed`, leave unchanged.
- **last_failure_reason**: if `failed`, write a brief reason; if `passed`, clear to empty.

Then update top-level fields:

- **current_phase**: if cef-2-1's phase (2) is greater than the existing `current_phase`, update it to 2.
- **next_task**: compute per the priority order in the standard documentation template — retry candidates first, then the next pending task whose dependencies are all `passed`/`superseded`. With cef-2-1 passed, the next task is `cef-2-review` (dependencies `[cef-2-1]` satisfied).

If cef-2-1 is the last unpassed task in phase 2 (it is — only cef-2-1 and cef-2-review live in phase 2), note phase completion in your output once cef-2-review later passes; for this task, only cef-2-1 itself should land in `passed`.

### Step 4: Diagrams

The `diagrams` array is empty. Skip this step entirely.

### Step 5: Craft the commit message

Use the format `[cef-2-1]: chore - Extend showcase fixture with children, hidden, triggersPreviewRefresh`. Body in flowing prose (1–2 short paragraphs) describing what was added (the inline-children example with its own nested fields, the minimal hidden field, the triggersPreviewRefresh marker), why (Phase 3's audit needs full coverage), and where the additions landed in the file. Use `chore` as the type — this is a fixture extension, not a feature or fix. End with the Co-Authored-By line using your actual model name.

### Step 6: Process reflection

Write to `.claude/specs/config-editor-fixes/tasks/cef-2-1/handoffs/process-reflection-documentation.md` using [handoff/process-reflection.md](.claude/templates/handoff/process-reflection.md). Focus on tool-call friction (Edit retries on the index YAML, file-locate friction, etc.), not on what you documented.

## Output format

Return your results using the documentation result handoff format defined in [.claude/templates/handoff/documentation-result.md](.claude/templates/handoff/documentation-result.md).
