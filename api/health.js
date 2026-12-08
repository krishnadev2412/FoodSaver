import { getStorageInfo } from './_lib/store.js';
import { sendJson } from './_lib/security.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }
  return sendJson(res, 200, {
    ok: true,
    service: 'AquaGrid Jabalpur API',
    storage: getStorageInfo(),
    aiConfigured: Boolean((process.env.GEMINI_API_KEY || '').trim()),
    aiModel: (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim(),
    timestamp: new Date().toISOString(),
  });
}
