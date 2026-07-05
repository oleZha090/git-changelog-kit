import { describe, expect, expectTypeOf, it } from 'vitest';

import {
  CHANGELOG_FORMATS,
  isChangelogFormat,
  type ChangelogFormat,
} from '../../../../src/index.js';

describe('isChangelogFormat', () => {
  it('accepts every supported changelog format', () => {
    expect(CHANGELOG_FORMATS).toEqual(['markdown', 'json']);

    for (const format of CHANGELOG_FORMATS) {
      expect(isChangelogFormat(format)).toBe(true);
    }
  });

  it.each([null, undefined, 1, {}, '', 'yaml', 'JSON'])('rejects %j', (value) => {
    expect(isChangelogFormat(value)).toBe(false);
  });

  it('narrows unknown values to ChangelogFormat', () => {
    const value: unknown = 'markdown';

    if (!isChangelogFormat(value)) {
      throw new Error('Expected a supported changelog format.');
    }

    expectTypeOf(value).toEqualTypeOf<ChangelogFormat>();
  });
});
