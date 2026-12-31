import { createHash } from "node:crypto";
import type { DecodedPrescription } from "@/types/prescription";

interface CacheEntry {
  value: DecodedPrescription;
  expiresAt: number;
}

const MAX_CACHE_ENTRIES = 100;
const CACHE_TTL_MS = 60 * 60 * 1000; // 60 minutes

const cache = new Map<string, CacheEntry>();
const inFlight = new Map<string, Promise<DecodedPrescription>>();

export function buildDecodeCacheKey(parts: {
  language: string;
  sampleId?: string;
  textInput?: string;
  imageBase64?: string;
}): string {
  const hash = createHash("sha256");
  hash.update(`lang:${parts.language}|`);
  if (parts.sampleId) {
    hash.update(`sample:${parts.sampleId}`);
  } else if (parts.imageBase64) {
    hash.update(`img:${parts.imageBase64}`);
  } else if (parts.textInput) {
    hash.update(`txt:${parts.textInput}`);
  }
  return hash.digest("hex");
}

export function getCachedDecode(key: string): DecodedPrescription | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  // Refresh LRU order
  cache.delete(key);
  cache.set(key, entry);
  return { ...entry.value, cached: true };
}

export function setCachedDecode(key: string, value: DecodedPrescription): void {
  if (cache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey) cache.delete(oldestKey);
  }
  cache.set(key, {
    value: { ...value, cached: false },
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}

export function getInFlightDecode(
  key: string
): Promise<DecodedPrescription> | undefined {
  return inFlight.get(key);
}

export function setInFlightDecode(
  key: string,
  promise: Promise<DecodedPrescription>
): void {
  inFlight.set(key, promise);
  promise.finally(() => {
    inFlight.delete(key);
  });
}
