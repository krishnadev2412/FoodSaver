import { analyzeLeakImage } from '../_lib/gemini.js';
import {
  checkRateLimit,
  readJsonBody,
  sendJson,
  validateImageDataUrl,
} from '../_lib/security.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const rl = checkRateLimit(req, 'ai-leak', 10, 10 * 60 * 1000);
  if (!rl.allowed) {
    return sendJson(res, 429, {
      error: `Image analysis rate limit reached. Try again in ${rl.retryAfterSec}s.`,
    });
  }

  let body;
  try {
    body = await readJsonBody(req, 3.2 * 1024 * 1024);
  } catch (err) {
    return sendJson(res, err.statusCode || 400, { error: err.message });
  }

  const imgCheck = validateImageDataUrl(body.imageDataUrl);
  if (!imgCheck.valid || !imgCheck.base64Data) {
    return sendJson(res, 400, {
      error: imgCheck.error || 'Please upload a valid JPEG, PNG, or WebP image.',
    });
  }

  const language = body.language === 'hi' ? 'hi' : 'en';
  const analysis = await analyzeLeakImage({
    base64Data: imgCheck.base64Data,
    mimeType: imgCheck.mimeType,
    language,
  });

  return sendJson(res, 200, analysis);
}
