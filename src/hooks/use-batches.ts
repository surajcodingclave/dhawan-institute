'use client';

import { useEffect, useMemo, useState } from 'react';
import { useAcademicStore } from '@/lib/stores/academic-store';
import type { AcademicClass } from '@/data/academic-config';

export function useBatches() {
  const local = useAcademicStore((state) => state.classes);
  const [shared, setShared] = useState<AcademicClass[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/state/academic?scope=__global__', { signal: controller.signal, cache: 'no-store' })
      .then(async (response) => {
        if (response.ok) {
          const data = await response.json();
          if (!controller.signal.aborted) setShared(data.state?.classes ?? []);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  return useMemo(() => [...local, ...shared.filter((batch) => !local.some((item) => item.classNumber === batch.classNumber))].sort((a, b) => a.classNumber - b.classNumber), [local, shared]);
}
