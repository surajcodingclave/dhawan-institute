'use client';

import { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Credentials } from './admin-credentials';

export function RevealLogin({ id }: { id: string }) {
  const [login, setLogin] = useState<Credentials | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!login) return;
    const hide = () => setLogin(null);
    const timer = window.setTimeout(hide, 30000);
    document.addEventListener('visibilitychange', hide);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [login]);

  if (login) return <div className="space-y-2 rounded-lg bg-indigo-50 p-3">
    <p className="text-xs">Password · Hides after 30 seconds</p>
    <p className="select-all whitespace-pre-wrap break-all font-mono">{login.password}</p>
    <Button variant="outline" onClick={() => setLogin(null)}><EyeOff/>Hide password</Button>
  </div>;

  return <details className="border-t pt-3">
    <summary className="cursor-pointer font-medium text-indigo-700">View login password</summary>
    <form className="mt-3 space-y-2" onSubmit={async event => {
      event.preventDefault();
      const form = event.currentTarget;
      const body = JSON.stringify({password: new FormData(form).get('password')});
      form.reset();
      setBusy(true);
      try {
        const response = await fetch('/api/users/' + encodeURIComponent(id) + '/reveal', {
          method: 'POST', headers: {'Content-Type':'application/json'}, body, cache: 'no-store',
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error);
        if (document.visibilityState === 'visible') setLogin(result);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Could not display password');
      } finally {
        setBusy(false);
      }
    }}>
      <Label htmlFor={'verify-'+id}>Confirm your administrator password</Label>
      <Input id={'verify-'+id} name="password" type="password" required autoComplete="off"/>
      <Button disabled={busy} type="submit"><Eye/>Verify and show</Button>
    </form>
  </details>;
}
