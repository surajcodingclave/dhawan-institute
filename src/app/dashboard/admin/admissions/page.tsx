'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useBatches } from '@/hooks/use-batches';
import { useOnlineClassesStore } from '@/lib/stores/online-classes-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CalendarPlus, ExternalLink, Video, Clock } from 'lucide-react';

export default function AdmissionsPage() {
  const batches = useBatches();
  const classes = useOnlineClassesStore((s) => s.classes);
  const addClass = useOnlineClassesStore((s) => s.addClass);
  const [title, setTitle] = useState(''); const [batchNumber, setBatchNumber] = useState(''); const [subject, setSubject] = useState(''); const [startAt, setStartAt] = useState(''); const [duration, setDuration] = useState('60');
  const batch = batches.find((item) => String(item.classNumber) === batchNumber);
  const createClass = () => {
    if (!title.trim() || !batch || !subject || !startAt) { toast.error('Enter title, batch, subject and start time.'); return; }
    const start = new Date(startAt); const end = new Date(start.getTime() + Number(duration || 60) * 60000);
    const params = new URLSearchParams({ action: 'TEMPLATE', text: title.trim(), details: `Online ${subject} class for ${batch.name}. Join using the Google Meet link.`, dates: `${start.toISOString().replace(/[-:]/g, '').replace('.000', '')}/${end.toISOString().replace(/[-:]/g, '').replace('.000', '')}`, location: 'Google Meet' });
    const item = addClass({ title: title.trim(), classNumber: batch.classNumber, batchName: batch.name, subject, startAt: start.toISOString(), duration: Number(duration || 60), meetUrl: `https://calendar.google.com/calendar/render?${params.toString()}` });
    window.open(item.meetUrl, '_blank', 'noopener,noreferrer'); toast.success('Class saved. Complete Google Calendar to create the Meet link.'); setTitle(''); setSubject(''); setStartAt('');
  };
  return <div className="space-y-6"><header className="rounded-2xl bg-gradient-to-r from-blue-950 to-indigo-800 p-6 text-white"><p className="text-xs uppercase tracking-widest text-blue-200">Live learning</p><h1 className="mt-2 text-2xl font-bold">Online Classes</h1><p className="mt-2 text-blue-100">Schedule a Google Meet class for any configured batch.</p></header><Card><CardHeader><CardTitle className="flex items-center gap-2"><CalendarPlus className="h-5 w-5 text-blue-600" />Schedule online class</CardTitle></CardHeader><CardContent className="grid gap-4 sm:grid-cols-2"><div><Label>Class title</Label><Input className="mt-1" placeholder="JEE Physics: Mechanics" value={title} onChange={(e) => setTitle(e.target.value)} /></div><div><Label>Batch</Label><Select value={batchNumber} onValueChange={(v) => v && setBatchNumber(v)}><SelectTrigger className="mt-1"><SelectValue placeholder="Select batch" /></SelectTrigger><SelectContent>{batches.map((item) => <SelectItem key={item.id} value={String(item.classNumber)}>{item.name}</SelectItem>)}</SelectContent></Select></div><div><Label>Subject</Label><Select value={subject} onValueChange={(v) => v && setSubject(v)}><SelectTrigger className="mt-1"><SelectValue placeholder={batch ? 'Select subject' : 'Select batch first'} /></SelectTrigger><SelectContent>{batch?.subjects?.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select></div><div><Label>Start date and time</Label><Input className="mt-1" type="datetime-local" value={startAt} onChange={(e) => setStartAt(e.target.value)} /></div><div><Label>Duration (minutes)</Label><Input className="mt-1" type="number" min="15" value={duration} onChange={(e) => setDuration(e.target.value)} /></div><div className="flex items-end"><Button className="w-full" onClick={createClass}><Video className="mr-2 h-4 w-4" />Create Google Meet class</Button></div></CardContent></Card><section className="grid gap-4 md:grid-cols-2">{classes.map((item) => <Card key={item.id} className="border-blue-100 transition-shadow hover:shadow-md"><CardContent className="p-5"><div className="flex items-start justify-between gap-3"><div><h2 className="font-semibold">{item.title}</h2><p className="text-sm text-blue-700">{item.batchName} · {item.subject}</p></div><Video className="h-5 w-5 text-blue-600" /></div><p className="mt-3 flex items-center gap-2 text-sm text-slate-500"><Clock className="h-4 w-4" />{new Date(item.startAt).toLocaleString('en-IN')} · {item.duration} min</p><Button className="mt-4 w-full" variant="outline" onClick={() => window.open(item.meetUrl, '_blank', 'noopener,noreferrer')}><ExternalLink className="mr-2 h-4 w-4" />Open Google Meet setup / join link</Button></CardContent></Card>)}</section></div>;
}
