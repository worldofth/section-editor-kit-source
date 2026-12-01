agent_step: generator
predecessor_reads:
  - task_id: "ms-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Confirmed the page-owned Home hero prose location + the home-hero `block` allowlist anchors and the `#` placeholder precedent before editing index.astro."
  - task_id: "ms-3-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Confirmed the page-owned prose on starter-kit (off-ramp row), how-it-works (prose intro/h1), and compare (tier chooser), and that ms-3-2 already converted how-it-works `&mdash;` entities to ASCII dashes."
  - task_id: "ms-3-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "Confirmed the four deliberate `href=\"#\"` exemptions (StarterKitHero + ConvertBand download buttons, two article keep-reading ContentCards), the `SHOW_ARTICLES` gating sites, and the urls.ts threading — all left untouched by this copy pass."
brand_reads:
  - ".context/brand/subjects/wp-component-editor/system/voice.yaml"
  - ".context/brand/subjects/wp-component-editor/system/voice-rulebook.md"
  - ".context/brand/subjects/wp-component-editor/sessions/messaging-hierarchy-v1.md"
  - ".context/praxis/research/marketing-site-research.md (sections 2 and 3)"
tool_friction:
  - pattern: "rg look-around not supported by default engine"
    detail: "The gate's own regexes use negative look-behind/look-ahead (`(?<!-)\\bblock\\b(?!-)`). The default rg engine rejected them with a parse error; had to re-run with `--pcre2` to mirror the gate's boundary semantics exactly for the completeness sweep."
    count: 2
clean_runs:
  - "Distinct-token enumeration via `rg -oi '<stem>[a-z]*' | sort -u` ran first-time for all 19 stems and the em-dash sweep (authored with the $'\\u2014'-via-shell glyph so the hunt did not reintroduce the character)."
  - "All three verify gates (npm run type-check / test / build) passed first time after the three edits; the voice gate stayed 50/50."
  - "Edit calls landed first time — each edit site was located by structural marker (slot text, class string) after reading the full file, so old_string matched uniquely."
suggestions:
  - "The prompt could note that mirroring the gate's hyphen-guarded `block`/`custom` boundaries in an ad-hoc rg sweep requires `--pcre2` (the look-around is unsupported by the default engine), saving one re-run per stem."
