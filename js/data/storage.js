const memoryStore = new Map();

function resolveStorage(customStorage) {
  if (customStorage) return customStorage;
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    // Fallback para memória em contextos restritos ou testes Node
  }
  return null;
}

export function readJson(key, fallback = null, customStorage = null) {
  const storage = resolveStorage(customStorage);
  try {
    const raw = storage ? storage.getItem(key) : memoryStore.get(key) ?? null;
    if (raw === null || raw === undefined) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeJson(key, value, customStorage = null) {
  const serialized = JSON.stringify(value);
  const storage = resolveStorage(customStorage);
  if (storage) {
    storage.setItem(key, serialized);
  } else {
    memoryStore.set(key, serialized);
  }
}

export function removeStored(key, customStorage = null) {
  const storage = resolveStorage(customStorage);
  if (storage) {
    storage.removeItem(key);
  } else {
    memoryStore.delete(key);
  }
}
