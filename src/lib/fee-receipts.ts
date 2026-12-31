import type { FeePayment, FeeRecord } from '@/data/fees';

/** Older collections only stored cumulative paid balances, not instalment history. */
export function receiptPayments(payments: FeePayment[], records: FeeRecord[]): FeePayment[] {
  const result = [...payments];
  const groups = new Map<string, FeeRecord[]>();
  for (const record of records) {
    if (record.paid > 0) groups.set(record.studentId, [...(groups.get(record.studentId) ?? []), record]);
  }
  for (const [studentId, paidRecords] of groups) {
    const recorded = payments.filter((p) => p.studentId === studentId).reduce((sum, p) => sum + p.amount, 0);
    const historical = Math.round((paidRecords.reduce((sum, r) => sum + r.paid, 0) - recorded) * 100) / 100;
    if (historical <= 0) continue;
    const latest = [...paidRecords].sort((a, b) => (b.paymentDate ?? '').localeCompare(a.paymentDate ?? ''))[0];
    result.push({
      id: `history-${studentId}`, studentId, studentName: latest.studentName, class: latest.class, section: latest.section,
      amount: historical, status: 'Paid', receiptNo: `HISTORY-${studentId}`, paymentDate: latest.paymentDate ?? '',
      paymentMode: latest.paymentMode ?? 'Cash', razorpayOrderId: '', razorpayPaymentId: '', dummy: false, historical: true,
      remarks: 'Historical collection summary from saved fee balances. Individual payment dates, methods and instalment receipts were not saved; this is not an individual transaction receipt.',
    });
  }
  return result;
}
