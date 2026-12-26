import { MAX_INPUT_LENGTH, tokenize } from './tokenize';

describe('tokenize', () => {
  it('splits on spaces and collapses extra spaces', () => {
    expect(tokenize('docker   run  -d').tokens).toEqual(['docker', 'run', '-d']);
  });

  it('keeps quoted text together and drops grouping quotes', () => {
    expect(tokenize('-e "APP_MODE=dev"').tokens).toEqual(['-e', 'APP_MODE=dev']);
    expect(tokenize('-e APP_MODE=dev').tokens).toEqual(['-e', 'APP_MODE=dev']);
    expect(tokenize('echo "hello world"').tokens).toEqual(['echo', 'hello world']);
  });

  it('keeps the other quote kind inside quotes', () => {
    expect(tokenize(`echo "it's fine"`).tokens).toEqual(['echo', "it's fine"]);
    expect(tokenize(`echo 'say "hi"'`).tokens).toEqual(['echo', 'say "hi"']);
  });

  it('never strips special characters', () => {
    expect(tokenize('DB_PASSWORD="P@ssw0rd!"').tokens).toEqual(['DB_PASSWORD=P@ssw0rd!']);
    expect(tokenize('echo ${HOME}; ls (x) {y}').tokens).toEqual([
      'echo',
      '${HOME};',
      'ls',
      '(x)',
      '{y}',
    ]);
  });

  it('straightens curly quotes', () => {
    expect(tokenize('-e \u201CAPP_MODE=dev\u201D').tokens).toEqual(['-e', 'APP_MODE=dev']);
    expect(tokenize('echo \u2018hi there\u2019').tokens).toEqual(['echo', 'hi there']);
  });

  it('turns a leading en or em dash into hyphens', () => {
    expect(tokenize('docker run \u2014detach').tokens).toEqual(['docker', 'run', '--detach']);
    expect(tokenize('docker run \u2013detach').tokens).toEqual(['docker', 'run', '--detach']);
    expect(tokenize('docker run \u2013d').tokens).toEqual(['docker', 'run', '-d']);
  });

  it('runs an unclosed quote to the end', () => {
    expect(tokenize('echo "unfinished text').tokens).toEqual(['echo', 'unfinished text']);
  });

  it('cuts input at the length limit and reports it', () => {
    const long = 'a'.repeat(MAX_INPUT_LENGTH + 20);
    const result = tokenize(long);
    expect(result.truncated).toBe(true);
    expect(result.tokens[0]).toHaveLength(MAX_INPUT_LENGTH);
    expect(tokenize('ls').truncated).toBe(false);
  });
});
