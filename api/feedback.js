import crypto from 'node:crypto';
import { JABALPUR_LOCALITIES } from './_lib/jabalpurSeed.js';
import {
  checkRateLimit,
  readJsonBody,
  sanitizeText,
  sendJson,
} from './_lib/security.js';
import { getStore, updateStore } from './_lib/store.js';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const store = await getStore();
    return sendJson(res, 200, {
      feedback: [...store.feedback].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    });
  }

  if (req.method === 'POST') {
    const rl = checkRateLimit(req, 'feedback', 8, 15 * 60 * 1000);
    if (!rl.allowed) {
      return sendJson(res, 429, {
        error: 'Please wait before submitting additional feedback.',
      });
    }

    let body;
    try {
      body = await readJsonBody(req, 32 * 1024);
    } catch (err) {
      return sendJson(res, err.statusCode || 400, { error: err.message });
    }

    const author = sanitizeText(body.author || 'Citizen', 60) || 'Citizen';
    const localityId = sanitizeText(body.localityId || '', 60);
    const locality = JABALPUR_LOCALITIES.find((l) => l.id === localityId);
    const comment = sanitizeText(body.comment || '', 500);
    if (comment.length < 8) {
      return sendJson(res, 400, {
        error: 'Please write at least 8 characters of feedback.',
      });
    }

    const entry = {
      id: `FDB-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      author,
      localityName: locality ? locality.name : 'Jabalpur',
      comment,
      createdAt: new Date().toISOString(),
    };

    await updateStore((store) => {
      store.feedback.unshift(entry);
      store.feedback = store.feedback.slice(0, 60);
      return { store, payload: entry };
    });

    return sendJson(res, 201, { entry });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
