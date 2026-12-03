# Task Creation Result: psl-6-2

## Task overview

psl-6-2 runs `operations/launch.md` Block C: the maker registers `sectioneditorkit.com` as a Search Console Domain property (one new apex TXT record in Cloudflare, the SPF record untouched), submits both sitemaps, requests indexing of the home page and records Bing, then the check fence confirms the apex records and that both sitemaps list only their own host's URLs. A read-only verifier re-reads DNS and every sitemap URL. The task answers the spec's open question about Search Console timing and the docs property, and it routes a still-pending acceptance to follow-up.md (psl-6-4) instead of holding the spec open. It depends on psl-6-1 because Search Console reports "Excluded by noindex" while the header is live.

## Template catalogue patterns referenced

`templates/base/human-gate-pipeline.yaml` rule (i), by reference, with the prompts shaped like psl-6-1's. The verifier adapts `evaluator/prompt.md` (its "Running a chapter fence verbatim" rule for the Block C fence, whose last line is `done` rather than an `echo`), and documentation is `documentation/standard.md` with the runtime switch and Step 3f.

## Validations rationale

`[check-prefix]` (plan: `[]`). The documentation step edits `operations/launch.md` (Block C has three "(unconfirmed)" labels and a "whether a Domain property accepts the docs host's sitemap" sentence the run will settle), and the sweep reads `operations/` (psl-3-review Rec 4). Confirmed in `commands.json`.

## Prompt design choices

Search Console is behind the maker's login, so its statuses are record-only: the runbook asks for the status text as shown with submission and read dates, and the verifier judges the record plus what is publicly checkable (DNS counts, the fence, every sitemap URL answering 200 with no noindex). The verification value is public DNS, but Block C says it need not be written down, so every sweep carries a self-match-proof `google-site-verification[=]` pattern and the verifier prints counts only. DNS propagation can stop the run at step 3; the prompt treats that `blocked` stop and resume as normal. By the maker's decision at task creation (2026-12-02), a pending acceptance makes the documentation step add a dated amendment to acceptance criterion 6's sitemap clause, matching the plan's Success Criteria, so the full-spec review judges the criterion as narrowed rather than as written. Facts probed at authoring (2026-12-02): the apex has one TXT record (`v=spf1 include:spf.messagingengine.com ?all`) and no google record; `_dmarc` reads `v=DMARC1; p=none; rua=mailto:dmarc@sectioneditorkit.com`; `dig` is installed (`/usr/bin/dig`), and the prompts word the check to hold either way (hazard 11); both sitemaps answer 200 with 7 and 35 URLs.

## Concerns and risks

Google may take days to accept a sitemap; the task does not wait for it. Search Console labels drift; each is recorded as a correction. A second property for the docs host would be an undocumented procedure, so it is a `D{n}` if the maker adds one.

## Review rounds

Round 1: `handoffs/task-creation-review-1.md` (a full review over the phase, 101 facts; REQUEST_CHANGES, 7 High, 6 Medium, 15 Low). The maker asked to keep fixing until APPROVE (2026-12-02); every finding naming this task was fixed, and the manifest's last customisation line lists them. Later rounds are saved beside it.

Round 2: `handoffs/task-creation-review-2.md` (delta re-review; REQUEST_CHANGES, 3 High from regressed round-1 fixes, 0 Medium, 5 Low). Fixed for round 3: R2-H1 the DNS-over-HTTPS answer is split one record per line (jq, else node) before any count or print, in psl-6-2 and psl-6-3 runbook and verify and the psl-6-review shell facts; R2-H2 the evaluator's rehearse-publish.sh path from the repo root; R2-H3 the psl-6-5 task-folder sweep carries all six patterns; R2-L1 to R2-L5 (the written-check template and manifest, stale drift and domain wording, a verifier check and a stop value for c_unrun_decision, a dot-safe address pattern, mkdir -p).

Round 3: `handoffs/task-creation-review-3.md` (delta re-review; REQUEST_CHANGES, 1 High, 0 Medium, 1 Low). Fixed for round 4: R3-H1 the DNS split writes `$tmp/<stem>.json` and `$tmp/<stem>.txt` with `<stem>` apex or dmarc, the same files the dig branch writes and the counts read; R3-L1 `$tmp` bound (psl-6-3 dns-before.sh gains `set -euo pipefail` and `tmp="$(mktemp -d)"`; the verify and review copies say to set `tmp` to the printed scratch path).

Round 4: `handoffs/task-creation-review-4.md` (delta re-review; APPROVE, 0 High, 0 Medium, 0 Low; 21 facts true). Its observation O2 (quoted TXT records) went into the psl-6-2 and psl-6-3 verify prompts as a reviewer note; O1 and O3 need no action.
