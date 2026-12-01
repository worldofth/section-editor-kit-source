# Content — article reading body (article-section-02)

The grounded copy the S3 reading body carries, in reading order. Source: `pages/article/content-hierarchy.md`
body block, voice per brand `voice.yaml`. Representative structure for the template's launch instance — the real
long-form writing is filled in downstream per article.

## Movement 1 — Where section meaning goes to die

A section's meaning is split across a template file, a JSON export, the database, and the editor UI, so no single
place holds what the section is actually for. Each handover from designer to frontend to backend to editor drops a
little more of it. Nobody decides to lose it. It just leaks, one technology boundary at a time, until the section
nobody understands gets under-used, then deleted out of confusion.

_(Opening paragraph carries the drop-cap.)_

## Pull-quote

It just leaks, one technology boundary at a time.

## Movement 2 — What frontend developers already do

Frontend work long ago stopped splitting by technology and started splitting by section: one unit that holds its
own concern — its markup, its logic, its style — together. The discipline is not new. It has just never reached the
place where WordPress sections are defined.

## Movement 3 — Config as the one place

Bring that discipline across and a section becomes a YAML config plus a Blade template, kept side by side in version
control. The definition is the source of truth: reviewable in a pull request, diffable across changes, portable to
another site by copying the files. The database still holds what an editor typed. It no longer holds the definition,
so the definition cannot drift.

## Movement 4 — Meaning is the carrier of value

The more meaning a section keeps in one place, the more of the value your discovery and design work created survives
into the client's daily use. That is the whole point: not faster section-building, but meaning that lands and stays.
