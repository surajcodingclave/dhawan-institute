import { useEffect, useState } from 'react';
import { GraduationCap, KeyRound, Users, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import type { Student } from '@/data/students';
import type { AcademicClass } from '@/data/academic-config';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export type Selection = { mode: 'View'|'Edit'|'Delete'; scope: string; id: string; institute: string };
type Props = { selection: Selection; batches: AcademicClass[]; close: () => void; refresh: () => void };

export function StudentDialog({ selection, batches, close, refresh }: Props) {
  const { mode, scope, id, institute } = selection;
  const url = '/api/directory/students?' + new URLSearchParams({ institute: scope, id });
  const [record, setRecord] = useState<{ student: Student; revision: number; login: Login | null }>();
  const [number, setNumber] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const s = record?.student;
  const batch = batches.find(b => b.classNumber === number);
  useEffect(() => {
    const controller = new AbortController();
    fetch(url, { signal: controller.signal, cache: 'no-store' }).then(async response => {
      const body = await response.json();
      if (!response.ok) throw new Error(body.error);
      setRecord(body);
      setNumber(body.student.class);
    }).catch(e => { if (!controller.signal.aborted) setError(e.message); });
    return () => controller.abort();
  }, [url]);

  async function save(form: HTMLFormElement) {
    if (!record || busy || mode === 'View') return;
    const values = Object.fromEntries(new FormData(form));
    setBusy(true);
    setError('');
    try {
      const response = await fetch(url, {
        method: mode === 'Edit' ? 'PATCH' : 'DELETE',
        headers: { 'Content-Type': 'application/json', 'If-Match': String(record.revision) },
        body: mode === 'Edit' ? JSON.stringify({ ...values, class: number, rollNo: Number(values.rollNo) }) : undefined,
      });
      if (!response.ok) throw new Error((await response.json()).error || 'Could not save changes');
      toast.success(mode === 'Edit' ? 'Student updated' : 'Student deleted');
      refresh();
      close();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Request failed');
    } finally { setBusy(false); }
  }

  const fields = { name: 'Full name', email: 'Login email', phone: 'Phone', rollNo: 'Roll number',
    fatherName: 'Father’s name', motherName: 'Mother’s name', address: 'Address' } as const;
  const select = 'mt-2 h-10 w-full rounded-lg border bg-white px-2';
  if (mode === 'View' && record) return <StudentProfile student={record.student} login={record.login}
    institute={institute} batch={batch?.name || 'Batch ' + number} close={close}/>;
  return <Dialog open onOpenChange={open => { if (!open && !busy) close(); }}>
    <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
      <DialogHeader><DialogTitle>{mode} student</DialogTitle><DialogDescription>{institute} · {s?.name}</DialogDescription></DialogHeader>
      <form className="space-y-5" onSubmit={event => { event.preventDefault(); void save(event.currentTarget); }}>
        {!s && !error && <p>Loading student…</p>}
        {s && mode === 'Delete' && <p className="rounded-lg bg-red-50 p-4 text-sm text-red-900">
          Delete {s.name} ({s.email}) and their linked student login from {institute}? This cannot be undone. Parent accounts and historical records will remain.
        </p>}
        {s && mode === 'Edit' && <div className="grid gap-4 text-sm font-medium sm:grid-cols-2">
          {(Object.keys(fields) as (keyof typeof fields)[]).map(key => <label key={key}>{fields[key]}
            <Input className="mt-2" name={key} defaultValue={s[key]} required={['name','email','rollNo'].includes(key)}
              type={key === 'email' ? 'email' : key === 'rollNo' ? 'number' : 'text'} min={0}/>
          </label>)}
          <label>Status<select className={select} name="status" defaultValue={s.status}><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
          <label>Batch<select className={select} value={number} onChange={e => setNumber(Number(e.target.value))}>
            {!batches.some(b => b.classNumber === s.class) && <option value={s.class}>Batch {s.class}</option>}
            {batches.map(b => <option key={b.classNumber} value={b.classNumber}>{b.name}</option>)}
          </select></label>
          <label>Section<select required className={select} key={number} name="section" defaultValue={number === s.class ? s.section : batch?.sections[0]}>
            {number === s.class && !batch?.sections.includes(s.section) && <option>{s.section}</option>}
            {batch?.sections.map(section => <option key={section}>{section}</option>)}
          </select></label>
        </div>}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <DialogFooter>
          <Button type="button" variant="outline" disabled={busy} onClick={close}>{mode === 'View' ? 'Close' : 'Cancel'}</Button>
          {mode !== 'View' && <Button type="submit" disabled={busy || !s} variant={mode === 'Delete' ? 'destructive' : 'default'}>
            {busy ? 'Saving…' : mode === 'Delete' ? 'Delete student' : 'Save changes'}
          </Button>}
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}

type Login = { id: string; email: string; active: boolean };

function StudentProfile({ student: s, login, institute, batch, close }: {
  student: Student; login: Login | null; institute: string; batch: string; close: () => void;
}) {
  const [reset, setReset] = useState(false);
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  async function update(form: HTMLFormElement) {
    if (!login || busy) return;
    setBusy(true);
    try {
      const res = await fetch('/api/users/' + encodeURIComponent(login.id), {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: new FormData(form).get('password') }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      setReset(false);
      setVisible(false);
      toast.success('Student password updated. Sign in again with the new password.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Password update failed');
    } finally { setBusy(false); }
  }

  const sections = [
    { title: 'Enrolment', icon: GraduationCap, fields: {
      Batch: batch, Section: s.section, 'Roll number': s.rollNo, Admission: s.admissionDate,
      'Fee plan': s.feePlan, Installments: s.installmentCount, 'Student ID': s.id,
    }},
    { title: 'Personal details', icon: UserRound, fields: {
      Gender: s.gender, 'Date of birth': s.dob, 'Blood group': s.bloodGroup, Category: s.category, Religion: s.religion,
    }},
    { title: 'Family & contact', icon: Users, fields: {
      Father: s.fatherName, Mother: s.motherName, Phone: s.phone, Address: s.address, 'Contact email': s.email,
    }},
  ];
  return <Dialog open onOpenChange={open => { if (!open && !busy) close(); }}>
    <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden rounded-2xl border-0 bg-slate-50 p-0 sm:max-w-3xl">
      <DialogHeader className="shrink-0 border-b bg-white px-5 py-5 text-left sm:px-7">
        <div className="flex items-center gap-4 pr-6">
          {s.photo && /^(data:image\/|\/(?!\/)|https:\/\/)/.test(s.photo)
            ? <img alt="" src={s.photo} referrerPolicy="no-referrer" className="size-14 shrink-0 rounded-2xl object-cover"/>
            : <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-indigo-600 text-xl font-bold uppercase text-white">{s.name.split(/\s+/).slice(0,2).map(n => n[0]).join('')}</span>}
          <div className="min-w-0">
            <DialogTitle className="break-words text-xl font-bold">{s.name}</DialogTitle>
            <DialogDescription className="mt-1 break-words">{institute} · {batch}</DialogDescription>
          </div>
          <span className={`ml-auto hidden rounded-full px-3 py-1 text-xs font-semibold capitalize sm:inline ${s.status === 'active' ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100'}`}>{s.status}</span>
        </div>
      </DialogHeader>
      <div className="min-h-0 space-y-4 overflow-y-auto p-4 sm:p-6">
        <section className="rounded-xl border border-indigo-100 bg-indigo-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-indigo-800"><KeyRound size={16}/>Student login</h3>
              <p className="mt-1 select-all break-all text-sm font-medium">{login?.email || 'No unique login linked'}</p>
              {login && <p className="mt-1 text-xs text-slate-600">{login.active ? 'Active' : 'Inactive'} · Current password is hashed and cannot be displayed.</p>}
            </div>
            {login && <Button disabled={busy} variant="outline" className="bg-white text-indigo-700" onClick={() => { setVisible(false); setReset(!reset); }}>{reset ? 'Cancel' : 'Reset password'}</Button>}
          </div>
          {reset && <form className="mt-4 space-y-3 border-t border-indigo-200 pt-4" onSubmit={e => { e.preventDefault(); void update(e.currentTarget); }}>
            <label htmlFor="new-student-password" className="text-sm font-medium">New password · 12–256 characters</label>
            <div className="relative">
              <Input className="bg-white pr-20" id="new-student-password" type={visible ? 'text' : 'password'} autoComplete="new-password" name="password" required minLength={12} maxLength={256}/>
              <button type="button" className="absolute inset-y-0 right-0 px-4 text-sm text-indigo-700" onClick={() => setVisible(!visible)}>{visible ? 'Hide' : 'Show'}</button>
            </div>
            <p className="text-xs text-slate-600">Save the new password securely before updating. This signs the student out on all devices.</p>
            <Button disabled={busy} className="bg-indigo-600 hover:bg-indigo-700" type="submit">{busy ? 'Updating…' : 'Update password'}</Button>
          </form>}
        </section>
        {sections.map(({ title, icon: Icon, fields }) => <section key={title} className="rounded-xl border bg-white p-5 shadow-sm">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold"><Icon className="size-5 text-indigo-600"/>{title}</h3>
          <dl className="grid gap-4 sm:grid-cols-3">
            {Object.entries({ ...fields, ...(title === 'Enrolment' ? {Status:s.status} : {}) }).map(([label,value]) =>
              <div key={label} className={label === 'Student ID' || label === 'Contact email' ? 'sm:col-span-2' : ''}>
                <dt className="text-xs text-slate-500">{label}</dt>
                <dd className="mt-1 text-sm font-medium [overflow-wrap:anywhere]">{value === '' || value == null ? '—' : String(value)}</dd>
              </div>)}
          </dl>
        </section>)}
      </div>
      <DialogFooter className="shrink-0 border-t bg-white px-6 py-3"><Button disabled={busy} variant="outline" onClick={close}>Close</Button></DialogFooter>
    </DialogContent>
  </Dialog>;
}
