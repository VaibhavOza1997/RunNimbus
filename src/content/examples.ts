// The home page example (design.md D28): session 3's flawed `chmod 777` suggestion. Copied here so the
// home page does not pull a whole session into the shared JavaScript; examples.test in
// src/__tests__/catalog.test.ts fails if it stops matching the session file.
export const HOME_EXAMPLE: {
  sessionId: string;
  challengeId: string;
  sessionTitle: string;
  lines: string[];
  faultyLine: number;
  risk: string;
  corrected: string[];
} = {
  sessionId: 's03-users-permissions',
  challengeId: 'ch-s03-chmod-777',
  sessionTitle: 'Users, root and permissions',
  lines: ['# Make my hello.sh script runnable', 'chmod 777 hello.sh', './hello.sh'],
  faultyLine: 2,
  risk: 'Every user on the machine could change the script, not just run it',
  corrected: ['chmod u+x hello.sh', './hello.sh'],
};
