// Export/import progress code: `RN1.<payload>.<check>`. See tasks.md 5.2.
// <payload> is base64url of the progress JSON (no `.` characters); <check> is the 8-character
// lowercase hex CRC-32 of <payload>. The checksum catches typing and copying errors; it is not
// tamper protection (a student editing their own code only changes their own progress).
import type { SessionId } from '@/core/content/types';

import { fromUnknown, serialise, type Progress } from './progress';

const PREFIX = 'RN1';

const CRC_TABLE = (() => {
  const table: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table.push(c >>> 0);
  }
  return table;
})();

export function crc32(text: string): string {
  let crc = 0xffffffff;
  for (const byte of new TextEncoder().encode(text))
    crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  bytes.forEach(b => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(text: string): string {
  const padded =
    text.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (text.length % 4)) % 4);
  const binary = atob(padded);
  return new TextDecoder().decode(Uint8Array.from(binary, c => c.charCodeAt(0)));
}

export function exportCode(progress: Progress): string {
  const payload = toBase64Url(serialise(progress));
  return `${PREFIX}.${payload}.${crc32(payload)}`;
}

export type ImportResult =
  { ok: true; progress: Progress } | { ok: false; reason: 'format' | 'checksum' | 'content' };

/** Never throws; on failure the caller keeps existing progress unchanged. */
export function importCode(
  code: string,
  knownSessions: readonly SessionId[],
  contentVersion: string
): ImportResult {
  const parts = code.trim().split('.');
  if (parts.length !== 3 || parts[0] !== PREFIX || !/^[A-Za-z0-9_-]+$/.test(parts[1]))
    return { ok: false, reason: 'format' };
  const [, payload, check] = parts;
  if (crc32(payload) !== check.toLowerCase()) return { ok: false, reason: 'checksum' };
  try {
    const progress = fromUnknown(JSON.parse(fromBase64Url(payload)), knownSessions, contentVersion);
    return progress ? { ok: true, progress } : { ok: false, reason: 'content' };
  } catch {
    return { ok: false, reason: 'content' };
  }
}
