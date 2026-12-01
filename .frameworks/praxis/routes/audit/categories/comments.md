---
id: comments
title: Stale, Redundant, or Misaligned Comments
applicability: language-agnostic
project_aware: false
---

This schema mirrors `.context/praxis/specs/audit-route/spec.md` § Data Models > Catalogue entry format; any drift is a finding.

## What it looks for

Comments that have become detached from the code they describe. Three distinct shapes:

**Stale** — a comment that accurately described the code at the time of authoring but is now false. The code has changed; the comment has not. Example: a comment that says "returns null on error" when the function now throws. Stale comments are the most dangerous shape because a reader will trust the comment over the code.

**Redundant** — a comment that restates what the code itself communicates with no added meaning. `// increment x` next to `x++` is redundant; it adds noise without signal. These are low-severity findings but accumulate into a codebase where comments are habitually ignored.

**Misaligned** — a comment that describes a different invariant than the code's actual behaviour. Misaligned comments arise from incomplete refactors: the code was changed but the comment was updated to describe a related but distinct concern. Example: a block comment describing an algorithm that was replaced; the new algorithm is present but the comment describes the old one's rationale.

The finder reads files and applies semantic judgement. There is no grep that reliably produces a useful candidate set; the category is read-checkable.

## Deterministic pre-filter

none — comments require reading; stale/redundant/misaligned is a semantic judgement no grep produces a useful candidate set for.

## Exemplar findings

- GOOD: `src/data/reconciler.ts:88` — block comment says "returns the merged section config without mutating the input"; the function now mutates `input.sections` directly before returning. The comment describes the old pure-function contract.
- BAD: Flagging a JSDoc block on an exported function that accurately documents the function's parameters and return type — JSDoc on public API surfaces is intentional documentation, not a stale comment to flag.
- BAD: Flagging a `// TODO:` comment as stale — TODOs are tracked intent, not claims about current behaviour; they are out of scope for this category.

## Prompt fragment

Read each file and scan comments for the three shapes (stale, redundant, misaligned). For each candidate:

1. Read the comment and the code it describes. Identify what the comment claims (return value, invariant, algorithm, side effect).
2. Compare the claim to the code's actual behaviour at the candidate line. If the claim is false or no longer applies, classify as stale or misaligned.
3. If the comment restates only what the code communicates syntactically (e.g., `// call save` before `save()`), classify as redundant.
4. Output one finding per comment, citing file:line, the comment text, and the classification (stale / redundant / misaligned).

Do NOT suggest a fix — audit only. Do NOT read whole files unless the comment's context requires it; read ±15 lines around each candidate.

## Do NOT flag

- Don't flag JSDoc or TSDoc comments on exported public-API functions, classes, or interfaces — these are intentional API documentation even when they repeat the signature shape.
- Don't flag comments that explain a non-obvious WHY: workarounds for browser bugs, hidden invariants imposed by third-party libraries, constraints from the WordPress plugin contract. These are the highest-value comments in the codebase.
- Don't flag block comments at the top of template files, catalogue files, or configuration files that document the file's purpose and schema — these are structural documentation, not code comments.
- Don't flag `// TODO:` or `// FIXME:` comments — tracked-intent comments are a separate concern; this category scopes to claims about current behaviour.
- Don't flag comments in test files that describe test intent or expected outcomes — test-description comments serve a documentation role even when they restate the test's name.

## Lesson references

(none — comments is a read-checkable structural category; it detects semantic drift between comment claims and code behaviour rather than applying a single-discipline lesson. No existing lesson directly codifies a comment-accuracy requirement for this project.)
