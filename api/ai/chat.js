import { runWaterAssistantChat } from '../_lib/gemini.js';
import {
  checkRateLimit,
  readJsonBody,
  sanitizeText,
  sendJson,
} from '../_lib/security.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const rl = checkRateLimit(req, 'ai-chat', 20, 10 * 60 * 1000);
  if (!rl.allowed) {
    return sendJson(res, 429, {
      error: `AI assistant rate limit reached. Please retry in ${rl.retryAfterSec}s.`,
    });
  }

  let body;
  try {
    body = await readJsonBody(req, 64 * 1024);
  } catch (err) {
    return sendJson(res, err.statusCode || 400, { error: err.message });
  }

  const message = sanitizeText(body.message || '', 1500);
  if (message.length < 2) {
    return sendJson(res, 400, { error: 'Please enter a water-related question.' });
  }

  const language = body.language === 'hi' ? 'hi' : 'en';
  const result = await runWaterAssistantChat({
    message,
    history: body.history,
    language,
  });

  return sendJson(res, 200, result);
}
