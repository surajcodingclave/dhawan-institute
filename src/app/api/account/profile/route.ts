import { z } from 'zod';
import { currentUser } from '@/lib/server/auth';
import { transaction, audit } from '@/lib/server/db';
import { endpoint, assert, sameOrigin, jsonBody, rateLimit } from '@/lib/server/http';
import { hashPassword, verifyPassword } from '@/lib/server/password';
import { passwordSchema } from '@/lib/server/accounts';

export async function GET() {
  return endpoint(async () => {
    const user = await currentUser();
    assert(user.role === 'super-admin', 403, 'Super Admin required');
    return { name: user.name, email: user.email };
  });
}
export async function PATCH(request: Request) {
  return endpoint(async () => {
    sameOrigin(request);
    const actor = await currentUser();
    assert(actor.role === 'super-admin', 403, 'Super Admin required');
    const input = await jsonBody(request, z.object({
      name: z.string().trim().min(1).max(160),
      email: z.email().max(254).transform(v => v.toLowerCase()),
      currentPassword: z.string().min(1).max(256),
      password: passwordSchema.optional(),
    }).strict(), 8192);
    await rateLimit('profile:' + actor.id, 5, 300);
    return transaction(async client => {
      const old = (await client.query("SELECT * FROM app_users WHERE id=$1 AND role='super-admin' AND active FOR UPDATE", [actor.id])).rows[0];
      assert(old && await verifyPassword(input.currentPassword, old.password_hash), 403, 'Current password is incorrect');
      await client.query("UPDATE app_users SET email=$2,password_hash=$3,profile=jsonb_set(profile,'{name}',to_jsonb($4::text)) WHERE id=$1",
        [actor.id,input.email,input.password ? await hashPassword(input.password) : old.password_hash,input.name]);
      await client.query('DELETE FROM sessions WHERE user_id=$1', [actor.id]);
      await audit(client,actor.id,null,'profile.update',actor.id);
      return { ok: true };
    });
  });
}
