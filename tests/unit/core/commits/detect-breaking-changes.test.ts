import { describe, expect, it } from 'vitest';

import { detectBreakingChanges } from '../../../../src/core/commits/index.js';

describe('detectBreakingChanges', () => {
  it.each([
    'feat!: change auth api',
    'feat(auth)!: change auth api',
    'fix(parser)!: change parser api',
  ])('detects a breaking marker in subject %j', (subject) => {
    expect(detectBreakingChanges(subject)).toBe(true);
  });

  it.each([
    'feat: add login',
    'feat(auth): add login',
    'feat: mention ! in description',
    'not a conventional commit!',
  ])('does not treat %j as a breaking subject', (subject) => {
    expect(detectBreakingChanges(subject)).toBe(false);
  });

  it('detects BREAKING CHANGE in body', () => {
    const body = 'Migration notes:\n\nBREAKING CHANGE: the auth endpoint has changed.';

    expect(detectBreakingChanges('feat: change auth api', body)).toBe(true);
  });

  it('detects BREAKING-CHANGE in body', () => {
    const body = 'BREAKING-CHANGE: remove the legacy parser.';

    expect(detectBreakingChanges('refactor: remove legacy parser', body)).toBe(true);
  });

  it('detects a marker embedded in body text', () => {
    const body = 'See the BREAKING CHANGE migration section before upgrading.';

    expect(detectBreakingChanges('docs: add migration notes', body)).toBe(true);
  });

  it.each([undefined, null, ''])('supports an unavailable body represented by %j', (body) => {
    expect(detectBreakingChanges('feat: add login', body)).toBe(false);
  });

  it.each([
    'breaking change: lowercase marker',
    'Breaking Change: title-case marker',
    'BREAKING CHANGES: plural marker',
    'BREAKINGCHANGE: missing separator',
  ])('ignores invalid body marker %j', (body) => {
    expect(detectBreakingChanges('feat: add login', body)).toBe(false);
  });

  it('returns true when both subject and body contain breaking markers', () => {
    expect(
      detectBreakingChanges('feat(auth)!: change auth api', 'BREAKING CHANGE: migrate clients.'),
    ).toBe(true);
  });
});
