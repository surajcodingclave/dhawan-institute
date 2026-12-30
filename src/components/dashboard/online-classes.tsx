'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useAuthStore } from '@/lib/store';
import { useBatches } from '@/hooks/use-batches';
import { useCurrentTeacher } from '@/hooks/use-current-records';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useOnlineClassesStore } from '@/lib/stores/online-classes-store';
import { useMessagesStore } from '@/lib/stores/messages-store';
import { useAnnouncementsStore } from '@/lib/stores/announcements-store';
import { absoluteJoinUrl, createMeetUrl, isMeetUrl } from '@/lib/meet-link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CalendarPlus, Copy, ExternalLink, Trash2, Video } from 'lucide-react';

const selectClass = 'mt-1 w-full rounded-lg border bg-white p-2 text-sm';

export default function OnlineClassesManager() {
  const user = useAuthStore((s) => s.user);
  const teacher = useCurrentTeacher();
  const allBatches = useBatches();
  const batches = useMemo(() => {
    if (user?.role !== 'teacher') return allBatches;
    const numbers = teacher?.batchNumbers || [];
    return numbers.length ? allBatches.filter((batch) => numbers.includes(batch.classNumber)) : allBatches;
  }, [allBatches, teacher, user?.role]);
  const students = useStudentsStore((s) => s.students);
  const classes = useOnlineClassesStore((s) => s.classes);
  const addClass = useOnlineClassesStore((s) => s.addClass);
  const removeClass = useOnlineClassesStore((s) => s.removeClass);
  const sendMessage = useMessagesStore((s) => s.sendMessage);
  const addAnnouncement = useAnnouncementsStore((s) => s.addAnnouncement);
  const [title, setTitle] = useState('');
  const [batchNumber, setBatchNumber] = useState('');
  const [subject, setSubject] = useState('');
  const [startAt, setStartAt] = useState('');
  const [duration, setDuration] = useState('60');
  const [meetUrl, setMeetUrl] = useState('');
  const batch = batches.find((item) => String(item.classNumber) === batchNumber);
  const batchStudents = students.filter((student) => student.class === batch?.classNumber && student.status !== 'inactive');

  const createClass = () => {
    if (!title.trim() || !batch || !subject || !startAt) {
      toast.error('Title, batch, subject aur start time bharo.');
      return;
    }
    const start = new Date(startAt);
    if (!Number.isFinite(start.getTime()) || start.getTime() <= Date.now() - 5 * 60 * 1000) {
      toast.error('Future date aur time choose karo.');
      return;
    }
    const minutes = Number(duration || 60);
    if (!Number.isFinite(minutes) || minutes < 15) {
      toast.error('Duration kam se kam 15 minutes honi chahiye.');
      return;
    }
    if (meetUrl.trim() && !isMeetUrl(meetUrl)) {
      toast.error('Valid Google Meet / Zoom / Jitsi link paste karo, ya khali chhodo taaki auto generate ho.');
      return;
    }
    const generated = meetUrl.trim() || createMeetUrl(`${batch.classNumber}-${title.trim()}`);
    const item = addClass({
      title: title.trim(),
      classNumber: batch.classNumber,
      batchName: batch.name,
      subject,
      startAt: start.toISOString(),
      duration: minutes,
      meetUrl: generated,
    });
    const joinUrl = absoluteJoinUrl(item.meetUrl);
    const when = start.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    const body = `${item.title} (${item.subject}) — ${batch.name}\nTime: ${when} (${minutes} min)\nJoin: ${joinUrl}`;
    sendMessage({
      to: batch.name,
      recipient: `${batchStudents.length} students · ${batch.name}`,
      recipientCount: Math.max(batchStudents.length, 1),
      subject: `Live class: ${item.title}`,
      body,
      channel: 'Portal',
      senderRole: user?.role || 'admin',
    });
    addAnnouncement({
      title: `Live class · ${batch.name}`,
      content: body,
      category: 'Academic',
      priority: 'High',
      audience: 'Students',
    });
    toast.success(`Meet link ban gaya. ${batchStudents.length} student(s) of ${batch.name} ko bhej diya.`);
    setTitle('');
    setSubject('');
    setStartAt('');
    setMeetUrl('');
  };

  const copyLink = async (url: string) => {
    await navigator.clipboard.writeText(absoluteJoinUrl(url));
    toast.success('Meet link copied');
  };

  const joinClass = (url: string) => {
    window.open(absoluteJoinUrl(url), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-w-0 space-y-6">
      <header className="rounded-2xl bg-gradient-to-r from-blue-950 to-indigo-800 p-4 text-white sm:p-6">
        <p className="text-xs uppercase tracking-widest text-blue-200">Live learning</p>
        <h1 className="mt-2 text-xl font-bold sm:text-2xl">Online Classes</h1>
        <p className="mt-2 text-sm text-blue-100">Batch, subject aur time bharo — Meet link generate hogi aur selected batch ke students ko automatically mil jayegi.</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><CalendarPlus className="h-5 w-5 text-blue-600" />Schedule class</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="oc-title">Class title</Label>
            <Input id="oc-title" className="mt-1" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="JEE Physics: Mechanics" />
          </div>
          <div className="min-w-0">
            <Label htmlFor="oc-batch">Batch</Label>
            <select id="oc-batch" className={selectClass} value={batchNumber} onChange={(e) => { setBatchNumber(e.target.value); setSubject(''); }}>
              <option value="">Select batch</option>
              {batches.map((item) => <option key={item.id} value={item.classNumber}>{item.name}</option>)}
            </select>
            {batch && <p className="mt-1 text-xs text-slate-500">{batchStudents.length} student(s) will get the join link</p>}
          </div>
          <div className="min-w-0">
            <Label htmlFor="oc-subject">Subject</Label>
            <select id="oc-subject" className={selectClass} value={subject} onChange={(e) => setSubject(e.target.value)} disabled={!batch}>
              <option value="">Select subject</option>
              {batch?.subjects?.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          <div>
            <Label htmlFor="oc-start">Class from (date & time)</Label>
            <Input id="oc-start" className="mt-1" type="datetime-local" value={startAt} onChange={(e) => setStartAt(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="oc-duration">Duration (minutes)</Label>
            <Input id="oc-duration" className="mt-1" type="number" min="15" value={duration} onChange={(e) => setDuration(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="oc-meet">Meet link (optional)</Label>
            <Input id="oc-meet" className="mt-1" value={meetUrl} onChange={(e) => setMeetUrl(e.target.value)} placeholder="Optional: paste Google Meet / Zoom — blank = EduClave live room" />
          </div>
          <div className="sm:col-span-2">
            <Button className="w-full sm:w-auto" onClick={createClass}><Video className="mr-2 h-4 w-4" />Generate Meet & notify batch</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Scheduled classes</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="p-2">Title</th>
                  <th className="p-2">Batch</th>
                  <th className="p-2">Subject</th>
                  <th className="p-2">From</th>
                  <th className="p-2">Meet</th>
                  <th className="p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {classes.map((item) => (
                  <tr key={item.id} className="border-b">
                    <td className="p-2 font-medium">{item.title}</td>
                    <td className="p-2">{item.batchName}</td>
                    <td className="p-2">{item.subject}</td>
                    <td className="p-2 whitespace-nowrap">{new Date(item.startAt).toLocaleString('en-IN')} · {item.duration} min</td>
                    <td className="p-2">
                      <div className="flex flex-wrap gap-1">
                        <Button size="sm" variant="outline" onClick={() => joinClass(item.meetUrl)}><ExternalLink className="mr-1 h-3 w-3" />Join</Button>
                        <Button size="sm" variant="ghost" onClick={() => copyLink(item.meetUrl)}><Copy className="h-3 w-3" /></Button>
                      </div>
                    </td>
                    <td className="p-2">
                      <Button size="sm" variant="ghost" className="text-red-600" onClick={() => { if (window.confirm('Delete this online class?')) { removeClass(item.id); toast.success('Online class deleted'); } }}><Trash2 className="h-4 w-4" /></Button>
                    </td>
                  </tr>
                ))}
                {!classes.length && <tr><td colSpan={6} className="p-6 text-center text-slate-500">No live classes scheduled yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
