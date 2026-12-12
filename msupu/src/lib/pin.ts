/**
 * Lightweight PIN hashing for the demo store (FNV-1a over salt+pin).
 * NOTE: a real deployment must verify PINs server-side (e.g. a Supabase Edge
 * Function with bcrypt/argon2) — never trust a client-side hash for money movement.
 */
export function hashPin(pin: string, salt: string): string {
  const input = `${salt}:${pin}:msupu`;
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `fnv1a$${h.toString(16)}`;
}

export function verifyPin(pin: string, salt: string, hash: string | null): boolean {
  return !!hash && hashPin(pin, salt) === hash;
}
