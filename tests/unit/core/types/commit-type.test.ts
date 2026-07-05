import { describe, expect, expectTypeOf, it } from 'vitest';

import { COMMIT_TYPES, isCommitType, type CommitType } from '../../../../src/index.js';

describe('isCommitType', () => {
  it('accepts every supported commit type', () => {
    expect(COMMIT_TYPES).toEqual([
      'feat',
      'fix',
      'refactor',
      'docs',
      'test',
      'chore',
      'style',
      'perf',
      'build',
      'ci',
      'revert',
      'other',
    ]);

    for (const commitType of COMMIT_TYPES) {
      expect(isCommitType(commitType)).toBe(true);
    }
  });

  it.each([null, undefined, 1, {}, '', 'feature', 'FEAT'])('rejects %j', (value) => {
    expect(isCommitType(value)).toBe(false);
  });

  it('narrows unknown values to CommitType', () => {
    const value: unknown = 'feat';

    if (!isCommitType(value)) {
      throw new Error('Expected a supported commit type.');
    }

    expectTypeOf(value).toEqualTypeOf<CommitType>();
  });
});
