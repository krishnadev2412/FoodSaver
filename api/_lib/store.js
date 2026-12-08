import fs from 'node:fs/promises';
import path from 'node:path';
import { createInitialSeedData } from './jabalpurSeed.js';

const KV_KEY = 'aquagrid:jabalpur:store:v1';

function getKvConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return { url: url.replace(/\/$/, ''), token };
  return null;
}

function getFileStorePath() {
  if (process.env.VERCEL === '1') {
    return '/tmp/aquagrid-store.json';
  }
  return path.join(process.cwd(), 'data', 'aquagrid-store.json');
}

export function getStorageInfo() {
  if (getKvConfig()) {
    return {
      mode: 'kv-durable',
      durable: true,
      label: 'Durable Cloud KV Store',
    };
  }
  if (process.env.VERCEL === '1') {
    return {
      mode: 'ephemeral-tmp',
      durable: false,
      label: 'Serverless Instance Temporary Storage (/tmp)',
    };
  }
  return {
    mode: 'local-file',
    durable: true,
    label: 'Local Persistent JSON Database (data/aquagrid-store.json)',
  };
}

async function kvGet(kv) {
  const resp = await fetch(`${kv.url}/get/${encodeURIComponent(KV_KEY)}`, {
    headers: { Authorization: `Bearer ${kv.token}` },
  });
  if (!resp.ok) throw new Error(`KV read failed (${resp.status})`);
  const json = await resp.json();
  if (!json.result) return null;
  return typeof json.result === 'string' ? JSON.parse(json.result) : json.result;
}

async function kvSet(kv, data) {
  const resp = await fetch(`${kv.url}/set/${encodeURIComponent(KV_KEY)}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kv.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(JSON.stringify(data)),
  });
  if (!resp.ok) throw new Error(`KV write failed (${resp.status})`);
}

function normalizeStore(raw) {
  const seed = createInitialSeedData();
  if (!raw || typeof raw !== 'object') return seed;
  return {
    reports: Array.isArray(raw.reports) ? raw.reports : seed.reports,
    usageLogs: Array.isArray(raw.usageLogs) ? raw.usageLogs : seed.usageLogs,
    supplyAdvisories:
      raw.supplyAdvisories && typeof raw.supplyAdvisories === 'object'
        ? raw.supplyAdvisories
        : {},
    alertSubscriptions: Array.isArray(raw.alertSubscriptions)
      ? raw.alertSubscriptions
      : [],
    feedback: Array.isArray(raw.feedback) ? raw.feedback : [],
  };
}

let writeQueue = Promise.resolve();

export async function getStore() {
  const kv = getKvConfig();
  if (kv) {
    try {
      const existing = await kvGet(kv);
      if (existing) return normalizeStore(existing);
      const seeded = createInitialSeedData();
      await kvSet(kv, seeded);
      return seeded;
    } catch {
      // Fall through to file store if KV temporarily fails
    }
  }

  const filePath = getFileStorePath();
  try {
    const content = await fs.readFile(filePath, 'utf8');
    return normalizeStore(JSON.parse(content));
  } catch {
    const seeded = createInitialSeedData();
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(seeded, null, 2), 'utf8');
    return seeded;
  }
}

export async function updateStore(mutator) {
  const run = async () => {
    const current = await getStore();
    const result = await mutator(current);
    const nextStore = normalizeStore(result?.store || current);

    const kv = getKvConfig();
    if (kv) {
      await kvSet(kv, nextStore);
    } else {
      const filePath = getFileStorePath();
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      const tmpPath = `${filePath}.${process.pid}.tmp`;
      await fs.writeFile(tmpPath, JSON.stringify(nextStore, null, 2), 'utf8');
      await fs.rename(tmpPath, filePath);
    }

    return result?.payload !== undefined ? result.payload : nextStore;
  };

  const next = writeQueue.then(run, run);
  writeQueue = next.catch(() => {});
  return next;
}
