'use client';

import { absoluteJoinUrl } from '@/lib/meet-link';
import { useCurrentStudent } from '@/hooks/use-current-records';
import { useOnlineClassesStore } from '@/lib/stores/online-classes-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExternalLink, Video } from 'lucide-react';

export default function StudentOnlineClassesPage() {
  const student = useCurrentStudent();
  const now = new Date();
  const classes = useOnlineClassesStore((s) => s.classes)
    .filter((item) => student && item.classNumber === student.class)
    .sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt));

  return (
    <div className="min-w-0 space-y-6">
      <header className="rounded-2xl bg-gradient-to-r from-blue-950 to-indigo-800 p-4 text-white sm:p-6">
        <p className="text-xs uppercase tracking-widest text-blue-200">Live learning</p>
        <h1 className="mt-2 text-xl font-bold sm:text-2xl">My Online Classes</h1>
        <p className="mt-2 text-sm text-blue-100">Jo classes aapke batch ke liye schedule hui hain, unka Meet link yahin milta hai.</p>
      </header>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {classes.map((item) => {
          const start = new Date(item.startAt);
          const live = now.getTime() >= start.getTime() - 10 * 60 * 1000 && now.getTime() <= start.getTime() + item.duration * 60000;
          return (
            <Card key={item.id} className="min-w-0">
              <CardHeader>
                <CardTitle className="flex items-start justify-between gap-2 text-base">
                  <span className="min-w-0 truncate">{item.title}</span>
                  {live && <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">Live</span>}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-600">
                <p>{item.subject} · {item.batchName}</p>
                <p>{start.toLocaleString('en-IN')} · {item.duration} min</p>
                <Button className="w-full" onClick={() => window.open(absoluteJoinUrl(item.meetUrl), '_blank', 'noopener,noreferrer')}>
                  <ExternalLink className="mr-2 h-4 w-4" />Join class
                </Button>
              </CardContent>
            </Card>
          );
        })}
        {!classes.length && (
          <p className="col-span-full rounded-xl border border-dashed p-8 text-center text-slate-500">
            <Video className="mx-auto mb-2 h-8 w-8 text-slate-300" />
            Abhi aapke batch ki koi live class nahi hai.
          </p>
        )}
      </div>
    </div>
  );
}
