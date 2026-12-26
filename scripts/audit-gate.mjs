// Release gate for dependency advisories. See design.md "Risks" and tasks.md 1.12.
// Fails on any critical or high advisory in non-dev dependencies unless docs/security/audit-exceptions.json
// lists it with an owner approval and a review date that has not passed.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const EXCEPTIONS_FILE = 'docs/security/audit-exceptions.json';
const BLOCKING = new Set(['critical', 'high']);

function runAudit() {
  try {
    return execFileSync('npm', ['audit', '--omit=dev', '--json'], { encoding: 'utf8' });
  } catch (error) {
    // npm audit exits non-zero when it finds anything; its JSON is still on stdout.
    if (error.stdout) return error.stdout;
    throw error;
  }
}

const report = JSON.parse(
  process.env.AUDIT_JSON_FILE ? readFileSync(process.env.AUDIT_JSON_FILE, 'utf8') : runAudit()
);
const exceptions = JSON.parse(readFileSync(EXCEPTIONS_FILE, 'utf8')).exceptions;
const today = new Date().toISOString().slice(0, 10);

const advisories = new Map();
for (const [pkg, vuln] of Object.entries(report.vulnerabilities ?? {})) {
  for (const via of vuln.via) {
    if (typeof via === 'object' && BLOCKING.has(via.severity)) {
      const id = via.url?.split('/').pop() ?? String(via.source);
      advisories.set(id, { id, pkg, severity: via.severity, title: via.title });
    }
  }
}

const problems = [];
for (const advisory of advisories.values()) {
  const exception = exceptions.find(e => e.advisory === advisory.id);
  if (!exception) {
    problems.push(
      `${advisory.severity} ${advisory.id} in ${advisory.pkg}: ${advisory.title} (no exception)`
    );
  } else if (!exception.approvedBy) {
    problems.push(`${advisory.id} in ${advisory.pkg}: exception not yet approved by the owner`);
  } else if (!exception.reviewBy || exception.reviewBy < today) {
    problems.push(
      `${advisory.id} in ${advisory.pkg}: exception review date ${exception.reviewBy} has passed`
    );
  }
}

if (problems.length) {
  console.error('audit-gate: failed\n' + problems.join('\n'));
  process.exit(1);
}
console.log(
  `audit-gate: ok (${advisories.size} critical/high advisories, all covered by approved exceptions)`
);
