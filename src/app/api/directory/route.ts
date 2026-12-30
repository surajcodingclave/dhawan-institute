import { currentUser } from '@/lib/server/auth';
import { pool } from '@/lib/server/db';
import { assert, endpoint } from '@/lib/server/http';

export async function GET(request: Request) {
  return endpoint(async () => {
    const actor = await currentUser();
    assert(actor.role === 'super-admin', 403, 'Super Admin required');
    const view = new URL(request.url).searchParams.get('view');
    const result = await pool().query(`
      SELECT i.id, i.details,
        coalesce(jsonb_array_length(s.data->'students'),0) AS students,
        coalesce(jsonb_array_length(t.data->'teachers'),0) AS staff,
        CASE WHEN $1 = 'students' THEN (
          SELECT jsonb_agg(jsonb_build_object('id',x->>'id','name',x->>'name','class',x->'class',
            'section',x->>'section','phone',x->>'phone','email',x->>'email','status',x->>'status'))
          FROM jsonb_array_elements(s.data->'students') x
        ) END AS roster,
        CASE WHEN $1 = 'staff' THEN t.data->'teachers' END AS teachers,
        CASE WHEN $1 = 'staff' THEN tt.data->'timetables' END AS timetables,
        CASE WHEN $1 IN ('staff','students') THEN a.data->'classes' END AS classes
      FROM institutes i
      LEFT JOIN module_documents s ON s.scope=i.id AND s.module='students'
      LEFT JOIN module_documents t ON t.scope=i.id AND t.module='teachers'
      LEFT JOIN module_documents tt ON tt.scope=i.id AND tt.module='timetable'
      LEFT JOIN module_documents a ON a.scope=i.id AND a.module='academic'
      ORDER BY i.created_at`, [view]);
    return { schools: result.rows.map(({details, ...row}) => ({ ...details, ...row })) };
  });
}
