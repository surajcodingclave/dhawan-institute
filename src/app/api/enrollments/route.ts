import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { currentUser } from '@/lib/server/auth';
import { endpoint, sameOrigin, jsonBody, assert } from '@/lib/server/http';
import { transaction, audit } from '@/lib/server/db';
import { document, scopeFor, putDocument, validateData, GLOBAL } from '@/lib/server/documents';
import { passwordSchema, insertAccount } from '@/lib/server/accounts';
import { verifyPassword } from '@/lib/server/password';
import { rows } from '@/lib/module-contracts';
import { sealAdminPassword } from '@/lib/server/secrets';

export async function POST(request: Request) { return endpoint(async () => {
  sameOrigin(request); const actor=await currentUser(); assert(actor.role==='admin',403,'Institute Admin required'); const scope=scopeFor(actor);
  const input=await jsonBody(request,z.object({ student:z.record(z.string(),z.json()), studentPassword:passwordSchema, parentEmail:z.email().transform((v)=>v.toLowerCase()), parentPassword:passwordSchema }).strict(),20000);
  return transaction(async(client)=>{
    const studentDoc=await document(scope,'students',client,true); const familyDoc=await document(scope,'families',client,true);
    const academic=await document(scope,'academic',client); const shared=await document(GLOBAL,'academic',client);
    const batch=[...rows(academic.data,'classes'),...rows(shared.data,'classes')].find((b)=>b.classNumber===input.student.class);
    assert(batch,400,'Choose a configured batch');
    const section = (Array.isArray(batch.sections) && batch.sections[0]) ? String(batch.sections[0]) : 'A';
    input.student.section = section;
    assert(typeof input.student.email==='string' && input.student.email.toLowerCase()!==input.parentEmail,400,'Student and parent emails must differ');
    const parent=(await client.query('SELECT * FROM app_users WHERE lower(email)=$1 FOR UPDATE',[input.parentEmail])).rows[0];
    let familyId:string;
    if(parent){assert(parent.role==='parent'&&parent.institute_id===scope&&parent.active&&await verifyPassword(input.parentPassword,parent.password_hash),400,'Parent account credentials do not match this institute');familyId=parent.profile.familyId;assert(rows(familyDoc.data,'families').some((f)=>f.id===familyId&&f.status==='active'),400,'Parent family must be active');}
    else {familyId=randomUUID();familyDoc.data.families=[...rows(familyDoc.data,'families'),{id:familyId,familyCode:`FAM-${randomUUID().slice(0,8)}`,fatherName:input.student.fatherName,motherName:input.student.motherName,primaryContact:input.student.fatherName,phone:input.student.phone,email:input.parentEmail,address:input.student.address,status:'active',linkedSince:new Date().toISOString().slice(0,10)}];await putDocument(client,scope,'families',familyDoc.data);}
    const id=randomUUID();const siblingOrder=rows(studentDoc.data,'students').filter((s)=>s.familyId===familyId).length+1;
    const student={...input.student,id,email:input.student.email.toLowerCase(),familyId,siblingOrder,status:'active'};
    studentDoc.data.students=[...rows(studentDoc.data,'students'),student];validateData('students',studentDoc.data);await putDocument(client,scope,'students',studentDoc.data);
    await insertAccount(client,{name:String(input.student.name),email:student.email,password:input.studentPassword,role:'student',instituteId:scope,studentId:id,familyId,status:'Active'},actor);
    if(parent) await client.query("UPDATE app_users SET profile=jsonb_set(profile,'{sealedPassword}',to_jsonb($2::text)) WHERE id=$1", [parent.id, sealAdminPassword(parent.id, input.parentPassword)]);
    if(!parent)await insertAccount(client,{name:String(input.student.fatherName),email:input.parentEmail,password:input.parentPassword,role:'parent',instituteId:scope,familyId,status:'Active'},actor);
    await audit(client,actor.id,scope,'student.enroll',id);return {student};
  });
}); }
