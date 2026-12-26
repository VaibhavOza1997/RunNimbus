import { canonical, match } from './match';

const runTarget = {
  accepted: ['docker run -d -p 127.0.0.1:8080:80 nginx:1.27'],
  nearMisses: [
    {
      input: 'docker run -d -p 127.0.0.1:8080:80 nginx:latest',
      hint: 'The tag is still floating.',
    },
  ],
};

describe('match', () => {
  it('accepts the exact answer, including quotes', () => {
    expect(
      match('-e "APP_MODE=dev"', { accepted: ['-e "APP_MODE=dev"'], nearMisses: [] }).result
    ).toBe('pass');
  });

  it('treats quoted and unquoted values as equal', () => {
    expect(
      match('-e APP_MODE=dev', { accepted: ['-e "APP_MODE=dev"'], nearMisses: [] }).result
    ).toBe('pass');
  });

  it('ignores flag order and short/long forms before the image', () => {
    expect(match('docker run -p 127.0.0.1:8080:80 --detach nginx:1.27', runTarget).result).toBe(
      'pass'
    );
    expect(match('docker run --publish=127.0.0.1:8080:80 -d nginx:1.27', runTarget).result).toBe(
      'pass'
    );
  });

  it('accepts extra spaces', () => {
    expect(match('docker  run   -d  -p 127.0.0.1:8080:80   nginx:1.27', runTarget).result).toBe(
      'pass'
    );
  });

  it('accepts an autocorrected dash', () => {
    expect(match('docker run \u2014detach -p 127.0.0.1:8080:80 nginx:1.27', runTarget).result).toBe(
      'pass'
    );
  });

  it('rejects a flag placed after the image name', () => {
    expect(
      match('docker run -d nginx:1.27', { accepted: ['docker run nginx:1.27 -d'], nearMisses: [] })
        .result
    ).toBe('fail');
    expect(
      match('docker run nginx:1.27 -d', { accepted: ['docker run -d nginx:1.27'], nearMisses: [] })
        .result
    ).toBe('fail');
  });

  it('keeps a value-taking flag with its value', () => {
    // Swapping which port goes with -p must not match.
    expect(match('docker run -d -p 127.0.0.1:9090:80 nginx:1.27', runTarget).result).toBe('fail');
    expect(canonical('docker run -p 127.0.0.1:8080:80 -d nginx:1.27').parts).toEqual([
      'docker',
      'run',
      '--detach',
      '--publish=127.0.0.1:8080:80',
      'nginx:1.27',
    ]);
  });

  it('expands combined short flags', () => {
    expect(
      match('docker run -it alpine:3.21 sh', {
        accepted: ['docker run -i -t alpine:3.21 sh'],
        nearMisses: [],
      }).result
    ).toBe('pass');
  });

  it('accepts any of several answers', () => {
    const target = {
      accepted: ['docker run --user 1000:1000 app:1.0', 'docker run --user appuser app:1.0'],
      nearMisses: [],
    };
    expect(match('docker run -u appuser app:1.0', target).result).toBe('pass');
    expect(match('docker run -u 1000:1000 app:1.0', target).result).toBe('pass');
  });

  it('returns the near-miss hint', () => {
    expect(match('docker run --detach -p 127.0.0.1:8080:80 nginx:latest', runTarget)).toEqual({
      result: 'nearMiss',
      hint: 'The tag is still floating.',
      truncated: false,
    });
  });

  it('compares commands outside the flag table part by part, in order', () => {
    expect(match('ls -l -a', { accepted: ['ls -la'], nearMisses: [] }).result).toBe('fail');
    expect(match('ls  -la', { accepted: ['ls -la'], nearMisses: [] }).result).toBe('pass');
  });

  it('reports truncation', () => {
    expect(match('x'.repeat(600), runTarget)).toEqual({ result: 'fail', truncated: true });
  });

  it('is deterministic', () => {
    const input = 'docker run -p 127.0.0.1:8080:80 -d nginx:1.27';
    expect(match(input, runTarget)).toEqual(match(input, runTarget));
  });
});
