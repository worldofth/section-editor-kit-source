agent_step: generator
tool_friction:
  - pattern: "WebFetch authentication block on primary source"
    detail: "Attempted to fetch The Hero and the Outlaw from Internet Archive (archive.org/details/herooutlaw0000unse) — the page returned a refusal citing authentication requirements and copyright, not actual book content. Had to pivot to verifiable secondary sources (carolspearson.com, iconicfox.com.au) that explicitly cite the 2001 Mark and Pearson book and reproduce its framework accurately. The secondary sources were sufficient for source-attributable question authoring but introduced a layer of indirection."
    count: 1
  - pattern: "WebFetch redirect requiring second call"
    detail: "uxdesign.cc/brand-archetypes article redirected to a Medium authentication wall, requiring the fetch to be abandoned and a replacement URL found. Added one extra tool call to locate the iconicfox.com.au article as a replacement source for the Mark and Pearson archetype framework."
    count: 1
  - pattern: "WebFetch returning insufficient detail for operational questions"
    detail: "The thinklikeamonkbook.com/purpose page explicitly withheld the four-quadrants dharma framework, directing readers to purchase the book. Had to rely on a secondary book-summary source (weeklywisdomblog.com via WebSearch results) for the Shetty dharma formula and varna framework details. The formula (Passion + Expertise + Usefulness = Dharma) was confirmed across multiple independent summaries before being cited."
    count: 1

clean_runs:
  - "WebSearch for Ken Mogi ikigai five pillars returned a high-quality Sloww.co summary on first attempt; WebFetch on that URL produced the five-pillar detail needed to attribute Pillar-specific questions. No retry required."
  - "WebSearch for Simon Sinek golden circle questions returned the simonsinek.com/golden-circle page on first attempt; WebFetch returned the core Why/How/What definitions with specific reflection questions. Clean single-call retrieval."
  - "WebSearch and WebFetch for Brené Brown Dare to Lead values exercise returned specific exercise mechanics (two non-negotiable values, sacrifice framing, observable behaviour translation) on first attempt. This was the most operationally complete source retrieval of the session."
  - "WebSearch for Bhagavad Gita svadharma verse returned the specific verse 3.35 text and Easwaran translation context on first attempt; WebFetch on the holy-bhagavad-gita.org page returned the Sanskrit, transliteration, and translation cleanly."
  - "All Write calls succeeded on first attempt — no file-not-read errors, no path issues, no schema mismatches."

suggestions:
  - "For the category-1-specification.md, add a fallback citation strategy for book sources known to be behind authentication walls (Internet Archive, Google Books preview). The spec names 'The Hero and the Outlaw' as a primary source but does not flag that it is unlikely to be directly fetchable. A pre-identified secondary source (e.g., the iconicfox or Pearson's own carolspearson.com page) would save a tool-call iteration."
  - "The context-references.md could pre-flag which sources are likely to be paywalled or authentication-gated, so the generator can plan the secondary-source fallback before hitting the wall rather than after."
