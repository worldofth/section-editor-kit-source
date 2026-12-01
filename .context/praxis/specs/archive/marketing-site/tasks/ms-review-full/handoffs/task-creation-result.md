# Task Creation Result — ms-review-full

## Task overview

ms-review-full is the holistic full-spec review that closes the `marketing-site` spec (Phase 999). It depends on all eight phase reviews, which have passed, and on pass it unblocks `ms-final`, the bookkeeping task that moves the spec from `active.yaml` to `completed.yaml`. Its job is the cross-phase gate. That means checking the spec's acceptance criteria against the current state of three repositories, tracing the plan's integration points end to end, re-proving self-containment of both nested repos at their current HEADs, and making sure every deferred item reaches a durable record before the spec's history stops being consulted.

## Template catalogue patterns referenced

The composition is the standard review pipeline (review, human-decision, review-fix, documentation). `review/prompt.md` adapts `templates/review/full-spec-review.md` as a spine-preserving overlay. It defers the three-section spine and output scaffold to the base template, and adds focus areas plus one `## Phase 999-Specific Analyses` appendix after Section 3. Its structure follows the most recent closure, `rest-security-hardening`'s rsh-review-full. Its deferral handling follows docs-site's ds-review-full, which produced `docs-site/follow-up.md` and annotated a locally-validated, live-deferred AVL row as closed-with-deferral. `review/human-decision.md` keeps the template's three gates, and `review/review-fix.md` keeps the scope-honouring clause. `documentation/prompt.md` uses `documentation/review.md`.

Two template changes landed after the rsh closure prompts were authored, and both are reflected here. The first is full-spec-review section 5b (AVL terminal-state audit). The second is the coordination-note register narrowing to `progress/` plus `spec.md`, from ms-8-review's template updates. The phase-review template's Search-Tool Discipline additions (nested-repo visibility, `rg -P`, the zsh traps) are carried into the reviewer's context loading because the full-spec template does not yet contain them.

## Validations rationale

`validations: []`, per the review-task convention. The gates the reviewer runs are review activities, not task validations. They are the fresh-clone gates per nested repo, the seven site tokens from `commands.json` (`marketing-build`, `marketing-type-check`, `marketing-test`, `docs-build`, `docs-type-check`, `docs-test`, `docs-check-field-reference`, all confirmed present), and the four monorepo root gates (`type-check`, `lint`, `test`, `build`, all present). No PHP gate is included, because the spec changed no PHP and the reviewer verifies `site/` is untouched.

## Prompt design choices

The prompt is built around three facts about the post-extraction state that the base template does not anticipate.

First, the template's changed-files step is wrong for this spec. A monorepo diff over the spec range reports both sites as deleted. The prompt therefore replaces that step with a three-source enumeration and gives the reviewer the anchoring SHAs: `648bc18d` (first spec commit), `062f57b8` (pre-untrack tree), `d8a614a`/`32e17b9` (marketing-site), and `7b7a388`/`de24602` (docs-site). Each comes with an instruction to confirm rather than trust it.

Second, the last self-containment proof is stale. ms-8-review's review-fix committed changes to the kit build script, the shipped ZIP, `netlify.toml` and the ignore rules inside both nested repos after that review's fresh-clone run. The closure re-proof re-runs the full set. It adds the root gates, because ms-8-review's High finding was a red root lint caused by nested-repo traversal. It also adds a `site/` empty-diff check, because Phase 6 pre-built a committed theme and fixture isolation should hold across the whole spec range.

Third, several deferrals have no greppable home. The predecessor briefing (an Explore pass over all eight phase-review handoff sets) found that ms-5-review's launch-gating impressum caveat survives only as prose in `session-020.md`. It also found that ms-8-review explicitly asked closure to merge `[ms-8-2]` into `[ms-7-2]` and to carry the remotes deferral into a closure record. Appendix sections D–F turn that into a reconcile-every-item step, and route the result into a proposed `follow-up.md` written by review-fix only on approval.

Two integration seams were verified against source at authoring time and are framed for assessment, not pre-judged. The `@astrojs/sitemap` filter excludes `/article` by hardcoded string rather than `SHOW_ARTICLES`, which matters because the plan said un-hiding must not become a hunt. The maker contact email is hardcoded in two files, a sanctioned ms-5-1 deviation that still weighs against the single-edit-swap requirement. `siteUrl` was also checked: it is a documented forward-facing export, not an accidental orphan, so the reviewer is asked to assess the design rather than flag dead code.

Note states are phrased state-robustly, as the phase-review template requires. A5 and the coordination notes are described as they stood at authoring, with an instruction to read their current state. The human-decision script adds four sign-offs that settle accepted risks rather than facts. Its browser sidebar is adapted to this spec's built-output agent-browser gate, and is placed in the main thread, which reliably holds agent-browser permissions.

The five prescribed lessons are embedded where each pitfall arises: `test-failures-never-out-of-scope` at the gate runs, `nested-repo-extraction-inheritance-breaks` at search and enumeration, `flip-avl-row-at-validating-phase-not-closure` at the AVL audit, `enumerate-then-reconcile-for-completeness-contracts` at the note sweep, kit README copy sweep and untokenized deferrals, and `agent-git-discipline` at git usage and the multi-repo commit model. No static context files were added; every reference is a live project file the reviewer reads at runtime.

## Concerns and risks

The review is large: three repositories, a full gate re-run including two fresh clones, and a seven-part appendix. An opus reviewer can carry it, but the gate runs are slow, and the `npm ci` fallback (copying `node_modules`) is documented in case registry access fails. The coordination-note merge is the subtlest instruction chain. Review-fix flips older copies and hands any new token (merged or impressum) to the documentation step as a complete line, which documentation emits as-is in the closure session. This is because historical note bodies are never rewritten and `follow-up.md` is not part of the register. A haiku documentation step could mishandle this, so the prompt asks it to quote the token verbatim from the review-fix handoff and to run a consistency `rg`. Finally, review-fix may touch three repositories. The per-repository changed-files list and the split commit plan exist so the orchestrator never `git add -f`s a site back into the monorepo.

## Revisions at the create-next-tasks review gate

The phase review returned "minor issues", with two Highs, and the human chose "fix all". The following changes were applied.

H1: the reviewer now runs `git log 648bc18d~1..062f57b8 -- marketing-site docs-site | rg -v '\[ms-'` and treats each result as unreviewed spec-range work. This surfaces `f234f60d`, a human commit made outside the pipeline that made the SiteHeader wordmark a home link with `aria-current` and added Astro 7.3.6 workaround comments. No phase review had seen it. The human-decision browser sidebar no longer claims "no rendered component changed". Option (a) is now recommended and checks the wordmark, and option (b) must justify the un-tested header change.

H2: the coordination-note handoff now follows a single register model, the docs-site precedent. The newest existing `(open)` copy of each still-deferred note stays as the single live copy. Older copies are flipped. The A5 row's `[ms-7-1]` token is the one allowed anchor duplicate. No existing body is ever rewritten, so the stale wp.org URL in the `[ms-6-2]` body is corrected only in `follow-up.md`. The only new tokens are the merged `[ms-7-2 + ms-8-2]` token and an impressum token, which review-fix writes verbatim under a `## New register tokens for documentation` heading, together with an expected post-fix sweep list. The haiku documentation step copies those tokens and checks its sweep against the list instead of composing note bodies.

M1 added appendix subsection G (closure re-proof gate results), so the gate table has a home inside the spine. M2 requires an exact terminal `Current Status` text for A5; the bare word `Pending` may not remain. M3 forbids review-fix from writing a progress session, because documentation owns session `last_session + 1`. M4 adds the deviation-budget overrun (19 against the plan's 6–8) to the retrospective. M5 adds three items to section E: ms-5-review's live-config confirmation of the EU-region and retention figures, the stale "pending legal review" comment in `terms.astro`, and the Astro 7.3.6 reminder. It also corrects the impressum's "only as prose" claim.

The Lows: the `SHOW_ARTICLES` check now names the real gating sites and states that `robots.txt.ts` is deliberately ungated (L4). The three missing shell traps were added (L5). The monorepo-diff description was corrected (L6). The note sweep is pasted verbatim and compared against an expected list that distinguishes prose mentions (L7). The Decision 2 and 3 candidates are prefixed "only if the report raises them" (L9). The commit timing is now explicit: the orchestrator commits all repositories once, after documentation, using documentation's per-repository plan (L10). The human-decision spot-check also asserts a clean marketing-site status after its in-place build (L1).

## Revisions at the second create-next-tasks review gate

The re-review found all first-round findings resolved and raised three Mediums and eight Lows, mostly side effects of the first revisions; the human chose "fix all" again.

M1: review-fix's edits are uncommitted until after documentation, and a plain `git clone` copies HEAD, so its fresh-clone re-proof would have checked the old tree. It now runs a clone-with-delta build instead: a scratch clone plus `git diff --binary HEAD | git apply` plus copied untracked files, inside the fenced `mktemp -d` exception. M2: at closure, the template's option (b) (delegate residual gates downstream) is removed, because no step after review-fix runs tests. If a gate cannot run, review-fix says so, and documentation marks the task failed so the orchestrator holds `ms-final`.

The Lows: handed-over tokens are complete lines, so documentation emits them as-is (L1). One canonical merge-flip text is used everywhere, `(closed: merged into the session-NNN closure token)`, applied to every `[ms-7-2]` and `[ms-8-2]` copy without chaining (L2). APPROVE is now explicitly unavailable whenever a closure sign-off needs an edit (L3). Review-fix may reword A5's contradicting "stays Pending" prose sentence but never the embedded token (L4). Documentation's self-grep expects exactly the number of new tokens, and its prose may not contain the literal marker (L5). Stale manifest and handoff metadata were corrected (L6). The `terms.astro` comment fix now runs the three marketing gates plus the clone-with-delta build, and forbids the literal `<script` substring that breaks `astro dev` on Astro 7.3.2–7.3.5 (L8).

## Revisions at the third create-next-tasks review gate

The human chose "fix all" a third time. N1 (Medium): the M2 hold path was wrong about orchestrator behaviour. A `failed` status without a `failure_count` increment makes `work-next` silently retry forever. The path now increments the count, points `next_task` back at `ms-review-full`, and says the retry re-runs the closure re-proof against the committed HEADs with a fresh human decision, stopping after three failures. It also adds a `failed (closure gates unrun)` commit variant and marks nested-repo commits `UNVERIFIED`. Review-fix signals the case with a `## Unrun closure gates` heading.

N2: the clone-with-delta procedure is now one `bash` heredoc run in a single call, because the interactive shell is zsh and does not keep state between calls. It has the fence and top-level assertions, a `diff --quiet` guard against `git apply`'s empty-patch exit 128, `mkdir -p` for new directories, an `npm ci` fallback, and exit codes captured per gate. Review-fix's git rule now carves out the scratch clone explicitly. N3: the literal-marker ban covers the whole closure session apart from the new-token lines, and a self-grep mismatch is fixed in the agent's own session file. N4: the APPROVE wording matches the routing paragraph (review-fix may still apply Decision 2/3 edits). N5: review-fix may align A5's `Validated When` prose cell, and the reviewer proposes text for every contradicting prose cell but never for token text. The documentation prompt's Step 3 tail was split into ban, sweep, and self-grep paragraphs, and the manifest's "fresh-clone build" wording was corrected.

## Known open items at approval (fourth review pass, not applied)

The human approved after the fourth review pass without applying its findings. They are recorded here so the orchestrator can compensate at runtime.

The one that matters operationally is the retry path. If the documentation step takes the unrun-gates path and work-next retries the pipeline, a retry where the human chooses APPROVE skips review-fix. The documentation step could then read the previous attempt's `review-fix-result-1.md`, which still carries its `## Unrun closure gates` heading and new-token entries, and fail the task again. To compensate, the orchestrator should pass only the current attempt's handoffs to the documentation step, the highest iteration per step, or move the stale review-fix handoff aside before dispatch.

The remaining items are minor:
- A gate that ran but stayed red has no dedicated heading signal; watch the review-fix handoff's validation results.
- The self-grep pattern counts only `(open` tokens.
- The gate-re-run trigger list omits `package-lock.json`, `tsconfig.json`, `vitest.config.ts`, `.gitignore`, and `.nvmrc`.
- The prescribed commit subjects exceed 72 characters.
- Sign-off 1 shows only A5's status cell, not the reviewer's other proposed cell text.
- The clone-with-delta heredoc has hardening gaps: an `npm ci` fallback on any error, an unchecked untracked copy, no cleanup trap, npm inheriting stdin, and an indented closing `EOF` in the markdown.
- The retry's plain clone assumes the nested commits landed.
- The session type and commit variant for an APPROVE with only lesson or template edits is unspecified.
