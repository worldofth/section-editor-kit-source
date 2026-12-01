# Sweep Targets (Current Hit Counts at Task-Creation Time)

The files in scope for scd-3-3 are the discovery route SKILL.md files. The route SKILL.md files for category sessions, retrospectives, synthesis, and review-questions each contain refusal-message examples with bare-form slash references.

## In Scope

| File | Hits at task-creation (bare references) |
|------|----------------------------------------|
| `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` | 4 |
| `.frameworks/discovery/routes/discovery-identity/SKILL.md` | 1 |
| `.frameworks/discovery/routes/discovery-positioning/SKILL.md` | 1 |
| `.frameworks/discovery/routes/discovery-audience/SKILL.md` | 1 |
| `.frameworks/discovery/routes/discovery-messaging/SKILL.md` | 1 |
| `.frameworks/discovery/routes/category-retrospective/SKILL.md` | 1 |
| `.frameworks/discovery/routes/review-questions/SKILL.md` | 4 |

**Total: 13 bare-form references** (verified via `rg -n '/(discovery-identity|discovery-positioning|discovery-audience|discovery-messaging|category-retrospective|review-questions|synthesise-foundation)\b' .frameworks/discovery/routes/`, excluding one false positive at `init/SKILL.md:214` which is a path reference, not a slash command).

Hits by line (at task-creation time):

- `synthesise-foundation/SKILL.md:52` — `/synthesise-foundation {subject-id}` (code-block form)
- `synthesise-foundation/SKILL.md:68` — `/category-retrospective {subject-id} {category}` (inline-prose form)
- `synthesise-foundation/SKILL.md:69` — `/synthesise-foundation {subject-id}` (inline-prose form)
- `synthesise-foundation/SKILL.md:184` — `` `/category-retrospective {subject-id} {category}` `` (backtick-wrapped inline)
- `discovery-identity/SKILL.md:46` — `/discovery-identity {subject-id}` (inline-prose form)
- `discovery-positioning/SKILL.md:48` — `/discovery-positioning {subject-id}` (inline-prose form)
- `discovery-audience/SKILL.md:48` — `/discovery-audience {subject-id}` (inline-prose form)
- `discovery-messaging/SKILL.md:48` — `/discovery-messaging {subject-id}` (inline-prose form)
- `category-retrospective/SKILL.md:50` — `/category-retrospective {subject-id} {category}` (inline-prose form)
- `review-questions/SKILL.md:49` — `/review-questions {operation} {framework-id} [question-id]` (code-block form)
- `review-questions/SKILL.md:133` — `` `/review-questions add {framework-id}` `` (backtick-wrapped inline)
- `review-questions/SKILL.md:297` — `/review-questions <operation> <framework-id> [question-id]` (code-block form)
- `review-questions/SKILL.md:305` — `` `/review-questions add {fw}` `` (backtick-wrapped inline, appears twice on the same line)

The last entry has two occurrences on one line; count it as two rewrites.

## Out of Scope

- `.frameworks/discovery/routes.md` — the file's line 3 contains the dispatch namespace self-reference `/discovery <route>`, which is correct and must NOT be rewritten. Phase 2 (scd-2-3) rewrote this file's opening paragraph.
- `.frameworks/discovery/routes/init/SKILL.md:214` — the bare reference here is part of a path (`.frameworks/discovery/routes/discovery-identity/SKILL.md` mentioned in a comment); the leading `/` is a path separator, not a slash command. Do not rewrite.
- `.frameworks/discovery/routes/discovery/SKILL.md:114` and `:136` — the interpolation pattern `discovery-{category}` appears here without a leading slash; the plan flagged this as out-of-scope template prose. Confirm by reading the surrounding context and leave unchanged if it matches the plan's description.
- `.frameworks/praxis/**` — scd-3-1 and scd-3-2's scope
- `.context/praxis/lessons/**` — scd-3-2's scope (lesson authoring)
- `.claude/skills/*` — Phase 1
- Any TypeScript, PHP, YAML, JSON, or non-markdown source

## Verification Grep

After the sweep, the following grep must return zero hits for bare-form references inside `.frameworks/discovery/routes/`:

```
cd /data/projects/wp-component-editor/ && rg -n '(^|[^/a-z])/(discovery-identity|discovery-positioning|discovery-audience|discovery-messaging|category-retrospective|review-questions|synthesise-foundation)\b' .frameworks/discovery/routes/
```

The `(^|[^/a-z])` prefix discriminates against path segments: `routes/discovery-identity/SKILL.md` has `s/discovery-identity` (so the char before `/` is `s`, an alphabetic, which does NOT match `[^/a-z]`), so paths are excluded. Standalone slash-commands like `/discovery-identity {arg}` have either start-of-line or whitespace before the slash, which does match `[^/a-z]`.

Manually verify a sample of the grep result to confirm no false positives leaked in. If the discriminator is too narrow or too wide, refine it in the handoff and re-run.

The corresponding namespaced-form grep should return the expected post-rewrite count (matching the in-scope total):

```
cd /data/projects/wp-component-editor/ && rg -c '/discovery (discovery-identity|discovery-positioning|discovery-audience|discovery-messaging|category-retrospective|review-questions|synthesise-foundation)\b' .frameworks/discovery/routes/
```

The init route also has bare `/init` references at task-creation time; check for them too:

```
cd /data/projects/wp-component-editor/ && rg -n '(^|[^/a-z])/init\b' .frameworks/discovery/routes/
```

If hits exist and are slash-command references (not path tokens), rewrite to `/discovery init`.
