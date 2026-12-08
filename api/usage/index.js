import crypto from 'node:crypto';
import { JABALPUR_LOCALITIES } from '../_lib/jabalpurSeed.js';
import {
  checkRateLimit,
  readJsonBody,
  sanitizeText,
  sendJson,
} from '../_lib/security.js';
import { getStore, updateStore } from '../_lib/store.js';

function clampLitres(val, max = 5000) {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(Math.round(num), max);
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const store = await getStore();
    const sorted = [...store.usageLogs].sort((a, b) =>
      String(b.date).localeCompare(String(a.date))
    );
    return sendJson(res, 200, {
      logs: sorted,
      summary: {
        citizenCount: sorted.filter((l) => !l.isDemo).length,
        demoCount: sorted.filter((l) => l.isDemo).length,
      },
    });
  }

  if (req.method === 'POST') {
    const rl = checkRateLimit(req, 'usage-log', 30, 10 * 60 * 1000);
    if (!rl.allowed) {
      return sendJson(res, 429, { error: 'Too many usage entries. Try again shortly.' });
    }

    let body;
    try {
      body = await readJsonBody(req, 32 * 1024);
    } catch (err) {
      return sendJson(res, err.statusCode || 400, { error: err.message });
    }

    const date = sanitizeText(body.date, 20);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return sendJson(res, 400, { error: 'Valid YYYY-MM-DD date is required.' });
    }

    const localityId = sanitizeText(body.localityId || 'civil-lines', 60);
    const locality = JABALPUR_LOCALITIES.find((l) => l.id === localityId);
    if (!locality) {
      return sendJson(res, 400, { error: 'Valid Jabalpur locality is required.' });
    }

    const householdSize = Math.max(1, Math.min(20, Math.round(Number(body.householdSize) || 1)));
    const drinkingCooking = clampLitres(body.drinkingCooking, 1000);
    const bathing = clampLitres(body.bathing, 2500);
    const laundry = clampLitres(body.laundry, 2000);
    const kitchenCleaning = clampLitres(body.kitchenCleaning, 1500);
    const outdoorGarden = clampLitres(body.outdoorGarden, 2000);
    const totalLitres =
      drinkingCooking + bathing + laundry + kitchenCleaning + outdoorGarden;

    if (totalLitres <= 0) {
      return sendJson(res, 400, {
        error: 'Enter at least 1 litre of household water usage.',
      });
    }

    const entry = {
      id: `USG-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      date,
      localityId: locality.id,
      householdSize,
      drinkingCooking,
      bathing,
      laundry,
      kitchenCleaning,
      outdoorGarden,
      totalLitres,
      isDemo: false,
      provenance: 'user_logged',
      createdAt: new Date().toISOString(),
    };

    await updateStore((store) => {
      store.usageLogs.unshift(entry);
      store.usageLogs = store.usageLogs.slice(0, 120);
      return { store, payload: entry };
    });

    return sendJson(res, 201, { log: entry });
  }

  if (req.method === 'DELETE') {
    const url = new URL(req.url, 'http://localhost');
    const id = sanitizeText(url.searchParams.get('id') || '', 40);
    if (!id) {
      return sendJson(res, 400, { error: 'Log ID is required.' });
    }

    const removed = await updateStore((store) => {
      const target = store.usageLogs.find((l) => l.id === id);
      if (!target || target.isDemo) {
        return { store, payload: false };
      }
      store.usageLogs = store.usageLogs.filter((l) => l.id !== id);
      return { store, payload: true };
    });

    if (!removed) {
      return sendJson(res, 404, { error: 'User-logged record not found.' });
    }
    return sendJson(res, 200, { deleted: true, id });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
