'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { UserRound, ShieldCheck } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function ProfileSettings() {
  const [profile, setProfile] = useState<{name:string;email:string}>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/account/profile',{cache:'no-store',signal:controller.signal}).then(async r => {
      const body=await r.json();
      if(!r.ok) throw new Error(body.error);
      setProfile(body);
    }).catch(e=>{if(!controller.signal.aborted)setError(e.message);});
    return ()=>controller.abort();
  },[]);
  return <main className="mx-auto w-full max-w-3xl space-y-6">
    <header><h1 className="text-2xl font-bold">My profile</h1><p className="mt-1 text-sm text-slate-500">Manage your Super Admin login and personal details.</p></header>
    <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b bg-indigo-50 p-5"><UserRound className="size-11 rounded-xl bg-indigo-600 p-2.5 text-white"/><div><h2 className="font-semibold">{profile?.name || 'Super Admin'}</h2><p className="text-sm text-slate-500">{profile?.email}</p></div></div>
      {!profile && <p className="p-6">{error || 'Loading profile…'}</p>}
      {profile && <form className="space-y-6 p-5 sm:p-7" onSubmit={async event=>{
        event.preventDefault();if(busy)return;
        const values=Object.fromEntries(new FormData(event.currentTarget));
        if(values.password !== values.confirm){toast.error('New passwords do not match');return;}
        setBusy(true);
        try {
          const r=await fetch('/api/account/profile',{method:'PATCH',headers:{'Content-Type':'application/json'},
            body:JSON.stringify({name:values.name,email:values.email,currentPassword:values.currentPassword,password:values.password || undefined})});
          const body=await r.json();if(!r.ok)throw new Error(body.error);
          toast.success('Profile updated. Sign in with your updated credentials.');
          window.location.assign('/account/login');
        }catch(e){toast.error(e instanceof Error?e.message:'Profile update failed');}finally{setBusy(false);}
      }}>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="space-y-2 text-sm font-medium">Full name<Input name="name" defaultValue={profile.name} required maxLength={160} autoComplete="name"/></label>
          <label className="space-y-2 text-sm font-medium">Login email<Input name="email" type="email" defaultValue={profile.email} required maxLength={254} autoComplete="email"/></label>
        </div>
        <div className="space-y-4 border-t pt-5">
          <h3 className="flex items-center gap-2 font-semibold"><ShieldCheck className="size-5 text-indigo-600"/>Login security</h3>
          <label className="block space-y-2 text-sm font-medium">Current password<Input name="currentPassword" type="password" required maxLength={256} autoComplete="current-password"/></label>
          <p className="text-xs text-slate-500">Leave the new password fields empty to keep your existing password.</p>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="space-y-2 text-sm font-medium">New password<Input name="password" type={visible?'text':'password'} minLength={12} maxLength={256} autoComplete="new-password" placeholder="At least 12 characters"/></label>
            <label className="space-y-2 text-sm font-medium">Confirm new password<Input name="confirm" type={visible?'text':'password'} minLength={12} maxLength={256} autoComplete="new-password"/></label>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={visible} onChange={e=>setVisible(e.target.checked)}/>Show new password</label>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-5"><p className="text-xs text-slate-500">Saving signs you out on all devices.</p><Button disabled={busy} className="bg-indigo-600 hover:bg-indigo-700" type="submit">{busy?'Saving…':'Save profile'}</Button></div>
      </form>}
    </section>
  </main>;
}
