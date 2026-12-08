import crypto from 'node:crypto';

const rateBuckets = new Map();

export function applySecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
}

export function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function checkRateLimit(req, bucketName, maxRequests, windowMs) {
  const ip = getClientIp(req);
  const key = `${bucketName}:${ip}`;
  const now = Date.now();
  const entry = rateBuckets.get(key) || [];
  const fresh = entry.filter((ts) => now - ts < windowMs);
  if (fresh.length >= maxRequests) {
    rateBuckets.set(key, fresh);
    return { allowed: false, retryAfterSec: Math.ceil((fresh[0] + windowMs - now) / 1000) };
  }
  fresh.push(now);
  rateBuckets.set(key, fresh);
  // Periodic pruning to avoid unbounded memory growth
  if (rateBuckets.size > 2000) {
    for (const [k, list] of rateBuckets.entries()) {
      if (list.every((ts) => now - ts >= windowMs)) rateBuckets.delete(k);
    }
  }
  return { allowed: true, remaining: maxRequests - fresh.length };
}

export async function readJsonBody(req, maxBytes = 256 * 1024) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(Object.assign(new Error('Request payload too large'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(JSON.parse(raw));
      } catch {
        reject(Object.assign(new Error('Invalid JSON payload'), { statusCode: 400 }));
      }
    });
    req.on('error', () => {
      reject(Object.assign(new Error('Failed to read request body'), { statusCode: 400 }));
    });
  });
}

export function sanitizeText(value, maxLen = 500) {
  if (typeof value !== 'string') return '';
  let out = '';
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (
      (code >= 0 && code <= 8) ||
      code === 11 ||
      code === 12 ||
      (code >= 14 && code <= 31) ||
      code === 127
    ) {
      continue;
    }
    out += value[i];
  }
  return out.trim().slice(0, maxLen);
}

export function validateImageDataUrl(dataUrl, maxBytes = 2 * 1024 * 1024) {
  if (dataUrl === null || dataUrl === undefined || dataUrl === '') {
    return { valid: true, value: null, mimeType: null, base64Data: null };
  }
  if (typeof dataUrl !== 'string') {
    return { valid: false, error: 'Invalid image payload format.' };
  }
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) {
    return {
      valid: false,
      error: 'Only JPEG, PNG, or WebP images are permitted.',
    };
  }
  const mimeType = match[1];
  const base64Data = match[2];
  const approxBytes = Math.floor((base64Data.length * 3) / 4);
  if (approxBytes > maxBytes) {
    return {
      valid: false,
      error: 'Image exceeds the 2 MB size limit.',
    };
  }
  // Verify magic bytes so spoofed MIME headers are rejected
  const buf = Buffer.from(base64Data.slice(0, 24), 'base64');
  const isJpeg = buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPng =
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47;
  const isWebp =
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP';

  if (
    (mimeType === 'image/jpeg' && !isJpeg) ||
    (mimeType === 'image/png' && !isPng) ||
    (mimeType === 'image/webp' && !isWebp)
  ) {
    return {
      valid: false,
      error: 'Image file signature does not match declared image type.',
    };
  }

  return {
    valid: true,
    value: `data:${mimeType};base64,${base64Data}`,
    mimeType,
    base64Data,
  };
}

export function getSessionSecret() {
  return process.env.SESSION_SECRET || 'aquagrid-dev-fallback-secret-configure-in-env';
}

export function getCoordinatorAccessCode() {
  return process.env.COORDINATOR_ACCESS_CODE || 'AQUAGRID-JBP-2026';
}

export function timingSafeCompare(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

const COOKIE_NAME = 'aquagrid_coord_session';

export function createSessionToken(ttlMs = 6 * 3600 * 1000) {
  const payload = JSON.stringify({
    role: 'coordinator',
    exp: Date.now() + ttlMs,
    nonce: crypto.randomBytes(8).toString('hex'),
  });
  const encoded = Buffer.from(payload).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    out[key] = decodeURIComponent(val);
  }
  return out;
}

export function verifyCoordinatorSession(req) {
  const cookies = parseCookies(req);
  const token = cookies[COOKIE_NAME];
  if (!token || typeof token !== 'string') return { authenticated: false };
  const parts = token.split('.');
  if (parts.length !== 2) return { authenticated: false };
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  if (!timingSafeCompare(sig, expectedSig)) return { authenticated: false };
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (payload.role !== 'coordinator' || typeof payload.exp !== 'number') {
      return { authenticated: false };
    }
    if (Date.now() > payload.exp) return { authenticated: false };
    return { authenticated: true, expiresAt: payload.exp };
  } catch {
    return { authenticated: false };
  }
}

export function buildSessionSetCookie(token, req) {
  const isHttps =
    req.headers['x-forwarded-proto'] === 'https' || Boolean(req.socket?.encrypted);
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${6 * 3600}`,
  ];
  if (isHttps) parts.push('Secure');
  return parts.join('; ');
}

export function buildClearSessionCookie(req) {
  const isHttps =
    req.headers['x-forwarded-proto'] === 'https' || Boolean(req.socket?.encrypted);
  const parts = [
    `${COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (isHttps) parts.push('Secure');
  return parts.join('; ');
}

export function sendJson(res, status, data) {
  applySecurityHeaders(res);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}
