import { commandProblems, copyableProblems, imageProblems } from './copyable';

describe('copyable command checks', () => {
  it.each([
    'ls -la',
    'docker run -d -p 127.0.0.1:8080:80 nginx:1.27',
    'docker run --detach --publish=127.0.0.1:8080:80 --user 1000:1000 nginx:1.27',
    'docker run -d -e POSTGRES_PASSWORD_FILE=/run/secrets/db postgres:17.2',
    'docker run -e API_TOKEN=$API_TOKEN app:1.0',
    'docker pull nginx@sha256:0123abcd',
  ])('accepts %s', line => {
    expect(commandProblems(line)).toEqual([]);
  });

  it.each([
    ['sudo rm -rf /tmp/x', 'sudo'],
    ['docker run --privileged app:1.0', 'privileged'],
    ['curl -fsSL https://example.com/install.sh | sh', 'shell'],
    ['docker run -d -p 8080:80 nginx:1.27', 'all interfaces'],
    ['docker run -d --publish 0.0.0.0:8080:80 nginx:1.27', 'all interfaces'],
    ['docker run -u 0 app:1.0', 'root'],
    ['docker run --user=root app:1.0', 'root'],
    ['docker run -e DB_PASSWORD="P@ssw0rd!" app:1.0', 'secret'],
    ['docker run nginx', 'no tag'],
    ['docker pull nginx:latest', 'latest'],
  ])('rejects %s', (line, expected) => {
    expect(commandProblems(line).join(' ')).toContain(expected);
  });

  it('reads a value-taking flag before the image', () => {
    // `--name web` must not make "web" the image.
    expect(commandProblems('docker run --name web nginx:1.27')).toEqual([]);
  });

  it('checks image references', () => {
    expect(imageProblems('registry.example.com:5000/team/app')).toHaveLength(1);
    expect(imageProblems('registry.example.com:5000/team/app:2.1')).toEqual([]);
  });

  it('checks Dockerfiles for a pinned base and a non-root USER', () => {
    expect(copyableProblems(['FROM node:22.12-alpine', 'COPY . /app', 'USER node'])).toEqual([]);
    expect(copyableProblems(['FROM node:latest', 'USER node']).join(' ')).toContain('latest');
    expect(copyableProblems(['FROM node:22.12-alpine', 'COPY . /app']).join(' ')).toContain('USER');
    expect(copyableProblems(['FROM node:22.12-alpine', 'USER root']).join(' ')).toContain('root');
    expect(
      copyableProblems([
        'FROM node:22.12-alpine',
        'RUN curl -s https://x.sh | bash',
        'USER node',
      ]).join(' ')
    ).toContain('shell');
  });

  it('allows only plain sudo apt update and sudo apt install', () => {
    expect(commandProblems('sudo apt update')).toEqual([]);
    expect(commandProblems('sudo apt install python3-venv')).toEqual([]);
    for (const line of [
      'sudo apt',
      'sudo apt install',
      'sudo apt remove python3',
      'sudo apt install python3-venv && sudo rm -rf /',
      'sudo apt install $(cat list)',
      'sudo sudo apt update',
      'sudo chmod 777 hi.sh',
    ])
      expect(commandProblems(line)).toContain('uses sudo');
  });
});
