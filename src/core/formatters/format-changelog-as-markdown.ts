import type { Changelog, ParsedCommit } from '../types/index.js';

const SHORT_HASH_LENGTH = 7;

export function formatChangelogAsMarkdown(changelog: Changelog): string {
  const lines = [`# ${changelog.title}`, ''];

  if (changelog.version !== null && changelog.version.length > 0) {
    lines.push(`## ${formatVersion(changelog.version)}`, '');
  }

  lines.push(`Generated at: ${changelog.generatedAt}`);

  for (const group of changelog.groups) {
    if (group.commits.length === 0) {
      continue;
    }

    lines.push('', `### ${group.title}`, '');

    for (const commit of group.commits) {
      lines.push(formatCommit(commit));
    }
  }

  return `${lines.join('\n')}\n`;
}

function formatVersion(version: string): string {
  return version.startsWith('v') ? version : `v${version}`;
}

function formatCommit(commit: ParsedCommit): string {
  const scope = commit.scope === null ? '' : `**${commit.scope}:** `;
  const hash = commit.hash.slice(0, SHORT_HASH_LENGTH);

  return `- ${scope}${commit.description} (\`${hash}\`) by ${commit.author.name}`;
}
