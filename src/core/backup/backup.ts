import { db } from '../database/db';
import type { Farm, Asset, Pipeline, DronePhoto } from '../../types';

interface BackupPayload {
  format: 'NSN-FARM-MAPPER'; version: 1; createdAt: string;
  farms: Farm[]; assets: Asset[]; pipelines: Pipeline[]; photos: DronePhoto[];
}
const isRecord = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
function validateBackup(value: unknown): BackupPayload {
  if (!isRecord(value) || value.format !== 'NSN-FARM-MAPPER' || value.version !== 1) throw new Error('Unsupported or invalid NSN backup.');
  for (const key of ['farms', 'assets', 'pipelines', 'photos'] as const) if (!Array.isArray(value[key])) throw new Error(`Backup is missing its ${key} collection.`);
  const collections = ['farms', 'assets', 'pipelines', 'photos'] as const;
  for (const key of collections) {
    for (const row of value[key] as unknown[]) {
      if (!isRecord(row) || typeof row.id !== 'string' || !row.id || typeof row.createdAt !== 'string') throw new Error(`Backup contains an invalid ${key} record.`);
    }
  }
  return value as unknown as BackupPayload;
}

export async function exportBackup(): Promise<void> {
  const payload: BackupPayload = {
    format: 'NSN-FARM-MAPPER', version: 1, createdAt: new Date().toISOString(),
    farms: await db.farms.toArray(), assets: await db.assets.toArray(),
    pipelines: await db.pipelines.toArray(), photos: await db.photos.toArray(),
  };
  const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
  const url = URL.createObjectURL(blob); const anchor = document.createElement('a');
  anchor.href = url; anchor.download = `NSN-Farm-Mapper-Backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(anchor); anchor.click(); anchor.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Restore is an exact snapshot replacement, not a merge that leaves stale records behind. */
export async function importBackup(file: File): Promise<void> {
  const payload = validateBackup(JSON.parse(await file.text()) as unknown);
  await db.transaction('rw', [db.farms, db.assets, db.pipelines, db.photos], async () => {
    await Promise.all([db.farms.clear(), db.assets.clear(), db.pipelines.clear(), db.photos.clear()]);
    await Promise.all([
      db.farms.bulkPut(payload.farms), db.assets.bulkPut(payload.assets),
      db.pipelines.bulkPut(payload.pipelines), db.photos.bulkPut(payload.photos),
    ]);
  });
}
