import { JABALPUR_LOCALITIES, SUPPLY_STATUSES } from '../_lib/jabalpurSeed.js';
import {
  checkRateLimit,
  readJsonBody,
  sanitizeText,
  sendJson,
  verifyCoordinatorSession,
} from '../_lib/security.js';
import { updateStore } from '../_lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const session = verifyCoordinatorSession(req);
  if (!session.authenticated) {
    return sendJson(res, 401, {
      error: 'Coordinator authentication required.',
    });
  }

  const rl = checkRateLimit(req, 'coord-supply', 30, 10 * 60 * 1000);
  if (!rl.allowed) {
    return sendJson(res, 429, { error: 'Too many advisory updates.' });
  }

  let body;
  try {
    body = await readJsonBody(req, 32 * 1024);
  } catch (err) {
    return sendJson(res, err.statusCode || 400, { error: err.message });
  }

  const localityId = sanitizeText(body.localityId, 60);
  const locality = JABALPUR_LOCALITIES.find((l) => l.id === localityId);
  if (!locality) {
    return sendJson(res, 400, { error: 'Valid Jabalpur locality is required.' });
  }

  const status = sanitizeText(body.status, 40);
  if (!SUPPLY_STATUSES.includes(status)) {
    return sendJson(res, 400, { error: 'Invalid supply status.' });
  }

  const advisory = sanitizeText(body.advisory || '', 300);
  const expectedRestoration = sanitizeText(body.expectedRestoration || '', 120);

  const saved = await updateStore((store) => {
    const entry = {
      status,
      advisory,
      expectedRestoration,
      updatedAt: new Date().toISOString(),
      provenance: 'coordinator_demo',
    };
    store.supplyAdvisories[localityId] = entry;
    return { store, payload: entry };
  });

  return sendJson(res, 200, { localityId, advisory: saved });
}
