import { currentUser } from '@/lib/server/auth';
import { endpoint, sameOrigin, jsonBody, assert } from '@/lib/server/http';
import { transaction, audit } from '@/lib/server/db';
import { instituteSchema } from '@/lib/server/institute-schema';
type Context = { params: Promise<{ id: string }> };
export async function PATCH(request: Request, context: Context) { return endpoint(async () => {
  sameOrigin(request); const actor = await currentUser(); assert(actor.role === 'super-admin',403,'Super Admin required'); const { id } = await context.params; const patch = await jsonBody(request,instituteSchema.partial(),12000);
  return transaction(async (client) => { const row=(await client.query('SELECT details FROM institutes WHERE id=$1 FOR UPDATE',[id])).rows[0]; assert(row,404,'Institute not found'); const school={...row.details,...patch,id}; await client.query('UPDATE institutes SET details=$2 WHERE id=$1',[id,JSON.stringify(school)]); if(patch.status === 'Inactive') await client.query('DELETE FROM sessions WHERE user_id IN (SELECT id FROM app_users WHERE institute_id=$1)',[id]); await audit(client,actor.id,id,'institute.update',id); return { school }; });
}); }
export async function DELETE(request: Request, context: Context) { return endpoint(async () => {
  sameOrigin(request); const actor=await currentUser(); assert(actor.role==='super-admin',403,'Super Admin required'); const {id}=await context.params;
  // Preserve records and disable access rather than orphaning or deleting financial history.
  return transaction(async(client)=>{const result=await client.query("UPDATE institutes SET details=jsonb_set(details,'{status}','\"Inactive\"') WHERE id=$1 RETURNING id",[id]); assert(result.rowCount,404,'Institute not found'); await client.query('DELETE FROM sessions WHERE user_id IN (SELECT id FROM app_users WHERE institute_id=$1)',[id]); await audit(client,actor.id,id,'institute.archive',id); return {ok:true};});
}); }
