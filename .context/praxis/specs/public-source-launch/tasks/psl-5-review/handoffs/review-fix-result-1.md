---
task_id: psl-5-review
step: review-fix
iteration: 1
timestamp: 2026-12-02T18:00:00Z
status: complete
path: inline
---

# Review Fix: Phase 5 (Sites ready for launch)

`handoffs/human-decision-result-1.md` set the scope and was authoritative, so the template's Steps 1 and 2 were skipped. The decisions were:

- **Code:** REQUEST_CHANGES on L1, L2 and L3, with no opt-outs ("code fix all").
- **Lessons:** approve all (Suggested Actions 1 to 5).
- **Templates:** approve all (Recommendations 1 to 6).
- **Sign-offs:** all four are record-only (below).

Everything was fixed inline. No fractional phase 5.5, no `psl-5.5-review` and no task was created, and `psl-6-1`'s `dependencies` are unchanged. None of L1 to L3 touches a site or a live page, and no sign-off answer asks for a change. Nothing was pushed, merged or deployed, and no Netlify or GitHub setting was touched. No `.env` was read. As in the psl-3-review and psl-4-review precedents, this handoff is the review-fix record, and the documentation step writes the progress session.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---|---|---|---|
| L1: the slug answer is not recorded in `spec.md` | Low | Fixed | `spec.md:75` (What We Don't Know): the bullet "Whether any docs-site page slug changes with the rename and so needs a redirect." is kept, and the report's exact text is appended to it: "Resolved at psl-5-1 and confirmed at psl-5-review: no. The rename changed identifiers and one sidebar label, never a page file name or `slug`. Route lists built from docs-site at `4854cb1` (before the rename pass) and at the deployed `9306f49` hold the same 35 routes (`diff` exit 0), so no redirect was needed. `docs-site/public/_redirects` holds only the platform-host rule." It is one line, so the line count is unchanged. |
| L2: A3's row does not cite the docs-site stratum | Low | Fixed | `spec.md:94`, A3: the report's sentence is appended to the **Validation Method** cell (column 6), after "`includes/AdminPages.php:1`).": "Docs-site stratum (Phase 5): `npm run check:prefix -- --include-docs` went from `FAILED: 73 hits in 16 files` (exit 1, psl-5-1 baseline) to `clean: 0 hits (1161 files scanned, 64 binary skipped)` (exit 0) at the deployed commits (psl-5-3 verifier, psl-5-review); the 19 distinct renamed docs identifiers each have an executing definition in the plugin or theme their mapping row names, and the served docs text holds only the allowlisted `rename-notice-old-calls` pair on `/changelog/`." Current Status (`Refined`), Validated When and Outcome are unchanged, and the row stays terminal. No other AVL row was touched. Checked by splitting the old and new rows on `|`: both have 9 fields, and only field 7 (Validation Method) changed. (My first edit put the sentence in the Outcome cell; I moved it to the Validation Method cell before validation.) |
| L3: a maker instruction from psl-5-3's Observations was not applied to the chapter | Low | Fixed | `operations/site-deploys.md:134` (Block B **Record**): "whether a pushed branch alone also built (a branch deploy), " is removed. The line now reads "`<BRANCH>`, the pull request number, `<DEPLOY_PREVIEW_URL>`, the check's output, and any label or menu path that differed from this block." `:78` (Block B Source paragraph): "Confirmed on the first run (gl-7.5-2, 2026-11-19)" now continues "and again on both sites at psl-5-3 (2026-12-02), so the Record no longer asks it: the pull request is what starts a Deploy Preview, …". Both edits are prose outside a fence, each on its own line, and the file stays at 342 lines. Block B stays run, and neither the frontmatter (`unrun_blocks`, `status`) nor the `operations/README.md` row changes. |

## Deferred Findings

None. Every numbered finding was in scope and is fixed.

## Sign-off answers (recorded for the documentation step)

These follow the human-decision handoff unchanged. None of them changes a file or creates a task.

1. **Analytics breadth and privacy wording:** accepted as is. No analytics or privacy-copy change, and no phase 5.5. This closes `[psl-5-2 → psl-5-review]` at the documentation step.
2. **Screenshots:** accepted, with no reshoot. This closes the `[psl-5-1 → psl-5-review]` screenshot-pixels note (`session-036.md:73` and its copies at `session-035.md:70` and `session-034.md:144`) at the documentation step.
3. **Purge workflow's first `@v5` run:** carried as a note. The documentation step re-carries the `[psl-5-3 → psl-5-review]` `@v5` item as `[psl-5-review → psl-6-1]`.
4. **Phase 6 readiness:** confirmed. psl-6-1 may start once this review-fix and the documentation step are committed, and it re-runs `launch.md` Block B's precondition script before its step 1.

## Lesson Changes Applied

All are in `.context/praxis/lessons/`. `total_lessons` stays at 112. `index.yaml` parses with 112 entries and 112 unique ids, and every `file` is present.

1. **`schema-generation-invariant`** (weight stays 4). It gains a new "Removed-output facet" paragraph after the Type-move facet. When a regeneration deletes an output, sweep before it lands for the output's importers and anchors, the tests that pin it, and any prose that states the generated set's count or completeness. The evidence is psl-5-1 D1: `_generated/global-section.mdx` was deleted, two `.mdx` importers broke, `generate.test.ts` pinned the file, and three pages said "43" or "generated in full". The facet also adds a "When it applies" bullet, a Validation sentence, and the report's facet text appended to the index summary.
2. **`runbook-corrections-follow-the-record`** (weight stays 4). It gains a new "Observation facet" paragraph. A maker instruction about what the chapter asks or records is a correction even when the runbook-result files it under Observations: apply it, or address a note to the next task that edits the chapter. The evidence is psl-5-3's maker quote and L3. The facet also adds a "When it applies" bullet, a Validation sentence, and the report's facet text appended to the index summary.
3. **No new lesson** for "a deploy runbook must allow changes already committed by earlier tasks" (record-only).
4. **No new lesson yet** for "an analytics event whose host match outgrows its name". It is to be weighed at the full-spec review if a third `github.com` link or another host-keyed event lands (record-only).
5. **No other weights changed** (record-only).

## Template Catalogue Changes Applied

- **Rec 1** (`generator/product-docs-content.md`, `## Selection Guidance`): a new `### Rename-pass adaptation` sits right after `### Line-edit adaptation`. It covers these points:
  - the rename gate's hit list is the work list, with the baseline reproduced in process first;
  - Discipline 3's per-path clause applies per identifier: the mapping row decides the prefix, a Pro page may name a free-owned name, a REST route must be registered by the documented plugin, and a theme helper takes the theme the sentence names;
  - quoted constants are copied from live source and compared with `cmp`;
  - slugs are proved by diffing two builds' route lists, and a changed route gets a `301` in `public/_redirects`;
  - when a regenerated artefact changes size, the pages are swept for count and completeness prose, cross-referencing the new lesson facet;
  - a deleted file that git still indexes is proved in process until the commit lands;
  - Disciplines 3, 4 and 5 are kept, and Discipline 2 is reduced to text-only edits.

  This template has no section map.
- **Rec 2** (`evaluator/prompt.md` `#### Live served-bytes comparison`): a new first bullet, "Derive the page domain from the diff". The domain is every built page whose source changed in `git -C <site> diff --name-only <origin_main_before>..origin/main`, mapped to routes. A shared header, footer or layout change puts every built page in the domain. A hand-over list is only a minimum, and the compared count is recorded beside the built count.
- **Rec 3** (`evaluator/prompt.md` `### Bespoke Executable Phase`): a new paragraph, "Running a chapter fence verbatim", before `#### Live link table`. Extract the fence by its heading (`rg -n -F`) and its fence markers, never by a remembered line range. Before the run, assert that the file is non-empty and that its last line equals the expected final line. Record `wc -l` and the last line beside the exit code.
- **Rec 4** (`evaluator/prompt.md` `### Isolated Sub-Package Phase Profile`): a new paragraph, "Scratch-copy mutants". Copy with `cp -a` and a real `node_modules`, never through an `rsync` exclude that can reach `node_modules`. Run a baseline totals line in the copy first. A mutant counts as tripped only on a failed assertion, never on a build, import or collection error. Each later expect gets its own mutant (facet (b)), the mutated line is quoted, and the restored copy must return to baseline.
- **Section map** (`evaluator/prompt.md`): regenerated from the headings, skipping fenced lines, and written over the old 64 lines. Ranges from Bespoke Executable Phase onward shift by +3 and then +5. Spot checks: `183` is `## Phase 1`, `266` is `### Isolated Sub-Package Phase Profile`, and `1246` is `## Output Format`. The file has 1248 lines.
- **Rec 5** (`documentation/standard.md` `### Step 3d`): the register paragraph's sweep sentences are replaced by the rule "The bounded form is the only prescribed sweep", with four bullets:
  - read the register's tokens with `rg -n -o '^COORDINATION-NOTE \([^)]*\): \[[^]]*\]'`, and a full line only by its number (`sed -n '<n>p'`);
  - run every copy sweep across `progress/` with `-o`;
  - flip inbound copies with one anchored `sed -i -E 's/^COORDINATION-NOTE \(open\): (\[[^]]*→ <owner>\])/COORDINATION-NOTE (closed: <this-task-id>, <item 2's closure clause>): \1/'` per owner, followed by an open count and a closed count;
  - re-carry with `sed -n '<a>,<b>p'` from the newest session, rewriting only the trailing `(newest token at session-NNN.md:L)` citation.

  Three existing commands in the same step were made bounded to match:
  - item 1's per-owner and origin-anywhere sweeps now use `rg -n -o`;
  - the supersession item 1 changed from `rg -n -F '→ <id>]'` to the anchored `rg -n -o` form;
  - item 3's closure count is now `rg -c`.

  I tested the `sed` flip and both sweep forms on a scratch file in the session scratchpad (removed by its literal path). The flip changed only the target owner's line, the `-o` sweep printed `1:COORDINATION-NOTE (closed: psl-y, landed): [psl-x → psl-y]`, and `rg -c` printed 1. This template has no section map.
  - **Mirrored in `documentation/deviation.md`** on existing lines only, so its line count (482) and section map are unchanged:
    - the `:218` register sentence (the bounded-only form, the `sed` flip and the verbatim re-carry);
    - the Step 3b inbound-sweep fence (`rg -n -F '→ <this-task-id>]'` became the anchored `rg -n -o` form);
    - the closure count (`rg -c`);
    - the `:274` checklist line.
- **Rec 6** (`.frameworks/praxis/routes/create-next-tasks/SKILL.md` Step R1): a new item 14. For a task that deploys a nested site repo, the fact table records each repo's `git -C <site> log --oneline origin/main..main` and `rev-list --count main..origin/main`, together with the deploy range's page list. With stacked commits, the prompt uses `site-deploys.md` Block B step 2's already-committed fence, which is a chapter path and not a `D{n}`. Without them, it uses the original fence.
- **Composition diagram sync** (`templates/composition-diagram.md`):
  - `product-docs-content.md`: a new "Suited for" bullet (the rename pass; psl-5-1) and an "As of the psl-5-review" paragraph with the psl-5-1 archetype example (Rec 1);
  - `evaluator/prompt.md`: an "As of the psl-5-review update" bullet for Recs 2 to 4, noting that the section map was refreshed;
  - `documentation/standard.md`: an "As of the psl-5-review update" paragraph for Rec 5, including item 3's `rg -c` and the `deviation.md` mirror.

  No template file was created, renamed or removed, so the Template Reference list and the per-category subsections still agree. Rec 6 edits a route, not a catalogued template.

## Coordination notes

Flipped in place to `COORDINATION-NOTE (closed: psl-5-review):`. Each body is verbatim, and this clause is appended after it: ` [closed by psl-5-review review-fix, finding L1: the slug answer is recorded in spec.md What We Don't Know, no slug changed and no redirect was needed; the schema-aware editor decision was already made at psl-1-review M1, and json-schema.mdx:45-47 states it truthfully, review O7]`. The flip covers every copy of the second `[psl-5-1 → psl-5-review]` note (the `json-schema.mdx` decision plus the slug record), 3 in all: `session-036.md:74`, `session-035.md:71` and `session-034.md:145`. The report's disposition was "close when review-fix lands L1". Each flip was line-addressed with a body guard (`json-schema.mdx` on the line), because the screenshot note shares the same tag.

- **Per-file closure count:** `rg -c '^COORDINATION-NOTE \(closed: psl-5-review' progress` gives 3 (1 each in 034, 035 and 036).
- **Origin-anywhere sweep:** `rg -n -o '^COORDINATION-NOTE \([^)]*\): \[[^]]*psl-5-1[^]]*→ psl-5-review\]' progress spec.md` now shows 3 closed and 3 open. The 3 open copies are the screenshot note at `session-034.md:144`, `session-035.md:70` and `session-036.md:73`.

**Left `(open)` for the documentation step**, per the decision record:

- the screenshot note (sign-off 2);
- `[psl-5-2 → psl-5-review]` (sign-off 1);
- both `[psl-5-3 → psl-5-review]` notes: deploy and redirect resolved, and the `@v5` item re-carried to psl-6-1 (sign-off 3);
- every note addressed to a later owner.

This step created no new note. L3's maker instruction is applied in this step, so it needs no note.

## Validation

All gates ran sequentially from the repo root. Each exit code was captured separately, and the logs are in the session scratchpad.

| Check | Result |
|---|---|
| `NO_COLOR=1 npx vitest run scripts/check-prefix-sweep.test.ts` (after the `operations/` edit) | exit 0. 1 file, 65/65 |
| `npm run check:prefix -- --include-docs` (after all edits, and again after the note flips) | exit 0 both times. `clean: 0 hits (1161 files scanned, 64 binary skipped)` |
| `lessons/index.yaml` parse | 112 entries, 112 unique, `total_lessons: 112`, every file present; both edited entries at weight 4 |
| `operations/site-deploys.md` line count | 342 before and after; both edits are prose outside fences |
| Root type-check / lint / test / build | Not applicable. No root source, test or config changed. Every edit is markdown or YAML under `.context/`, `.frameworks/` or `operations/`. A search of `*.test.*` files for these trees found only `check-prefix-sweep.test.ts` (run above) reading an edited tree (`operations/`). `export-source.test.ts` and `check-package.test.ts` read only `completed.yaml`, the archive paths and `.frameworks/README.md`, none of which changed. |
| Site gates | Not applicable. Neither site changed: `git -C docs-site status --porcelain` and `git -C marketing-site status --porcelain` are both empty. |
| Monorepo `git status --porcelain` | 15 modified and 3 untracked before this handoff. Modified: this step's 14 edits, listed below, plus the orchestrator's `tasks/psl-5-review/handoffs/index.yaml`. Untracked: the review report and its two handoffs. This handoff adds one more untracked file. |

**Closure-gate rule:** no runtime source changed (`src/`, the plugin trees, the site trees and the build inputs are untouched), so the review's recorded gate set is unaffected.

## Files changed

- Records:
  - `.context/praxis/specs/public-source-launch/spec.md` (the What We Don't Know bullet at `:75`, and A3's Validation Method cell at `:94`);
  - `progress/session-034.md`, `session-035.md` and `session-036.md` (one note flip each);
  - this handoff.
- Chapter: `operations/site-deploys.md` (`:78`, `:134`).
- Lessons: `.context/praxis/lessons/index.yaml`, `schema-generation-invariant.md` and `runbook-corrections-follow-the-record.md`.
- Templates:
  - `.context/praxis/templates/composition-diagram.md`, `generator/product-docs-content.md`, `evaluator/prompt.md`, `documentation/standard.md` and `documentation/deviation.md`;
  - `.frameworks/praxis/routes/create-next-tasks/SKILL.md`.
- Pre-existing and not mine: `tasks/psl-5-review/handoffs/index.yaml` and the untracked review artefacts. This step did not register itself in `handoffs/index.yaml`.

Nothing was staged or committed. No mermaid fence was edited.

## Recommendation

No re-review is needed. L1 and L2 are record text taken verbatim from the report, and L3 is a two-line prose edit with green gates. Next, the documentation step:

- records the four sign-off answers;
- closes the screenshot, analytics and deploy notes;
- re-carries the `@v5` item as `[psl-5-review → psl-6-1]`;
- marks psl-5-review passed;
- points `next_task` at psl-6-1.
