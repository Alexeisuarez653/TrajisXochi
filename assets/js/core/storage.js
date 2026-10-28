function memoryBackend() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

export function createStore(backend) {
  const target =
    backend || (typeof globalThis !== 'undefined' && globalThis.localStorage) || memoryBackend();

  return {
    backend: target,
    read(key, fallback = null) {
      try {
        const raw = target.getItem(key);
        if (raw == null || raw === '') return fallback;
        return JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    write(key, value) {
      try {
        target.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      try {
        target.removeItem(key);
        return true;
      } catch {
        return false;
      }
    },
  };
}

export const store = createStore();
