// Full page loads, so the host sees a request for counted pages (specs/track-completion).
export function fullPageLoad(path: string): void {
  globalThis.location?.assign(path);
}
