import { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import type { SchoolCampus } from '@/data/schools';
import type { PortalUser } from '@/data/portal-users';
import type { Student } from '@/data/students';
import type { Teacher } from '@/data/teachers';
import type { AcademicClass } from '@/data/academic-config';
import type { ClassTimetable } from '@/data/timetable';

type Centre = SchoolCampus & {
  roster?: Pick<Student, 'id'|'name'|'class'|'section'|'phone'|'email'|'status'>[];
  teachers?: Teacher[];
  classes?: AcademicClass[];
  timetables?: ClassTimetable[];
};

export function useDirectory(view: 'accounts'|'staff'|'students'|'summary'|'reports') {
  const [data, setData] = useState<{ schools: Centre[]; users: PortalUser[]; shared: AcademicClass[] }>({ schools: [], users: [], shared: [] });
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion(n => n + 1), []);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    async function read(path: string) {
      const response = await fetch(path, { cache: 'no-store', signal: controller.signal });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || 'Directory unavailable');
      return body;
    }
    Promise.all([
      read('/api/directory?view=' + (view === 'reports' ? 'students' : view)),
      view === 'students' ? { users: [] } : read('/api/users'),
      view === 'students' || view === 'staff' ? read('/api/state/academic') : null,
    ]).then(([directory, accounts, academic]) => {
      if (!controller.signal.aborted) {
        setData({ schools: directory.schools, users: accounts.users, shared: academic?.state.classes ?? [] });
        setLoaded(true);
      }
    }).catch(error => { if (!controller.signal.aborted) toast.error(error.message); });
    window.addEventListener('focus', refresh);
    return () => { controller.abort(); window.removeEventListener('focus', refresh); };
  }, [view, version, refresh]);
  return { ...data, refresh, loaded };
}
