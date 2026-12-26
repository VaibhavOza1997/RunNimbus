// Clipboard access for the "Copy" button on corrected versions. The web uses the async Clipboard API,
// which needs a secure context (HTTPS or localhost) and a user gesture. Android can supply its own later.
export async function copyText(text: string): Promise<boolean> {
  try {
    if (!globalThis.navigator?.clipboard) return false;
    await globalThis.navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
