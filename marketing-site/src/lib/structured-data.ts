/**
 * Serialise JSON-LD for inline embedding in a JSON-LD script tag. Every `<` is
 * escaped to the JSON escape backslash-u-003c, so no value can ever close the
 * surrounding tag; `JSON.parse` reads the escaped form back to the original.
 */
export function serialise(data: object | object[]): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
