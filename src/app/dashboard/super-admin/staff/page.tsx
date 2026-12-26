'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSchoolsStore } from '@/lib/stores/schools-store';
import { useUsersStore } from '@/lib/stores/users-store';
import type { Teacher } from '@/data/teachers';
import type { AcademicClass } from '@/data/academic-config';
import type { ClassTimetable } from '@/data/timetable';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { downloadCsv } from '@/lib/export';
import { RefreshCw, Download, Eye, Users, ArrowUpDown } from 'lucide-react';

type Row = Partial<Teacher> & { key: string; id: string; name: string; instituteId: string; institute: string; role: string; accountStatus: string; batchKeys: string[]; batchNames: string[] };
const defaults = { institute: 'all', batch: 'all' };
const read = (key: string) => { try { return JSON.parse(localStorage.getItem(key) || '{}').state || {}; } catch { return {}; } };

export default function StaffDirectory() {
  const schools = useSchoolsStore((s) => s.schools);
  const accounts = useUsersStore((s) => s.users);
  const [rows, setRows] = useState<Row[]>([]);
  const [filters, setFilters] = useState(defaults);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [ascending, setAscending] = useState(true);
  const [selected, setSelected] = useState<Row | null>(null);
  const [loaded, setLoaded] = useState(false);
  const refresh = useCallback(() => {
    const ids = new Set([...schools.map((s) => s.id), ...accounts.map((a) => a.instituteId).filter((id): id is string => !!id)]);
    Object.keys(localStorage).filter((key) => key.startsWith('educlave-teachers:institute:')).forEach((key) => ids.add(key.slice('educlave-teachers:institute:'.length)));
    const output: Row[] = [];
    const shared: AcademicClass[] = read('educlave-academic').classes || [];
    for (const instituteId of ids) {
      const suffix = `:institute:${instituteId}`;
      const teachers: Teacher[] = read(`educlave-teachers${suffix}`).teachers || [];
      const localBatches: AcademicClass[] = read(`educlave-academic${suffix}`).classes || [];
      const batches = [...localBatches, ...shared.filter((b) => !localBatches.some((local) => local.classNumber === b.classNumber))];
      const timetables: ClassTimetable[] = read(`educlave-timetable${suffix}`).timetables || [];
      const institute = schools.find((s) => s.id === instituteId)?.name || `Unlisted institute (${instituteId})`;
      const linked = accounts.filter((a) => a.instituteId === instituteId && ['teacher', 'accountant', 'librarian'].includes(a.role));
      for (const teacher of teachers) {
        const account = linked.find((a) => a.teacherId === teacher.id || (!!teacher.email && a.email.toLowerCase() === teacher.email.toLowerCase()));
        const assigned = new Set([...(teacher.batchNumbers || []), ...timetables.filter((t) => t.schedule.some((day) => day.slots.some((slot) => slot.teacherId === teacher.id))).map((t) => t.class)]);
        output.push({ ...teacher, key: `${instituteId}:${teacher.id}`, instituteId, institute, role: teacher.staffType === 'staff' ? 'Staff' : 'Teacher', accountStatus: teacher.status === 'inactive' || account?.status === 'Inactive' ? 'Inactive' : 'Active', batchKeys: [...assigned].map((n) => `${instituteId}:${n}`), batchNames: [...assigned].map((n) => batches.find((b) => b.classNumber === n)?.name || `Batch ${n}`) });
      }
      for (const account of linked.filter((a) => !teachers.some((t) => t.id === a.teacherId || (!!t.email && t.email.toLowerCase() === a.email.toLowerCase())))) {
        output.push({ key: `${instituteId}:account:${account.id}`, id: account.id, name: account.name, email: account.email, instituteId, institute, role: account.role === 'teacher' ? 'Teacher' : account.role === 'accountant' ? 'Accountant' : 'Librarian', accountStatus: account.status, batchKeys: [], batchNames: [] });
      }
    }
    setRows(output); setLoaded(true);
  }, [schools, accounts]);
  useEffect(() => { refresh(); window.addEventListener('storage', refresh); window.addEventListener('focus', refresh); return () => { window.removeEventListener('storage', refresh); window.removeEventListener('focus', refresh); }; }, [refresh]);
  const setFilter = (key: keyof typeof defaults, value: string) => { setFilters((f) => ({ ...f, [key]: value, ...(key === 'institute' ? { batch: 'all' } : {}) })); setPage(1); };
  const filtered = useMemo(() => rows.filter((row) => {
    return (filters.institute === 'all' || row.instituteId === filters.institute) && (filters.batch === 'all' || row.batchKeys.includes(filters.batch));
  }).sort((a, b) => (ascending ? 1 : -1) * a.name.localeCompare(b.name)), [rows, filters, ascending]);
  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const current = Math.min(page, pages);
  const batchOptions = [...new Map(rows.filter((r) => filters.institute === 'all' || r.instituteId === filters.institute).flatMap((r) => r.batchKeys.map((key, i) => [key, `${r.batchNames[i]} · ${r.institute}`] as const))).entries()];
  const select = (key: keyof typeof defaults, label: string, options: [string, string][]) => <label className="space-y-1 text-xs font-medium text-slate-600"><span>{label}</span><select className="block w-full rounded-lg border bg-white px-3 py-2.5 text-sm" value={filters[key]} onChange={(e) => setFilter(key, e.target.value)}><option value="all">All {label.toLowerCase()}</option>{options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select></label>;
  return <div className="space-y-6">
    <header className="flex flex-wrap justify-between gap-4 rounded-2xl bg-gradient-to-r from-blue-950 to-indigo-800 p-6 text-white"><div><p className="text-xs uppercase tracking-widest text-blue-200">Super Admin · All Institutes</p><h1 className="mt-2 text-2xl font-bold">Staff & Teachers</h1><p className="mt-2 text-blue-100">One directory for every institute, team and teaching batch.</p></div><div className="flex items-center gap-2"><Button variant="secondary" onClick={refresh}><RefreshCw className="mr-2 h-4 w-4" />Refresh</Button><Button disabled={!filtered.length} onClick={() => downloadCsv('staff-directory.csv', filtered.map((r) => ({ name: r.name, institute: r.institute, instituteId: r.instituteId, employeeId: r.employeeId || r.id, role: r.role, status: r.accountStatus, batches: r.batchNames.join(', '), department: r.department || '', subjects: r.subjects?.join(', ') || '', designation: r.designation || '', qualification: r.qualification || '', experience: r.experience ?? '', email: r.email || '', phone: r.phone || '', joiningDate: r.joiningDate || '', salary: r.salary ?? '' })))}><Download className="mr-2 h-4 w-4" />Export filtered</Button></div></header>
    <div className="grid gap-3 sm:grid-cols-3">{[['Staff records', rows.length], ['Teachers', rows.filter((r) => r.role === 'Teacher').length], ['Institutes represented', new Set(rows.map((r) => r.instituteId)).size]].map(([label, value]) => <div key={label} className="rounded-xl border bg-white p-4"><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-2xl font-bold text-indigo-800">{value}</p></div>)}</div>
    <section className="rounded-2xl border bg-white p-5 space-y-4"><div className="grid gap-3 sm:grid-cols-2">
      {select('institute', 'Institutes', [...new Map(rows.map((r) => [r.instituteId, r.institute])).entries()])}{select('batch', 'Batches', batchOptions)}
    </div><Button variant="ghost" size="sm" onClick={() => { setFilters(defaults); setPage(1); }}>Reset filters</Button></section>
    <div className="rounded-2xl border bg-white overflow-hidden"><Table><TableHeader className="bg-slate-50"><TableRow><TableHead><button className="flex gap-2 items-center" onClick={() => setAscending(!ascending)}>Staff member<ArrowUpDown className="h-3 w-3" /></button></TableHead><TableHead>Institute</TableHead><TableHead>Role / Department</TableHead><TableHead>Batches</TableHead><TableHead>Contact</TableHead><TableHead>Status</TableHead><TableHead>Profile</TableHead></TableRow></TableHeader><TableBody>{filtered.slice((current - 1) * size, current * size).map((row) => <TableRow key={row.key} className="hover:bg-indigo-50/50"><TableCell><button className="text-left" onClick={() => setSelected(row)}><p className="font-semibold text-indigo-800">{row.name}</p><p className="text-xs text-slate-500">{row.employeeId || row.id}</p></button></TableCell><TableCell>{row.institute}</TableCell><TableCell>{row.role}<p className="text-xs text-slate-500">{row.department || 'Not provided'}</p></TableCell><TableCell className="max-w-xs whitespace-normal">{row.batchNames.join(', ') || 'Not assigned'}</TableCell><TableCell>{row.email || '—'}<p className="text-xs text-slate-500">{row.phone || '—'}</p></TableCell><TableCell><span className={`rounded-full px-2 py-1 text-xs font-medium ${row.accountStatus === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{row.accountStatus}</span></TableCell><TableCell><Button variant="ghost" size="sm" aria-label={`View ${row.name}`} onClick={() => setSelected(row)}><Eye className="h-4 w-4" /></Button></TableCell></TableRow>)}{!filtered.length && <TableRow><TableCell colSpan={7} className="py-12 text-center text-slate-500"><Users className="mx-auto mb-3 h-8 w-8" />{loaded ? 'No staff match these filters. Add staff from an institute admin panel.' : 'Loading staff directory…'}</TableCell></TableRow>}</TableBody></Table><footer className="flex flex-wrap items-center justify-between gap-3 border-t p-4 text-xs text-slate-500"><p aria-live="polite">{filtered.length} matching records · Page {current} of {pages}</p><div className="flex gap-2 items-center"><select aria-label="Rows per page" className="rounded border p-2" value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(1); }}>{[10, 25, 50].map((n) => <option key={n} value={n}>{n} rows</option>)}</select><Button size="sm" variant="outline" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</Button><Button size="sm" variant="outline" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</Button></div></footer></div>
    <Dialog open={!!selected} onOpenChange={(open) => { if (!open) setSelected(null); }}><DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto"><DialogHeader><DialogTitle>{selected?.name}</DialogTitle><DialogDescription>Complete staff profile · {selected?.institute}</DialogDescription></DialogHeader>{selected && <dl className="grid gap-4 sm:grid-cols-2">{Object.entries({ 'Record ID': selected.id, 'Employee ID': selected.employeeId, Institute: selected.institute, 'Institute ID': selected.instituteId, Role: selected.role, Status: selected.accountStatus, Designation: selected.designation, Department: selected.department, Subjects: selected.subjects?.join(', '), Batches: selected.batchNames.join(', '), Qualification: selected.qualification, 'Experience (years)': selected.experience, Phone: selected.phone, Email: selected.email, 'Joining date': selected.joiningDate, 'Monthly salary (INR)': selected.salary?.toLocaleString('en-IN') }).map(([label, value]) => <div key={label} className="rounded-lg border bg-slate-50 p-3"><dt className="text-xs text-slate-500">{label}</dt><dd className="mt-1 break-words text-sm font-medium">{value === undefined || value === '' ? 'Not provided' : value}</dd></div>)}</dl>}</DialogContent></Dialog>
  </div>;
}
