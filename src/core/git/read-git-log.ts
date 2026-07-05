import { execa } from 'execa';

import { GIT_LOG_ERROR_CODES, GitLogError, type GitLogErrorCode } from './git-log-error.js';

const GIT_LOG_FORMAT = '%H%x1f%an%x1f%ae%x1f%ad%x1f%s%x1e';

export interface ReadGitLogOptions {
  readonly from?: string;
  readonly to?: string;
  readonly since?: string;
  readonly until?: string;
  readonly author?: string;
  readonly cwd?: string;
  readonly maxCount?: number;
}

export async function readGitLog(options: ReadGitLogOptions = {}): Promise<string> {
  const arguments_ = buildGitLogArguments(options);
  const execaOptions = options.cwd === undefined ? {} : { cwd: options.cwd };

  try {
    const result = await execa('git', arguments_, execaOptions);

    return result.stdout;
  } catch (error: unknown) {
    throw createGitLogError(error);
  }
}

function buildGitLogArguments(options: ReadGitLogOptions): string[] {
  const arguments_ = ['log', `--pretty=format:${GIT_LOG_FORMAT}`, '--date=short'];

  if (options.since !== undefined) {
    arguments_.push(`--since=${options.since}`);
  }

  if (options.until !== undefined) {
    arguments_.push(`--until=${options.until}`);
  }

  if (options.author !== undefined) {
    arguments_.push(`--author=${options.author}`);
  }

  if (options.maxCount !== undefined) {
    arguments_.push(`--max-count=${String(options.maxCount)}`);
  }

  const revision = buildRevision(options.from, options.to);

  if (revision !== undefined) {
    arguments_.push(revision);
  }

  return arguments_;
}

function buildRevision(from: string | undefined, to: string | undefined): string | undefined {
  if (from !== undefined) {
    return `${from}..${to ?? 'HEAD'}`;
  }

  return to;
}

function createGitLogError(error: unknown): GitLogError {
  const gitMessage = getGitErrorMessage(error);
  const code = classifyGitError(gitMessage);

  return new GitLogError(code, getPublicErrorMessage(code), gitMessage, { cause: error });
}

function classifyGitError(message: string): GitLogErrorCode {
  if (/not a git repository/iu.test(message)) {
    return GIT_LOG_ERROR_CODES.notGitRepository;
  }

  if (
    /does not have any commits yet|has no commits yet|bad default revision ['"]?HEAD/iu.test(
      message,
    )
  ) {
    return GIT_LOG_ERROR_CODES.emptyRepository;
  }

  if (
    /bad (?:revision|object)|ambiguous argument|unknown revision|invalid object name|not a valid object name/iu.test(
      message,
    )
  ) {
    return GIT_LOG_ERROR_CODES.invalidRevisionRange;
  }

  return GIT_LOG_ERROR_CODES.commandFailed;
}

function getPublicErrorMessage(code: GitLogErrorCode): string {
  switch (code) {
    case GIT_LOG_ERROR_CODES.notGitRepository:
      return 'The target directory is not a Git repository.';
    case GIT_LOG_ERROR_CODES.emptyRepository:
      return 'The Git repository does not contain any commits.';
    case GIT_LOG_ERROR_CODES.invalidRevisionRange:
      return 'The Git revision range is invalid.';
    case GIT_LOG_ERROR_CODES.commandFailed:
      return 'The git log command failed.';
  }
}

function getGitErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'stderr' in error) {
    const { stderr } = error;

    if (typeof stderr === 'string' && stderr.length > 0) {
      return stderr;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}
