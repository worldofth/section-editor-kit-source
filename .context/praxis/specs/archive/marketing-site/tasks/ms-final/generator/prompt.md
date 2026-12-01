# Generator — ms-final: Spec completion (marketing-site)

You are a generator implementing the final closure bookkeeping for the `marketing-site` spec. The full-spec review (ms-review-full) has passed. Your job is to retire the spec from the active index and record it in the completed index, following the project's established convention. This is a YAML-only task: no source code, no tests, no folder move, and no edits inside the `docs-site/` or `marketing-site/` nested repos.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Predecessor Output

Your only dependency is `ms-review-full` (the Phase 999 full-spec review). It is a **review task and produced no code for you to build on**. Its deliverables are a review report at `.context/praxis/specs/marketing-site/reviews/full-spec-review.md`, the review-pipeline handoffs under `tasks/ms-review-full/handoffs/`, and, if its review-fix ran, documentary remediation. That remediation most likely includes a `.context/praxis/specs/marketing-site/follow-up.md` deferral record, an updated AVL A5 row in `spec.md`, and coordination-note register changes in `progress/`. Its documentation step set `tasks/index.yaml`'s `next_task` to `ms-final`. Read its handoffs at runtime (`review-result-1.md`, `human-decision-result-1.md`, `review-fix-result-1.md` if present, `documentation-result-1.md`), because they are authoritative over this prompt about what closure decided. Do not assume `follow-up.md` exists; check.

## What to do

### Step 1 — Read the spec's actual outcome (author the summary from evidence, not memory)

Before editing anything, read enough to write an accurate one-entry summary:

- `.context/praxis/specs/marketing-site/spec.md`: the problem statement, the Acceptance Criteria, and the **Assumption Validation Log** (record the A1–A6 states as they read at HEAD).
- `.context/praxis/specs/marketing-site/reviews/full-spec-review.md`: the verdict, the acceptance-criteria matrix, closure findings, and the gate results at HEAD. Also read the ms-review-full human-decision and review-fix handoffs for what was actually remediated.
- `.context/praxis/specs/marketing-site/follow-up.md`, if it exists: the deferred items and their owners.
- `.context/praxis/specs/marketing-site/tasks/index.yaml`: the eight phases, the task list, and `meta.deviation_tracking` (`current_count`, `tasks_with_deviations`) for the deviation figure. The plan's expected budget was 6–8 across 21 tasks.
- Skim the eight `reviews/phase-{1..8}-review.md` Executive Summaries and Recommendations for the load-bearing per-phase outcomes.

### Step 2 — Remove the spec from the active index

Read `.context/praxis/specs/active.yaml` with the Read tool, then Edit it to remove the entire `marketing-site` entry (its `- name:` line through the end of its `summary:` block, plus the blank line separating it from the next entry). **`active.yaml` holds a second entry, `plugin-directory-submission`, which must survive byte-for-byte unchanged.** The list does not become empty. Keep the file's header comment block intact. After editing, `specs:` is followed directly by the `plugin-directory-submission` entry.

### Step 3 — Append the completed-index entry (match the recent in-place convention)

`.context/praxis/specs/completed.yaml` is long (over 1,700 lines) and exceeds a single Read. Index it first with `rg -n '^- name:' .context/praxis/specs/completed.yaml`, then Read by `offset`/`limit` around the entries you need. Study the **recent in-place** entries, the last six in the file: `starterkit-themes`, `docs-site`, `docs-voice-remediation`, `in-plugin-docs`, `string-registry-and-php-floor`, and `rest-security-hardening` (the last entry). Read the file's final lines so your append lands after it. Get today's date with `date +%F` and use that value; do not hard-code or guess a date. Append a new entry at the end of the file, after `rest-security-hardening`, separated by one blank line:

```yaml
- name: marketing-site
  path: .context/praxis/specs/marketing-site
  status: completed
  completed: <output of date +%F>
  summary: >-
    <a faithful multi-paragraph prose summary authored from Step 1 evidence>
```

Requirements for the entry:

- `path` is the spec's **in-place** location (`.context/praxis/specs/marketing-site`, no trailing slash, no `archive/` segment). The recent entries (from `frontend-flow-restructure` onward, the convention rsh-final's create-next-tasks review identified) record an in-place path and leave the folder under `.context/praxis/specs/`. The `archive/` entries earlier in the file, including `jobs`, are the superseded pattern.
- Key order is `name`, `path`, `status`, `completed`, `summary`, with two-space indentation matching the siblings. The summary uses a `>-` block scalar.
- `summary` is substantive flowing prose (project communication style: no bullet lists), comparable in depth to `rest-security-hardening`'s entry. Cover the following:
  - The translation-not-port framing: the playground's static-subset design turned into a standalone Astro 7 site at `./marketing-site`, mirroring docs-site's shape.
  - What shipped per phase. P1: self-contained skeleton, internalized tokens, Fonts-API self-hosted Bitter + Manrope, `BaseLayout`, the `urls.ts` single URL surface, and the widened voice gate. P2: component lift and hardening, with the native `<dialog>` lightbox, mobile nav with server-rendered `aria-current`, and per-component reduced-motion. P3: four live routes plus the Article route and surfaces hidden behind `SHOW_ARTICLES`. P4: the brand editorial pass. P5: Privacy and Terms plus the footer identity line. P6: the lean two-theme starter-kit ZIP, with Sage pre-built and both themes verified in docker WP. P7: inert cookieless PostHog hooks, OG images, sitemap, robots, and `netlify.toml`. P8: docs-site's token and schema reads internalized, then both sites extracted into nested git repos gitignored by the monorepo.
  - The spec's explicit deferrals, stated as deferrals and not as failures: live PostHog, Netlify, DNS, and domain wiring to a live-wiring follow-up spec; the kit being knowingly non-functional until the SEK plugin is on wp.org (the `plugin-directory-submission` spec, AVL A6); and the launch article. Name `follow-up.md` as the record if it exists, and mention the impressum placeholder if closure registered it as launch-gating.
  - The AVL terminal state as it actually reads at HEAD, including how A5 resolved (for example closed-with-deferral, if that is what `spec.md` says).
  - The deviation count against budget, taken from `meta.deviation_tracking`.
  - The full-spec review outcome (APPROVE, or REQUEST_CHANGES then remediated) and the gate state at HEAD as the review recorded it.
  - A closing sentence noting the spec folder is retained in place.
- Do NOT fabricate numbers. Take every figure (deviation count, page counts, test counts, phase count) from the artefacts. If a figure is not readily available, describe the outcome qualitatively instead of inventing a value.

### Step 4 — Do NOT move the spec folder

The spec folder stays at `.context/praxis/specs/marketing-site/`. Perform only the two YAML edits above. There is also a mechanical reason: ms-final lives inside this tree, and the still-pending evaluator and documentation steps, plus the orchestrator, read `tasks/ms-final/`, `progress/`, and `tasks/index.yaml` at this path.

## Boundaries

- Edit only `.context/praxis/specs/active.yaml` and `.context/praxis/specs/completed.yaml`. Touch no source code, no tests, no other spec's files, and nothing inside the `docs-site/` or `marketing-site/` nested repos.
- Do not run `git commit`, `git add`, `git mv`, or any other state-changing git command in any repository. The orchestrator owns the commit, and no folder move occurs.
- Do not alter the spec's own `tasks/index.yaml` status fields; the documentation step owns those.

## Output

Return your summary using the generator-result handoff format at `.context/praxis/templates/handoff/generator-result.md`. Include the two files edited and the completed-index entry you appended, quoted in full with the in-place `path` and the date you used. Confirm that `marketing-site` is gone from `active.yaml`, that `plugin-directory-submission` survives unchanged, and that the spec folder was left in place. List any summary figure you described qualitatively because it could not be sourced.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
