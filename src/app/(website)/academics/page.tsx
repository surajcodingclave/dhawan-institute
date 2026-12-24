'use client';

import { BookOpen } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useWebsiteStore } from '@/lib/stores/website-store';

export default function AcademicsPage() {
  const academicSections = useWebsiteStore((s) => s.content.academicSections);

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 py-16 text-center text-white">
        <p className="text-sm font-semibold uppercase tracking-widest text-blue-100">Academics</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight">CBSE Curriculum &amp; Beyond</h1>
        <p className="mx-auto mt-3 max-w-2xl text-lg text-blue-100">
          Our academic program follows the CBSE curriculum enriched with co-curricular activities, life skills training, and value-based education from Nursery to Class XII.
        </p>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {academicSections.map((section, i) => (
            <Card
              key={section}
              className="border-slate-200 shadow-sm transition-all hover:border-blue-200 hover:shadow-md"
            >
              <CardContent className="p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-sm font-bold text-blue-700">
                  {String(i + 1).padStart(2, '0')}
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-blue-600" />
                  <h2 className="font-semibold text-slate-900">{section}</h2>
                </div>
                <p className="mt-2 text-sm text-slate-500">
                  Comprehensive curriculum with focus on conceptual understanding, practical application, and skill development.
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
