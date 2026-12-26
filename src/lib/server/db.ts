import 'server-only';
import { configureDatabaseNetwork } from './db-network';
import { Pool, type PoolClient } from 'pg';

const globalDb = globalThis as unknown as { appDatabasePool?: Pool };
export function pool() {
  if (!globalDb.appDatabasePool) configureDatabaseNetwork();
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
  return globalDb.appDatabasePool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 10, connectionTimeoutMillis: 15000, idleTimeoutMillis: 30000, statement_timeout: 15000 });
}
export async function transaction<T>(work: (client: PoolClient) => Promise<T>) {
  const client = await pool().connect();
  try { await client.query('BEGIN'); const result = await work(client); await client.query('COMMIT'); return result; }
  catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}
export async function audit(client: PoolClient, actor: string, scope: string | null, action: string, resource: string) {
  await client.query('INSERT INTO audit_events(actor_id,institute_id,action,resource) VALUES($1,$2,$3,$4)', [actor, scope, action, resource]);
}
