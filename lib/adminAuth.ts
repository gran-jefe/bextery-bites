import 'server-only'

export type AdminCheck = { ok: true } | { ok: false; status: 401 | 403 | 503; error: string }

const SIGN_IN_AGAIN = 'Your admin session has ended. Sign in again to continue.'

/** Reads a token's claims WITHOUT verifying them. Only trust these once Firestore has accepted the token. */
function readClaims(token: string): Record<string, unknown> | null {
  try {
    const claims = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf-8'))
    return claims && typeof claims === 'object' ? claims : null
  } catch {
    return null
  }
}

/**
 * Server-side admin check for API routes. Expects `Authorization: Bearer <Firebase ID token>`.
 *
 * Reads admins/{uid} from Firestore as the caller. Firestore verifies the token's signature and
 * expiry, and the rules let a user read only their own admins document, so no service account is
 * needed. Matches checkAdminAccess and the rules: an admins/{uid} document or an `admin` claim.
 * Anything unexpected is refused.
 */
export async function requireAdmin(req: Request): Promise<AdminCheck> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  const databaseId = process.env.NEXT_PUBLIC_FIRESTORE_DATABASE_ID?.trim() || '(default)'
  if (!projectId) {
    return { ok: false, status: 503, error: 'Firebase is not set up, so admin access cannot be checked.' }
  }

  const token = req.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1]
  const claims = token ? readClaims(token) : null
  const uid = claims?.sub
  if (!token || !claims || claims.aud !== projectId || typeof uid !== 'string' || !/^[\w-]{1,128}$/.test(uid)) {
    return { ok: false, status: 401, error: SIGN_IN_AGAIN }
  }

  let status: number
  try {
    const res = await fetch(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${databaseId}/documents/admins/${uid}`,
      { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store', signal: AbortSignal.timeout(10_000) }
    )
    status = res.status
  } catch {
    return { ok: false, status: 503, error: 'Could not check admin access. Try again in a moment.' }
  }

  if (status === 200) return { ok: true }
  if (status === 401) return { ok: false, status: 401, error: SIGN_IN_AGAIN }
  // The rules only allow this read for the verified owner of the uid (a forged token gets 403), so a
  // 404 means the token is genuine but has no admins document, and its claim can be trusted.
  if (status === 404 && claims.admin === true) return { ok: true }
  if (status === 404 || status === 403) {
    return { ok: false, status: 403, error: 'This account does not have admin access.' }
  }
  return { ok: false, status: 503, error: 'Could not check admin access. Try again in a moment.' }
}
