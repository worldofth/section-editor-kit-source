# Task Creation Result: psl-6-3

## Task overview

psl-6-3 runs `operations/launch.md` Block D again now that the noindex header is off (the maker reads four share previews in an Open Graph debugger, and the image check confirms each page's `og:image` answers as an image), then decides Block E: DMARC moves from `p=none` to `p=quarantine` today only if the maker reads 2 to 4 weeks of clean reports (spec D17); otherwise the decision and its earliest dates are recorded and handed to follow-up.md (psl-6-4). `reject` is always handed on. A read-only verifier re-checks the four pages' metadata and image sizes and the DNS records against the decision.

## Template catalogue patterns referenced

`templates/base/human-gate-pipeline.yaml` rule (i), by reference, shaped like psl-6-1 and psl-6-2. The verifier adapts `evaluator/prompt.md` with its "Running a chapter fence verbatim" rule (Block E's fence is also placeholder-substituted, with every occurrence of `<DMARC_POLICY>` replaced and the absence of a leftover token asserted). Documentation is `documentation/standard.md` with the runtime switch and Step 3f.

## Validations rationale

`[check-prefix]` (plan: `[]`): the documentation step edits `operations/launch.md` and, on `quarantine`, `operations/accounts.md`, both read by the sweep (psl-3-review Rec 4). Confirmed in `commands.json`.

## Prompt design choices

A third party's view of a page is the maker's read (lesson `headless-browser-is-not-a-visitor`): the runbook never drives a debugger, and the verifier checks what is publicly checkable (tags present once, image status, type and pixel size read from the bytes, the pages indexable). The DMARC decision is recorded as a verbatim reply plus counts-only report figures, so psl-6-review and psl-6-4 can judge it without reading mail. Both earliest dates are always recorded, so follow-up.md has them whichever way the decision goes; `reject_earliest` is 14 days after quarantine, Block E's stated handbook choice. On `quarantine` the `accounts.md` reference table's `_dmarc` row goes stale, so the runbook records it as a correction; Block E stays in `unrun_blocks` because its `reject` half has not run. The spec's DMARC open question is answered in What We Don't Know by the documentation step. Facts probed at authoring (2026-12-02): each of the four pages serves `og:title`, `og:description`, `og:image`, `og:image:width` 1200 and `og:image:height` 630 (`marketing-site/src/layouts/BaseLayout.astro:84-85` for the title and description, `:89-91` for the image and its width and height; the docs home's tags come from `docs-site/astro.config.mjs`; corrected at round 1, H7), and each image is a 1200 by 630 PNG (`/og/home.png`, `/og/compare.png`, `/og/starter-kit.png`, docs `/og/default.png`); `_dmarc` reads `p=none`; the "DMARC reports" folder auto-purges after 180 days (`operations/accounts.md:248`, `data-retention.md:122`), so every report since 2026-11-18 is still readable; `file` is installed.

## Concerns and risks

On 2026-12-02 only two weeks have passed, the bottom of D17's range, so a hand-on is likely and sanctioned. A test message in spam after `quarantine` is a stop with the maker choosing to revert (a `D{n}`). The verifier cannot read the reports or the debugger; it judges their record.

## Review rounds

Round 1: `handoffs/task-creation-review-1.md` (a full review over the phase, 101 facts; REQUEST_CHANGES, 7 High, 6 Medium, 15 Low). The maker asked to keep fixing until APPROVE (2026-12-02); every finding naming this task was fixed, and the manifest's last customisation line lists them. Later rounds are saved beside it.

Round 2: `handoffs/task-creation-review-2.md` (delta re-review; REQUEST_CHANGES, 3 High from regressed round-1 fixes, 0 Medium, 5 Low). Fixed for round 3: R2-H1 the DNS-over-HTTPS answer is split one record per line (jq, else node) before any count or print, in psl-6-2 and psl-6-3 runbook and verify and the psl-6-review shell facts; R2-H2 the evaluator's rehearse-publish.sh path from the repo root; R2-H3 the psl-6-5 task-folder sweep carries all six patterns; R2-L1 to R2-L5 (the written-check template and manifest, stale drift and domain wording, a verifier check and a stop value for c_unrun_decision, a dot-safe address pattern, mkdir -p).

Round 3: `handoffs/task-creation-review-3.md` (delta re-review; REQUEST_CHANGES, 1 High, 0 Medium, 1 Low). Fixed for round 4: R3-H1 the DNS split writes `$tmp/<stem>.json` and `$tmp/<stem>.txt` with `<stem>` apex or dmarc, the same files the dig branch writes and the counts read; R3-L1 `$tmp` bound (psl-6-3 dns-before.sh gains `set -euo pipefail` and `tmp="$(mktemp -d)"`; the verify and review copies say to set `tmp` to the printed scratch path).

Round 4: `handoffs/task-creation-review-4.md` (delta re-review; APPROVE, 0 High, 0 Medium, 0 Low; 21 facts true). Its observation O2 (quoted TXT records) went into the psl-6-2 and psl-6-3 verify prompts as a reviewer note; O1 and O3 need no action.
