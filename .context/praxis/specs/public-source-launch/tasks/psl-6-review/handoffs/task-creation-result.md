# Task Creation Result: psl-6-review

## Task overview

psl-6-review is the single-phase review of Phase 6 (Launch), the spec's last implementation phase. It re-checks the launched state live: noindex off over every sitemap URL, the Search Console record and DNS, share previews and the DMARC record. It also re-derives `follow-up.md`'s completeness and checks the closure re-export from a fresh clone of the public source repo. It judges the chapters the phase corrected and confirms the spec is ready for the full-spec review: every AVL row terminal, and every open note left with an owner that can act after the spec.

## Template catalogue patterns referenced

The base is `templates/base/review-pipeline.yaml`: review (opus), the main-thread human decision, review-fix (opus) and documentation (sonnet). The review prompt is a spine-preserving overlay on `review/phase-review.md`, in the same shape as psl-1-review to psl-5-review. It keeps the three-section spine verbatim and adds phase-specific analyses only as an appendix after Section 3, never as top-level sections. `human-decision.md`, `review-fix.md` and `documentation/review.md` are adapted lightly. They carry the Phase 6 sign-off points and the rule that a live-site fix is a change plus a deploy and a snapshot fix is a new snapshot commit.

## Validations rationale

`[]`, by the review convention. The review re-runs every gate itself: the Block B to E fences, `check-prefix`, `check-prefix-sweep.test.ts`, the export dry run and the clone's privacy re-scan.

## Prompt design choices

**Open notes.** The notes listed are the register's at authoring (13 in `session-037.md`), phrased so they hold whatever state they are in when the review runs (create-next-tasks Step 3r).

**Closure readiness.** This is the last phase review, so it carries two closure-readiness checks. A non-terminal AVL row is High. An open note left with `psl-final` or a passed task is re-addressed.

**Decided scope.** The decisions made at Phase 6 task creation are listed so the reviewer judges them as decisions: `check-prefix` in four tasks, the AC 6 amendment if acceptance is pending, the address-free webmail guard, and Block C kept unrun.

**The render note.** The owed `release-pipeline.md` render becomes a sign-off point run at the gate in the main thread. The mermaid render is denied to dispatched steps, so the gate is where it can close.

**Next task after a pass.** The documentation step advances `current_phase` to `999`. It notes that `psl-review-full` and `psl-final` still need their task folders authored.

## Concerns and risks

The review runs live probes against both hosts, DNS and GitHub's unauthenticated API (60 requests an hour), so it should keep its API calls few. Search Console and the DMARC reports are readable only by the maker; the review judges their records.

## Review rounds

Round 1: `handoffs/task-creation-review-1.md` (a full review over the phase, 101 facts; REQUEST_CHANGES, 7 High, 6 Medium, 15 Low). The maker asked to keep fixing until APPROVE (2026-12-02); every finding naming this task was fixed, and the manifest's last customisation line lists them. Later rounds are saved beside it.

Round 2: `handoffs/task-creation-review-2.md` (delta re-review; REQUEST_CHANGES, 3 High from regressed round-1 fixes, 0 Medium, 5 Low). Fixed for round 3: R2-H1 the DNS-over-HTTPS answer is split one record per line (jq, else node) before any count or print, in psl-6-2 and psl-6-3 runbook and verify and the psl-6-review shell facts; R2-H2 the evaluator's rehearse-publish.sh path from the repo root; R2-H3 the psl-6-5 task-folder sweep carries all six patterns; R2-L1 to R2-L5 (the written-check template and manifest, stale drift and domain wording, a verifier check and a stop value for c_unrun_decision, a dot-safe address pattern, mkdir -p).

Round 3: `handoffs/task-creation-review-3.md` (delta re-review; REQUEST_CHANGES, 1 High, 0 Medium, 1 Low). Fixed for round 4: R3-H1 the DNS split writes `$tmp/<stem>.json` and `$tmp/<stem>.txt` with `<stem>` apex or dmarc, the same files the dig branch writes and the counts read; R3-L1 `$tmp` bound (psl-6-3 dns-before.sh gains `set -euo pipefail` and `tmp="$(mktemp -d)"`; the verify and review copies say to set `tmp` to the printed scratch path).

Round 4: `handoffs/task-creation-review-4.md` (delta re-review; APPROVE, 0 High, 0 Medium, 0 Low; 21 facts true). Its observation O2 (quoted TXT records) went into the psl-6-2 and psl-6-3 verify prompts as a reviewer note; O1 and O3 need no action.
