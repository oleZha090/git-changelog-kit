import type { Result } from 'execa';
import { execa } from 'execa';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GIT_LOG_ERROR_CODES, GitLogError, readGitLog } from '../../../../src/core/git/index.js';

vi.mock('execa', () => ({
  execa: vi.fn(),
}));

const execaMock = vi.mocked(execa);
const baseArguments = ['log', '--pretty=format:%H%x1f%an%x1f%ae%x1f%ad%x1f%s%x1e', '--date=short'];

describe('readGitLog', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('reads the raw commit history from the current repository', async () => {
    const rawLog = 'abc123\x1fAda\x1fada@example.com\x1f2026-07-04\x1ffeat: init\x1e';
    execaMock.mockResolvedValue(createResult(rawLog));

    await expect(readGitLog()).resolves.toBe(rawLog);
    expect(execaMock).toHaveBeenCalledWith('git', baseArguments, {});
  });

  it('passes filters, revision range, cwd and maxCount to git log', async () => {
    execaMock.mockResolvedValue(createResult('raw output'));

    await readGitLog({
      from: 'v1.0.0',
      to: 'v2.0.0',
      since: '2026-01-01',
      until: '2026-06-30',
      author: 'Ada Lovelace',
      cwd: '/project',
      maxCount: 25,
    });

    expect(execaMock).toHaveBeenCalledWith(
      'git',
      [
        ...baseArguments,
        '--since=2026-01-01',
        '--until=2026-06-30',
        '--author=Ada Lovelace',
        '--max-count=25',
        'v1.0.0..v2.0.0',
      ],
      { cwd: '/project' },
    );
  });

  it('uses HEAD as the upper revision when only from is provided', async () => {
    execaMock.mockResolvedValue(createResult(''));

    await readGitLog({ from: 'v1.0.0' });

    expect(execaMock).toHaveBeenCalledWith('git', [...baseArguments, 'v1.0.0..HEAD'], {});
  });

  it('uses to as a single revision when from is omitted', async () => {
    execaMock.mockResolvedValue(createResult(''));

    await readGitLog({ to: 'v2.0.0' });

    expect(execaMock).toHaveBeenCalledWith('git', [...baseArguments, 'v2.0.0'], {});
  });

  it.each([
    {
      stderr: 'fatal: not a git repository (or any of the parent directories): .git',
      code: GIT_LOG_ERROR_CODES.notGitRepository,
    },
    {
      stderr: "fatal: your current branch 'main' does not have any commits yet",
      code: GIT_LOG_ERROR_CODES.emptyRepository,
    },
    {
      stderr: "fatal: ambiguous argument 'missing..HEAD': unknown revision or path",
      code: GIT_LOG_ERROR_CODES.invalidRevisionRange,
    },
    {
      stderr: 'fatal: unable to read tree object',
      code: GIT_LOG_ERROR_CODES.commandFailed,
    },
  ])('maps Git failures to $code', async ({ stderr, code }) => {
    const cause = createExecaError(stderr);
    execaMock.mockRejectedValue(cause);

    const promise = readGitLog();

    await expect(promise).rejects.toMatchObject({
      name: 'GitLogError',
      code,
      gitMessage: stderr,
      cause,
    });
    await expect(promise).rejects.toBeInstanceOf(GitLogError);
  });
});

function createResult(stdout: string): Result {
  return { stdout } as Result;
}

function createExecaError(stderr: string): Error & { readonly stderr: string } {
  return Object.assign(new Error('Command failed with exit code 128: git log'), { stderr });
}
