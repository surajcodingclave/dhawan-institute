import { currentUser } from '@/lib/server/auth';
import { pool, transaction, audit } from '@/lib/server/db';
import { endpoint, sameOrigin, jsonBody, assert } from '@/lib/server/http';
import { accountSchema, accountDTO, insertAccount, validateLinks } from '@/lib/server/accounts';
import { scopeFor } from '@/lib/server/documents';

export async function GET(request: Request) { return endpoint(async () => { const user = await currentUser();
  const institute = new URL(request.url).searchParams.get('adminsFor');
  if (institute !== null) {
    assert(user.role === 'super-admin', 403, 'Super Admin required');
    const result = await pool().query(
      "SELECT id, email, role, institute_id, profile, active, last_login FROM app_users WHERE institute_id=$1 AND role='admin' ORDER BY email",
      [institute]
    );
    return { users: result.rows.map(accountDTO) };
  }
  if (user.role === 'admin') assert(user.instituteId, 403, 'Institute account required');
  const result = user.role === 'super-admin'
    ? await pool().query('SELECT * FROM app_users ORDER BY email')
    : user.role === 'admin'
      ? await pool().query('SELECT * FROM app_users WHERE institute_id=$1 ORDER BY email', [user.instituteId])
      : await pool().query('SELECT * FROM app_users WHERE id=$1', [user.id]);
  return { users: result.rows.map(accountDTO) };
}); }
export async function POST(request: Request) { return endpoint(async () => { sameOrigin(request); const user = await currentUser(); const input = await jsonBody(request, accountSchema, 8192);
  return transaction(async (client) => { if (input.role !== 'super-admin') await validateLinks(client, input, scopeFor(user, user.role === 'super-admin' ? input.instituteId : undefined)); const created = await insertAccount(client, input, user); await audit(client, user.id, created.instituteId || null, 'account.create', created.id); return { user: created }; });
}); }
