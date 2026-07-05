export const COMMIT_TYPES = [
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
] as const;

export type CommitType = (typeof COMMIT_TYPES)[number];

export function isCommitType(value: unknown): value is CommitType {
  return typeof value === 'string' && COMMIT_TYPES.some((commitType) => commitType === value);
}
