# Task Creation Result: psl-6-4

## Task overview

psl-6-4 writes `.context/praxis/specs/public-source-launch/follow-up.md`, the record of every item this spec hands on: the DMARC `quarantine` and `reject` steps with their earliest dates and what a clean report looks like (from psl-6-3's record), A4's long-run watch on `update.json` fetches, the re-export rule (D15) with P7's note that records written after psl-6-5 ride the successor's re-export, and the hand-offs to `database-config-mode` and to the not-yet-created wp.org submission spec. It also carries the five open notes the register addresses to follow-up.md and whatever psl-6-1 to psl-6-3 add. It is written here, not in the closure task (lesson `defer-to-a-successor-owner-not-the-closure-task`), and it runs before psl-6-5 so that the closure re-export publishes it.

## Template catalogue patterns referenced

Generator: `generator/markdown-content-authoring.md`, adapted. The canonical shape is the archived go-live `follow-up.md`, plus an `**Owner**` line per item. The template's schema-conformance contract becomes a completeness contract over five source sweeps, and its portability and runbook-chapter sections are dropped. Evaluator: `evaluator/prompt-markdown-only.md` with Phases S, P, E, A, C and Q, plus a privacy phase, because the file ships publicly. Po and Rb are skipped, with the reasons stated. Documentation: `documentation/standard.md`.

## Validations rationale

`[]`, as the plan has it. The deliverable is one markdown file under `.context/`, which `check-prefix` excludes (`EXCLUDED_PATHS`) and no other `commands.json` gate reads. The spec-level completeness gate rule (Step 4) does not apply, because the file is outside that gate's domain. The privacy sweep the evaluator runs is the gate that matters for a file the next snapshot publishes.

## Prompt design choices

The item list comes from sweeps, not from the plan, so a note emitted in Phase 6 after authoring is not missed. The inbound-note pattern is widened to `→ psl-6-4[^]]*\]` because every such tag reads `→ psl-6-4 (follow-up.md)]`. The template's bare form would find none, so the evaluator runs it as a control. Owners must be backed by their own text. `database-config-mode` (active, draft) ends "ready to submit" (its Phase 9), so the first wp.org SVN run (go-live W-1) belongs to a submission spec that does not exist yet. The next free release is that spec's 1.1.0 (its D20), which owns the Yoast handle, the M1 fix and the `gallery-03.jpg` replacement. Inherited items are cited by file and ID, not restated (go-live's own rule): go-live W-1 to W-3, plugin-directory-submission F-S1 to F-S6. Round 1 (H1, H2) widened both sweeps: notes are taken from every session, because four notes owed to follow-up.md are open only in `session-023.md` (:110, :124, :128, :154; `session-024.md:87` left them for follow-up.md), and carry-forward lines are matched by `^(\s*[-*]\s*)?For psl-6-4\b`, which also finds `For psl-6-4 (follow-up.md):` (psl-3-5) and `- For psl-6-4:` (psl-3-6). Item IDs use prefixes neither archived follow-up uses (L3), and the evaluator counts addresses outside an allow-list instead of printing them (M5). Facts probed at authoring (2026-12-02): `follow-up.md` does not exist; `session-037.md:104-108` hold the five re-carried notes; the archived go-live and plugin-directory-submission follow-up files have the item IDs cited; `database-config-mode/spec.md` D14, D19, D20 and Phase 9 exist.

## Concerns and risks

The archived go-live `follow-up.md` items this spec discharged (L-1, L-2, W-4) are recorded only in this file's Process Notes, because the generator may not edit an archived spec. The full-spec review may choose to annotate the go-live file. The DMARC dates depend on psl-6-3 having run; the task's dependency guarantees that.

## Review rounds

Round 1: `handoffs/task-creation-review-1.md` (a full review over the phase, 101 facts; REQUEST_CHANGES, 7 High, 6 Medium, 15 Low). The maker asked to keep fixing until APPROVE (2026-12-02); every finding naming this task was fixed, and the manifest's last customisation line lists them. Later rounds are saved beside it.

Round 2: `handoffs/task-creation-review-2.md` (delta re-review; REQUEST_CHANGES, 3 High from regressed round-1 fixes, 0 Medium, 5 Low). Fixed for round 3: R2-H1 the DNS-over-HTTPS answer is split one record per line (jq, else node) before any count or print, in psl-6-2 and psl-6-3 runbook and verify and the psl-6-review shell facts; R2-H2 the evaluator's rehearse-publish.sh path from the repo root; R2-H3 the psl-6-5 task-folder sweep carries all six patterns; R2-L1 to R2-L5 (the written-check template and manifest, stale drift and domain wording, a verifier check and a stop value for c_unrun_decision, a dot-safe address pattern, mkdir -p).

Round 3: `handoffs/task-creation-review-3.md` (delta re-review; REQUEST_CHANGES, 1 High, 0 Medium, 1 Low). Fixed for round 4: R3-H1 the DNS split writes `$tmp/<stem>.json` and `$tmp/<stem>.txt` with `<stem>` apex or dmarc, the same files the dig branch writes and the counts read; R3-L1 `$tmp` bound (psl-6-3 dns-before.sh gains `set -euo pipefail` and `tmp="$(mktemp -d)"`; the verify and review copies say to set `tmp` to the printed scratch path).

Round 4: `handoffs/task-creation-review-4.md` (delta re-review; APPROVE, 0 High, 0 Medium, 0 Low; 21 facts true). Its observation O2 (quoted TXT records) went into the psl-6-2 and psl-6-3 verify prompts as a reviewer note; O1 and O3 need no action.
