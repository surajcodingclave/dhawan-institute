'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useSettingsStore, type SchoolSettings } from '@/lib/stores/settings-store';
import { downloadJSON } from '@/lib/export';
import { Settings, MessageSquare, Mail, CreditCard, Database, Download } from 'lucide-react';

function pickSettings(state: ReturnType<typeof useSettingsStore.getState>): SchoolSettings {
  const { update: _update, reset: _reset, ...settings } = state;
  void _update;
  void _reset;
  return settings;
}

function estimateLocalStorageSize(): string {
  if (typeof window === 'undefined') return '0 B';
  let chars = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key) continue;
    chars += key.length + (localStorage.getItem(key)?.length ?? 0);
  }
  const bytes = chars * 2;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function collectEduclaveStorage(): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  if (typeof window === 'undefined') return data;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key?.startsWith('educlave-')) continue;
    const raw = localStorage.getItem(key);
    if (raw == null) continue;
    try {
      data[key] = JSON.parse(raw) as unknown;
    } catch {
      data[key] = raw;
    }
  }
  return data;
}

export default function SettingsPage() {
  const store = useSettingsStore();
  const update = useSettingsStore((s) => s.update);

  const [schoolName, setSchoolName] = useState(store.schoolName);
  const [address, setAddress] = useState(store.address);
  const [phone, setPhone] = useState(store.phone);
  const [email, setEmail] = useState(store.email);
  const [academicYear, setAcademicYear] = useState(store.academicYear);
  const [board, setBoard] = useState(store.board);
  const [affiliationNo, setAffiliationNo] = useState(store.affiliationNo);

  const [smsProvider, setSmsProvider] = useState(store.smsProvider);
  const [smsApiKey, setSmsApiKey] = useState(store.smsApiKey);
  const [smsSenderId, setSmsSenderId] = useState(store.smsSenderId);
  const [smsBalance, setSmsBalance] = useState(store.smsBalance);

  const [smtpHost, setSmtpHost] = useState(store.smtpHost);
  const [smtpPort, setSmtpPort] = useState(store.smtpPort);
  const [smtpUsername, setSmtpUsername] = useState(store.smtpUsername);
  const [smtpPassword, setSmtpPassword] = useState(store.smtpPassword);

  const [paymentProvider, setPaymentProvider] = useState(store.paymentProvider);
  const [razorpayKeyId, setRazorpayKeyId] = useState(store.razorpayKeyId);
  const [razorpayKeySecret, setRazorpayKeySecret] = useState(store.razorpayKeySecret);
  const [webhookUrl, setWebhookUrl] = useState(store.webhookUrl);

  useEffect(() => {
    const apply = () => {
      const s = useSettingsStore.getState();
      setSchoolName(s.schoolName);
      setAddress(s.address);
      setPhone(s.phone);
      setEmail(s.email);
      setAcademicYear(s.academicYear);
      setBoard(s.board);
      setAffiliationNo(s.affiliationNo);
      setSmsProvider(s.smsProvider);
      setSmsApiKey(s.smsApiKey);
      setSmsSenderId(s.smsSenderId);
      setSmsBalance(s.smsBalance);
      setSmtpHost(s.smtpHost);
      setSmtpPort(s.smtpPort);
      setSmtpUsername(s.smtpUsername);
      setSmtpPassword(s.smtpPassword);
      setPaymentProvider(s.paymentProvider);
      setRazorpayKeyId(s.razorpayKeyId);
      setRazorpayKeySecret(s.razorpayKeySecret);
      setWebhookUrl(s.webhookUrl);
    };
    apply();
    return useSettingsStore.persist.onFinishHydration(apply);
  }, []);

  function backupNow() {
    const lastBackup = new Date().toLocaleString();
    const lastBackupSize = estimateLocalStorageSize();
    update({ lastBackup, lastBackupSize });
    toast.success(`Backup created (${lastBackupSize})`);
  }

  function downloadBackup() {
    const settings = pickSettings(useSettingsStore.getState());
    downloadJSON('educlave-backup.json', {
      settings,
      ...collectEduclaveStorage(),
    });
    toast.success('Backup downloaded');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">System Settings</h1>
        <p className="text-muted-foreground">Configure system-wide settings and integrations</p>
      </div>

      <Tabs defaultValue={0}>
        <TabsList>
          <TabsTrigger value={0}>General</TabsTrigger>
          <TabsTrigger value={1}>SMS</TabsTrigger>
          <TabsTrigger value={2}>Email</TabsTrigger>
          <TabsTrigger value={3}>Payment</TabsTrigger>
          <TabsTrigger value={4}>Backup</TabsTrigger>
        </TabsList>

        <TabsContent value={0}>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Settings className="h-5 w-5" />
                General Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>School Name</Label>
                  <Input value={schoolName} onChange={(e) => setSchoolName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Address</Label>
                  <Input value={address} onChange={(e) => setAddress(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Academic Year</Label>
                  <Input value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Board Affiliation</Label>
                  <Input value={board} onChange={(e) => setBoard(e.target.value)} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Affiliation No</Label>
                  <Input value={affiliationNo} onChange={(e) => setAffiliationNo(e.target.value)} />
                </div>
              </div>
              <Button
                onClick={() => {
                  update({ schoolName, address, phone, email, academicYear, board, affiliationNo });
                  toast.success('General settings saved');
                }}
              >
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value={1}>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                SMS Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>SMS Provider</Label>
                  <Input value={smsProvider} onChange={(e) => setSmsProvider(e.target.value)} readOnly />
                </div>
                <div className="space-y-2">
                  <Label>API Key</Label>
                  <Input type="password" value={smsApiKey} onChange={(e) => setSmsApiKey(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Sender ID</Label>
                  <Input value={smsSenderId} onChange={(e) => setSmsSenderId(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>SMS Balance</Label>
                  <Input value={smsBalance} onChange={(e) => setSmsBalance(e.target.value)} readOnly className="font-semibold" />
                </div>
              </div>
              <Button
                onClick={() => {
                  update({ smsProvider, smsApiKey, smsSenderId, smsBalance });
                  toast.success('SMS settings saved');
                }}
              >
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value={2}>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Email Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>SMTP Host</Label>
                  <Input value={smtpHost} onChange={(e) => setSmtpHost(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>SMTP Port</Label>
                  <Input value={smtpPort} onChange={(e) => setSmtpPort(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>SMTP Username</Label>
                  <Input value={smtpUsername} onChange={(e) => setSmtpUsername(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>SMTP Password</Label>
                  <Input type="password" value={smtpPassword} onChange={(e) => setSmtpPassword(e.target.value)} />
                </div>
              </div>
              <Button
                onClick={() => {
                  update({ smtpHost, smtpPort, smtpUsername, smtpPassword });
                  toast.success('Email settings saved');
                }}
              >
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value={3}>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payment Gateway
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Payment Provider</Label>
                  <Input value={paymentProvider} onChange={(e) => setPaymentProvider(e.target.value)} readOnly />
                </div>
                <div className="space-y-2">
                  <Label>Razorpay Key ID</Label>
                  <Input type="password" value={razorpayKeyId} onChange={(e) => setRazorpayKeyId(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Razorpay Key Secret</Label>
                  <Input type="password" value={razorpayKeySecret} onChange={(e) => setRazorpayKeySecret(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Webhook URL</Label>
                  <Input value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} readOnly />
                </div>
              </div>
              <Button
                onClick={() => {
                  update({ paymentProvider, razorpayKeyId, razorpayKeySecret, webhookUrl });
                  toast.success('Payment settings saved');
                }}
              >
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value={4}>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Database className="h-5 w-5" />
                Backup & Restore
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Last Backup</Label>
                  <Input value={store.lastBackup} readOnly placeholder="Not yet backed up" />
                </div>
                <div className="space-y-2">
                  <Label>Backup Size</Label>
                  <Input value={store.lastBackupSize} readOnly placeholder="—" />
                </div>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="text-sm font-medium">Auto Backup</p>
                  <p className="text-xs text-muted-foreground">Automatically backup database every night at 11:30 PM</p>
                </div>
                <Switch checked={store.autoBackup} onCheckedChange={(checked) => update({ autoBackup: checked })} />
              </div>
              <div className="flex gap-3">
                <Button onClick={backupNow}>
                  <Database className="h-4 w-4 mr-2" />
                  Backup Now
                </Button>
                <Button variant="outline" onClick={downloadBackup}>
                  <Download className="h-4 w-4 mr-2" />
                  Download Backup
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
