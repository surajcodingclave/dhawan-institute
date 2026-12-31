'use client';

import type { FeePayment } from '@/data/fees';
import { formatINR } from '@/lib/selectors';
import { Button } from '@/components/ui/button';
import { Printer } from 'lucide-react';

export function FeeReceiptCard({ payment, institute }: { payment: FeePayment; institute: string }) {
  const paidAt = new Date(payment.paymentDate);
  return (
    <div className="space-y-4">
      <div id={`receipt-${payment.id}`} className="rounded-xl border bg-white p-6 text-slate-900 print:border-0">
        <div className="flex items-start justify-between border-b pb-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">{payment.historical ? 'Historical collection summary' : 'Fee receipt'}</p>
            <h3 className="text-xl font-bold">{institute || 'EduClave'}</h3>
          </div>
          <div className="text-right">
            <p className="font-mono text-sm font-semibold">{payment.receiptNo}</p>
            <p className="text-xs text-slate-500">{Number.isFinite(paidAt.getTime()) ? paidAt.toLocaleString('en-IN') : payment.paymentDate}</p>
          </div>
        </div>
        <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          <div><dt className="text-slate-500">Student</dt><dd className="font-medium">{payment.studentName}</dd></div>
          <div><dt className="text-slate-500">Student ID</dt><dd>{payment.studentId}</dd></div>
          <div><dt className="text-slate-500">Batch</dt><dd>{payment.class}{payment.section ? `-${payment.section}` : ''}</dd></div>
          <div><dt className="text-slate-500">Amount paid</dt><dd className="text-lg font-bold text-green-700">{formatINR(payment.amount)}</dd></div>
          <div><dt className="text-slate-500">Mode</dt><dd>{payment.historical ? 'See historical summary note' : payment.paymentMode}{payment.dummy ? ' (test / dummy)' : ''}</dd></div>
          <div><dt className="text-slate-500">Status</dt><dd className="font-medium text-green-700">{payment.status}</dd></div>
          {payment.razorpayOrderId && <div className="sm:col-span-2"><dt className="text-slate-500">Razorpay order</dt><dd className="break-all font-mono text-xs">{payment.razorpayOrderId}</dd></div>}
          {payment.razorpayPaymentId && <div className="sm:col-span-2"><dt className="text-slate-500">Payment ID</dt><dd className="break-all font-mono text-xs">{payment.razorpayPaymentId}</dd></div>}
        </dl>
        <p className="mt-4 text-xs text-slate-500">{payment.remarks}</p>
      </div>
      <Button variant="outline" onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" />Print receipt</Button>
    </div>
  );
}
