'use client';

import Link from 'next/link';
import { Phone, Mail, MapPin, Clock, Globe } from 'lucide-react';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { useWebsiteStore } from '@/lib/stores/website-store';
import { APP_NAME, COMPANY_NAME, COMPANY_URL } from '@/lib/constants';

const QUICK_LINKS = [
  { label: 'About Us', href: '/about' },
  { label: 'Academics', href: '/academics' },
  { label: 'Admissions', href: '/admissions' },
  { label: 'Facilities', href: '/facilities' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Contact', href: '/contact' },
];

const USEFUL_LINKS = [
  { label: 'Fee Payment', href: '/login' },
  { label: 'Online Portal', href: '/login' },
  { label: 'Exam Results', href: '/login' },
  { label: 'Coaching Calendar', href: '/academics' },
  { label: 'Transport Routes', href: '/facilities' },
  { label: 'Career Opportunities', href: '/contact' },
];

export function WebsiteFooter() {
  const { schoolName, address, phone, email } = useSettingsStore();
  const { establishedYear, heroDescription } = useWebsiteStore((s) => s.content);
  const initials = schoolName
    .split(' ')
    .filter(Boolean)
    .slice(0, 3)
    .map((w) => w[0])
    .join('');

  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* School Info */}
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-sm font-bold text-white">
                {initials || 'DPA'}
              </div>
              <div>
                <p className="font-bold text-white">{schoolName}</p>
                <p className="text-xs text-slate-500">IIT-JEE Coaching Centre</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-400 leading-relaxed">
              {heroDescription || `A premier CBSE-affiliated school committed to nurturing young minds and building future leaders since ${establishedYear}.`}
            </p>
            <div className="mt-4 flex items-center gap-3">
              <a
                href="#"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-slate-400 hover:bg-blue-700 hover:text-white transition-colors"
              >
                f
              </a>
              <a
                href="#"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-slate-400 hover:bg-blue-500 hover:text-white transition-colors"
              >
                X
              </a>
              <a
                href="#"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-slate-400 hover:bg-pink-600 hover:text-white transition-colors"
              >
                in
              </a>
              <a
                href="#"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-slate-400 hover:bg-red-600 hover:text-white transition-colors"
              >
                <Globe className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-sm">
              {QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Useful Links */}
          <div>
            <h4 className="font-semibold text-white mb-4">Useful Links</h4>
            <ul className="space-y-2.5 text-sm">
              {USEFUL_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-semibold text-white mb-4">Contact Info</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2 text-slate-400">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                {address}
              </li>
              <li className="flex items-center gap-2 text-slate-400">
                <Phone className="h-4 w-4 shrink-0 text-slate-500" />
                {phone}
              </li>
              <li className="flex items-center gap-2 text-slate-400">
                <Mail className="h-4 w-4 shrink-0 text-slate-500" />
                {email}
              </li>
              <li className="flex items-center gap-2 text-slate-400">
                <Clock className="h-4 w-4 shrink-0 text-slate-500" />
                Mon - Sat: 7:30 AM - 2:30 PM
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-slate-800">
        <div className="mx-auto max-w-7xl flex flex-col items-center justify-between gap-2 px-4 py-5 sm:flex-row sm:px-6">
          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} {schoolName}. All
            rights reserved.
          </p>
          <p className="text-xs text-slate-500">
            Powered by{' '}
            <span className="font-semibold text-blue-400">{APP_NAME}</span>
            {' '}&mdash;{' '}
            <a
              href={COMPANY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-white transition-colors"
            >
              {COMPANY_NAME}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
