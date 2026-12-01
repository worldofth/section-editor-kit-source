# Generator Result: disc-2-2 (Iteration 2)

## What was implemented

Targeted retry pass applying the two fixes named in `evaluator-result-1.md`. No other files were modified. The full Category 2 corpus (dunford-positioning, three-word-brief, jobs-to-be-done) remains intact and unchanged except for the two changes below.

---

## Fixes applied

### Fix 1 — Replace generic-attribution language in `## Purpose` (Phase C finding)

**File:** `.frameworks/discovery/templates/questions/jobs-to-be-done/draft-the-jtbd-statement.md` (formerly `jtbd-statement-draft.md`)

**Section:** `## Purpose`, sentence 2

**Before:**
> The JTBD statement format "When [situation], I want to [motivation], so I can [outcome]" is a widely used working template in the JTBD community, most directly associated with Bob Moesta and Alan Klement's facilitation practice.

**After:**
> The JTBD statement format "When [situation], I want to [motivation], so I can [outcome]" is a working template developed in Bob Moesta's and Alan Klement's facilitation practice — drawn from Moesta's _Demand-Side Sales 101_ (2020) and Klement's _When Coffee and Kale Compete_ (2016).

The phrase "JTBD community" has been removed entirely. Attribution now names both authors and both works directly, matching the specificity of the `source:` field already present in `## History`. The formulation is consistent with the evaluator's suggested replacement and with the citation discipline in the prompt (`source: Bob Moesta — "Demand-Side Sales 101" (2020)`).

---

### Fix 2 — Rename file to question-oriented name and update index (Phase Q finding)

**Old filename:** `jtbd-statement-draft.md`
**New filename:** `draft-the-jtbd-statement.md`

The file was renamed using `cp` + `rm` (no `git mv` needed at this stage; git commit happens in the documentation step). The old file no longer exists in the directory.

**`index.yaml` update:**

The entry for this question in `.frameworks/discovery/templates/questions/jobs-to-be-done/index.yaml` was updated:

```yaml
# Before
- id: jtbd-statement-draft
  ...
  file: jtbd-statement-draft.md

# After
- id: draft-the-jtbd-statement
  ...
  file: draft-the-jtbd-statement.md
```

Both the `id:` field and the `file:` field were updated to `draft-the-jtbd-statement` / `draft-the-jtbd-statement.md`. The `total_questions: 7` value is unchanged — this was a rename, not an addition or deletion.

**Directory listing after rename:**
```
draft-the-jtbd-statement.md
index.yaml
what-did-done-well-look-like-to-them.md
what-did-they-want-to-feel-or-avoid-feeling.md
what-had-they-been-tolerating-before-they-acted.md
what-progress-was-the-customer-trying-to-make.md
what-was-happening-when-the-customer-reached-for-you.md
what-were-they-firing-when-they-hired-you.md
```

7 `.md` files. `index.yaml` declares `total_questions: 7`. Count matches. The new filename `draft-the-jtbd-statement` follows the question-based kebab-case naming convention used by all other 18 files in the category-2 corpus.

---

## Portability / citation discipline preserved

Portability grep run after fixes:

```
rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" \
  .frameworks/discovery/templates/questions/dunford-positioning/ \
  .frameworks/discovery/templates/questions/three-word-brief/ \
  .frameworks/discovery/templates/questions/jobs-to-be-done/ \
  .frameworks/discovery/templates/frameworks/dunford-positioning.md \
  .frameworks/discovery/templates/frameworks/three-word-brief.md \
  .frameworks/discovery/templates/frameworks/jobs-to-be-done.md
```

Output: zero hits. Portability discipline preserved.

Generic-attribution grep run after fixes:

```
rg -i "positioning literature|JTBD community|widely used .+ statement|common .+ practice|standard .+ questions|general .+ literature" \
  .frameworks/discovery/templates/questions/jobs-to-be-done/
```

Output: zero hits. The phrase "JTBD community" no longer appears anywhere in the corpus.

Citation discipline is preserved. The `## History` source field in `draft-the-jtbd-statement.md` already named both Moesta and Klement with their specific works. The `## Purpose` section now matches that specificity. No citation regression introduced.

---

## Files changed

- `.frameworks/discovery/templates/questions/jobs-to-be-done/jtbd-statement-draft.md` — **deleted** (renamed)
- `.frameworks/discovery/templates/questions/jobs-to-be-done/draft-the-jtbd-statement.md` — **created** (renamed from above; `## Purpose` sentence 2 updated with named-author attribution)
- `.frameworks/discovery/templates/questions/jobs-to-be-done/index.yaml` — `id:` and `file:` fields updated from `jtbd-statement-draft` to `draft-the-jtbd-statement`

No other files modified. Category 1 files untouched. dunford-positioning and three-word-brief files untouched.
