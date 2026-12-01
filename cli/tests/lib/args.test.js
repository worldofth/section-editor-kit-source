import { describe, it, expect } from 'vitest';
import { parseSectionsFlag, validateHandle } from '../../lib/args.js';

describe('parseSectionsFlag', () => {
  it('parses --sections=a,b format', () => {
    expect(parseSectionsFlag(['--sections=hero,cta'])).toEqual(['hero', 'cta']);
  });

  it('parses --sections a,b format (space-separated)', () => {
    expect(parseSectionsFlag(['--sections', 'hero,cta'])).toEqual(['hero', 'cta']);
  });

  it('returns null when no --sections flag is present', () => {
    expect(parseSectionsFlag(['my-page', '--other'])).toBeNull();
  });

  it('returns null for empty args', () => {
    expect(parseSectionsFlag([])).toBeNull();
  });

  it('filters out empty strings from trailing commas', () => {
    expect(parseSectionsFlag(['--sections=hero,,cta,'])).toEqual(['hero', 'cta']);
  });

  it('handles single section value', () => {
    expect(parseSectionsFlag(['--sections=hero'])).toEqual(['hero']);
  });

  it('returns null when --sections is the last arg with no value', () => {
    expect(parseSectionsFlag(['--sections'])).toBeNull();
  });
});

describe('validateHandle', () => {
  it('returns null for valid kebab-case handles', () => {
    expect(validateHandle('my-hero')).toBeNull();
    expect(validateHandle('hero')).toBeNull();
    expect(validateHandle('hero123')).toBeNull();
    expect(validateHandle('a')).toBeNull();
    expect(validateHandle('a1')).toBeNull();
  });

  it('rejects uppercase characters', () => {
    const result = validateHandle('MyHero');
    expect(result).toContain('lowercase');
  });

  it('rejects special characters', () => {
    const result = validateHandle('hero_section');
    expect(result).not.toBeNull();
    expect(result).toContain('hero_section');
  });

  it('rejects empty string', () => {
    const result = validateHandle('');
    expect(result).toContain('empty');
  });

  it('rejects undefined/null', () => {
    expect(validateHandle(undefined)).toContain('empty');
    expect(validateHandle(null)).toContain('empty');
  });

  it('rejects leading hyphen', () => {
    const result = validateHandle('-hero');
    expect(result).not.toBeNull();
  });

  it('rejects trailing hyphen', () => {
    const result = validateHandle('hero-');
    expect(result).not.toBeNull();
  });

  it('rejects spaces', () => {
    const result = validateHandle('my hero');
    expect(result).not.toBeNull();
  });
});
