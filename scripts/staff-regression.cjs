const fs = require('node:fs');
const assert = require('node:assert/strict');
const ts = require('typescript');
const vm = require('node:vm');
const year = new Date().getFullYear();
let data = { teachers: [{ id: 'existing', employeeId: `EMP-${year}-001`, name: 'Existing' }] };
let writes = 0;
const mocks = {
  '@/lib/server/auth': { currentUser: async () => ({ id: 'admin', role: 'admin', instituteId: 'school' }) },
  '@/lib/server/http': {
    endpoint: (fn) => fn(), sameOrigin: () => {}, jsonBody: async (req, schema) => schema.parse(await req.json()),
    assert: (condition, status, message) => { if (!condition) throw Error(`${status}: ${message}`); },
  },
  '@/lib/server/db': { transaction: (fn) => fn({}), audit: async () => {} },
  '@/lib/server/documents': {
    document: async () => ({ data, revision: writes }), scopeFor: () => 'school',
    putDocument: async (_, scope, module, next) => { data = structuredClone(next); writes += 1; return writes; },
  },
  '@/lib/server/accounts': {
    passwordSchema: require('zod').z.string().min(12),
    insertAccount: async (_, input) => ({ id: 'account', ...input, password: undefined }),
  },
  '@/lib/ids': { nextPrefixedId: (prefix, ids) => prefix + String(Math.max(0, ...ids.map((id) => Number(id.match(/\d+$/)?.[0] || 0))) + 1).padStart(3, '0') },
};
const moduleObject = { exports: {} };
const code = ts.transpileModule(fs.readFileSync('src/app/api/staff/route.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
vm.runInNewContext(code, { exports: moduleObject.exports, require: (name) => mocks[name] || require(name) });
(async () => {
  const result = await moduleObject.exports.POST(new Request('http://localhost/api/staff', { method: 'POST', body: JSON.stringify({ staff: { name: 'New Teacher', email: 'Teacher@example.com', subjects: ['Physics'], salary: 0, experience: 0 }, password: 'TestPassword123!' }) }));
  assert.equal(writes, 1);
  assert.equal(data.teachers.length, 2);
  assert.equal(result.staff.employeeId, `EMP-${year}-002`);
  assert.equal(result.staff.email, 'teacher@example.com');
  assert.equal(result.account.teacherId, result.staff.id);
  assert.equal(result.account.instituteId, 'school');
  console.log('PASS: staff creation saves once, preserves existing staff, assigns employee ID and links login.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
