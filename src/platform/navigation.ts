// Full page loads, so the host sees a request for counted pages (specs/track-completion).
export function fullPageLoad(path: string): void {
  globalThis.location?.assign(path);
}

/** Scroll to the element the address names; the page above it can change after load. */
export function scrollToHashTarget(id: string): void {
  if (globalThis.location?.hash !== `#${id}`) return;
  globalThis.document?.getElementById(id)?.scrollIntoView();
}
