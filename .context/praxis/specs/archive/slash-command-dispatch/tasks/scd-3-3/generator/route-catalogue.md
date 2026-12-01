# Discovery Route Catalogue (Frozen at Task-Creation Time)

The authoritative source for discovery route names is `.frameworks/discovery/routes.md`. This file is a frozen snapshot at the time scd-3-3 was authored so the generator does not have to re-derive the catalogue.

## Discovery Route Names

These are the names that appear in bare form (e.g., `/discovery-identity {subject-id}`, `/synthesise-foundation {subject-id}`) inside discovery route SKILL.md refusal-message examples and prose, and must be rewritten to the namespaced form (`/discovery <route> <args>`):

- `init`
- `discovery` (the orchestrator route — invoked as `/discovery discovery <subject-id>`)
- `discovery-identity`
- `discovery-positioning`
- `discovery-audience`
- `discovery-messaging`
- `category-retrospective`
- `review-questions`
- `synthesise-foundation`

## Rewrite Rule

For each route name in the list, the namespaced form is:

```
/discovery <route-name> <args>
```

Examples:

| Before | After |
|--------|-------|
| `/synthesise-foundation {subject-id}` | `/discovery synthesise-foundation {subject-id}` |
| `/category-retrospective {subject-id} {category}` | `/discovery category-retrospective {subject-id} {category}` |
| `/review-questions add {framework-id}` | `/discovery review-questions add {framework-id}` |
| `/discovery-identity {subject-id}` | `/discovery discovery-identity {subject-id}` |

The rewrite preserves the args verbatim — the dispatch skill relays them unchanged. Only the prefix changes.

## Do NOT Rewrite

- Already-namespaced references (`/discovery <route> ...`)
- Path segments where the route name appears as part of a longer path (e.g., `.frameworks/discovery/routes/discovery-identity/SKILL.md` is a path; the slash here is a path separator, not a slash command)
- The dispatch skill self-reference at `routes.md:3` — `/discovery <route>` there is the dispatch namespace itself, already correct
- The interpolation pattern `discovery-{category}` (no leading slash) used inside discovery orchestrator prose at `discovery/routes/discovery/SKILL.md` — that is template prose, not a slash command. The plan flagged this explicitly as out of scope. Leave unchanged.
- Anything inside a code block that demonstrates the SKILL.md's *own* internal naming (rare; flag in handoff if encountered)

## Form Discrimination

Two forms of bare reference appear in discovery files:

1. **Code-block form**: typically inside ```` ``` ```` fenced code blocks showing the user the invocation to type:

   ```
     /synthesise-foundation {subject-id}
   ```

   Rewrite the slash-command part; preserve the code-block fences.

2. **Inline-prose form**: bare references mid-sentence, sometimes inside backticks and sometimes not:

   > "re-invoke /discovery-messaging {subject-id}"
   > "run `/category-retrospective {subject-id} {category}` separately"

   Both must be rewritten. The backtick wrapping is incidental — the slash-command nature is what matters in discovery prose, because the entire reference is the user-facing invocation example.

This is a deliberate departure from scd-3-1's "backtick-anchored only" rule. Discovery refusal messages are user-facing invocation prose; the bare slash-command form appears both inside and outside backticks (and inside code blocks). All three forms must be swept. Record any reference where the form is ambiguous (e.g., inside a regex example, inside an analogy) in the handoff's Confounder Resolutions section.
