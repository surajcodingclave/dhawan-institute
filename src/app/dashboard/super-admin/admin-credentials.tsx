'use client';

import { useState } from 'react';
import { Check, Copy, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export type Credentials = { email: string; password: string };

export function AdminCredentials({ credentials, close }: { credentials: Credentials; close: () => void }) {
  const [visible, setVisible] = useState(true);
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText('Email: ' + credentials.email + '\nPassword: ' + credentials.password);
      setCopied(true);
    } catch {
      toast.error('Clipboard unavailable. Select and copy the details manually.');
    }
  }

  return (
    <Dialog open onOpenChange={open => { if (!open) close(); }}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Admin account created</DialogTitle>
          <DialogDescription>Share these credentials securely with the assigned admin.</DialogDescription>
        </DialogHeader>
        <dl className="space-y-4 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 text-sm">
          <div>
            <dt className="text-slate-600">Login email</dt>
            <dd className="select-all break-all font-semibold">{credentials.email}</dd>
          </div>
          <div>
            <dt className="flex items-center justify-between text-slate-600">
              Password
              <button type="button" className="flex items-center gap-1 py-2 font-medium text-indigo-700" onClick={() => setVisible(v => !v)}>
                {visible ? <><EyeOff size={16}/>Hide</> : <><Eye size={16}/>Show</>}
              </button>
            </dt>
            <dd className="select-all whitespace-pre-wrap break-all font-mono">{visible ? credentials.password : '••••••••'}</dd>
          </div>
        </dl>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button className="flex-1 bg-indigo-600 hover:bg-indigo-700" onClick={copy}>
            {copied ? <><Check/>Copied</> : <><Copy/>Copy credentials</>}
          </Button>
          <Button variant="outline" onClick={close}>Done</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
