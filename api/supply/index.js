import crypto from 'node:crypto';
import { JABALPUR_LOCALITIES } from '../_lib/jabalpurSeed.js';
import {
  checkRateLimit,
  readJsonBody,
  sanitizeText,
  sendJson,
} from '../_lib/security.js';
import { getStore, updateStore } from '../_lib/store.js';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const store = await getStore();
    const activeByLocality = new Map();
    for (const r of store.reports) {
      if (r.status !== 'Resolved') {
        activeByLocality.set(
          r.localityId,
          (activeByLocality.get(r.localityId) || 0) + 1
        );
      }
    }

    const localities = JABALPUR_LOCALITIES.map((loc) => {
      const advisory = store.supplyAdvisories[loc.id] || null;
      return {
        ...loc,
        effectiveStatus: advisory?.status || loc.demoStatus,
        advisoryOverride: advisory,
        statusProvenance: advisory ? 'coordinator_demo' : 'demonstration',
        activeReportCount: activeByLocality.get(loc.id) || 0,
      };
    });

    return sendJson(res, 200, {
      localities,
      disruptionReports: store.reports
        .filter(
          (r) =>
            r.category === 'supply_disruption' ||
            r.category === 'pipeline_leakage' ||
            r.category === 'damaged_infrastructure'
        )
        .slice(0, 12),
      subscriptionCount: store.alertSubscriptions.length,
    });
  }

  if (req.method === 'POST') {
    const rl = checkRateLimit(req, 'supply-alert', 20, 10 * 60 * 1000);
    if (!rl.allowed) {
      return sendJson(res, 429, {
        error: 'Too many alert preference requests. Please wait a moment.',
      });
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

    const clientToken = sanitizeText(body.clientToken, 80) || crypto.randomUUID();
    const action = body.action === 'unsubscribe' ? 'unsubscribe' : 'subscribe';

    const result = await updateStore((store) => {
      const filtered = store.alertSubscriptions.filter(
        (s) => !(s.clientToken === clientToken && s.localityId === localityId)
      );
      if (action === 'subscribe') {
        filtered.push({
          id: `ALT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
          clientToken,
          localityId,
          localityName: locality.name,
          createdAt: new Date().toISOString(),
        });
      }
      store.alertSubscriptions = filtered.slice(-500);
      return {
        store,
        payload: {
          subscribed: action === 'subscribe',
          localityId,
          localityName: locality.name,
          clientToken,
          totalSubscriptions: store.alertSubscriptions.length,
        },
      };
    });

    return sendJson(res, 200, result);
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
