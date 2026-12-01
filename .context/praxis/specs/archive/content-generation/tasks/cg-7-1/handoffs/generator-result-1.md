## What was implemented

Authored the `cross-posting` generator template — the seventh and lightest generator template in the content-generation pipeline family (following `translate-to-angle.md`, `draft-de-ai.md`, `derivative-generation.md`, `log-emit.md`). The template is the prose a future executing agent follows to produce a manual-assist "what to post, where" manifest: a plan pairing each derivative in a finished content piece with its channel placement, so a human knows what to post and where. It is deliberately non-actor: it never posts, schedules, or emits into the marketing tree — that boundary is stated repeatedly and explicitly throughout, per the task's "load-bearing gotcha" framing.

Also registered the template in `composition-diagram.md`'s catalogue, in scope per the task prompt (not deferred to review-fix), following the in-task-registration precedent `cg-3-2`, `cg-5-1`, and `cg-6-1` established (departing from `cg-2-1`'s original deferral).

Design decisions I made (the plan delegated shape, storage, and slotting-motion framing to me):

- **Manifest filename**: `./content/{piece}/cross-posting-manifest.md`, deliberately distinct from the template's own basename (`cross-posting.md`) so a future content spec's prose cannot conflate the template with the artefact a piece produces from it. Stated explicitly in the template's own "local-manifest convention" section.
- **Manifest shape**: a single table-oriented artefact (framing left as the executing agent's latitude, per the task prompt), one row per derivative, columns for channel / post class / facet-altitude-register / lane placement guidance / anchor (drive-to-article only) — deliberately one row per derivative, not a channel×class cross-product, mirroring `derivative-generation.md`'s one-post-per-channel set.
- **Live-lane re-read discipline**: rather than hardcoding the current cycle's four lanes (blog/website, Bluesky, Mastodon, LinkedIn) as permanent framework fact, the template names them only as "as of this writing" and instructs the executing agent to re-read the live `editorial-calendar-v1.md` session every run and let it win, since a later cycle may re-lane.

## Files changed

- `/data/projects/wp-component-editor/.context/praxis/templates/generator/cross-posting.md` — new file (96 lines). The cross-posting generator template: role/goal framing (manual-assist manifest, not a poster, not a marketing-tree emission); context loading + target resolution (piece derivatives + `angle.md` facet map + subject/cycle resolution + live editorial-calendar read); the one-placement-per-derivative manifest contract; post-class-aware placement situated in the probe→article→derivative slotting motion; the manual-assist boundary as load-bearing prose; the `./content/{piece}/cross-posting-manifest.md` local-artefact convention; the channel-name-consistency check; a "What this step does NOT do" section; and an output-format section pointing at the generator-result handoff format.
- `/data/projects/wp-component-editor/.context/praxis/templates/composition-diagram.md` — two edits, both confirmed to name the same file:
  - Added the H3 subsection `` ### `generator/cross-posting.md` `` under `## Generator Templates` (landed at line 817, immediately after the `` ### `generator/log-emit.md` `` subsection and before `` ### `generator/cross-source-schema-parity-briefing.md` ``), following the standard per-subsection shape (what-it-is paragraph, "What it contains" paragraph, "Suited for" list, "Examples" list, "Selection guidance" paragraph) that `log-emit.md`'s and `derivative-generation.md`'s subsections use.
  - Added the matching one-line entry to `## Template Reference` → Generator Templates (landed at line 1191, immediately after the `generator/log-emit.md` entry), summarising the same contract.

I re-grepped both surfaces post-write (`rg -n 'cross-posting.md' composition-diagram.md`) and confirmed exactly three hits: the H3 heading (817), the H3 body's Selection-guidance paragraph naming itself once more (832, expected — it names its own file when contrasting against siblings, same pattern `translate-to-angle.md`'s and `draft-de-ai.md`'s subsections use), and the Template Reference list line (1191). Both registration surfaces name the identical backtick-wrapped path `generator/cross-posting.md`.

## Deviations

None. I followed the task prompt's structure and boundaries as given. Two points worth naming as design latitude the prompt explicitly delegated (not deviations from an instruction, but decisions I made where the prompt said "your design latitude" or "your latitude"):

1. The manifest filename (`cross-posting-manifest.md`) — the prompt named this as "the natural shape" but left the exact name to me; I used exactly the prompt's suggested example.
2. The manifest's table-vs-other framing — the prompt said "a table is the natural shape, but the framing is your latitude"; I described it as table-oriented without prescribing a literal markdown table syntax in the template itself, so a future executing agent has room to adapt to the piece's actual derivative count.

No content spec, `./content/` tree, real derivatives, or real manifest was authored — none of `translate-to-angle.md`, `draft-de-ai.md`, `de-ai-checklist.md`, `derivative-generation.md`, `log-emit.md`, `review/content-phase-review.md`, the marketing corpus, or the marketing templates were touched. No tests, type-checks, lint, or build were run (none apply to markdown authoring). No progress entries or task-status updates were written. No `git` staging or commits were run.

## Lessons applied

Phase 7 prescribes no lessons — the plan notes this phase is a small single-deliverable manifest template with no matching risk pattern from the lessons index. I read `.context/praxis/lessons/index.yaml` in full per the task's read-before-you-write instruction and confirm no lesson entry matches this task's shape closely enough to warrant citing.

Two light disciplines were embedded per the task prompt's "Disciplines to apply" section (not drawn from the lessons index, but named explicitly in the task prompt as sensible defaults):

1. **Read the live sources, do not freeze them.** The template's "Context loading and target resolution on startup" section instructs the executing agent to read every source live and let the live file win over any paraphrase; its closing paragraph in that section states explicitly "Do not hardcode the lane set" and instructs a re-read of `editorial-calendar-v1.md` "at run time, every time." This is the same template-author-embeds-runtime-reverification instinct `spec-assumption-verification`'s sub-pattern (and `cg-2-1`/`cg-6-1`'s prior applications) embed, applied here as a light default rather than a prescribed lesson.
2. **Channel-name consistency.** The template's dedicated "Channel-name consistency" section states the manifest's channel names must agree across the derivative set, the live lanes, and the manifest's own rows, and instructs the executing agent to flag — not silently resolve — any channel present in one surface but absent from another.

## Acceptance Reasoning

Enumerating the contract the deliverable meets, keyed to the task prompt's "What the deliverable template must contain" and "Disciplines to apply" sections:

1. **Role/goal statement (manual-assist manifest, not a poster, not a marketing-tree emission).** `cross-posting.md`'s opening paragraph (lines 3–5) states the deliverable "reads a piece's already-produced derivatives and the marketing cycle's already-settled channel lanes, pairs them, and stops," names it "the lightest step in the whole framework," and states "You are not an automated poster" in bold. The "What this step is — and is not" section (lines 5–10) restates the log-emit/derivative-generation boundary and the automated-publishing-is-out-of-scope statement explicitly.

2. **Context-loading + target-resolution list.** Lines 12–26, a five-item ordered resolution: (1) target piece, (2) derivative set with the underscored-frontmatter no-normalisation note, (3) `angle.md` facet-map confirmation read, (4) subject id + active cycle resolution mirroring `log-emit.md`, (5) the live `editorial-calendar-v1.md` read named explicitly as "the load-bearing read." Line 26 states plainly the marketing corpus and derivative files are read-only.

3. **Per-derivative placement manifest (channel + post class + facet/altitude/register + lane placement guidance + anchor for drive-to-article).** Lines 28–40, the "The manifest — one placement row per derivative" section, enumerates exactly these five fields as a bulleted list and states explicitly "The set is one placement per derivative... this is not a cross-product."

4. **Post-class-aware placement and the probe→article→derivative slotting motion.** Lines 42–50 state the three post-class placement rules (drive-to-article drives to its anchor, native-value stands alone, probe is exploratory) and reproduce the overlapping slotting motion (probe leads, anchor lands, drive-to-article/native-value trail two-to-three weeks), framed explicitly as "placement context, not... a schedule this step commits."

5. **The manual-assist boundary (no posting, no scheduling, no marketing-tree emission, no editing the derivative files).** Lines 52–58, a dedicated section reproducing the five NEVERs (post/authenticate, schedule, emit calendar-piece/log entry, write under `.context/marketing/`, edit derivative files) plus the "don't just publish it" closing line.

6. **The local `./content/{piece}/` storage convention.** Lines 60–64 name the exact filename `./content/{piece}/cross-posting-manifest.md`, place it alongside the piece's other working artefacts, and state the basename-distinctness rationale explicitly.

7. **The runtime re-read instruction for the live lanes.** Line 26 (bold: "Do not hardcode the lane set") plus the closing sentence of the Context Loading section instructing a run-time re-read every time.

8. **The channel-name consistency statement.** Lines 66–68, a dedicated section requiring agreement across derivative set / live lanes / manifest rows and instructing the agent to flag drift rather than silently resolve it.

9. **The catalogue-registration confirmation (both surfaces).** Confirmed above under "Files changed": `` ### `generator/cross-posting.md` `` H3 subsection at composition-diagram.md:817 and the Template Reference list line at composition-diagram.md:1191, both re-grepped post-write and both naming the identical backtick-wrapped path.

Each claim above cites a concrete section heading or line range in `cross-posting.md` or `composition-diagram.md` that an evaluator can independently re-open and verify against.
