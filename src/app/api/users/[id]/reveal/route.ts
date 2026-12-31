import { z } from 'zod';
import { currentUser } from '@/lib/server/auth';
import { transaction, audit } from '@/lib/server/db';
import { endpoint, sameOrigin, jsonBody, assert, rateLimit } from '@/lib/server/http';
import { verifyPassword } from '@/lib/server/password';
import { managedLoginRoles, openAdminPassword } from '@/lib/server/secrets';

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return endpoint(async () => {
    sameOrigin(request);
    const actor = await currentUser();
    assert(['super-admin','admin'].includes(actor.role), 403, 'Administrator required');
    const { id } = await context.params;
    const input = await jsonBody(request, z.object({ password: z.string().min(1).max(256) }).strict(), 4096);
    await rateLimit('admin-reveal:' + actor.id, 5, 300);
    return transaction(async client => {
      const owner = (await client.query("SELECT password_hash FROM app_users WHERE id=$1 AND active AND role IN ('super-admin','admin')", [actor.id])).rows[0];
      assert(owner && await verifyPassword(input.password, owner.password_hash), 403, 'Incorrect administrator password');
      const admin = (await client.query("SELECT email,role,institute_id,password_hash,profile->>'sealedPassword' AS sealed FROM app_users WHERE id=$1 AND role::text = ANY($2::text[]) AND institute_id IS NOT NULL", [id, managedLoginRoles])).rows[0];
      assert(admin, 404, 'Account unavailable');
      const instituteStaff = ['student', 'parent', 'teacher', 'accountant', 'librarian'].includes(String(admin.role));
      assert(actor.role === 'super-admin' || (actor.instituteId && admin.institute_id === actor.instituteId && instituteStaff), 403, 'Account access denied');
      assert(admin.sealed, 404, 'This account was created without a saved password. Set a new password from Edit, or ask the account holder to sign in once after password viewing is configured.');
      const password = openAdminPassword(id, admin.sealed);
      assert(await verifyPassword(password, admin.password_hash), 409, 'Saved password is outdated');
      await audit(client, actor.id, admin.institute_id, 'account.password.reveal', id);
      return { email: admin.email, password };
    });
  });
}
