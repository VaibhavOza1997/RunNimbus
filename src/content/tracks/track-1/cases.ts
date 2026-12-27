// Matcher test tables for Track 1 typed fixes. Imported only by tests, never by the app.
// Known limit: the matcher removes quotes before comparing, so `"~/projects/old-builds"` matches
// `~/projects/old-builds` even though a real shell does not expand `~` inside quotes.
import type { Cases, ChallengeId } from '@/core/content/types';

export const track1Cases: Partial<Record<ChallengeId, Cases>> = {
  ['ch-s01-share-hidden' as ChallengeId]: {
    accept: ['ls -a', 'ls -la', 'ls  -al', 'ls -l -a', 'ls -A'],
    reject: ['pwd', 'ls projects', 'cd ..', 'ls -a projects'],
    nearMiss: ['ls -l', 'ls', 'ls a'],
  },
  ['ch-s02-stray-space' as ChallengeId]: {
    accept: [
      'rm -r ~/projects/old-builds',
      'rm  -rf  ~/projects/old-builds/',
      'rm -fr ~/projects/old-builds',
      'rm -r /home/student/projects/old-builds',
    ],
    reject: [
      'rm -rf ~',
      'rm ~/projects/old-builds',
      'rm -rf ~/projects/old-builds ~/projects',
      'rm -rf old-builds',
    ],
    nearMiss: [
      'rm -rf ~/projects /old-builds',
      'rm -r ~/projects /old-builds',
      'rm -rf ~/projects',
      'rm -r ~/projects',
    ],
  },
  ['ch-s03-sudo-mkdir' as ChallengeId]: {
    accept: [
      'mkdir ~/projects/site',
      'mkdir -p ~/projects/site',
      'mkdir /home/student/projects/site',
    ],
    reject: [
      'sudo mkdir ~/projects',
      'mkdir ~/projects',
      'mkdir site',
      'chmod 777 ~/projects/site',
    ],
    nearMiss: [
      'sudo mkdir ~/projects/site',
      'sudo mkdir -p ~/projects/site',
      'mkdir ~/projects /site',
    ],
  },
  ['ch-s10-env-in-git' as ChallengeId]: {
    accept: [
      'git add weather.py',
      'git add ./weather.py',
      'git add weather.py .gitignore',
      'git add .gitignore weather.py',
      'git  add  weather.py',
    ],
    reject: ['git push', 'git add', 'git commit -m "Weather app"'],
    nearMiss: [
      'git add weather.env weather.py',
      'git add weather.py weather.env',
      'git add .',
      'git add -A',
      'git add weather.env',
    ],
  },
};
