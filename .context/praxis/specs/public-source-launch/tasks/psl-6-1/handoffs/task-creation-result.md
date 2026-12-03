# Task Creation Result: psl-6-1

## Task overview

psl-6-1 turns the noindex header off on both live sites by `operations/launch.md` Block B, the first block of the official launch. The maker re-runs the precondition fence (both `*.netlify.app` platform hosts still redirect, so they cannot become indexable duplicates), removes `SITE_NOINDEX` from Production on both Netlify sites while previews keep `true`, redeploys each site's unchanged code by `site-deploys.md` Block E, and runs the check fence. A read-only verifier then reads every URL in both sitemaps for an `x-robots-tag` header or a robots noindex meta. It is the first Phase 6 task, and psl-6-2 (Search Console) runs only after it, because Search Console reports "Excluded by noindex" while the header is live.

## Template catalogue patterns referenced

The base is `templates/base/human-gate-pipeline.yaml` rule (i), specified by reference. The prompts follow psl-5-3, this spec's last runbook task, adapted from two sites' deploys to one block with two redeploys. Changes from that precedent: fences are extracted by heading and fence markers with a non-empty and last-line assertion (`evaluator/prompt.md` "Running a chapter fence verbatim", from psl-5-review Section 3 Rec 3, whose origin was the psl-5-3 verifier's empty extraction of this very fence); the deploy-log line is recorded verbatim (psl-5-3 verify Low 1); and the verifier enumerates the noindex domain from the served sitemaps rather than the fence's six paths per host (lesson `enumerate-then-reconcile-for-completeness-contracts`, inventory-domain facet). The verifier adapts `evaluator/prompt.md` with its mechanical and browser phases stripped; documentation is `documentation/standard.md` with its runtime switch.

## Validations rationale

`[check-prefix]`, where the plan had `[]`. The documentation step edits `operations/launch.md` (and possibly `site-deploys.md`), which the sweep reads, and create-next-tasks Step 4 puts a spec-level completeness gate in every task that edits text in its domain (psl-3-review Rec 4). The command `npm run check:prefix --` is in `commands.json`. No TypeScript, PHP or site file changes, so no other gate applies.

## Prompt design choices

The runbook prompt names every header line the verifier reads (rule (i) Field names), records `SITE_NOINDEX` in all three contexts before and after (Block B step 2 says the per-context edit is unconfirmed), and treats a FAIL on the `/does-not-exist/` path alone as the chapter's named weak check, routed through rule (i)'s Threshold departure. The `[psl-5-review → psl-6-1]` note (the first `@v5` purge-workflow run) becomes a runbook item; at authoring the first `@v5` run was due on or after 2026-12-03, so "none yet" is expected and is carried to psl-6-4 by a re-addressed token rather than held. The three overlapping `[psl-5-3 → psl-6-1]` notes close together on the precondition and check outputs, as phase-5-review.md:322 allowed. Facts probed at authoring (2026-12-02): both hosts send `x-robots-tag: noindex`; `/article/` answers 200 with one robots noindex meta; the marketing sitemap lists 7 URLs and docs 35; both `robots.txt` files are open and name their sitemap; `integration.mjs:38-43` prints the two log lines the prompt quotes, and the file is byte-identical in both sites; neither `netlify.toml` nor `_headers` sets an `x-robots-tag` header; both site repos are on `main` = `origin/main` with nothing unpushed (Step R1 item 14).

## Concerns and risks

Two production builds are spent; a failed variable change means a third, which the stop lines route to the maker. Netlify's legacy-plan variable page may change every context together; the chapter already accepts `false` everywhere, so that is a chapter correction, not a departure. A CDN may serve the old header for a minute after a deploy; both runbook and verifier re-read once before recording a failure.

## Review rounds

Round 1: `handoffs/task-creation-review-1.md` (a full review over the phase, 101 facts; REQUEST_CHANGES, 7 High, 6 Medium, 15 Low). The maker asked to keep fixing until APPROVE (2026-12-02); every finding naming this task was fixed, and the manifest's last customisation line lists them. Later rounds are saved beside it.

Round 2: `handoffs/task-creation-review-2.md` (delta re-review; REQUEST_CHANGES, 3 High from regressed round-1 fixes, 0 Medium, 5 Low). Fixed for round 3: R2-H1 the DNS-over-HTTPS answer is split one record per line (jq, else node) before any count or print, in psl-6-2 and psl-6-3 runbook and verify and the psl-6-review shell facts; R2-H2 the evaluator's rehearse-publish.sh path from the repo root; R2-H3 the psl-6-5 task-folder sweep carries all six patterns; R2-L1 to R2-L5 (the written-check template and manifest, stale drift and domain wording, a verifier check and a stop value for c_unrun_decision, a dot-safe address pattern, mkdir -p).

Round 3: `handoffs/task-creation-review-3.md` (delta re-review; REQUEST_CHANGES, 1 High, 0 Medium, 1 Low). Fixed for round 4: R3-H1 the DNS split writes `$tmp/<stem>.json` and `$tmp/<stem>.txt` with `<stem>` apex or dmarc, the same files the dig branch writes and the counts read; R3-L1 `$tmp` bound (psl-6-3 dns-before.sh gains `set -euo pipefail` and `tmp="$(mktemp -d)"`; the verify and review copies say to set `tmp` to the printed scratch path).

Round 4: `handoffs/task-creation-review-4.md` (delta re-review; APPROVE, 0 High, 0 Medium, 0 Low; 21 facts true). Its observation O2 (quoted TXT records) went into the psl-6-2 and psl-6-3 verify prompts as a reviewer note; O1 and O3 need no action.
