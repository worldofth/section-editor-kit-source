# Documentation: pds-6-4 — Starter-kit README URL swap and ZIP regeneration

You are the documentation step for task `pds-6-4` in spec `plugin-directory-submission`, Phase 6. Follow `.context/praxis/templates/documentation/standard.md` in full; read it in ranges. This prompt adds the task-specific notes.

Spec path: `.context/praxis/specs/plugin-directory-submission`. You do not modify source code, run tests, or run any state-changing git command. The orchestrator makes the commits, one in the nested marketing-site repo and one in the monorepo. Read each file with the Read tool before editing it.

**Precondition.** Proceed if the latest evaluator result is `pass`, or the orchestrator passed a `task_status_intent` of `failed` (the guardrail). Otherwise write a documentation result with a `## Routing` section, change no file, and stop.

## What happened (for grounding)

The generator replaced the starter-kit README's placeholder WordPress.org URL with the real listing URL (taken from pds-6-3's `listed` record) in the nested marketing-site repo. It regenerated `public/downloads/starterkit-kit.zip` with `npm run build:kit`, which also packages pds-2-2's `sek/render_mode` opt-in in the `starterkit` theme. The evaluator re-ran the marketing-site gates, reproduced the ZIP hash, and checked its contents. Quote the listing URL, the ZIP sha256 and the gate results from the evaluator result.

## Step specifics

- **Steps 1–2.** Session `type: standard`, or `deviation` if the generator reported any. `lessons_applied` names `nested-repo-extraction-inheritance-breaks` (prescribed). On pass, record the nested-repo edit by the marketing-site commit the orchestrator makes from your message (`[pds-6-4]: docs - …`), never as "uncommitted" (the template's Step 1 rule). On a guardrail failure, record the marketing-site changes as left uncommitted for the retry.
- **Step 3.** On pass, set `pds-6-4` `status: passed`. `current_phase` stays 6. Recompute `next_task`; expect `pds-6-review`.
- **Step 3a (AVL).** No row changes. Record "no AVL change": the kit README is not an assumption.
- **Step 3d on a guardrail failure:** close nothing, but re-carry every open note in this spec as a line-start token.
- **Step 3d (coordination notes), on pass only.** Two registers hold this task's notes.
  - **This spec.** Close every copy of `[ms-6-2…]` and `[pds-2-2 → pds-6-4]` in `.context/praxis/specs/plugin-directory-submission/progress/`. Find them with `rg -n 'COORDINATION-NOTE \(open\): \[ms-6-2' .context/praxis/specs/plugin-directory-submission/progress/ .context/praxis/specs/plugin-directory-submission/spec.md` and `rg -n -F '[pds-2-2 → pds-6-4]' .context/praxis/specs/plugin-directory-submission/progress/`. The `[ms-6-2` pattern also catches older short-tag copies, such as the numbered list item at `progress/session-007.md:84`. Flip each one to `(closed: pds-6-4 …)` with a pointer to the evaluator result. Also update the spec's § Inbound Coordination Notes `[ms-6-2]` entry (around `spec.md:171`). Its "Live register copy" bullet quotes a literal `COORDINATION-NOTE (open): [ms-6-2, re-carried → plugin-directory-submission]` token, which the phase review's note sweep reads as open. Rewrite that quoted token in place to `COORDINATION-NOTE (closed: plugin-directory-submission pds-6-4): [ms-6-2, re-carried → plugin-directory-submission]`. Then append one line saying the swap landed in pds-6-4, giving the marketing-site commit message subject (the commit SHA does not exist yet, so the subject identifies it). Afterwards, `rg -n 'COORDINATION-NOTE \(open\): \[ms-6-2' .context/praxis/specs/plugin-directory-submission/progress/ .context/praxis/specs/plugin-directory-submission/spec.md` must return nothing. Scope the sweep to `progress/` and `spec.md` only: task prompts quote the token as text and are never edited.
  - **The marketing-site spec's live register.** Flip the copy in `.context/praxis/specs/marketing-site/progress/session-028.md` (around line 87) in place to `(closed: plugin-directory-submission pds-6-4 …)`. Find every other copy there with `rg -n -F '[ms-6-2' .context/praxis/specs/marketing-site/progress/`. One sits inside a fenced quote at `session-031.md` (around line 65), beginning its line with `COORDINATION-NOTE (open)`. Flip it too, so line-start sweeps stay clean, and say in the session that it was a quoted copy. Afterwards, `rg -n 'COORDINATION-NOTE \(open\): \[ms-6-2' .context/praxis/specs/marketing-site/progress/` must return nothing. Note in the session that this register's text named the placeholder as `https://wordpress.org/plugins/`, while the README actually carried `https://wordpress-org.example.invalid`.
  - Re-carry every other still-open note in this spec as a literal line-start token, so this session is the live ledger. Run the owner self-check against `tasks/index.yaml`, self-grep, and record the count.
- **Step 4 (diagrams).** None; record "no diagram affected".
- **Step 5 (commit messages).** On a guardrail failure, give only a monorepo message, `[pds-6-4]: chore - Record the failed starter-kit URL swap`, with the reason, and say that the orchestrator must **not** commit the marketing-site working-tree changes (it leaves them for the retry). On pass, give two, clearly labelled:
  - **marketing-site repo** (staged by the orchestrator with `git -C marketing-site add kit/README.md public/downloads/starterkit-kit.zip`): `[pds-6-4]: docs - Point the starter-kit README at the WordPress.org listing and regenerate the kit ZIP`, with the listing URL and the ZIP sha256 in the body;
  - **monorepo**: `[pds-6-4]: chore - Record the starter-kit README URL swap, close [ms-6-2]`, naming both registers updated.

  Both end with the orchestrator's `Co-Authored-By` trailer.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
