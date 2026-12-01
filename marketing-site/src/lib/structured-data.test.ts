import { describe, expect, it } from 'vitest'
import { serialise } from './structured-data'

describe('serialise', () => {
  it('escapes a closing tag so a value cannot end the script block', () => {
    const value = { name: 'x </script><b>y' }
    const out = serialise(value)
    expect(out).not.toContain('</')
    expect(out).not.toContain('<')
    expect(out).toContain('\\u003c/script>')
    expect(JSON.parse(out)).toEqual(value)
  })

  it('round-trips arrays and plain values unchanged', () => {
    const value = [{ '@type': 'WebSite', url: 'https://example.com/' }, { a: [1, 'two'] }]
    expect(JSON.parse(serialise(value))).toEqual(value)
  })
})
