# Generator Result — scd-3-3 iter-1

## What was implemented

Swept all seven discovery route SKILL.md files, rewriting every bare-form slash-command reference to the namespaced `/discovery <route> <args>` form. This is the discovery-side analog of the scd-3-1/scd-3-2 praxis sweeps: these files were authored before the slash-command dispatch surface existed, so their refusal-message examples showed users the bare `/route-name` form that no longer dispatches. The rewrite aligns them with the `/discovery <route>` namespace that `.claude/skills/discovery.md` (authored by scd-1-2) actually responds to.

The rewrite rule applied uniformly: `/route-name <args>` → `/discovery route-name <args>`. All three form variations were swept — code-block form, unbackticked inline-prose form, and backtick-wrapped inline-prose form.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/discovery/routes/synthesise-foundation/SKILL.md` — 4 rewrites across 3 locations: code-block form at line 52, unbackticked inline-prose forms at lines 68–69, and backtick-wrapped inline-prose at line 184
- `/data/projects/wp-component-editor/.frameworks/discovery/routes/discovery-identity/SKILL.md` — 1 rewrite: unbackticked inline-prose at line 46
- `/data/projects/wp-component-editor/.frameworks/discovery/routes/discovery-positioning/SKILL.md` — 1 rewrite: unbackticked inline-prose at line 48
- `/data/projects/wp-component-editor/.frameworks/discovery/routes/discovery-audience/SKILL.md` — 1 rewrite: unbackticked inline-prose at line 48
- `/data/projects/wp-component-editor/.frameworks/discovery/routes/discovery-messaging/SKILL.md` — 1 rewrite: unbackticked inline-prose at line 48
- `/data/projects/wp-component-editor/.frameworks/discovery/routes/category-retrospective/SKILL.md` — 1 rewrite: unbackticked inline-prose at line 50
- `/data/projects/wp-component-editor/.frameworks/discovery/routes/review-questions/SKILL.md` — 4 rewrites: code-block form at line 49, backtick-wrapped inline at line 133, code-block form at line 297, and two occurrences on line 305 (backtick-wrapped inline)

Total: 13 bare-form reference sites rewritten (14 individual rewrites, counting the two on review-questions line 305 separately).

## Files modified — per-file breakdown

| File | Bare hits before | Bare hits after | Forms |
|------|-----------------|-----------------|-------|
| `synthesise-foundation/SKILL.md` | 4 | 0 | code-block (×1), unbackticked inline (×2), backtick-wrapped inline (×1) |
| `discovery-identity/SKILL.md` | 1 | 0 | unbackticked inline (×1) |
| `discovery-positioning/SKILL.md` | 1 | 0 | unbackticked inline (×1) |
| `discovery-audience/SKILL.md` | 1 | 0 | unbackticked inline (×1) |
| `discovery-messaging/SKILL.md` | 1 | 0 | unbackticked inline (×1) |
| `category-retrospective/SKILL.md` | 1 | 0 | unbackticked inline (×1) |
| `review-questions/SKILL.md` | 4 | 0 | code-block (×2), backtick-wrapped inline (×2 on 2 lines, one line with 2 occurrences) |
| **Total** | **13** | **0** | |

## Rewrite mechanics

For each form variant, the substitution applied as follows:

**Code-block form** — the slash-command line inside a fenced block was rewritten in-place. Fences, indentation, and surrounding lines preserved verbatim. Example:
```
  /synthesise-foundation {subject-id}          →    /discovery synthesise-foundation {subject-id}
```

**Unbackticked inline-prose form** — the bare `/route-name` token mid-sentence was rewritten. Surrounding prose untouched. Example:
```
then re-invoke /discovery-identity {subject-id}    →    then re-invoke /discovery discovery-identity {subject-id}
```

**Backtick-wrapped inline-prose form** — the slash-command inside backtick delimiters was rewritten; the backtick delimiters themselves were preserved. Example:
```
`/category-retrospective {subject-id} {category}`    →    `/discovery category-retrospective {subject-id} {category}`
```

## Confounder resolutions

**`/init` parenthetical references** — All seven in-scope files contain a phrase of the form "Run the init route (the discovery framework's `/init`) to scaffold..." The sweep-targets document instructs: check for bare `/init` references and rewrite to `/discovery init` if they are slash-command references rather than path tokens. These references are in a parenthetical appositive ("the discovery framework's /init"), not in invocation-example prose telling the user to type `/init`. No code block, no invocation hint, no argument suffix. The function of the text is to name the route descriptively, not to model a user action. Judgement: these are descriptive prose naming the route, not user-visible invocation examples. Left unchanged. Recorded here for human-decision review in case the evaluator disagrees.

**`/init discovery` in `discovery/SKILL.md`** — The out-of-scope `discovery/SKILL.md` contains `/init discovery` at line 53 inside a code block. This file is explicitly out of scope (the prompt excludes it). The reference is in a code block invocation example and may be a genuine stale bare reference; flagged as a possible deferred scd-3-3 follow-on item but not touched, consistent with the exclusion instruction.

**Path tokens** — No path tokens leaked into the grep output. The `(^|[^/a-z])` discriminator correctly excluded path references such as `.frameworks/discovery/routes/discovery-identity/SKILL.md` (where the preceding character is `s`, an alphabetic, so it does not match `[^/a-z]`).

## Verification grep output

**Post-sweep bare-form grep (must be zero hits):**

```
cd /data/projects/wp-component-editor/ && rg -n '(^|[^/a-z])/(discovery-identity|discovery-positioning|discovery-audience|discovery-messaging|category-retrospective|review-questions|synthesise-foundation)\b' .frameworks/discovery/routes/
```

Result: **zero hits** across all `.frameworks/discovery/routes/`.

**Namespaced-form count grep:**

```
cd /data/projects/wp-component-editor/ && rg -c '/discovery (discovery-identity|discovery-positioning|discovery-audience|discovery-messaging|category-retrospective|review-questions|synthesise-foundation)\b' .frameworks/discovery/routes/
```

Result:
```
.frameworks/discovery/routes/synthesise-foundation/SKILL.md:4
.frameworks/discovery/routes/discovery-messaging/SKILL.md:1
.frameworks/discovery/routes/discovery-identity/SKILL.md:1
.frameworks/discovery/routes/discovery-positioning/SKILL.md:1
.frameworks/discovery/routes/category-retrospective/SKILL.md:1
.frameworks/discovery/routes/discovery-audience/SKILL.md:1
.frameworks/discovery/routes/review-questions/SKILL.md:4
```

Per-file counts match the sweep-targets snapshot exactly.

**Git diff stat:**

```
 .frameworks/discovery/routes/category-retrospective/SKILL.md | 2 +-
 .frameworks/discovery/routes/discovery-audience/SKILL.md     | 2 +-
 .frameworks/discovery/routes/discovery-identity/SKILL.md     | 2 +-
 .frameworks/discovery/routes/discovery-messaging/SKILL.md    | 2 +-
 .frameworks/discovery/routes/discovery-positioning/SKILL.md  | 2 +-
 .frameworks/discovery/routes/review-questions/SKILL.md       | 8 ++++----
 .frameworks/discovery/routes/synthesise-foundation/SKILL.md  | 8 ++++----
 7 files changed, 13 insertions(+), 13 deletions(-)
```

Exactly the seven in-scope files — no other files modified.

## Deviations

None from the rewrite rule or the file scope. The `/init` parenthetical references were left unchanged after judgment (see Confounder Resolutions). The verification grep returned zero hits and the git diff confirms only the seven in-scope files were modified.

## Coordination notes

None. This task is the last of the three Phase 3 sweeps. It touches only the discovery route SKILL.md files, which are not owned by scd-3-1 or scd-3-2. No sibling task deliverables were modified.

## Lessons applied

**cross-spec-test-helper-duplication-silent-drift** (weight 4) — Applied by enforcing per-file grep verification after each edit and a full-sweep verification at the end. Discovery files carry more form variation than praxis docs (three forms vs one), raising the miss-per-file risk. The per-file zero-hit verification after each edit was non-negotiable per the drift-hazard clause in the prompt.

**handoff-runtime-read** — Applied by reading all seven files in full before making any edits, rather than relying on the task-prompt line numbers from sweep-targets.md. The sweep-targets.md line numbers were verified against the live grep output; the initial counts matched exactly (13 hits), confirming no predecessor edits had shifted the lines.
