import { ids } from '@/core/content/types';

import { crc32, exportCode, importCode } from './code';
import { completeSession, emptyProgress, serialise } from './progress';

const sessions = ['s01', 's02', 's03'].map(ids.session);

describe('export/import code', () => {
  const progress = { ...completeSession(emptyProgress('c1'), sessions[0]), realRunBadge: true };

  it('round-trips', () => {
    const code = exportCode(progress);
    expect(code).toMatch(/^RN1\.[A-Za-z0-9_-]+\.[0-9a-f]{8}$/);
    expect(importCode(code, sessions, 'c1')).toEqual({ ok: true, progress });
  });

  it('rejects a wrong checksum', () => {
    const code = exportCode(progress);
    const broken = code.slice(0, -1) + (code.endsWith('0') ? '1' : '0');
    expect(importCode(broken, sessions, 'c1')).toEqual({ ok: false, reason: 'checksum' });
  });

  it('rejects a typo in the payload', () => {
    const [prefix, payload, check] = exportCode(progress).split('.');
    const typo = payload.slice(0, 5) + (payload[5] === 'A' ? 'B' : 'A') + payload.slice(6);
    expect(importCode(`${prefix}.${typo}.${check}`, sessions, 'c1').ok).toBe(false);
  });

  it('rejects malformed codes without throwing', () => {
    for (const code of ['', 'hello', 'RN1.only-two', 'RN2.abc.12345678', 'RN1.a b.12345678']) {
      expect(importCode(code, sessions, 'c1')).toEqual({ ok: false, reason: 'format' });
    }
  });

  it('imports a code saved by an older content version', () => {
    const old = { ...emptyProgress('c0'), completed: [sessions[1], ids.session('removed')] };
    const payload = btoa(serialise(old)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const result = importCode(`RN1.${payload}.${crc32(payload)}`, sessions, 'c1');
    expect(result).toEqual({
      ok: true,
      progress: { ...emptyProgress('c1'), completed: [sessions[1]] },
    });
  });

  it('uses standard CRC-32', () => {
    expect(crc32('123456789')).toBe('cbf43926');
  });
});
