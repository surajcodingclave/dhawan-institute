import { z } from 'zod';
import { endpoint, sameOrigin, jsonBody, rateLimit, assert } from '@/lib/server/http';
import { pool } from '@/lib/server/db';
import { verifyPassword, hashPassword } from '@/lib/server/password';
import { startSession, publicUser } from '@/lib/server/auth';
import { managedLoginRoles, sealAdminPassword } from '@/lib/server/secrets';

const dummy = hashPassword('dummy-not-an-account-password');
export async function POST(request: Request) {
  return endpoint(async () => {
    sameOrigin(request);
    const { email, password } = await jsonBody(request, z.object({ email: z.email().max(254), password: z.string().min(1).max(256) }).strict(), 4096);
    // Account throttling is persisted across app instances; no client-provided IP is trusted.
    await rateLimit(`login:${email.toLowerCase()}`, 10, 900);
    await rateLimit('login:global', 1000, 60);
    const result = await pool().query('SELECT u.* FROM app_users u LEFT JOIN institutes i ON i.id=u.institute_id WHERE lower(u.email)=lower($1) AND u.active AND (u.role=\'super-admin\' OR i.details->>\'status\'=\'Active\')', [email]);
    const row = result.rows[0];
    const valid = await verifyPassword(password, row?.password_hash || await dummy);
    assert(row && valid, 401, 'Invalid email or password');
    if (managedLoginRoles.includes(row.role) && /^[a-f0-9]{64}$/i.test(process.env.ADMIN_CREDENTIAL_KEY || '')) {
      const sealed = sealAdminPassword(row.id, password);
      await pool().query("UPDATE app_users SET profile=jsonb_set(profile,'{sealedPassword}',to_jsonb($2::text)) WHERE id=$1 AND password_hash=$3", [row.id, sealed, row.password_hash]);
    }
    await startSession(row.id);
    await pool().query('UPDATE app_users SET last_login=now() WHERE id=$1', [row.id]);
    return { user: publicUser(row) };
  });
}
