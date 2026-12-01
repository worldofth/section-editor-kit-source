import { describe, it, expect, afterEach } from 'vitest'
import { featureFlagsPlugin } from './feature-flags.ts'
import fs from 'fs'
import os from 'os'
import path from 'path'

function defineFrom(plugin: ReturnType<typeof featureFlagsPlugin>): Record<string, string> {
  const configHook = plugin.config as (
    config: Record<string, unknown>,
    env: { command: string; mode: string },
  ) => { define: Record<string, string> }
  return configHook({}, { command: 'build', mode: 'production' }).define
}

function getDefine(profilePath: string): Record<string, string> {
  return defineFrom(featureFlagsPlugin({ profilePath }))
}

let tmpDir = ''

function writeProfile(name: string, yaml: string): string {
  if (!tmpDir) tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sek-test-'))
  const file = path.join(tmpDir, name)
  fs.writeFileSync(file, yaml, 'utf-8')
  return file
}

afterEach(() => {
  if (tmpDir && fs.existsSync(tmpDir)) {
    fs.rmSync(tmpDir, { recursive: true })
  }
  tmpDir = ''
})

// Every constant the plugin defines. The same names are declared in
// feature-flags.d.ts and given dev/test defaults in vite-plugins/shared-config.ts
// (lesson feature-flag-constants-live-in-two-places).
const EXPECTED_CONSTANTS = [
  '__FEATURE_LIVE_PREVIEW__',
  '__FEATURE_GROUP_CORE_FIELDS__',
  '__FEATURE_GROUP_COMPOUND_FIELDS_FREE__',
  '__FEATURE_GROUP_COMPOUND_FIELDS_PREMIUM__',
  '__FEATURE_GROUP_WORDPRESS_MEDIA__',
  '__FEATURE_GROUP_WORDPRESS_RELATIONAL__',
  '__FEATURE_GROUP_WORDPRESS_CONTENT__',
  '__FEATURE_GROUP_GOOGLE_MAPS__',
  '__FEATURE_GROUP_LAYOUT_FIELDS__',
  '__FEATURE_GROUP_ADVANCED_UI__',
  '__FEATURE_GROUP_WORDPRESS_SHORTCODES__',
  '__FEATURE_FIELD_COLOR__',
  '__FEATURE_FIELD_CALENDAR__',
  '__FEATURE_FIELD_DATETIME__',
  '__FEATURE_FIELD_DATE_RANGE__',
  '__FEATURE_FIELD_BLOCK_PADDING__',
  '__FEATURE_FIELD_LINK__',
  '__FEATURE_FIELD_ADDRESS__',
  '__FEATURE_FIELD_MAP__',
  '__FEATURE_FIELD_LOCATION__',
  '__FEATURE_FIELD_IMAGE__',
  '__FEATURE_FIELD_FILE__',
  '__FEATURE_FIELD_GALLERY__',
  '__FEATURE_FIELD_POST_OBJECT__',
  '__FEATURE_FIELD_TAXONOMY__',
  '__FEATURE_FIELD_USER__',
  '__FEATURE_FIELD_MENU__',
  '__FEATURE_FIELD_WYSIWYG__',
  '__FEATURE_FIELD_OEMBED__',
  '__FEATURE_FIELD_REPEATER__',
  '__FEATURE_FIELD_ICON__',
  '__FEATURE_FIELD_SHORTCODE__',
]

describe('featureFlagsPlugin', () => {
  it('free profile (the one profile): defines exactly the expected constants, all true', () => {
    const define = getDefine('build-profiles/free.yaml')

    expect(Object.keys(define).sort()).toEqual([...EXPECTED_CONSTANTS].sort())
    for (const name of EXPECTED_CONSTANTS) {
      expect(define[name], name).toBe('true')
    }

    // Eager fields have no field-level constants
    expect(define['__FEATURE_FIELD_TEXT__']).toBeUndefined()
    expect(define['__FEATURE_FIELD_CHILDREN__']).toBeUndefined()
    expect(define['__FEATURE_FIELD_TABS__']).toBeUndefined()
  })

  it('defaults to build-profiles/free.yaml with no option and no SEK_BUILD_PROFILE', () => {
    const saved = process.env.SEK_BUILD_PROFILE
    delete process.env.SEK_BUILD_PROFILE
    try {
      expect(defineFrom(featureFlagsPlugin())).toEqual(getDefine('build-profiles/free.yaml'))
    } finally {
      if (saved !== undefined) process.env.SEK_BUILD_PROFILE = saved
    }
  })

  it('SEK_BUILD_PROFILE still selects a profile (the mechanism a future tier uses)', () => {
    const profile = writeProfile('tier.yaml', 'groups:\n  advanced-ui: false\n')
    const saved = process.env.SEK_BUILD_PROFILE
    process.env.SEK_BUILD_PROFILE = profile
    try {
      const define = defineFrom(featureFlagsPlugin())
      expect(define['__FEATURE_GROUP_ADVANCED_UI__']).toBe('false')
      expect(define['__FEATURE_FIELD_ICON__']).toBe('false')
    } finally {
      if (saved === undefined) delete process.env.SEK_BUILD_PROFILE
      else process.env.SEK_BUILD_PROFILE = saved
    }
  })

  it('per-field override: free profile wysiwyg stays enabled', () => {
    const define = getDefine('build-profiles/free.yaml')

    // wordpress-content is enabled in the free profile
    expect(define['__FEATURE_GROUP_WORDPRESS_CONTENT__']).toBe('true')

    // wysiwyg carries a (now-redundant) per-field override to true; resolves true
    expect(define['__FEATURE_FIELD_WYSIWYG__']).toBe('true')

    // oembed has no override and follows its enabled group
    expect(define['__FEATURE_FIELD_OEMBED__']).toBe('true')
  })

  it('per-field override wins over a disabled group', () => {
    const profile = writeProfile('override.yaml', 'groups:\n  wordpress-content: false\nfields:\n  wysiwyg: true\n')
    const define = getDefine(profile)

    expect(define['__FEATURE_GROUP_WORDPRESS_CONTENT__']).toBe('false')
    expect(define['__FEATURE_FIELD_WYSIWYG__']).toBe('true')
    expect(define['__FEATURE_FIELD_OEMBED__']).toBe('false')
  })

  it('multi-group fields: address/map/location need both of their groups', () => {
    const define = getDefine('build-profiles/free.yaml')
    expect(define['__FEATURE_FIELD_ADDRESS__']).toBe('true')
    expect(define['__FEATURE_FIELD_MAP__']).toBe('true')
    expect(define['__FEATURE_FIELD_LOCATION__']).toBe('true')

    const profile = writeProfile('no-maps.yaml', 'groups:\n  google-maps: false\n')
    const noMaps = getDefine(profile)
    expect(noMaps['__FEATURE_FIELD_ADDRESS__']).toBe('false')
    expect(noMaps['__FEATURE_FIELD_MAP__']).toBe('false')
    expect(noMaps['__FEATURE_FIELD_LOCATION__']).toBe('false')
  })

  it('missing YAML file: throws clear error', () => {
    expect(() => {
      getDefine('build-profiles/nonexistent.yaml')
    }).toThrow(/could not read build profile/)
  })

  it('empty fields object: works fine', () => {
    const profile = writeProfile('empty-fields.yaml', 'groups:\n  core-fields: true\nfields: {}\n')
    const define = getDefine(profile)
    expect(define['__FEATURE_GROUP_CORE_FIELDS__']).toBe('true')
    expect(define['__FEATURE_FIELD_ICON__']).toBe('true')
  })

  it('unknown group: throws, naming the group', () => {
    const profile = writeProfile('unknown-group.yaml', 'groups:\n  retired-group: false\n')
    expect(() => getDefine(profile)).toThrow(/unknown group "retired-group"/)
  })

  it('malformed profile: throws on missing groups', () => {
    // package.json parses as YAML but has no groups object
    expect(() => getDefine('package.json')).toThrow(/malformed/)
  })

  it('emits no build output (no writeBundle hook)', () => {
    expect(featureFlagsPlugin({ profilePath: 'build-profiles/free.yaml' }).writeBundle).toBeUndefined()
  })
})
