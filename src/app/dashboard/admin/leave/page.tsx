'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useLeavesStore } from '@/lib/stores/leaves-store';
import { CheckCircle2, XCircle, CalendarDays } from 'lucide-react';

export default function AdminLeavePage() {
  const leaves = useLeavesStore((s) => s.staffLeaves);
  const update = useLeavesStore((s) => s.updateStaffLeave);
  const decide = (id: string, status: 'Approved' | 'Rejected') => update(id, { status, hodStatus: status, principalStatus: status, hodDate: new Date().toISOString(), principalDate: new Date().toISOString() });
  return <div className="space-y-6"><div><h1 className="text-2xl font-bold">Teacher Leave Requests</h1><p className="text-muted-foreground">Review and approve leave applications from teachers</p></div><Card><CardHeader><CardTitle className="flex items-center gap-2"><CalendarDays className="h-5 w-5" />All Requests</CardTitle></CardHeader><CardContent><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left"><th className="p-3">Teacher</th><th className="p-3">Leave Type</th><th className="p-3">From</th><th className="p-3">To</th><th className="p-3">Days</th><th className="p-3">Reason</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr></thead><tbody>{leaves.map((leave) => <tr key={leave.id} className="border-b"><td className="p-3 font-medium">{leave.applicantName}</td><td className="p-3">{leave.type}</td><td className="p-3">{new Date(leave.from).toLocaleDateString('en-IN')}</td><td className="p-3">{new Date(leave.to).toLocaleDateString('en-IN')}</td><td className="p-3">{leave.days}</td><td className="max-w-[220px] truncate p-3">{leave.reason}</td><td className="p-3"><Badge variant={leave.status === 'Rejected' ? 'destructive' : 'secondary'}>{leave.status}</Badge></td><td className="p-3 text-right">{leave.status === 'Pending' && <div className="flex justify-end gap-2"><Button size="sm" onClick={() => decide(leave.id, 'Approved')}><CheckCircle2 className="mr-1 h-3.5 w-3.5" />Approve</Button><Button size="sm" variant="destructive" onClick={() => decide(leave.id, 'Rejected')}><XCircle className="mr-1 h-3.5 w-3.5" />Reject</Button></div>}</td></tr>)}</tbody></table>{!leaves.length && <p className="py-8 text-center text-sm text-muted-foreground">No leave requests yet.</p>}</div></CardContent></Card></div>;
}
