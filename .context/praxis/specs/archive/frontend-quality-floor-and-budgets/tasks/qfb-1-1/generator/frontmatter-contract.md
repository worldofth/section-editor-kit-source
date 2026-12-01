# Frontmatter Contract — What the Impeccable Detector Actually Parses

This file distils the exact frontmatter shape the borrowed Impeccable detector reads, so you do not have to reverse-engineer ~1000 lines of `/home/tom/projects/frontend-ai-examples/impeccable/cli/engine/design-system.mjs` at runtime. Everything here was verified against that source. If you want to confirm any detail, that file is the authority — but this contract is accurate as of task creation.

## The parser is a constrained YAML subset — not a real YAML parser

The detector does NOT use a YAML library. It has its own `parseYamlSubset()` (design-system.mjs lines 79–106). Its behaviour, which constrains how you emit the value layer:

- It reads **flat, indentation-nested maps only**: `key: value` and `key:` (opening a nested map). Indentation determines nesting.
- It has **no list support**. Any line whose first non-space run has no top-level colon — including a YAML sequence item like `- foo` — is silently skipped (`if (colonIdx === -1) continue`). So a list in the frontmatter is not a parse error; it simply contributes nothing.
- Scalars are parsed simply: quoted strings (single/double), `true`/`false`, `null`/`~`, integers, decimals; everything else stays a string.
- **Unknown top-level keys are parsed into the object but never read.** `normalizeDesignSystem()` (lines 477–507) only ever consults `frontmatter.colors`, `frontmatter.typography`, and `frontmatter.rounded`. Any other key — a `budget-profile` block (Phase 3), a `meta:` block, provenance — is inert. This is the mechanism that makes assumption A4 hold by construction: the single-file dual-audience contract is safe because extra keys cost nothing.

The load-bearing consequence for you: keep the value layer in exactly the three shapes below, and put anything else (prose, future budget blocks) either below the frontmatter fence or under a key the detector ignores. Do NOT emit YAML the subset parser cannot read for the three keys it DOES consume.

## The three keys the detector consumes

### `colors` — a flat `name: value` map (line 325–332, `addColorObject`)

Every string value under `colors` is parsed as a colour (`parseDesignColor` accepts hex `#RRGGBB`, `rgb()/rgba()`, `hsl()/hsla()`, `oklch()`) — but it **rejects DTCG alias references** like `{sek.color.green.40}`. The detector builds an allow-list from the emitted values; any rendered colour not within channel tolerance of an allowed colour trips `design-system-color`. Emit resolved **hex**.

**The semantic light roles are DTCG aliases, not literal hex — you MUST dereference them before emitting.** In `tokens.json` the recommended `sek.color.light.*` roles mostly carry `$value` alias references into the primitive ramps — for example `surface: "{sek.color.neutral.95}"`, `primary: "{sek.color.green.40}"`, `secondary: "{sek.color.lavender.40}"`, `error: "{sek.color.red.40}"`, `brand-anchor: "{sek.color.green.20}"` — and only a handful (the `on-*` roles such as `on-primary`, `on-secondary`, `on-tertiary`, `on-error`) are already literal `#RRGGBB`. If you emit a role's `$value` verbatim you will write `primary: "{sek.color.green.40}"` into the frontmatter, the detector's `parseDesignColor` will reject the `{…}`, and the entire colour floor silently degrades — the exact silent-failure this spec exists to prevent. **Resolve each alias to the referenced primitive's committed hex `$value` before emitting** (the cloned `scripts/generate-tokens.mjs` already resolves these `{sek.color.<ramp>.<tone>}` chains — reuse its resolution rather than re-implementing). Leave the already-literal `on-*` roles as their hex.

Recommended subset: the semantic **light** roles from `sek.color.light.*` (surface, on-surface, surface-variant, on-surface-variant, outline, outline-variant, primary, on-primary, primary-container, on-primary-container, secondary…, tertiary…, error…, plus `brand-anchor`). These are the colours variants actually render against (via the `bg-primary` / `text-on-surface` utility bridge). You have latitude to include the primitive ramps too (those ARE stored as literal hex), but the semantic light roles are the meaningful floor; document whichever subset you choose in the handoff. Do NOT emit the dark roles — brand's own pipeline treats dark as check-only and never emits it.

```
colors:
  surface: "#RRGGBB"      # dereferenced from {sek.color.neutral.95}
  on-surface: "#RRGGBB"   # dereferenced from {sek.color.neutral.10}
  primary: "#RRGGBB"      # dereferenced from {sek.color.green.40}
  on-primary: "#FFFFFF"   # already literal hex — emit as-is
  # ... one flat entry per chosen role, every alias resolved to primitive hex
```

### `typography.scale` — a flat `name: size` map (line 409–429, `addTypographySizes`)

`typography.scale` is the enumerated ramp (name → size). The detector reads each value as a font-size step (px or rem literal) and builds the on-ramp allow-list. Emit `sek.font.size` xs..5xl as the scale. Brand stores these `$value`s as **px** (verified) — emit them verbatim as strings, do not convert.

```
typography:
  scale:
    xs: "12.5px"
    sm: "15px"
    md: "18px"
    # ... lg "21.5px", xl "26px", 2xl "31px", 3xl "37.5px", 4xl "45px", 5xl "54px"
```

Named typography *roles* (siblings of `scale` under `typography`, each an object with `fontFamily`/`fontSize`) are optional and feed the font allow-list. Brand has a single family; a role is not required for the floor. Include one only if it carries signal.

### `rounded` — a flat `name: px` map (line 431–447, `addRoundedScale`)

Brand radii `sek.radius` = none/xs/sm/pill, stored as `$value`s `"0px"` / `"2px"` / `"4px"` / `"9999px"` (verified), under a hard "no 6–16px middle band" rule. Emit them verbatim as a flat name→value map. A name matching `/(full|pill|round|rounded-full)$/` sets the detector's pill flag (values ≥99px then pass), so keep the `pill` name.

```
rounded:
  none: "0px"
  xs: "2px"
  sm: "4px"
  pill: "9999px"
```

## Resolved decisions (do not re-litigate these)

- **On-disk location**: write the generated contract to `.context/frontend/subjects/wp-component-editor/design-contract.md`. This is the subject-scoped frontend-context path — `init` scaffolds `.context/frontend/subjects/{subject}/targets/{target}/`, so the subject directory is the parent of `targets/`. The directory already exists (with an empty `targets/`); the contract is subject-scoped, not per-target. The brand subject slug is `wp-component-editor` (unchanged by the SEK product rename; the brand system dir is still `.context/brand/subjects/wp-component-editor/system/`).
- **No spacing set**: brand deliberately ships NO spacing tokens — Tailwind's native scale is the spacing vocabulary. Do NOT fabricate a spacing map in the contract. The detector has no spacing key anyway.
- **Filename**: `design-contract.md`. The detector's resolver also recognises `DESIGN.md`; the wrapper wiring for detector invocation is a Phase 2 concern, not yours. Your job is the generated file at the path above plus the generator/checker/test trio.
- **Prose body**: this task (qfb-1-1) emits the frontmatter **value layer** and may leave a minimal body (e.g. a single heading). The prose craft-floor body is transcluded by the successor task qfb-1-2, which extends your generator. Structure your generator so a prose body can be appended below the frontmatter without disturbing the value layer.
