import { describe, expect, it } from 'vitest';

import { parseGitLog } from '../../../../src/core/git/index.js';

const SHA_1 = '0123456789abcdef0123456789abcdef01234567';
const SHA_1_SECOND = '89abcdef0123456789abcdef0123456789abcdef';
const SHA_256 = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

describe('parseGitLog', () => {
  it.each(['', '\x1e', '\n', '\n\x1e'])('returns an empty array for empty input %#', (input) => {
    expect(parseGitLog(input)).toEqual([]);
  });

  it('parses all fields of a valid record', () => {
    const rawLog = createRecord({
      hash: SHA_1,
      authorName: 'Ada Lovelace',
      authorEmail: 'ada@example.com',
      date: '2026-07-04',
      subject: 'feat(parser): add raw log parser',
    });

    expect(parseGitLog(rawLog)).toEqual([
      {
        hash: SHA_1,
        author: {
          name: 'Ada Lovelace',
          email: 'ada@example.com',
        },
        date: '2026-07-04',
        message: 'feat(parser): add raw log parser',
      },
    ]);
  });

  it('parses multiple records separated by Git formatting newlines', () => {
    const first = createRecord({ hash: SHA_1, subject: 'feat: first' });
    const second = createRecord({ hash: SHA_1_SECOND, subject: 'fix: second' });

    expect(parseGitLog(`${first}\x1e\n${second}\x1e`)).toHaveLength(2);
  });

  it('supports full SHA-256 commit hashes', () => {
    const [commit] = parseGitLog(createRecord({ hash: SHA_256 }));

    expect(commit?.hash).toBe(SHA_256);
  });

  it('ignores malformed records and continues parsing', () => {
    const missingField = [SHA_1, 'Ada', 'ada@example.com', '2026-07-04'].join('\x1f');
    const invalidHash = createRecord({ hash: 'not-a-hash' });
    const invalidDate = createRecord({ hash: SHA_1_SECOND, date: '2026-02-30' });
    const valid = createRecord({ hash: SHA_1_SECOND, subject: 'fix: valid record' });

    expect(parseGitLog([missingField, invalidHash, invalidDate, valid].join('\x1e\n'))).toEqual([
      expect.objectContaining({
        hash: SHA_1_SECOND,
        message: 'fix: valid record',
      }),
    ]);
  });

  it.each(['2026-13-01', '2026-00-01', '2026-01-00', '2025-02-29', 'not-a-date'])(
    'rejects invalid date %s',
    (date) => {
      expect(parseGitLog(createRecord({ date }))).toEqual([]);
    },
  );

  it.each(['2024-02-29', '2000-02-29', '2026-12-31'])('accepts valid date %s', (date) => {
    expect(parseGitLog(createRecord({ date }))).toHaveLength(1);
  });

  it('preserves subject whitespace and special characters', () => {
    const subject = '  feat: quotes "✓", emoji 🚀, tabs\tand symbols []{}|\\/$#@!  ';
    const [commit] = parseGitLog(createRecord({ subject }));

    expect(commit?.message).toBe(subject);
  });

  it('ignores a record containing the field separator inside its subject', () => {
    expect(parseGitLog(createRecord({ subject: 'feat: invalid\x1fsubject' }))).toEqual([]);
  });
});

interface RecordFields {
  readonly hash: string;
  readonly authorName: string;
  readonly authorEmail: string;
  readonly date: string;
  readonly subject: string;
}

function createRecord(fields: Partial<RecordFields> = {}): string {
  const record: RecordFields = {
    hash: SHA_1,
    authorName: 'Grace Hopper',
    authorEmail: 'grace@example.com',
    date: '2026-07-04',
    subject: 'feat: default subject',
    ...fields,
  };

  return [record.hash, record.authorName, record.authorEmail, record.date, record.subject].join(
    '\x1f',
  );
}
