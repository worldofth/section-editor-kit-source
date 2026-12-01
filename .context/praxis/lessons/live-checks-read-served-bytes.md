# Live checks read served bytes

**What we learned**: A live check judges what the host serves, not what the build emitted or a prediction of the host's behaviour. Hosts rewrite markup, add redirects and answer for objects that do not exist yet. Write the check against the served response (status chain, final body, digest), record the first hop and the final status separately, and phrase any expectation about a state that does not exist yet state-robustly ("record the status as found"), never as a predicted value.

**Origin story**: go-live, codified at phase-7-review (Section 2 Suggested Actions). Four instances across Phases 6 and 7:

- Netlify rewrote the marketing form tag (re-quoted, re-ordered, `data-netlify` stripped), so needles proven on local `dist/` failed on the live, working form (gl-6-5 D1; lesson `deployed-html-is-the-hosts-rewrite`).
- The docs host answers a 301 on 20 slashless paths before the 200, a fact the build output cannot show; gl-7-3's per-form link table found it, including the 14 slashless registry links that depend on it.
- The release asset's stable URL is reached through `302`, `302`, `200`, ending on `release-assets.githubusercontent.com` (gl-7-2 Block P and verifier).
- GitHub answered `200` for `blob/main/.github/SECURITY.md` on the empty repo, against the verifier prompt's predicted `404` (gl-7-1 verifier; task-creation round 1 row 18 had marked the prediction `TRUE`).

**When it applies**:
- Any step that probes a deployed site, a public repo, an API or a release URL: verifiers, evaluator-first assessments, runbook Pass blocks, crawls.
- Link checks: request each emitted form, record first status (no follow) and final status (followed), and judge expected hops separately from unexpected ones (see `evaluator/prompt.md` "Live link table").
- Prompts written before a step runs: an expected response from an object that does not exist yet is an expectation to record as found, not a fact to assert.
- Comparing a live page with what was committed: fetch the page (`curl -sS -D <file> -o <file>`, never `-D - | head`), strip comments, `<script>`, `<style>` and tags, collapse whitespace, and `diff` the result against the same strip of a fresh local build of the committed tree. Expect raw-markup differences only from the build-time host (canonical, `og:*`, JSON-LD and docs links built for the production host), the analytics key bundle (the key is set on the host, not locally) and host-injected scripts (Netlify's hud); name each, and treat any other difference as a finding (gl-7.5-2 verifier; phase-7.5-review, `diff` exit 0 over 77 stripped lines). `evaluator/prompt.md` "Live served-bytes comparison" carries the procedure.
- A cited vendor document (a DPA, a sub-processor list, a docs page a notice or chapter rests on) is a live surface too. Re-fetch it at trace time, record its URL, HTTP status and fetch date, and quote the passage the claim rests on; a citation carried from an earlier task is a lead, not evidence. In go-live, the 9 June 2026 Netlify DPA that gl-4-2 cited for the privacy notice had been replaced on 13 November 2026; the gl-8-3 trace re-fetched every cited document and found three notice sentences false (the log-retention, contact-form mail and UK-transfer rows), which gl-8-3a corrected (phase-8-review Section 2 Suggested Action 4; `evaluator/prompt.md` "Live privacy-notice trace" carries the procedure).

**Counter-examples**:
- Pre-deploy gates that are meant to judge the build itself (lint, bundle budgets, a docs-links freshness check): they run on build output by design.
- Byte-for-byte static files: local output is a fair proxy, though one live fetch still costs little.
- At task creation specifically, create-next-tasks Step R1 already covers the fact-table side (item 7; and the future-state rule added at phase-7-review Rec 4). This lesson carries the same rule into every step.

**Validation**: Four instances at codification (go-live gl-6-5 D1, gl-7-3, gl-7-2 Block P, gl-7-1 verifier; phase-7-review Section 2), then applied effectively twice in sub-phase 7.5: the gl-7.5-2 verifier's stripped-text `diff` of the live `/compare/` against a fresh build, and phase-7.5-review's own re-run of it (same result). Generalises `deployed-html-is-the-hosts-rewrite` (the Netlify markup case) to redirects, CDN hops and not-yet-existing objects. Weight 3 (raised from 2 at phase-7.5-review Section 2), category testing.

**Weight 3 -> 4 (go-live phase-8-review, 2026-11-20)**: prescribed or applied in five Phase 8 tasks (gl-8-1's 46-page served-versus-build comparison and its unmodified runs of `launch.md` Blocks A and D; gl-8-2's live form tag; gl-8-3's sentence list taken from the served page; gl-8-3b's per-sentence count on the live page), and the review's own re-run on 2026-11-20 reproduced every served-bytes verdict it sampled (11 of 11 noindex responses; `/privacy/` stripped text equal to a fresh build, 58 = 58 lines). The vendor-document facet above was added from the same review. Origin: go-live phase-8-review Section 2 (Suggested Action 4).
