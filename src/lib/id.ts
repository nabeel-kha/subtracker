import * as Crypto from 'expo-crypto';

/** Generate a RFC-4122 v4 UUID for a new record. */
export function newId(): string {
  return Crypto.randomUUID();
}
