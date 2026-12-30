'use client';

import { Eye, Pencil, Trash2 } from 'lucide-react';
import { StudentDialog, type Selection } from './student-dialog';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDirectory } from '../use-directory';

export default function StudentsPage() {
  const { schools, shared, loaded, refresh } = useDirectory('students');
  const [centre, setCentre] = useState('');
  const [batch, setBatch] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selection, setSelection] = useState<Selection | null>(null);
  const institutes = schools.filter(s => !centre || s.id === centre);
  const options = institutes.flatMap(s => {
    const local = s.classes ?? [];
    return [...local, ...shared.filter(b => !local.some(l => l.classNumber === b.classNumber))]
      .map(b => ({ ...b, institute: s.id, label: centre ? b.name : s.name + ' · ' + b.name, key: s.id + ':' + b.classNumber }));
  });
  const rows = institutes.flatMap(s =>
    (s.roster ?? []).map(student => ({
      ...student, scope: s.id, batchKey: s.id + ':' + student.class, institute: s.name, key: s.id + ':' + student.id,
      batch: [...(s.classes ?? []), ...shared].find(b => b.classNumber === student.class)?.name || 'Batch ' + student.class,
    }))
  );
  const filtered = rows.filter(r => (!batch || r.batchKey === batch) &&
    [r.name,r.email,r.phone,r.id].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
  const pages = Math.max(1, Math.ceil(filtered.length / 20));
  const current = Math.min(page, pages);
  return <section className="space-y-5">
    <header className="flex items-center justify-between"><h1 className="text-2xl font-bold">Students</h1><Button onClick={refresh}>Refresh</Button></header>
    <div className="grid gap-3 sm:grid-cols-3">
      <select aria-label="Institute" className="min-w-0 rounded-lg border p-2" value={centre} onChange={e => { setCentre(e.target.value); setBatch(''); setPage(1); }}>
        <option value="">All institutes</option>{schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
      <select aria-label="Batch" className="min-w-0 rounded-lg border p-2" value={batch} onChange={e => { setBatch(e.target.value); setPage(1); }}>
        <option value="">All batches</option>{options.map(b => <option value={b.key} key={b.key}>{b.label}</option>)}
      </select>
      <Input aria-label="Search students" placeholder="Name, ID, phone or email" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
    </div>
    <div className="overflow-x-auto rounded-xl border bg-white">
      <table className="w-full whitespace-nowrap text-left text-sm">
        <thead className="bg-slate-50"><tr>{['Student','Institute','Batch','Section','Phone','Email','Status','Actions'].map(label => <th className="p-4" key={label}>{label}</th>)}</tr></thead>
        <tbody>{filtered.slice((current-1)*20,current*20).map(r => <tr key={r.key} className="border-t hover:bg-slate-50">
          {[r.name,r.institute,r.batch,r.section,r.phone,r.email,r.status].map((value,i) => <td className="p-4" key={i}>{value || '—'}</td>)}
          <td className="px-3"><div className="flex gap-1">
            {([['View', Eye], ['Edit', Pencil], ['Delete', Trash2]] as const).map(([mode, Icon]) =>
              <Button key={mode} variant="ghost" size="icon" title={mode} aria-label={mode + ' ' + r.name}
                className={mode === 'Delete' ? 'text-red-600 hover:bg-red-50' : 'text-indigo-700 hover:bg-indigo-50'}
                onClick={() => setSelection({ mode, scope: r.scope, id: r.id, institute: r.institute })}><Icon /></Button>)}
          </div></td>
        </tr>)}</tbody>
      </table>
      {!filtered.length && <p className="p-6 text-center">{loaded ? 'No matching students' : 'Loading students…'}</p>}
    </div>
    {selection && <StudentDialog selection={selection} batches={options.filter(b => b.institute === selection.scope)}
      close={() => setSelection(null)} refresh={refresh} />}
    <footer className="flex flex-wrap items-center justify-end gap-3 text-sm">
      {filtered.length} students · Page {current} of {pages}
      <Button variant="outline" disabled={current === 1} onClick={() => setPage(current-1)}>Previous</Button>
      <Button variant="outline" disabled={current === pages} onClick={() => setPage(current+1)}>Next</Button>
    </footer>
  </section>;
}
