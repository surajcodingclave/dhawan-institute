'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { PORTAL_ACCOUNTS, APP_NAME, COMPANY_NAME } from '@/lib/constants';
import {
  Shield,
  Crown,
  GraduationCap,
  Calculator,
  BookOpen,
  Users,
  Library,
  Eye,
  EyeOff,
  LogIn,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

const ROLE_ICONS: Record<string, React.ElementType> = {
  'super-admin': Shield,
  admin: Crown,
  teacher: GraduationCap,
  accountant: Calculator,
  student: BookOpen,
  parent: Users,
  librarian: Library,
};

const ROLE_GRADIENT: Record<string, string> = {
  'super-admin': 'from-purple-500/20 to-purple-700/10 hover:from-purple-500/30 hover:to-purple-700/20 border-purple-500/30',
  admin: 'from-blue-500/20 to-blue-700/10 hover:from-blue-500/30 hover:to-blue-700/20 border-blue-500/30',
  teacher: 'from-emerald-500/20 to-emerald-700/10 hover:from-emerald-500/30 hover:to-emerald-700/20 border-emerald-500/30',
  accountant: 'from-amber-500/20 to-amber-700/10 hover:from-amber-500/30 hover:to-amber-700/20 border-amber-500/30',
  student: 'from-cyan-500/20 to-cyan-700/10 hover:from-cyan-500/30 hover:to-cyan-700/20 border-cyan-500/30',
  parent: 'from-rose-500/20 to-rose-700/10 hover:from-rose-500/30 hover:to-rose-700/20 border-rose-500/30',
  librarian: 'from-teal-500/20 to-teal-700/10 hover:from-teal-500/30 hover:to-teal-700/20 border-teal-500/30',
};

const ROLE_ICON_COLOR: Record<string, string> = {
  'super-admin': 'text-purple-400',
  admin: 'text-blue-400',
  teacher: 'text-emerald-400',
  accountant: 'text-amber-400',
  student: 'text-cyan-400',
  parent: 'text-rose-400',
  librarian: 'text-teal-400',
};

const ROLE_RING: Record<string, string> = {
  'super-admin': 'ring-purple-500/50',
  admin: 'ring-blue-500/50',
  teacher: 'ring-emerald-500/50',
  accountant: 'ring-amber-500/50',
  student: 'ring-cyan-500/50',
  parent: 'ring-rose-500/50',
  librarian: 'ring-teal-500/50',
};

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleRoleClick(role: string, roleEmail: string, rolePassword: string) {
    setEmail(roleEmail);
    setPassword(rolePassword);
    setSelectedRole(role);
    if (role === 'super-admin' && process.env.NODE_ENV === 'development') {
      try {
        const response = await fetch('/api/auth/development-credentials', {
          method: 'POST',
          cache: 'no-store',
        });
        if (!response.ok) throw new Error('Could not load development credentials');
        const credentials = await response.json();
        setEmail(credentials.email || roleEmail);
        setPassword(credentials.password || '');
        toast.success('Development credentials filled');
      } catch {
        toast.error('Could not fill development credentials. Enter your password.');
      }
      return;
    }
    toast.success(`Email filled for ${role.replace('-', ' ')}`, {
      description: 'Enter your password to continue.',
    });
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.user) throw new Error(payload?.error || 'Invalid credentials');
      const user = payload.user;
      login(user);
      toast.success('Login successful!', { description: `Welcome back, ${user.name || user.email}.` });
      await new Promise((r) => setTimeout(r, 400));
      const requested = new URLSearchParams(window.location.search).get('next');
      const destination = requested?.startsWith(`/dashboard/${user.role}/`) ? requested : `/dashboard/${user.role}`;
      window.location.assign(destination);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Invalid credentials');
      setIsLoading(false);
      return;
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-slate-900 to-slate-950 flex flex-col">
      {/* Decorative elements */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="absolute top-1/2 -left-20 h-60 w-60 rounded-full bg-purple-500/10 blur-3xl" />
        <div className="absolute -bottom-20 right-1/3 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4 sm:px-10">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 font-bold text-white text-lg shadow-lg shadow-blue-500/25">
            E
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">{APP_NAME}</h1>
            <p className="text-[10px] uppercase tracking-widest text-slate-400">
                  Dhawan Institute
            </p>
          </div>
        </div>
        <Badge variant="outline" className="border-blue-500/30 text-blue-300 text-xs">
          Multi-role Portal
        </Badge>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-8 lg:flex-row lg:gap-12 lg:px-16">
        {/* Left Side - Login Form */}
        <div className="w-full max-w-md mb-10 lg:mb-0">
          <div className="mb-8 text-center lg:text-left">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              Welcome Back
            </h2>
            <p className="mt-2 text-slate-400">
                  Sign in to access the IIT-JEE coaching portal
            </p>
          </div>

          <Card className="border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl">
            <CardContent className="p-6 sm:p-8">
              <form onSubmit={handleLogin} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium text-slate-300">
                    Email Address
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                    className="h-11 border-white/10 bg-white/5 text-white placeholder:text-slate-500 focus:border-blue-500 focus:ring-blue-500/20"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium text-slate-300">
                    Password
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                      className="h-11 border-white/10 bg-white/5 pr-11 text-white placeholder:text-slate-500 focus:border-blue-500 focus:ring-blue-500/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="h-11 w-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold shadow-lg shadow-blue-500/25 hover:from-blue-500 hover:to-cyan-400 transition-all duration-300 disabled:opacity-50"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Signing in...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <LogIn className="h-4 w-4" />
                      Sign In
                    </span>
                  )}
                </Button>
              </form>

              <div className="mt-6 rounded-lg border border-blue-500/20 bg-blue-500/5 p-3">
                <p className="text-center text-xs text-blue-300/80">
                  Select a role card to fill your email, or sign in with an account created in User Management.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Side - Role Cards */}
        <div className="w-full max-w-lg lg:max-w-xl">
          <div className="mb-6 text-center lg:text-left">
            <h3 className="text-xl font-semibold text-white">
              Quick role access
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Click a role to fill the account email
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {PORTAL_ACCOUNTS.map((cred) => {
              const Icon = ROLE_ICONS[cred.role] || Users;
              const isSelected = selectedRole === cred.role;
              return (
                <button
                  key={cred.role}
                  onClick={() => handleRoleClick(cred.role, cred.email, cred.password)}
                  className={`group relative overflow-hidden rounded-xl border bg-gradient-to-br p-4 text-left transition-all duration-300 ${ROLE_GRADIENT[cred.role]} ${
                    isSelected
                      ? `ring-2 ${ROLE_RING[cred.role]} scale-[1.02] shadow-lg`
                      : 'hover:scale-[1.02] hover:shadow-lg'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 backdrop-blur-sm ${ROLE_ICON_COLOR[cred.role]}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-white text-sm">{cred.label}</p>
                      <p className="mt-0.5 truncate text-xs text-slate-400">{cred.email}</p>
                      <p className="mt-1 text-[10px] text-slate-500 group-hover:text-slate-300 transition-colors">
                        Click to auto-fill
                      </p>
                    </div>
                  </div>
                  {isSelected && (
                    <div className="absolute right-2 top-2">
                      <div className="h-2 w-2 rounded-full bg-green-400 shadow-sm shadow-green-400/50" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-4 text-center">
        <p className="text-xs text-slate-500">
          Powered by{' '}
          <span className="font-semibold text-slate-400">{APP_NAME}</span>
          {' '}&mdash;{' '}
          <span className="text-slate-400">{COMPANY_NAME}</span>
        </p>
      </footer>
    </div>
  );
}
