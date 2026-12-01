import type { Plugin } from 'vite'
import { readFileSync } from 'fs'
import { load as loadYaml } from 'js-yaml'

// Canonical field-to-group mapping
const FIELD_GROUPS: Record<string, string[]> = {
  'core-fields': [
    'text', 'email', 'number', 'url', 'password', 'textarea',
    'select', 'radio', 'checkbox', 'switch', 'hidden', 'color',
    'calendar', 'datetime', 'date-range', 'time', 'range',
  ],
  'compound-fields-free': ['block-padding', 'link'],
  'compound-fields-premium': ['address', 'map', 'location'],
  'wordpress-media': ['image', 'file', 'gallery'],
  'wordpress-relational': ['post-object', 'taxonomy', 'user', 'menu'],
  'wordpress-content': ['wysiwyg', 'oembed'],
  'google-maps': ['address', 'map', 'location'],
  'layout-fields': ['children', 'repeater', 'tabs'],
  'advanced-ui': ['icon'],
  'wordpress-shortcodes': ['shortcode'],
}

// Lazy fields = everything except core-fields and eager layout fields (children, tabs)
const EAGER_FIELDS = new Set([
  ...FIELD_GROUPS['core-fields'],
  'children',
  'tabs',
])
// These core-fields are lazy-loaded due to heavy third-party deps
EAGER_FIELDS.delete('color')
EAGER_FIELDS.delete('calendar')
EAGER_FIELDS.delete('datetime')
EAGER_FIELDS.delete('date-range')

// Top-level feature slugs (not field-related)
const KNOWN_FEATURES = ['live-preview'] as const

interface BuildProfile {
  groups: Record<string, boolean>
  fields?: Record<string, boolean>
  features?: Record<string, boolean>
}

interface FeatureFlagsOptions {
  profilePath?: string
}

function toConstantName(slug: string): string {
  return slug.replace(/-/g, '_').toUpperCase()
}

function resolveFieldEnabled(
  fieldName: string,
  profile: BuildProfile,
): boolean {
  // Per-field override takes precedence
  if (profile.fields && fieldName in profile.fields) {
    return profile.fields[fieldName]
  }

  // Find all groups this field belongs to
  const memberGroups = Object.entries(FIELD_GROUPS)
    .filter(([, fields]) => fields.includes(fieldName))
    .map(([group]) => group)

  // Fields not in any group default to true
  if (memberGroups.length === 0) {
    return true
  }

  // Multi-group fields need ALL groups enabled
  return memberGroups.every((group) => profile.groups[group] !== false)
}

function readProfile(profilePath: string): BuildProfile {
  let raw: string
  try {
    raw = readFileSync(profilePath, 'utf-8')
  } catch {
    throw new Error(
      `Feature flags: could not read build profile at "${profilePath}". ` +
      `Set SEK_BUILD_PROFILE or pass profilePath option.`,
    )
  }

  const profile = loadYaml(raw) as BuildProfile

  if (!profile || typeof profile.groups !== 'object') {
    throw new Error(
      `Feature flags: build profile at "${profilePath}" is malformed. ` +
      `Expected a "groups" object mapping group names to booleans.`,
    )
  }

  return profile
}

export function featureFlagsPlugin(options?: FeatureFlagsOptions): Plugin {
  // One build profile (plan decision P1): free.yaml is the default for every
  // product build. SEK_BUILD_PROFILE and the profilePath option stay as the
  // mechanism for a future tier.
  const resolvedProfilePath = options?.profilePath
    ?? process.env.SEK_BUILD_PROFILE
    ?? 'build-profiles/free.yaml'

  return {
    name: 'sek-feature-flags',
    config() {
      const profilePath = resolvedProfilePath
      const profile = readProfile(profilePath)

      const knownGroups = new Set(Object.keys(FIELD_GROUPS))
      for (const key of Object.keys(profile.groups)) {
        if (!knownGroups.has(key)) {
          throw new Error(
            `Feature flags: unknown group "${key}" in build profile at "${profilePath}". ` +
            `Known groups: ${[...knownGroups].join(', ')}`,
          )
        }
      }

      // Validate feature keys
      const knownFeatures = new Set<string>(KNOWN_FEATURES)
      if (profile.features) {
        for (const key of Object.keys(profile.features)) {
          if (!knownFeatures.has(key)) {
            throw new Error(
              `Feature flags: unknown feature "${key}" in build profile at "${profilePath}". ` +
              `Known features: ${[...knownFeatures].join(', ')}`,
            )
          }
        }
      }

      const define: Record<string, string> = {}

      // Top-level feature constants
      for (const feature of KNOWN_FEATURES) {
        const enabled = profile.features?.[feature] ?? false
        define[`__FEATURE_${toConstantName(feature)}__`] = JSON.stringify(enabled)
      }

      // Group-level constants
      for (const group of Object.keys(FIELD_GROUPS)) {
        const enabled = profile.groups[group] !== false
        define[`__FEATURE_GROUP_${toConstantName(group)}__`] = JSON.stringify(enabled)
      }

      // Field-level constants (lazy fields only)
      const allFields = new Set(
        Object.values(FIELD_GROUPS).flat(),
      )
      for (const field of allFields) {
        if (EAGER_FIELDS.has(field)) continue
        const enabled = resolveFieldEnabled(field, profile)
        define[`__FEATURE_FIELD_${toConstantName(field)}__`] = JSON.stringify(enabled)
      }

      return { define }
    },
  }
}
