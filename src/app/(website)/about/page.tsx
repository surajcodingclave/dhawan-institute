'use client';

import { GraduationCap, Target } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { useWebsiteStore } from '@/lib/stores/website-store';

export default function AboutPage() {
  const schoolName = useSettingsStore((s) => s.schoolName);
  const content = useWebsiteStore((s) => s.content);

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 py-16 text-center text-white">
        <p className="text-sm font-semibold uppercase tracking-widest text-blue-100">About Us</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight">{schoolName}</h1>
        <p className="mt-3 text-lg text-blue-100">{content.aboutTitle}</p>
      </div>

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-16 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">Our Story</p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">{content.aboutTitle}</h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">{content.aboutP1}</p>
            <p className="mt-4 text-base leading-relaxed text-slate-600">{content.aboutP2}</p>
          </div>
          <Card>
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                <GraduationCap className="h-7 w-7" />
              </div>
              <div>
                <p className="font-semibold text-slate-900">{content.principalName}</p>
                <p className="text-sm text-slate-500">{content.principalTitle}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardContent className="p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Target className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">Mission</p>
                <h3 className="mt-1 text-xl font-bold text-slate-900">Our Mission</h3>
                <p className="mt-3 text-base leading-relaxed text-slate-600">{content.mission}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
