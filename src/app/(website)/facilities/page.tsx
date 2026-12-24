'use client';

import {
  Monitor,
  FlaskConical,
  BookOpen,
  Trophy,
  GraduationCap,
  Theater,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useWebsiteStore } from '@/lib/stores/website-store';

const FACILITY_ICONS = {
  Monitor,
  FlaskConical,
  BookOpen,
  Trophy,
  GraduationCap,
  Theater,
} as const;

export default function FacilitiesPage() {
  const facilities = useWebsiteStore((s) => s.content.facilities);

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 py-16 text-center text-white">
        <p className="text-sm font-semibold uppercase tracking-widest text-blue-100">Infrastructure</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight">World-Class Facilities</h1>
        <p className="mx-auto mt-3 max-w-2xl text-lg text-blue-100">
          Our campus is equipped with modern amenities designed to provide the best learning experience.
        </p>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {facilities.map((f) => {
            const Icon = FACILITY_ICONS[f.icon] ?? Monitor;
            return (
              <Card
                key={f.title}
                className="overflow-hidden border-slate-200 shadow-sm transition-all hover:border-blue-200 hover:shadow-md"
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <img src={f.image} alt={f.title} className="h-full w-full object-cover" />
                </div>
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-semibold text-slate-900">{f.title}</h2>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-500">{f.desc}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
