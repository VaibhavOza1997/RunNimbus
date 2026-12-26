// Browser share sheet with a copy fallback (task 8.5). Shares only the fixed text it is given.
import { copyText } from './clipboard';

export type ShareResult = 'shared' | 'copied' | 'failed';

export async function shareText(text: string): Promise<ShareResult> {
  const nav = globalThis.navigator as
    (Navigator & { share?: (data: { text: string }) => Promise<void> }) | undefined;
  if (nav?.share) {
    try {
      await nav.share({ text });
      return 'shared';
    } catch {
      // Dismissed or blocked: fall back to copying.
    }
  }
  return (await copyText(text)) ? 'copied' : 'failed';
}
