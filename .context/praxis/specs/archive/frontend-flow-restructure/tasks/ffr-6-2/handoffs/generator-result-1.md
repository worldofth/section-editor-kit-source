# Generator Result — ffr-6-2

## What was implemented

Updated `.frameworks/frontend/routes/design/adversarial-pre-read.md`'s substrate references so the reviewer's input contract matches the Astro composition-model variant primitive ffr-6-1 landed in `design/SKILL.md`, instead of the retired raw-standalone-Tailwind-HTML primitive. This is a targeted wording update, not a rewrite: the reviewer's methodology (three-artefact-plus-variant read, budget-adherence synthesis, `limitations` caveat, derived-not-felt disposition, no-pass/fail/no-ranking rule, output contract, leaf boundaries) is untouched.

Four substrate references were migrated (two named explicitly by the task prompt, plus two more surfaced by the producer-consumer reconciliation against the live `design/SKILL.md`):

1. **Input contract's "plus the variant itself" (line 7)** — now "plus the variant's `.astro` markup," naming the primitive explicitly so a reviewer reading the prompt knows the fourth input is an `.astro` file, not raw HTML.
2. **Direction-contract declaration's mechanism (line 9)** — old wording called it "the variant's Phase 2 HTML-comment declaration," which presumed the direction-contract lived as an HTML comment in a raw standalone file. `design/SKILL.md` line 89 states plainly that the direction-contract is "a comment block at the top of its `.astro` frontmatter fence" that "never reaches the built HTML." Updated to "the variant's Phase 2 comment-block declaration, authored at the top of the variant's `.astro` frontmatter fence" — this was not one of the two examples named in the task prompt's "Change:" list, but it is the same substrate-mismatch shape the runtime-read list flagged ("any 'the variant HTML' phrasing that presumes a raw standalone HTML file"), and it is load-bearing for the input-contract cell that names the direction-contract artefact, so I fixed it in scope rather than leaving a stale mechanism description sitting one bullet away from the corrected "variant itself" line.
3. **"No browser, no re-render" path reference (line 17)** — old text prohibited "open `{target}/{page}/{variant}.html`" (an ambiguous bare relative path). Reconciled to the built-output's served URL per `composition-model.md`'s path contract: "open the built output's served URL (`http://localhost:5173/{target}/{page}/{variant}.html`)". The prohibition itself (the reviewer never opens a browser, never re-runs the gate scripts) is unchanged — only the path shape it names was corrected. Also updated "the variant HTML and direction-contract you were handed" → "the variant's `.astro` markup and direction-contract you were handed" in the same sentence.
4. **Limitations-caveat comparison (line 21)** — "against what the variant's HTML/CSS appears to author" → "against what the variant's `.astro` markup appears to author," so the load-bearing caveat comparison (thin/empty `animations` array vs. what the markup actually authors) reads the correct file type.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/frontend/routes/design/adversarial-pre-read.md` — four substrate-reference wording updates (input-contract "variant itself" description, direction-contract mechanism description, built-output path shape, limitations-caveat markup reference). No frontmatter exists in this file (confirmed by full read) so nothing to preserve/restructure there. No methodology section touched.

## Sweep Table

| Candidate site | Decision | Reason |
|---|---|---|
| Line 7, Input contract intro — "plus the variant itself" | fix | Explicitly named in task prompt's Change list; now names `.astro` markup |
| Line 9, direction-contract bullet — "HTML-comment declaration" | fix | Not explicitly named in task prompt's two bullet examples, but is the same substrate-mismatch shape ("the variant HTML phrasing that presumes a raw standalone HTML file") the runtime-read list flagged; `design/SKILL.md` line 89 confirms the mechanism is a frontmatter-fence comment block, not an HTML comment |
| Line 17, "No browser, no re-render" — `open {target}/{page}/{variant}.html` | fix | Explicitly named in task prompt's Change list; reconciled to composition-model.md's served-URL contract |
| Line 17, same sentence — "the variant HTML and direction-contract you were handed" | fix | Same "variant HTML" phrasing pattern flagged by the runtime-read list |
| Line 21, limitations caveat — "the variant's HTML/CSS appears to author" | fix | Explicitly named in task prompt (the load-bearing limitations-caveat comparison must read `.astro` markup correctly) |
| Line 43, Boundaries — "the variant you were handed" | skip | Generic phrasing that does not presume raw HTML (no "HTML" token present); not flagged by the task's Change list or the runtime-read list's "variant HTML" pattern; left untouched to keep the diff minimal and substrate-agnostic wording intact |
| Output contract section (lines 31–39) | skip | No substrate references — describes the read's shape (starting read / grounding observations / what-warrants-the-eye), not the input primitive |
| Disposition / Budget-adherence sections (lines 19–29) | skip | Methodology sections; explicitly out of scope per task prompt's "Do NOT change" list |

## Deviations

One minor deviation from the task prompt's literal "Change:" list: I fixed a third substrate reference (line 9's "HTML-comment declaration" → frontmatter-fence comment-block description) that the prompt's two bulleted examples did not name explicitly, but that the prompt's broader runtime-read-list guidance ("any 'the variant HTML' phrasing that presumes a raw standalone HTML file rather than an `.astro` variant") does cover. Reasoning: this is the exact substrate-mismatch shape the task exists to fix, sitting one line below the corrected "variant itself" reference in the same bullet the input contract's first artefact describes, and it directly contradicts `design/SKILL.md` line 89 ("Living in the frontmatter fence, the direction-contract never reaches the built HTML"). Leaving it unfixed would have left a producer-consumer drift the reconciliation check below was specifically designed to catch. No other deviations.

## Producer-consumer reconciliation (cell-for-cell)

`design/SKILL.md` Phase 3 (line 109) hands the reviewer exactly four inputs:

1. The variant's Phase 2 direction-contract declaration (thesis, budget-profile, in/out-of-box basis) — SKILL.md line 89 clarifies this lives as a comment block at the top of the `.astro` frontmatter fence.
2. The detector floor findings the determinism-envelope call returned for it.
3. The motion manifest the motion pass returned for it.
4. "the variant's own `.astro` markup — the file the route already has open in the Astro tree."

SKILL.md line 109 states explicitly: "the handover matches the four-input contract `adversarial-pre-read.md` expects (three data artefacts plus the variant itself)."

Reconciled against the now-updated reviewer prompt's Input contract (line 7 + its three bullets):

| Reviewer prompt cell | design/SKILL.md producer cell | Match |
|---|---|---|
| "three data artefacts plus the variant's `.astro` markup" (line 7) | "three data artefacts plus the variant itself" / "the variant's own `.astro` markup" (SKILL.md line 109) | Match — both now name `.astro` markup explicitly |
| Direction-contract declaration, now described as a comment block "authored at the top of the variant's `.astro` frontmatter fence" (line 9) | "direction-contract comment block at the top of its `.astro` frontmatter fence" (SKILL.md line 89); handed over as "that variant's Phase 2 direction-contract declaration (thesis, budget-profile, in/out-of-box basis)" (SKILL.md line 109) | Match |
| Detector floor findings array from `runDesignFloor()` (line 10) | "the detector floor findings the determinism-envelope call above returned for it" (SKILL.md line 109) | Match — unchanged, no drift |
| Motion manifest object from `runDesignMotion()` (line 11) | "the motion manifest the pass immediately above returned for it" (SKILL.md line 109) | Match — unchanged, no drift |

All four cells reconcile cell-for-cell against the live, reworked `design/SKILL.md`. No cell is expected by the reviewer and omitted by the producer, and no cell is produced by design and unexpected by the reviewer.

## Path-reference preflight

`composition-model.md` (read live) states the built-output path contract in its "The Astro static-subset conventions" section: "A page authored at `src/pages/<target>/<page>/<variant>.astro` builds to `dist/<target>/<page>/<variant>.html` and is served at `http://localhost:5173/<target>/<page>/<variant>.html`... preserved by `build.format: 'file'` in `astro.config.mjs`." `design/SKILL.md` Phase 3 (line 100) independently uses the identical served-URL shape for its own `agent-browser` navigation: `http://localhost:5173/{target}/{page}/{variant}.html`. The reviewer prompt's updated "No browser, no re-render" section now names the same shape verbatim. No stale path shape remains in the file (confirmed via `rg -n "HTML|variant itself|\.html"` before and after the edits — the only remaining `.html` reference is the corrected served-URL string).

## Methodology-unchanged confirmation

Re-read the full updated file end-to-end (44 lines). Confirmed unchanged, byte-for-byte apart from the four substrate edits above: the three-artefact-plus-variant read framing (Input contract intro sentence structure), the `limitations` caveat's "not captured, never no motion" rule, the Budget-adherence judgement section (out-of-box = maxed-expressive-budget-with-fundamentals-intact; floor-violation-wearing-a-budget-max-costume framing), the Disposition section (derived not felt, no pass/fail, no ranking, no winner, human overrides), the Output contract (starting read + grounding observations + what-warrants-the-eye), and the Boundaries section (leaf, no further dispatch, three-artefacts-plus-variant scope). No frontmatter exists in this file to preserve or restructure.

## git status confirmation

```
$ git status --porcelain
 M .frameworks/frontend/routes/design/adversarial-pre-read.md
```

Only `adversarial-pre-read.md` shows as modified. No other file in `design/SKILL.md`, `composition-model.md`, the pin templates, or elsewhere was touched. (Task-folder bookkeeping — this handoff file and the process-reflection file — are new untracked files under `.context/praxis/specs/frontend-flow-restructure/tasks/ffr-6-2/handoffs/`, not shown by `git status --porcelain` output above since that check ran before this handoff was written; standard task-folder bookkeeping, no source-code or framework-reference files beyond the declared write surface were touched.)

## Lessons applied

- **`handoff-runtime-read`** (weight 5) — Re-read the live `design/SKILL.md` Phase 3 section (lines 89, 100, 109) and the live `composition-model.md` path contract at runtime rather than trusting the task prompt's paraphrase of ffr-6-1's output, per the task prompt's own "Predecessor Output... RUNTIME dependency" instruction. This surfaced the exact wording SKILL.md uses ("comment block at the top of its `.astro` frontmatter fence") which the task prompt's paraphrase did not spell out, and which grounded the additional line-9 fix.
- **`spec-assumption-verification`** (weight 3) — Did not assume the reviewer prompt's "HTML-comment declaration" phrase was in scope by default; verified it against the live `design/SKILL.md` producer-side description before deciding to fix it, and recorded the reasoning explicitly in Deviations rather than silently expanding scope.
- **`cross-source-schema-parity`** (weight 5) — Applied the cell-for-cell reconciliation discipline between the reviewer prompt's Input contract (consumer) and `design/SKILL.md`'s Phase 3 handover (producer), producing the reconciliation table above, rather than trusting a visual skim of the two files.
- **`agent-git-discipline`** (weight 3) — No `git commit` run; orchestrator owns all commits.

## Coordination notes

None. This task's write surface is a single file (`adversarial-pre-read.md`) with no sibling-task dependency; `design/SKILL.md`, `composition-model.md`, and the pin templates were read-only runtime references, not touched.
