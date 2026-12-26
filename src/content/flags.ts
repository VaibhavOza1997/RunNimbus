// Flag table for the docker subcommands Track 1 accepts. Data read by the matcher and validator.
// `value`: flags that take a value (the next part belongs to them). `aliases`: short form -> long form.

export interface CommandFlags {
  value: string[];
  aliases: Record<string, string>;
}

export const flagTable: Record<string, CommandFlags> = {
  'docker run': {
    value: [
      '--publish',
      '--env',
      '--name',
      '--user',
      '--volume',
      '--workdir',
      '--network',
      '--env-file',
      '--restart',
      '--platform',
      '--memory',
      '--entrypoint',
      '--label',
      '--mount',
    ],
    aliases: {
      '-d': '--detach',
      '-p': '--publish',
      '-e': '--env',
      '-u': '--user',
      '-v': '--volume',
      '-w': '--workdir',
      '-i': '--interactive',
      '-t': '--tty',
      '-m': '--memory',
      '-l': '--label',
    },
  },
  'docker build': {
    value: ['--tag', '--file', '--build-arg', '--platform', '--target'],
    aliases: { '-t': '--tag', '-f': '--file', '-q': '--quiet' },
  },
  'docker ps': {
    value: ['--filter', '--format'],
    aliases: { '-a': '--all', '-q': '--quiet', '-f': '--filter' },
  },
  'docker stop': { value: ['--time'], aliases: { '-t': '--time' } },
  'docker rm': { value: [], aliases: { '-f': '--force', '-v': '--volumes' } },
  'docker images': {
    value: ['--filter', '--format'],
    aliases: { '-a': '--all', '-q': '--quiet', '-f': '--filter' },
  },
  'docker rmi': { value: [], aliases: { '-f': '--force' } },
  'docker pull': { value: ['--platform'], aliases: { '-q': '--quiet', '-a': '--all-tags' } },
};

/** The flag-table key for a tokenized command, if any (e.g. `docker run`). */
export function commandKey(tokens: string[]): string | null {
  const key = tokens.slice(0, 2).join(' ');
  return key in flagTable ? key : null;
}
