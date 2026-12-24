export interface StoredUser extends Record<string, unknown> {
  name: string;
  email?: string;
  phone?: string;
  dob?: string;
  gender?: string;
}

export function isPlainObject(
  value: unknown,
): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function safeParseJson(raw: string | null | undefined): unknown {
  if (typeof raw !== "string") {
    return undefined;
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return undefined;
  }
  try {
    return JSON.parse(trimmed) as unknown;
  } catch {
    return undefined;
  }
}

export function safeParseJsonObject<T extends Record<string, unknown>>(
  raw: string | null | undefined,
  fallback: T,
): T {
  const parsed = safeParseJson(raw);
  return isPlainObject(parsed) ? (parsed as T) : fallback;
}

export function safeParseJsonArray<T = unknown>(
  raw: string | null | undefined,
  fallback: T[] = [],
): T[] {
  const parsed = safeParseJson(raw);
  return Array.isArray(parsed) ? (parsed as T[]) : fallback;
}

export function safeReadStorageRaw(key: string): string | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return null;
    }
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeWriteStorageRaw(key: string, value: string): boolean {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function safeRemoveStorage(key: string): void {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return;
    }
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage access failures in restricted browser contexts.
  }
}

export function safeReadJsonObject<T extends Record<string, unknown>>(
  key: string,
  fallback: T,
): T {
  return safeParseJsonObject(safeReadStorageRaw(key), fallback);
}

export function safeReadNullableJsonObject<T extends Record<string, unknown>>(
  key: string,
): T | null {
  const parsed = safeParseJson(safeReadStorageRaw(key));
  return isPlainObject(parsed) ? (parsed as T) : null;
}

export function safeReadJsonArray<T = unknown>(
  key: string,
  fallback: T[] = [],
): T[] {
  return safeParseJsonArray(safeReadStorageRaw(key), fallback);
}

export function safeReadJsonObjectArray<
  T extends Record<string, unknown> = Record<string, unknown>,
>(key: string, fallback: T[] = []): T[] {
  const parsed = safeParseJson(safeReadStorageRaw(key));
  if (!Array.isArray(parsed)) {
    return fallback;
  }
  return parsed.filter(isPlainObject) as T[];
}

export function safeWriteJson(key: string, value: unknown): boolean {
  try {
    return safeWriteStorageRaw(key, JSON.stringify(value));
  } catch {
    return false;
  }
}

export function safeReadCart(key = "craftofy_cart"): Record<string, number> {
  const parsed = safeReadJsonObject<Record<string, unknown>>(key, {});
  const sanitized: Record<string, number> = {};
  for (const [productId, qty] of Object.entries(parsed)) {
    if (typeof qty === "number" && Number.isFinite(qty) && qty > 0) {
      sanitized[productId] = qty;
    }
  }
  return sanitized;
}

export function getSafeCartCount(cart: unknown): number {
  if (!isPlainObject(cart)) {
    return 0;
  }
  return Object.values(cart).reduce<number>((sum, qty) => {
    if (typeof qty === "number" && Number.isFinite(qty) && qty > 0) {
      return sum + qty;
    }
    return sum;
  }, 0);
}

export function safeReadUser(key = "craftofy_user"): StoredUser | null {
  const parsed = safeReadNullableJsonObject<Record<string, unknown>>(key);
  if (!parsed || typeof parsed.name !== "string" || !parsed.name.trim()) {
    return null;
  }
  return parsed as StoredUser;
}
