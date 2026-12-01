# Domains gate: pds-6-1 (main thread, `type: human`)

This step is run by the orchestrator in the main conversation thread, not by a subagent. It is pds-6-1's own block. Maker decision D1 (`spec.md` § Planning Decisions) says the production docs and marketing domains were not bought when the spec was planned. On 2026-10-07 the maker confirmed they still were not. This task cannot run until they exist and both sites are live. Assumption A5 ("marketing + docs sites are live before submission") is validated by this task.

Working directory: `/data/projects/wp-component-editor/`.

## 1. Preflight (read-only)

- Read `handoffs/index.yaml`. If a `domains-result-<n>.md` with decision `proceed` already exists, this is a **resumed run** of a task whose gate was already passed. For example, the run may have stopped while the maker fixed a docs-site page (`index.yaml`, rule (e)). Do **not** present the gate again. Tell the maker you are resuming with the recorded URLs, and continue to the generator. The exception is when the maker asks to change a URL: then write the next `domains-result-<n>.md` first.
- Read `spec.md` § Planning Decisions (D1) and the A5 row, and `site/web/app/plugins/section-editor-kit/section-editor-kit.php` lines 1-31 (the `Plugin URI` and `Author URI` header lines and `SEK_DOCS_BASE_URL`), so you can say what will change.

## 2. Present to the maker

Say in two or three sentences what this task does:

- it points the free plugin's docs links at the production docs site (`SEK_DOCS_BASE_URL`, used by every in-admin docs link through `sek_docs_url()`);
- it points the `Plugin URI` header and the new `readme.txt` links at the production sites;
- it adds a `release:free` script;
- it proves every link live.

Then ask, inline (never a question-picker tool):

> Are the production domains bought and both sites live? If so, reply `proceed` with:
> - `docs=<URL>`: the docs site's base URL, for example `https://docs.<domain>/`. The plugin appends paths such as `defining-sections/sek-yml/` to it.
> - `marketing=<URL>`: the marketing site's home page. It becomes the plugin's homepage (`Plugin URI`) on wp.org.
> - optionally `author=<URL>`, if the `Author URI` (today `https://tom-hopkins.com`) should change too.
>
> Reply `not-yet` if they are not ready. Nothing changes, and I'll ask again on the next work-next.
>
> Reply `abort: <reason>` to drop this task. Note that this marks pds-6-1 failed and blocked, which also blocks the submission (pds-6-3), the starter-kit swap (pds-6-4) and the Phase 6 review until you reset it.

Before accepting `proceed`, check each URL yourself, including the **effective Author URI**. That is the `author=` value if the maker gave one, otherwise the current header value you read in the preflight. The plugin header publishes it on wp.org, and the generator's link check requires it to be live:

- each must be `https://`;
- `curl -sS -o /dev/null -w '%{http_code}\n' -L '<URL>'` must print `200` for each.

If the current Author URI is not 200, show its code and ask for a live `author=<URL>`. At authoring time (2026-10-07), `https://tom-hopkins.com` did not resolve. Any live page the maker owns will do, for example the marketing home. Record the URL the maker gives as `author_url:`.

Show the codes. If one fails, say so and ask again; a live check is the point of the gate. Normalise the docs URL to end in exactly one `/`, and tell the maker you did.

**Clarifying questions are not decisions.** Answer them and present the choice again. Only `proceed …`, `not-yet` or `abort: …` moves the step.

## 3. Record and route

- **`proceed`.** Write `handoffs/domains-result-<n>.md` (`n` = one more than the highest existing, starting at 1). It holds:
  - the decision and the maker's words, verbatim;
  - `docs_base_url:` and `marketing_url:` on their own lines, exactly as the generator must use them;
  - `author_url:` if the maker gave one;
  - the curl status codes, with the time you ran them;
  - any normalisation you applied.

  Register it in `handoffs/index.yaml`, then dispatch the generator.
- **`not-yet`**: `next: stop`.
  - Write no handoff, change no file, make no commit.
  - Leave `pds-6-1` `pending`, with `failure_count` unchanged.
  - Skip the documentation step and work-next's continuation logic: do not select another task, even though `next_task` names this one.
  - End the turn. Tell the maker that the next `/praxis work-next` presents this gate again, and that nothing else in Phase 6 can run before it, because pds-6-3 depends on this task.
- **`abort`.** Write `handoffs/domains-result-<n>.md` with the decision and the maker's reason verbatim, plus `task_status_intent: { status: failed, failure_count: 3, reason: "domains gate aborted: <reason>" }`. Register it, then dispatch the documentation step.
