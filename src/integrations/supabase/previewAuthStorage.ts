/** Storage accepted by Supabase's `auth.storage` option. */
export interface PreviewAuthStorage {
  getItem: (key: string) => string | null | Promise<string | null>;
  setItem: (key: string, value: string) => void | Promise<void>;
  removeItem: (key: string) => void | Promise<void>;
}

/** Undefined when the browser blocks storage, so Supabase keeps the session in memory. */
function safeLocalStorage(): Storage | undefined {
  try {
    const storage = localStorage;
    storage.getItem('__storage_probe__');
    return storage;
  } catch {
    return undefined;
  }
}

export function brokeredPreviewStorage(): PreviewAuthStorage | undefined {
  if (typeof window === 'undefined') return undefined;
  return safeLocalStorage();
}