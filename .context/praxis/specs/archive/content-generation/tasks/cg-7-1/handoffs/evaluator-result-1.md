# Evaluator Result: cg-7-1

## Validations confirmation

`tasks/index.yaml` entry for `cg-7-1` carries `validations: []` (confirmed at line 191). No typecheck/lint/test/build/browser commands apply to this task.

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

## Phase S — Structural Verification

1. `ls .context/praxis/templates/generator/cross-posting.md` — file exists.
2. `git status --porcelain`:
   ```
    M .context/praxis/specs/content-generation/tasks/cg-7-1/handoffs/index.yaml
    M .context/praxis/templates/composition-diagram.md
   ?? .context/praxis/specs/content-generation/tasks/cg-7-1/handoffs/generator-result-1.md
   ?? .context/praxis/specs/content-generation/tasks/cg-7-1/handoffs/process-reflection-generator.md
   ?? .context/praxis/templates/generator/cross-posting.md
   ```
   Exactly the declared deliverables (`cross-posting.md`, `composition-diagram.md`) plus this task's own bookkeeping (`handoffs/index.yaml`, `generator-result-1.md`, `process-reflection-generator.md`). No application source, no `./content/` tree, no real manifest, no write into `.context/marketing/`, and no edits to `translate-to-angle.md`, `draft-de-ai.md`, `de-ai-checklist.md`, `derivative-generation.md`, `log-emit.md`, or `review/content-phase-review.md`. `git diff --stat` on `composition-diagram.md` confirms an 18-line pure-addition diff (no existing content touched).
3. Read `cross-posting.md` in full. All required distinct sections are present: role/goal statement (opening paragraph, lines 3–5 — manual-assist manifest, explicitly "not an automated poster," never posts/schedules/emits into the marketing tree); the "What this step is — and is not" scoping section (lines 5–10, drawing the boundary against `log-emit` and `derivative-generation` by name); context-loading + target-resolution list (`## Context loading and target resolution on startup`, lines 12–26, a five-item ordered resolution ending in the live editorial-calendar read); the per-derivative placement manifest (`## The manifest — one placement row per derivative (load-bearing)`, lines 28–40); post-class-aware placement + the probe→article→derivative slotting motion (`## Post-class-aware placement and the slotting motion`, lines 42–50); the manual-assist boundary as its own load-bearing section (`## The manual-assist boundary (the load-bearing gotcha)`, lines 52–58); the local `./content/{piece}/` storage convention (`## The \`./content/{piece}/\` local-manifest convention`, lines 60–64); a does-NOT-do section (`## What this step does NOT do`, lines 70–90); and an output-format section (`## Output format`, lines 92–96). No structural gap found.

## Phase P — Pattern-Parity

1. **Generator-template family parity.** Compared against `.context/praxis/templates/generator/log-emit.md` and `.context/praxis/templates/generator/derivative-generation.md`. `cross-posting.md` matches the family shape: role/goal opening paragraph, "What this step is — and is not" scoping, `## Context loading and target resolution on startup`, working sections, `## What this step does NOT do`, `## Output format`. Heading style (H2 sections, occasional bolded sub-labels, a mix of prose and short enumerable lists) and prose density match the two siblings closely. It reads as instructions for a future executing agent (second person throughout — "you read," "you never," "your handoff"), not a review prompt and not a conversational session-skill.
2. **Catalogue-registration shape parity.**
   ```
   $ rg -c '^### .generator/cross-posting' .context/praxis/templates/composition-diagram.md
   1
   ```
   The backtick-aware match returns 1 — the H3 subsection `### \`generator/cross-posting.md\`` landed at line 817, immediately after `### \`generator/log-emit.md\``, carrying the "what it is" paragraph (line 819), the "What it contains" paragraph (line 821), a "Suited for" list (lines 823–826), an "Examples" list (lines 828–830), and a "Selection guidance" closing paragraph (line 832) — matching the sibling generator-template entries' per-subsection shape (the generator-template shape per `## How to add a new entry`, not cg-4-1's review-template prose shape). A matching one-line entry exists in `## Template Reference` → Generator Templates at line 1191, immediately after the `generator/log-emit.md` entry. Both surfaces name the identical backtick-wrapped path `generator/cross-posting.md`.

## Phase C — Source-Citation (light-touch)

1. **The manual-assist boundary traces and holds.** `cross-posting.md`'s `## The manual-assist boundary (the load-bearing gotcha)` (lines 52–58) states: "This step produces exactly one thing — the local manifest under `./content/{piece}/` — and does nothing else. It NEVER posts to or authenticates against any external platform... It NEVER schedules a post. It NEVER emits a calendar-piece file or a log entry into the marketing tree — that is `log-emit`'s job... It NEVER writes or mutates any file under `.context/marketing/`. It NEVER edits the derivative files it reads." All five NEVERs present. Cross-checked against `.context/praxis/specs/content-generation/spec.md`:
   ```
   $ rg -n "manual-assist|cross-posting" .context/praxis/specs/content-generation/spec.md
   86: Log-emit drops the calendar-piece and dated log entry into the marketing tree ... Cross-posting produces a manual-assist manifest of what to post and where.
   112: Log-emit lands a calendar-piece plus dated log entry in the marketing tree ... Cross-posting produces a manual-assist what-to-post-where manifest.
   ```
   The spec's requirement — "a manual-assist manifest of what to post and where," with the marketing-tree emission belonging to log-emit — matches `cross-posting.md`'s framing exactly. No High finding: the template authors no posting path, no scheduling, and no write into `.context/marketing/`.

2. **Channel lanes trace to the live editorial-calendar, read at runtime not frozen.** Read `.context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/editorial-calendar-v1.md`:
   ```
   7: ...four lanes — blog/website (1–2 anchor articles per month), Bluesky (1/week, dev facet),
      Mastodon (1/week, self-host facet), and LinkedIn (1/week, agency altitude, Reach-primary).
      The subject confirmed that docs, in-product admin, and the email nurture surface are
      off-calendar...
   13: ...probe posts lead in the weeks before an anchor publishes..., the anchor lands, and
       drive-to-article plus native-value posts trail it for two to three weeks...
   ```
   `cross-posting.md`'s context-loading item 5 (lines 22–23) reproduces these lanes, the off-calendar exclusions, and the slotting motion, sourced explicitly from this session. The runtime-reread instruction is present and load-bearing — quoting line 26 verbatim: *"**Do not hardcode the lane set.** The four lanes named above are this cycle's current lanes, not a permanent fact of the framework. A later cycle may re-lane... Re-read the live `editorial-calendar-v1.md` session at run time, every time, and let what it says win over any list this template (or a prior run) carried forward."* No Medium finding — the lanes are explicitly framed as current, not permanent. No off-calendar surface (docs, in-product, email) is listed anywhere in the template as a placement target; on the contrary, lines 22, 68, and 80 each explicitly exclude those surfaces from placement.

3. **Reads underscored derivative fields as-is; does not normalise or write them.** Read `.context/praxis/templates/generator/derivative-generation.md`, lines 70–84: the working-file schema codeblock confirms `post_class:` and `derivative_of:` (underscored), with `derivative_of:` present only when `post_class: drive-to-article`. `cross-posting.md` line 19 states: "Note the deliberate **underscored** spelling (`post_class:`, `derivative_of:`) — this is `derivative-generation.md`'s own working-file convention. You read these fields as-is; you do **not** normalise them into any other spelling, and you do not edit the derivative files at all." Lines 46 and 56 use these fields only to decide placement (drive-to-article names its anchor from `derivative_of:`), never to write or normalise them. The hyphenated marketing-tree spelling (`derivative-of`) that `log-emit.md` sets is never mentioned in `cross-posting.md` at all — the template correctly stays out of that seam. No finding.

No Phase C findings surfaced.

## Phase Q — Qualitative Review

Read `cross-posting.md` in full via `Read` (untracked file, not in `git diff`).

- **Manual-assist boundary honest and load-bearing**: confirmed — the template frames cross-posting as "a reading aid the human consults, not an actor" (line 3), states "You are not an automated poster" in bold, and closes with "If you are ever tempted to 'just publish it' — don't. The manifest is the deliverable. The human is the poster." (line 58). No optional-posting affordance, no scheduling hook, no marketing-tree write anywhere in the template. No High finding.
- **Per-derivative placement manifest auditable**: confirmed — lines 32–38 enumerate exactly channel, post class, facet/altitude/register, placement guidance, and anchor (drive-to-article only) as the recorded fields, and line 40 states "one placement per derivative... this is not a cross-product," mirroring `derivative-generation.md`'s one-post-per-channel set.
- **Post-class-aware placement**: confirmed — lines 44–48 state the three placement rules (drive-to-article drives to its anchor; native-value stands alone; probe is exploratory), and lines 50 frame the probe→article→derivative rhythm as "placement context, not... a schedule this step commits."
- **Local storage, not marketing-tree**: confirmed — lines 60–64 name `./content/{piece}/cross-posting-manifest.md`, placed alongside `angle.md`, the drafts, the rationale trail, and the `derivatives/` set, explicitly distinct from the template's own basename so the two are never conflated.
- **Places, does not re-derive**: confirmed — line 9 ("you do not re-derive or re-choose which channel gets which facet") and line 78 ("Does not re-derive channels or facets... this step places what already exists, it does not re-choose it"). Channel names are required to match the derivative `channel:` values and the live lanes (`## Channel-name consistency`, lines 66–68).
- **Style adherence**: flowing prose throughout, with markdown reserved for headings, inline code (frontmatter keys, paths), and a small number of genuinely enumerable lists (the manifest's five recorded fields, the boundary's NEVERs) — consistent with the sibling templates' convention.

**Acceptance-Reasoning cross-check.** Read the generator handoff's 9-item Acceptance Reasoning enumeration and verified each item against the live `cross-posting.md` (and, for item 9, against `composition-diagram.md`):

1. Role/goal statement — holds; opening paragraph (lines 3–5) and the "What this step is — and is not" section (lines 5–10) carry exactly the framing claimed.
2. Context-loading + target-resolution list — holds; the five-item ordered list at lines 12–26 matches the description exactly, including the read-only statement at line 24 and the "load-bearing read" framing of item 5.
3. Per-derivative placement manifest — holds; lines 28–40 enumerate exactly the five fields claimed (channel, post class, facet/altitude/register, placement guidance, anchor) and state the one-row-per-derivative contract.
4. Post-class-aware placement + slotting motion — holds; lines 42–50 state the three placement rules and the probe→article→derivative rhythm exactly as claimed.
5. Manual-assist boundary — holds; lines 52–58 reproduce the five NEVERs exactly as claimed (post/authenticate, schedule, emit calendar-piece/log entry, write under `.context/marketing/`, edit derivative files).
6. Local `./content/{piece}/` storage convention — holds; lines 60–64 name the exact filename and rationale claimed.
7. Runtime re-read instruction — holds; line 26's bold "Do not hardcode the lane set" and its closing re-read sentence match verbatim what the handoff cites.
8. Channel-name consistency statement — holds; lines 66–68 require agreement across derivative set / live lanes / manifest rows and instruct flagging drift rather than silently resolving it, exactly as claimed.
9. Catalogue-registration confirmation — holds; independently confirmed both the H3 subsection (line 817) and the Template Reference line (line 1191) name the identical backtick-wrapped path `generator/cross-posting.md`.

No vacuous or contradicted item found. Acceptance Reasoning is substantive and accurate.

Scope containment confirmed (Phase S, item 2) — only the declared deliverables and this task's own bookkeeping were touched.

No qualitative issues found — feedback section omitted.

## Phase Po — Portability (light-touch, deliberate)

```
$ rg -F -e 'SEK' -e 'tom-hopkins' -e 'sek.dev' .context/praxis/templates/generator/cross-posting.md
(zero hits — exit code 1)
```
Zero hits. Checked the current terminology bank at `.context/brand/subjects/wp-component-editor/system/voice.yaml` for any shifted brand/product token beyond the three defaults (`SEK`, `tom-hopkins`, `sek.dev`) — confirmed `SEK` (and its expansion "Section Editor Kit") remains the current brand token (voice.yaml line 11), no newer token found that would need adding to the grep. References to `.context/marketing/subjects/wp-component-editor/…` and the channel names the live editorial-calendar establishes (Bluesky, Mastodon, LinkedIn) are the framework's own subject-bound structure, not leakage, consistent with `log-emit.md` and `derivative-generation.md`'s existing precedent. No Low/Medium finding.

# Verdict
verdict: pass
iteration: 1
