const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const ts = require('typescript');
function load(file, mocks = {}) {
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext(code, { exports, crypto: require('node:crypto').webcrypto, localStorage: {}, require: (id) => mocks[id] || require(id) });
  return exports;
}
const ids = load('src/lib/ids.ts');
const { useFeesStore: store } = load('src/lib/stores/fees-store.ts', {
  'zustand/middleware': { persist: (initializer) => initializer },
  '@/lib/institute-storage': { createJSONStorage: () => ({}) },
  '@/data/fees': { CURRENT_BILLING_MONTH: 'Test month', CURRENT_DUE_DATE: '2026-01-01' },
  '@/lib/ids': ids,
});
const record = (id, studentId) => ({ id, studentId, studentName: studentId, class: 1, section: 'A', familyId: 'family', amount: 1000, paid: 0, due: 1000, status: 'Pending', paymentDate: null, paymentMode: null, receiptNo: null });
store.setState({ feeRecords: [record('one', 'student1'), record('two', 'student2')], payments: [], familyPayments: [] });
store.getState().collectFee('one', 200, 'Cash');
store.getState().collectFee('one', 100, 'UPI');
assert.equal(store.getState().payments.length, 2);
assert.equal(store.getState().payments[0].amount, 100);
assert.notEqual(store.getState().payments[0].receiptNo, store.getState().payments[1].receiptNo);
assert.equal(store.getState().feeRecords[0].paid, 300);
assert.throws(() => store.getState().collectFee('one', 701, 'Cash'));
assert.equal(store.getState().payments.length, 2);
store.getState().collectFamilyFees('family', 'Family', ['one', 'two'], 900, 'Cheque', 'Combined');
assert.equal(store.getState().payments.length, 4);
assert.equal(store.getState().payments.reduce((n, p) => n + p.amount, 0), 1200);
assert.equal(new Set(store.getState().payments.map((p) => p.receiptNo)).size, 4);
assert.equal(store.getState().familyPayments[0].amount, 900);
const { receiptPayments } = load('src/lib/fee-receipts.ts');
assert.equal(receiptPayments(store.getState().payments, store.getState().feeRecords).length, 4);
const old = { ...record('old', 'legacy'), paid: 450, due: 550, paymentDate: '2026-01-01', paymentMode: 'Cash' };
const history = receiptPayments([], [old]);
assert.equal(history.length, 1);
assert.equal(history[0].amount, 450);
assert.equal(history[0].historical, true);
assert.equal(receiptPayments([{ ...history[0], amount: 150, historical: false }], [old])[1].amount, 300);
console.log('PASS: individual and family collections create unique receipts for exact amounts; overpayments rejected; historical summaries do not double count.');
