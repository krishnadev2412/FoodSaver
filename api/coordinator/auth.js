import {
  buildClearSessionCookie,
  buildSessionSetCookie,
  checkRateLimit,
  createSessionToken,
  getCoordinatorAccessCode,
  readJsonBody,
  sanitizeText,
  sendJson,
  timingSafeCompare,
  verifyCoordinatorSession,
} from '../_lib/security.js';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const session = verifyCoordinatorSession(req);
    return sendJson(res, 200, {
      authenticated: session.authenticated,
      expiresAt: session.expiresAt || null,
    });
  }

  if (req.method === 'POST') {
    const rl = checkRateLimit(req, 'coordinator-login', 8, 15 * 60 * 1000);
    if (!rl.allowed) {
      return sendJson(res, 429, {
        error: `Too many authentication attempts. Wait ${rl.retryAfterSec}s before trying again.`,
      });
    }

    let body;
    try {
      body = await readJsonBody(req, 16 * 1024);
    } catch (err) {
      return sendJson(res, err.statusCode || 400, { error: err.message });
    }

    const passcode = sanitizeText(body.passcode || '', 120);
    const expected = getCoordinatorAccessCode();
    if (!passcode || !timingSafeCompare(passcode, expected)) {
      return sendJson(res, 401, { error: 'Invalid coordinator access code.' });
    }

    const token = createSessionToken();
    res.setHeader('Set-Cookie', buildSessionSetCookie(token, req));
    return sendJson(res, 200, { authenticated: true });
  }

  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', buildClearSessionCookie(req));
    return sendJson(res, 200, { authenticated: false });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
