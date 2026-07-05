export const CHANGELOG_FORMATS = ['markdown', 'json'] as const;

export type ChangelogFormat = (typeof CHANGELOG_FORMATS)[number];

export function isChangelogFormat(value: unknown): value is ChangelogFormat {
  return typeof value === 'string' && CHANGELOG_FORMATS.some((format) => format === value);
}
