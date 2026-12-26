const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

function setup() {
  let user = { id: 'ADMIN', role: 'admin', instituteId: 'SCH1' };
  const students = [{ id: 'STU1', name: 'Student', class: 11, section: 'A', status: 'active', familyId: 'FAM1' }];
  let state;
  const source = fs.readFileSync('src/lib/stores/online-exams-store.ts', 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const exports = {};
  vm.runInNewContext(compiled, {
    exports, crypto: require('node:crypto').webcrypto, Date,
    require: (name) => {
      if (name === 'zustand') return { create: () => (init) => { state = init((patch) => Object.assign(state, patch), () => state); return state; } };
      if (name === 'zustand/middleware') return { persist: (init) => init };
      if (name.includes('institute-storage')) return { createJSONStorage: () => undefined };
      if (name.includes('students-store')) return { useStudentsStore: { getState: () => ({ students }) } };
      if (name === '@/lib/store') return { useAuthStore: { getState: () => ({ user }) } };
      throw Error(name);
    },
  });
  const exam = state.schedule({ title: 'Test', instructions: '', classNumber: 11, section: 'A', start: new Date(Date.now() - 60000).toISOString(), end: new Date(Date.now() + 60000).toISOString(), template: 'Detailed', marks: 4, questions: [0, 1, 2].map((i) => ({ id: `Q${i}`, text: 'Question', options: ['A', 'B', 'C', 'D'], correct: 0 })) });
  return { state, exam, login: (patch) => { user = patch; } };
}

test('grades correct, wrong and skipped answers and rejects a second submission', () => {
  const { state, exam, login } = setup();
  login({ id: 'USER', studentId: 'STU1', role: 'student', instituteId: 'SCH1' });
  const result = state.submit(exam.id, { Q0: 0, Q1: 1 });
  assert.equal(result.score, 4); assert.equal(result.maximum, 12);
  assert.equal(result.correct, 1); assert.equal(result.wrong, 1); assert.equal(result.skipped, 1);
  assert.equal(result.familyId, 'FAM1');
  assert.throws(() => state.submit(exam.id, {}), /already submitted/);
});

test('rejects wrong institute, unlinked students, wrong class, and expired tests', () => {
  const { state, exam, login } = setup();
  login({ id: 'USER', studentId: 'STU1', role: 'student', instituteId: 'SCH2' });
  assert.throws(() => state.submit(exam.id, {}), /not eligible/);
  login({ id: 'USER', role: 'student', instituteId: 'SCH1' });
  assert.throws(() => state.submit(exam.id, {}), /not eligible/);
  login({ id: 'USER', studentId: 'STU1', role: 'student', instituteId: 'SCH1' });
  exam.classNumber = 12;
  assert.throws(() => state.submit(exam.id, {}), /not eligible/);
  exam.classNumber = 11; exam.end = new Date(Date.now() - 1000).toISOString();
  assert.throws(() => state.submit(exam.id, {}), /scheduled window/);
});
