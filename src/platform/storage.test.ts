import { memoryStore } from './storage';

describe('key-value store', () => {
  it('saves, loads and resets', () => {
    const store = memoryStore();
    expect(store.get('k')).toBeNull();
    store.set('k', 'v');
    expect(store.get('k')).toBe('v');
    store.remove('k');
    expect(store.get('k')).toBeNull();
  });
});
