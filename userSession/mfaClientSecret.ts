// Client secret of an email-MFA login (PKCE style).
//
// The sign-in sends SHA-256(secret) as PkceChallenge; the secret itself goes only to verify and resend. So a code
// that reaches the wrong browser is useless. The secret lives in this module's memory, never in storage and never in
// the Redux store: a page reload loses it, and the user simply signs in again.

const MAX_PENDING = 5;
const secretsByChallenge = new Map<string, string>();

const base64Url = (bytes: Uint8Array): string => {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

/**
 * A fresh secret (32 random bytes, base64url: 43 characters) and its challenge. Returns null where the browser has
 * no Web Crypto (an insecure page): the sign-in then goes without a challenge, and the server asks for one only when
 * the user has MFA on.
 */
export const createPkcePair = async (): Promise<{ secret: string; challenge: string } | null> => {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) return null;
  const secret = base64Url(globalThis.crypto.getRandomValues(new Uint8Array(32)));
  const digest = await subtle.digest('SHA-256', new TextEncoder().encode(secret));
  return { secret, challenge: base64Url(new Uint8Array(digest)) };
};

export const rememberChallengeSecret = (challengeId: string, secret: string): void => {
  secretsByChallenge.set(challengeId, secret);
  // Abandoned sign-ins must not pile up: keep the latest few.
  while (secretsByChallenge.size > MAX_PENDING) {
    const oldest = secretsByChallenge.keys().next().value;
    if (oldest === undefined) break;
    secretsByChallenge.delete(oldest);
  }
};

export const getChallengeSecret = (challengeId: string): string | undefined => secretsByChallenge.get(challengeId);

export const forgetChallengeSecret = (challengeId: string): void => {
  secretsByChallenge.delete(challengeId);
};
