'use client';

import { ImageIcon } from 'lucide-react';
import { useWebsiteStore } from '@/lib/stores/website-store';

export default function GalleryPage() {
  const gallery = useWebsiteStore((s) => s.content.gallery);

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 py-16 text-center text-white">
        <p className="text-sm font-semibold uppercase tracking-widest text-blue-100">Gallery</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight">Campus Life</h1>
        <p className="mt-3 text-lg text-blue-100">Moments from classrooms, events, and campus celebrations</p>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        {gallery.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 py-20 text-slate-500">
            <ImageIcon className="h-10 w-10" />
            <p className="text-sm">No gallery images yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {gallery.map((img) => (
              <div key={img.id} className="group overflow-hidden rounded-xl shadow-sm">
                <div className="aspect-square overflow-hidden">
                  <img
                    src={img.src}
                    alt={img.alt}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                </div>
                <p className="bg-white px-3 py-2 text-sm font-medium text-slate-700">{img.alt}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
