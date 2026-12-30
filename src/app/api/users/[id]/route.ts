import { z } from 'zod';
import { currentUser } from '@/lib/server/auth';
import { transaction, audit } from '@/lib/server/db';
import { endpoint, sameOrigin, jsonBody, assert, rateLimit } from '@/lib/server/http';
import { accountSchema, accountDTO, passwordSchema, validateLinks } from '@/lib/server/accounts';
import { hashPassword, verifyPassword } from '@/lib/server/password';
import { managedLoginRoles, sealAdminPassword } from '@/lib/server/secrets';

type Context = { params: Promise<{ id: string }> };
export async function PATCH(request: Request, context: Context) { return endpoint(async () => {
  sameOrigin(request); const actor = await currentUser(); assert(['super-admin','admin'].includes(actor.role), 403, 'Account administration required');
  const { id } = await context.params;
  const { currentPassword, ...patch } = await jsonBody(request, accountSchema.partial().extend({
    currentPassword: z.string().min(1).max(256).optional(),
  }), 8192);
  if (currentPassword !== undefined) {
    assert(actor.role === 'super-admin' && patch.password, 403, 'Admin password change required');
    await rateLimit(`admin-change:${actor.id}:${id}`, 5, 900);
  }
  return transaction(async (client) => {
    await client.query("SELECT pg_advisory_xact_lock(hashtext('super-admin-accounts'))");
    const old = (await client.query('SELECT * FROM app_users WHERE id=$1 FOR UPDATE', [id])).rows[0]; assert(old, 404, 'Account not found');
    if (currentPassword !== undefined) {
      assert(old.role === 'admin' && await verifyPassword(currentPassword, old.password_hash), 400, 'Current admin password is incorrect');
    }
    assert(actor.role === 'super-admin' || (old.institute_id === actor.instituteId && !['admin','super-admin'].includes(old.role)), 403, 'Account access denied');
    const { id: _id, lastLogin: _login, password: _password, ...base } = accountDTO(old);
    void _id; void _login; void _password;
    const input = accountSchema.parse({ ...base, ...patch, password: patch.password || undefined });
    assert(actor.role === 'super-admin' || !['super-admin','admin'].includes(input.role), 403, 'Cannot grant administrator privileges');
    assert(input.instituteId === (old.institute_id || undefined) && input.role === old.role, 400, 'Institute and role are immutable; create a separate account instead');
    if (old.role === 'super-admin' && input.status === 'Inactive') assert(Number((await client.query("SELECT count(*) FROM app_users WHERE role='super-admin' AND active AND id<>$1", [id])).rows[0].count) > 0, 400, 'Keep at least one active Super Admin');
    if (input.instituteId) await validateLinks(client, input, input.instituteId);
    let passwordHash = old.password_hash;
    if (patch.password) { assert(passwordSchema.safeParse(patch.password).success, 400, 'Password must contain at least 12 characters'); passwordHash = await hashPassword(patch.password); }
    const { name, avatar, designation, studentId, familyId, teacherId } = input;
    const sealedPassword = !managedLoginRoles.includes(old.role) ? undefined :
      patch.password ? sealAdminPassword(id, patch.password) : old.profile.sealedPassword;
    const updated = (await client.query('UPDATE app_users SET email=$2,password_hash=$3,active=$4,profile=$5 WHERE id=$1 RETURNING *', [id, input.email, passwordHash, input.status === 'Active', JSON.stringify({ name, avatar, designation, studentId, familyId, teacherId, sealedPassword })])).rows[0];
    await client.query('DELETE FROM sessions WHERE user_id=$1', [id]); await audit(client, actor.id, actor.instituteId || null, 'account.update', id); return { user: accountDTO(updated) };
  });
}); }
export async function DELETE(request: Request, context: Context) { return endpoint(async () => {
  sameOrigin(request); const actor = await currentUser(); assert(actor.role === 'super-admin', 403, 'Super Admin required'); const { id } = await context.params; assert(id !== actor.id, 400, 'Cannot delete your own account');
  return transaction(async (client) => { await client.query("SELECT pg_advisory_xact_lock(hashtext('super-admin-accounts'))"); const target = (await client.query('SELECT role FROM app_users WHERE id=$1', [id])).rows[0]; assert(target,404,'Account not found'); if (target.role === 'super-admin') assert(Number((await client.query("SELECT count(*) FROM app_users WHERE role='super-admin' AND active AND id<>$1", [id])).rows[0].count) > 0,400,'Keep at least one active Super Admin'); await client.query('DELETE FROM app_users WHERE id=$1',[id]); await audit(client,actor.id,null,'account.delete',id); return { ok: true }; });
}); }
