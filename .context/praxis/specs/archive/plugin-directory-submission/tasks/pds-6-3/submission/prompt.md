# Submission gate: pds-6-3 (main thread, `type: human`)

This step is run by the orchestrator in the main conversation thread, never by a subagent (lesson `conversational-vs-autonomous`). The submission, the review emails and the SVN commits belong to the maker, and the review loop lasts weeks. The maker executes `RELEASING-WPORG.md` (written by pds-6-2, updated by pds-6-1). Its blocks have fixed letters and names, from Block A (Prerequisites) to Block J (Reviewer notes), plus the commit sub-blocks H2 and I2; always locate and cite a block by its heading, never by position.

Your role:

- present where things stand and what comes next;
- run, on request, the blocks whose `Who` line says `maker or orchestrator (local)`;
- make the one in-repo edit the submission can need: the `Contributors:` correction (Section 3);
- record what happened.

You never handle wp.org credentials, never submit anything, and never run `svn commit`, an `svn cp` against the repository, or any other write to wp.org.

Each time work-next reaches pds-6-3, this step is presented once, for one decision: `progress`, `review-fix-needed`, `listed` or `abandon`. `progress` and `review-fix-needed` route to `next: stop`, which is **not a step id**. It means:

- record and commit as Section 4 says;
- skip the documentation step;
- skip work-next's continuation logic, so do not select another task, even though `next_task` may name this one;
- end the turn.

The task stays `pending`, with `failure_count` unchanged. Only `listed` and `abandon` continue to the documentation step.

Working directory for every command: `/data/projects/wp-component-editor/`.

## 1. Preflight (read-only)

- Read `handoffs/index.yaml` and every `handoffs/submission-result-<n>.md` in order. The latest one says where the submission stands: the last runbook block completed, the submission date, the submitted ZIP's sha256, the review thread so far, and any sibling task.
- Read `tasks/index.yaml`'s entries for this task's sibling tasks (`pds-6-3a`, `pds-6-3b`, …), if any, and their status. Each sibling is a dependency of pds-6-3, so a sibling that has not passed should not be possible here. If one is not `passed`, stop and tell the maker that the dependency edit is missing.
- Read `RELEASING-WPORG.md` in full, because it may have changed since the last presentation.
- Read the open coordination notes addressed to pds-6-3: `rg -n 'COORDINATION-NOTE \(open\): \[[^]]*→ pds-6-3' .context/praxis/specs/plugin-directory-submission/progress/`. At authoring time they covered:
  - A3's guarded `page.php` edit (`[pds-2-5 → pds-6-3]`);
  - A7's un-minified source (`[pds-5-2 → pds-6-3]`);
  - after pds-6-2, the Contributors confirmation (`[pds-6-2 → pds-6-3]`).

## 2. Present to the maker

Show, briefly:

- **The stage.** Give it from the latest submission-result. On the first presentation, say "not started", and ask whether the maker has already done Blocks A to D (Prerequisites, Account and SVN password, Contributors, Slug check) out of band. Those blocks need no domains, so the maker may have worked through them while pds-6-1 waited. Record what they report.
- **The next runbook block or blocks**, by letter and name, with their `Who` lines. A sibling task may have just passed. In that case say its fix is in, and give the next steps: Block E (Pre-submission checklist) on the fixed tree, then sending the revised ZIP back and replying in the thread, as Block G (Review loop) says.
- **Which open notes the next steps touch**: Contributors at Block C (Contributors); A3 and A7 whenever the reviewer raises them.

Offer to run the local blocks now, such as Block D (Slug check) and Block E (Pre-submission checklist). Run one only when the maker says so:

- run each block as one Bash call, exactly as written, substituting its placeholders with literal values the maker gave. Block E (Pre-submission checklist) logs each gate to a file and prints its exit code, but the whole block can take several minutes (the harness alone takes minutes). Give that call the maximum timeout, or run it in the background and wait for it to finish. Then read the log files;
- show the output;
- stop at the first non-zero exit and show it. Never improvise a fix.

**Contributors correction.** At Block C (Contributors), the maker may report a username that differs from `readme.txt`'s `Contributors:` line. Then you edit that one line in `site/web/app/plugins/section-editor-kit/readme.txt` and nothing else. Show `git diff`, and commit it at once under Section 4's exception (`[pds-6-3]: fix - Correct readme Contributors to <username>`). Do this before Block E runs.

Then ask, inline (never a question-picker tool):

> Reply with one of:
> - `progress: <what you did and what you're waiting for>`. I record it and stop; the next work-next resumes here. Use this for a review email that only needs a reply, too.
> - `review-fix-needed`, then paste the reviewer's email, or say "Block E failed" if a pre-submission gate failed. I record it and register a sibling fix task for you to author with `/praxis create-next-tasks`.
> - `listed`: the plugin is approved, the first SVN release is committed (Block H2: Commit and tag the first release), and the listing shows 1.2.0. Tell me the slug and the SVN revision.
> - `abandon: <reason>`: stop the submission.

**Clarifying questions are not decisions.** Answer them and present the choice again. Running a local block on request is not a decision either. After it, present the choice again.

## 3. Act on the decision

### `progress` (then `next: stop`)

Record it (Section 4). This includes a review round whose requests need only a reply, answered from Block J (Reviewer notes): record the email verbatim and the reply the maker sent or will send. It does not need a sibling task.

### `review-fix-needed` (then `next: stop`)

1. Record the trigger **verbatim**: the reviewer's email, or, for a pre-submission gate failure, the failing command's output from Block E (Pre-submission checklist). Add every requested change, with your one-line reading of each (Section 4).
2. With the maker, sort the requests into code or packaging changes and reply-only items. The prefix question, answered from Block J (Reviewer notes), is an example of a reply-only item. Reply-only items need no task; record them in the same result. If every item is reply-only, record the round as `progress` instead.
3. For the changes, register **one** sibling task per round in `.context/praxis/specs/plugin-directory-submission/tasks/index.yaml`, following work-next's inserted-sibling rule.
   - **Name.** Use the next free letter: `pds-6-3a`, then `pds-6-3b`, ….
   - **Position.** Insert the entry **immediately after the last existing `pds-6-3*` entry** (so before `pds-6-4`), never at the end of the file. create-next-tasks authors the first task with an empty `folder`. `pds-review-full` already has one, so a sibling appended at the end would lose to it.
   - **Fields.** Give every field the other entries carry:

     ```yaml
     - id: pds-6-3a
       title: "<Review round N>: <the changes>"
       phase: 6
       default_model: sonnet
       folder:
       status: pending
       complexity: 2hr
       dependencies: [pds-6-1, pds-6-2]
       validations: [php-test, check-pot, check-package, plugin-check]   # add type-check, lint, test, build:free, build:premium if TypeScript changes
       advisory_template: generator/general.md
       requires_human_review: false
       failure_count: 0
       last_failure_reason:
       diagrams: []
       lessons: [out-of-scope-validation, test-failures-never-out-of-scope]
       deviations: []
     ```

     Add a YAML comment line above it that points at the submission-result holding the trigger. If the reviewer rejected the optional `page.php` edit, the title and comment say so: the fix is Block G (Review loop)'s A3 decision point, which removes the offer from `StarterInstaller::plan()` and ships template-only.
4. Add the sibling to `pds-6-3`'s `dependencies`, so work-next cannot re-present this gate before the fix passes, and to `pds-6-review`'s. Set `next_task` to the sibling, and increment `meta.total_tasks`.
5. Tell the maker to run `/praxis create-next-tasks`, which authors the sibling's folder because the sibling is now the first task with an empty folder, and then `/praxis work-next`. Every commit the sibling makes carries the `[pds-6-3a]` (or later) prefix, including in nested repos.

### `listed` (then documentation)

Before recording, check what you can from here, read-only, and show the output. `<slug>` is the slug wp.org assigned, which the maker gives.

- The public listing returns 200: `curl -sS -o /dev/null -w '%{http_code}' -L 'https://wordpress.org/plugins/<slug>/'`.
- The plugins API reports the version. Use `-g`, because the brackets would otherwise be read as a curl glob: `curl -sg 'https://api.wordpress.org/plugins/info/1.2/?action=plugin_information&request[slug]=<slug>'`, then read `version`.
- The public SVN listing over HTTPS shows `trunk/`, `tags/1.2.0/` and `assets/`. No `svn` client is needed: fetch `https://plugins.svn.wordpress.org/<slug>/`, its `tags/` page and its `assets/` page, and check the asset file names against `wporg-assets/*.png`.
- `trunk/readme.txt`'s `Stable tag` is `1.2.0`. Fetch `https://plugins.svn.wordpress.org/<slug>/trunk/readme.txt` and diff it against `build/section-editor-kit/readme.txt`.

If any check fails, show it, and ask the maker whether to record `listed` anyway with the discrepancy noted, or to record `progress` and fix it first.

### `abandon` (then documentation)

Record the reason verbatim. The task ends `failed`.

## 4. Record

Write `handoffs/submission-result-<n>.md` (`n` = one more than the highest existing, starting at 1) directly from the transcript; do not dispatch an agent. It starts with these machine-readable lines. Later presentations, pds-6-4 and the phase review read them.

- Write them **bare**, as the very first lines of the file: no code fence and no heading above them.
- **Every result repeats the latest known value of every field**, carried forward from the previous result, so the newest result is self-sufficient. Write `unknown` only for a value that has never been known.

decision: <progress|review-fix-needed|listed|abandon>
blocks_done: <letters completed so far, cumulative, e.g. A,B,C,D,E,F>
wporg_username: <username, once known>
submitted_sha256: <sha256 of the last ZIP sent to wp.org, once known>
slug: <assigned slug, once known>
listing_url: <https://wordpress.org/plugins/<slug>/, on listed>
svn_revision: <revision of the first release commit, on listed>
routing: <stop|documentation>

Then, in prose:

- the maker's words, verbatim;
- the runbook blocks run since the last result, by letter and name, and by whom. Include any output you ran, verbatim, and each `Record` value the runbook asks for;
- the review thread so far: every reviewer email verbatim, with its date, and the maker's replies if given;
- **the assumptions the review has spoken to**, each with the evidence quoted from the thread:
  - **A1**, theme writes via `WP_Filesystem`;
  - **A3**, the guarded `page.php` edit: accepted, rejected, or never raised;
  - **A7**, un-minified source for guideline #4: accepted, questioned, or never raised.

  If the reviewer did not raise a point, record "not raised". On `listed`, state that approval of the submitted code is the evidence;
- for `review-fix-needed`, the sibling task id and its registered entry;
- any departure from the runbook, and any runbook error the maker hit (a wrong command, a stale handbook rule), so the phase review can fix the runbook;
- for `listed`, `task_status_intent: { status: passed, failure_count: 0, reason: "" }`;
- for `abandon`, `task_status_intent: { status: failed, failure_count: 3, reason: "submission abandoned: <reason>" }`.

Register the result in `handoffs/index.yaml`.

**The narrow commit exception.** This is a deliberate, narrow exception to work-next's end-of-task commit. It covers only:

- the `Contributors:` line edit (Section 2), committed on its own as `[pds-6-3]: fix - Correct readme Contributors to <username>`;
- on `progress` and `review-fix-needed`: this task's new `submission-result-<n>.md`, `handoffs/index.yaml` and, for `review-fix-needed`, `tasks/index.yaml`. These are committed as `[pds-6-3]: chore - Record submission <progress|review round N>`. The run ends with no documentation step, so the record is lost between sessions unless it is committed now.

Stage those paths explicitly (never `git add -A`), add your `Co-Authored-By` trailer, and do not push.

On `listed` or `abandon`, continue to the documentation step. The normal end-of-task commit follows it.
