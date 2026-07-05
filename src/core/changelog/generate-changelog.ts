import { COMMIT_TYPES } from '../types/commit-type.js';
import type {
  Changelog,
  ChangelogGeneratorOptions,
  ChangelogGroup,
  ChangelogStatistics,
  CommitDate,
  CommitType,
  ParsedCommit,
} from '../types/index.js';

interface GroupDefinition {
  readonly type: CommitType;
  readonly title: string;
  readonly commitTypes: readonly CommitType[];
}

const GROUP_DEFINITIONS: readonly GroupDefinition[] = [
  { type: 'feat', title: 'Features', commitTypes: ['feat'] },
  { type: 'fix', title: 'Bug Fixes', commitTypes: ['fix'] },
  { type: 'perf', title: 'Performance Improvements', commitTypes: ['perf'] },
  { type: 'refactor', title: 'Refactoring', commitTypes: ['refactor'] },
  { type: 'docs', title: 'Documentation', commitTypes: ['docs'] },
  { type: 'test', title: 'Tests', commitTypes: ['test'] },
  { type: 'build', title: 'Build System', commitTypes: ['build'] },
  { type: 'ci', title: 'CI', commitTypes: ['ci'] },
  { type: 'chore', title: 'Chores', commitTypes: ['chore'] },
  { type: 'revert', title: 'Reverts', commitTypes: ['revert'] },
  { type: 'other', title: 'Other Changes', commitTypes: ['style', 'other'] },
];

export function generateChangelog(
  commits: readonly ParsedCommit[],
  options: ChangelogGeneratorOptions = {},
): Changelog {
  const breakingCommits = sortByDateDescending(commits.filter((commit) => commit.isBreaking));
  const groups: ChangelogGroup[] = [];

  if (breakingCommits.length > 0) {
    groups.push({
      type: 'breaking',
      title: 'Breaking Changes',
      commits: breakingCommits,
    });
  }

  for (const definition of GROUP_DEFINITIONS) {
    const groupCommits = sortByDateDescending(
      commits.filter((commit) => definition.commitTypes.includes(commit.type)),
    );

    if (groupCommits.length > 0) {
      groups.push({
        type: definition.type,
        title: definition.title,
        commits: groupCommits,
      });
    }
  }

  return {
    title: options.title ?? 'Changelog',
    version: options.version ?? null,
    generatedAt: options.generatedAt ?? getCurrentDate(),
    groups,
    breakingChanges: commits.flatMap((commit) => commit.breakingChanges),
    statistics: createStatistics(commits, breakingCommits.length),
  };
}

function sortByDateDescending(commits: readonly ParsedCommit[]): ParsedCommit[] {
  return [...commits].sort((left, right) => right.date.localeCompare(left.date));
}

function createStatistics(
  commits: readonly ParsedCommit[],
  breakingChanges: number,
): ChangelogStatistics {
  const commitsByType = createEmptyTypeCounts();
  const authors = new Set<string>();

  for (const commit of commits) {
    commitsByType[commit.type] += 1;
    authors.add(`${commit.author.name}\x00${commit.author.email}`);
  }

  return {
    totalCommits: commits.length,
    breakingChanges,
    uniqueAuthors: authors.size,
    commitsByType,
  };
}

function createEmptyTypeCounts(): Record<CommitType, number> {
  return Object.fromEntries(COMMIT_TYPES.map((type) => [type, 0])) as Record<CommitType, number>;
}

function getCurrentDate(): CommitDate {
  return new Date().toISOString().slice(0, 10) as CommitDate;
}
