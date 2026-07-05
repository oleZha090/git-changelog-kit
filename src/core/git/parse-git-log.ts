import type { CommitDate, CommitHash, CommitMessage, RawGitCommit } from '../types/index.js';

const FIELD_SEPARATOR = '\x1f';
const RECORD_SEPARATOR = '\x1e';
const FULL_GIT_HASH_PATTERN = /^(?:[a-f\d]{40}|[a-f\d]{64})$/iu;
const SHORT_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/u;
const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

export function parseGitLog(rawLog: string): RawGitCommit[] {
  const commits: RawGitCommit[] = [];

  for (const rawRecord of rawLog.split(RECORD_SEPARATOR)) {
    const commit = parseRecord(removeRecordBoundaryNewlines(rawRecord));

    if (commit !== null) {
      commits.push(commit);
    }
  }

  return commits;
}

function parseRecord(record: string): RawGitCommit | null {
  if (record.length === 0) {
    return null;
  }

  const fields = record.split(FIELD_SEPARATOR);

  if (fields.length !== 5) {
    return null;
  }

  const [hash, authorName, authorEmail, date, subject] = fields;

  if (
    hash === undefined ||
    authorName === undefined ||
    authorEmail === undefined ||
    date === undefined ||
    subject === undefined ||
    !FULL_GIT_HASH_PATTERN.test(hash) ||
    !isValidShortDate(date)
  ) {
    return null;
  }

  return {
    hash: hash as CommitHash,
    author: {
      name: authorName,
      email: authorEmail,
    },
    date: date as CommitDate,
    message: subject as CommitMessage,
  };
}

function removeRecordBoundaryNewlines(record: string): string {
  return record.replace(/^(?:\r?\n)+/u, '');
}

function isValidShortDate(value: string): boolean {
  const match = SHORT_DATE_PATTERN.exec(value);

  if (match === null) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (!Number.isInteger(year) || year < 1 || month < 1 || month > 12 || day < 1) {
    return false;
  }

  const maximumDay = month === 2 && isLeapYear(year) ? 29 : DAYS_IN_MONTH[month - 1];

  return maximumDay !== undefined && day <= maximumDay;
}

function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}
