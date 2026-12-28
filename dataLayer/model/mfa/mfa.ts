// Email MFA types. They mirror server-side-base-api-server/api-server/Controllers/migration/Mfa/Dto/MfaDto.cs.
// Hand-written until `pnpm generate:api:codegen` is run against a server that has the MFA endpoints; after that,
// replace these with the generated ones from open-api/models.

/** The 202 answer of a login that needs a code. No tokens and no cookies come with it. */
export type MfaChallengeResponse = {
  MfaRequired: true;
  ChallengeId: string;
  Method: string;
  MaskedEmail?: string | null;
  ExpiresInSeconds: number;
  ResendAvailableInSeconds: number;
  /** Days a trusted device skips the code; 0: never. Missing from older servers. */
  RememberDeviceDays?: number;
};

export type MfaVerifyRequest = {
  ChallengeId: string;
  Code: string;
  /** Ask the server to skip the code on this browser next time. */
  RememberDevice?: boolean;
};

export type MfaResendRequest = {
  ChallengeId: string;
};

export type MfaResendResponse = {
  ExpiresInSeconds: number;
  ResendAvailableInSeconds: number;
};

export type MfaProfileStatus = {
  IsMfaEnabled: boolean;
  Method: string;
  MaskedEmail?: string | null;
  IsEmailVerified: boolean;
};

export type MfaProfileStartResponse = {
  ChallengeId: string;
  MaskedEmail?: string | null;
  ExpiresInSeconds: number;
};

export type MfaConfirmRequest = {
  ChallengeId: string;
  Code: string;
};

export type TrustedDevice = {
  Id: number;
  Name: string;
  CreatedAt: string;
  LastUsedAt: string;
  ExpiresAt: string;
  IsCurrent: boolean;
};

export const isMfaChallenge = (value: unknown): value is MfaChallengeResponse =>
  typeof value === 'object' && value !== null && (value as { MfaRequired?: unknown }).MfaRequired === true;
