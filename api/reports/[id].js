import { REPORT_STATUSES } from '../_lib/jabalpurSeed.js';
import {
  checkRateLimit,
  readJsonBody,
  sanitizeText,
  sendJson,
  verifyCoordinatorSession,
} from '../_lib/security.js';
import { getStore, updateStore } from '../_lib/store.js';

function extractReportId(req) {
  if (req.query?.id) return sanitizeText(String(req.query.id), 40).toUpperCase();
  const url = new URL(req.url, 'http://localhost');
  const parts = url.pathname.split('/').filter(Boolean);
  return sanitizeText(parts[parts.length - 1] || '', 40).toUpperCase();
}

export default async function handler(req, res) {
  const reportId = extractReportId(req);
  if (!reportId) {
    return sendJson(res, 400, { error: 'Report reference ID is required.' });
  }

  if (req.method === 'GET') {
    const store = await getStore();
    const report = store.reports.find((r) => r.id.toUpperCase() === reportId);
    if (!report) {
      return sendJson(res, 404, { error: 'No report found with that reference ID.' });
    }
    return sendJson(res, 200, { report });
  }

  if (req.method === 'PATCH') {
    const session = verifyCoordinatorSession(req);
    if (!session.authenticated) {
      return sendJson(res, 401, {
        error: 'Coordinator authentication required to update report statuses.',
      });
    }

    const rl = checkRateLimit(req, 'coord-patch', 40, 10 * 60 * 1000);
    if (!rl.allowed) {
      return sendJson(res, 429, { error: 'Too many coordinator updates.' });
    }

    let body;
    try {
      body = await readJsonBody(req, 32 * 1024);
    } catch (err) {
      return sendJson(res, err.statusCode || 400, { error: err.message });
    }

    const status = sanitizeText(body.status, 40);
    if (!REPORT_STATUSES.includes(status)) {
      return sendJson(res, 400, { error: 'Invalid report status value.' });
    }
    const coordinatorNote = sanitizeText(body.coordinatorNote || '', 400);

    const updated = await updateStore((store) => {
      const idx = store.reports.findIndex((r) => r.id.toUpperCase() === reportId);
      if (idx === -1) return { store, payload: null };
      const existing = store.reports[idx];
      const next = {
        ...existing,
        status,
        coordinatorNote,
        updatedAt: new Date().toISOString(),
      };
      store.reports[idx] = next;
      return { store, payload: next };
    });

    if (!updated) {
      return sendJson(res, 404, { error: 'Report not found.' });
    }
    return sendJson(res, 200, { report: updated });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
