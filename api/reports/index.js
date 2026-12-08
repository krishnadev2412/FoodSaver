import crypto from 'node:crypto';
import {
  JABALPUR_LOCALITIES,
  REPORT_CATEGORIES,
} from '../_lib/jabalpurSeed.js';
import {
  checkRateLimit,
  readJsonBody,
  sanitizeText,
  sendJson,
  validateImageDataUrl,
} from '../_lib/security.js';
import { getStore, updateStore } from '../_lib/store.js';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const store = await getStore();
    const url = new URL(req.url, 'http://localhost');
    const localityId = sanitizeText(url.searchParams.get('localityId') || '', 60);
    const category = sanitizeText(url.searchParams.get('category') || '', 60);
    const status = sanitizeText(url.searchParams.get('status') || '', 40);
    const provenance = sanitizeText(url.searchParams.get('provenance') || '', 30);

    let items = [...store.reports].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    if (localityId && localityId !== 'all') {
      items = items.filter((r) => r.localityId === localityId);
    }
    if (category && category !== 'all') {
      items = items.filter((r) => r.category === category);
    }
    if (status && status !== 'all') {
      items = items.filter((r) => r.status === status);
    }
    if (provenance === 'citizen') {
      items = items.filter((r) => !r.isDemo);
    } else if (provenance === 'demo') {
      items = items.filter((r) => r.isDemo);
    }

    const citizenCount = store.reports.filter((r) => !r.isDemo).length;
    const demoCount = store.reports.filter((r) => r.isDemo).length;

    return sendJson(res, 200, {
      reports: items,
      summary: {
        total: store.reports.length,
        citizenCount,
        demoCount,
        resolvedCount: store.reports.filter((r) => r.status === 'Resolved').length,
        activeCount: store.reports.filter((r) => r.status !== 'Resolved').length,
      },
    });
  }

  if (req.method === 'POST') {
    const rl = checkRateLimit(req, 'report-submit', 15, 10 * 60 * 1000);
    if (!rl.allowed) {
      return sendJson(res, 429, {
        error: `Rate limit reached. Please try again in ${rl.retryAfterSec}s.`,
      });
    }

    let body;
    try {
      body = await readJsonBody(req, 3.2 * 1024 * 1024);
    } catch (err) {
      return sendJson(res, err.statusCode || 400, { error: err.message });
    }

    const category = sanitizeText(body.category, 50);
    if (!REPORT_CATEGORIES.includes(category)) {
      return sendJson(res, 400, { error: 'Please select a valid problem category.' });
    }

    const localityId = sanitizeText(body.localityId, 60);
    const locality = JABALPUR_LOCALITIES.find((l) => l.id === localityId);
    if (!locality) {
      return sendJson(res, 400, { error: 'Please select a valid Jabalpur locality.' });
    }

    const landmark = sanitizeText(body.landmark, 140);
    const description = sanitizeText(body.description, 1000);
    if (description.length < 10) {
      return sendJson(res, 400, {
        error: 'Please provide at least 10 characters describing the issue.',
      });
    }

    const imgCheck = validateImageDataUrl(body.imageDataUrl);
    if (!imgCheck.valid) {
      return sendJson(res, 400, { error: imgCheck.error });
    }

    let lat = Number(body.lat);
    let lng = Number(body.lng);
    // Keep coordinates bounded within Jabalpur district range or snap to locality
    if (!Number.isFinite(lat) || lat < 23.02 || lat > 23.32) lat = locality.lat;
    if (!Number.isFinite(lng) || lng < 79.78 || lng > 80.12) lng = locality.lng;

    let aiAssessment = null;
    if (body.aiAssessment && typeof body.aiAssessment === 'object') {
      aiAssessment = {
        suggestedCategory: REPORT_CATEGORIES.includes(body.aiAssessment.suggestedCategory)
          ? body.aiAssessment.suggestedCategory
          : category,
        summary: sanitizeText(body.aiAssessment.summary, 400),
        mode: body.aiAssessment.mode === 'gemini' ? 'gemini' : 'fallback',
      };
    }

    const nowIso = new Date().toISOString();
    const refId = `AQG-JBP-${crypto.randomInt(2000, 9999)}`;

    const created = await updateStore((store) => {
      const existingIds = new Set(store.reports.map((r) => r.id));
      let uniqueId = refId;
      while (existingIds.has(uniqueId)) {
        uniqueId = `AQG-JBP-${crypto.randomInt(2000, 9999)}`;
      }
      const newReport = {
        id: uniqueId,
        category,
        localityId: locality.id,
        localityName: locality.name,
        landmark: landmark || `${locality.name} Area`,
        description,
        status: 'Submitted',
        lat: Number(lat.toFixed(5)),
        lng: Number(lng.toFixed(5)),
        imageDataUrl: imgCheck.value,
        aiAssessment,
        isDemo: false,
        provenance: 'citizen_reported',
        createdAt: nowIso,
        updatedAt: nowIso,
        coordinatorNote: '',
      };
      store.reports.unshift(newReport);
      return { store, payload: newReport };
    });

    return sendJson(res, 201, { report: created });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
