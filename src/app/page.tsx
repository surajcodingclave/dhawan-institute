'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { useWebsiteStore } from '@/lib/stores/website-store';
import {
  Menu,
  X,
  Phone,
  Mail,
  MapPin,
  ChevronRight,
  GraduationCap,
  FlaskConical,
  BookOpen,
  Trophy,
  Monitor,
  Theater,
  Star,
  Clock,
  ArrowRight,
  Globe,
  Quote,
} from 'lucide-react';

const NAV_LINKS = [
  { label: 'Home', href: '#' },
  { label: 'About', href: '#about' },
  { label: 'Academics', href: '#academics' },
  { label: 'Facilities', href: '#facilities' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Faculty', href: '#faculty' },
  { label: 'Contact', href: '#contact' },
];

const FACILITY_ICONS = {
  Monitor,
  FlaskConical,
  BookOpen,
  Trophy,
  GraduationCap,
  Theater,
} as const;

export default function HomePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const settings = useSettingsStore();
  const content = useWebsiteStore((s) => s.content);
  const STATS = content.stats;
  const FACILITIES = content.facilities;
  const NEWS = content.news;
  const TESTIMONIALS = content.testimonials;
  const initials = settings.schoolName.split(' ').filter(Boolean).slice(0, 3).map((w) => w[0]).join('');

  return (
    <div className="min-h-screen bg-white">
      {/* Top Bar */}
      <div className="bg-blue-950 text-blue-100 text-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Phone className="h-3 w-3" /> {settings.phone}
            </span>
            <span className="hidden items-center gap-1 sm:flex">
              <Mail className="h-3 w-3" /> {settings.email}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline">{settings.affiliationNo}</span>
            <span className="text-blue-300">|</span>
            <span>Session {settings.academicYear}</span>
          </div>
        </div>
      </div>

      {/* Sticky Header */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur-md shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-3 transition-opacity hover:opacity-80">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 to-blue-900 text-lg font-bold text-white shadow">
              {initials || 'DPA'}
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 leading-tight">{settings.schoolName}</h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider">{content.heroSubtitle}</p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-blue-50 hover:text-blue-700"
              >
                {link.label}
              </a>
            ))}
            <Link
              href="/login"
              className="ml-3 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-700/25 transition-all hover:bg-blue-600 hover:shadow-lg"
            >
              Login / Portal
              <ChevronRight className="h-4 w-4" />
            </Link>
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-4 lg:hidden">
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                >
                  {link.label}
                </a>
              ))}
              <Link
                href="/login"
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white"
              >
                Login / Portal
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-900 via-blue-800 to-slate-900">
        <div className="absolute inset-0">
          <img src="/images/campus/hero-banner.png" alt="Dhawan Institute classroom" className="h-full w-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-br from-blue-900/80 via-blue-800/70 to-slate-900/90" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Text Content */}
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-1.5 text-sm text-blue-200">
                <Star className="h-3.5 w-3.5 text-amber-400" />
                {content.heroBadge}
              </div>
              <h2 className="text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
                {content.heroTitle}{' '}
                <span className="bg-gradient-to-r from-cyan-300 to-blue-300 bg-clip-text text-transparent">
                  {content.heroHighlight}
                </span>
              </h2>
              <p className="mt-3 text-xl text-blue-100/80 sm:text-2xl">
                {content.heroSubtitle}
              </p>
              <p className="mt-6 max-w-lg text-base leading-relaxed text-blue-200/70">
                {content.heroDescription}
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href="/admissions"
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-blue-900 shadow-lg transition-all hover:bg-blue-50 hover:shadow-xl"
                >
                  Explore Admissions
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#facilities"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
                >
                  Virtual Tour
                </a>
              </div>
            </div>

            {/* Right: Image Collage with Floating Cards */}
            <div className="relative hidden lg:block">
              {/* Main Image */}
              <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-blue-900/50 border border-white/10">
                <img
                  src="/images/campus/smart-classroom.png"
                  alt="Students in Smart Classroom"
                  className="w-full h-[400px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-900/40 to-transparent" />
              </div>

              {/* Floating Card: Top Right - Students Count */}
              <div className="absolute -top-4 -right-4 rounded-xl bg-white/95 backdrop-blur-md px-4 py-3 shadow-xl border border-white/50 animate-bounce-slow">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
                    <GraduationCap className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-slate-900">{STATS[0]?.value ?? '1,500+'}</p>
                    <p className="text-xs text-slate-500">Happy Students</p>
                  </div>
                </div>
              </div>

              {/* Floating Card: Bottom Left - Rating */}
              <div className="absolute -bottom-4 -left-4 rounded-xl bg-white/95 backdrop-blur-md px-4 py-3 shadow-xl border border-white/50">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
                    <Trophy className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{STATS[3]?.value ?? '98%'} Board Results</p>
                  </div>
                </div>
              </div>

              {/* Floating Card: Middle Right - Award */}
              <div className="absolute top-1/2 -right-6 -translate-y-1/2 rounded-xl bg-white/95 backdrop-blur-md px-4 py-3 shadow-xl border border-white/50">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-700 flex items-center justify-center">
                    <BookOpen className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">CBSE</p>
                    <p className="text-xs text-slate-500">Affiliated</p>
                  </div>
                </div>
              </div>

              {/* Small Secondary Image */}
              <div className="absolute -bottom-8 right-16 w-32 h-24 rounded-xl overflow-hidden shadow-xl border-2 border-white/30">
                <img
                  src="/images/events/annual-day.png"
                  alt="Annual Day"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="relative border-t border-white/10 bg-white/5 backdrop-blur-md">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px sm:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label} className="px-6 py-6 text-center">
                <p className="text-3xl font-bold text-white sm:text-4xl">{stat.value}</p>
                <p className="mt-1 text-sm text-blue-200/70">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About / Principal's Message */}
      <section id="about" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">About Us</p>
              <h3 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
                {content.aboutTitle}
              </h3>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                {content.aboutP1}
              </p>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                {content.aboutP2}
              </p>
              <div className="mt-6 flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                  <GraduationCap className="h-7 w-7" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{content.principalName}</p>
                  <p className="text-sm text-slate-500">{content.principalTitle}</p>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-lg">
              <img src="/images/campus/school-building.png" alt="Dhawan Institute centre" className="h-full w-full object-cover" />
              </div>
              <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-xl bg-blue-700 shadow-lg flex items-center justify-center text-white">
                <div className="text-center">
                  <p className="text-2xl font-bold">25+</p>
                  <p className="text-[10px] uppercase tracking-wider">Years</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Academics */}
      <section id="academics" className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">Academics</p>
            <h3 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
              CBSE Curriculum &amp; Beyond
            </h3>
            <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600">
              Our academic program follows the CBSE curriculum enriched with co-curricular
              activities, life skills training, and value-based education from Nursery to Class XII.
            </p>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {content.academicSections.map(
              (section, i) => (
                <div
                  key={section}
                  className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-blue-200 hover:shadow-md"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-700 text-sm font-bold">
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  <h4 className="mt-4 font-semibold text-slate-900">{section}</h4>
                  <p className="mt-2 text-sm text-slate-500">
                    Comprehensive curriculum with focus on conceptual understanding, practical application, and skill development.
                  </p>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* Facilities */}
      <section id="facilities" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">Infrastructure</p>
            <h3 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
              World-Class Facilities
            </h3>
            <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600">
              Our campus is equipped with modern amenities designed to provide the best learning experience.
            </p>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FACILITIES.map((f) => {
              const Icon = FACILITY_ICONS[f.icon] ?? Monitor;
              return (
                <div
                  key={f.title}
                  className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:border-blue-200 hover:shadow-md"
                >
                  <div className="aspect-[16/10] overflow-hidden">
                    <img src={f.image} alt={f.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h4 className="text-lg font-semibold text-slate-900">{f.title}</h4>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-slate-500">{f.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Gallery placeholder */}
      <section id="gallery" className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">Gallery</p>
            <h3 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
              Campus Life
            </h3>
          </div>
          <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {content.gallery.map((img, i) => (
              <div
                key={i}
                className="aspect-square rounded-xl overflow-hidden shadow-sm group cursor-pointer"
              >
                <img src={img.src} alt={img.alt} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* News / Announcements */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">Stay Updated</p>
            <h3 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
              Latest News &amp; Announcements
            </h3>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {NEWS.map((item) => (
              <div
                key={item.title}
                className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-md"
              >
                <div className="aspect-[16/9] overflow-hidden">
                  <img src={item.image} alt={item.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {item.date}
                    </span>
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-blue-700 font-medium">
                      {item.tag}
                    </span>
                  </div>
                  <h4 className="mt-3 font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                    {item.title}
                  </h4>
                  <p className="mt-2 text-sm text-slate-500 line-clamp-2">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">Testimonials</p>
            <h3 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
              What Our Community Says
            </h3>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <Quote className="h-8 w-8 text-blue-200" />
                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  &ldquo;{t.text}&rdquo;
                </p>
                <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700 text-sm">
                    {t.name
                      .split(' ')
                      .map((w) => w[0])
                      .join('')}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA - Admissions */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-900 via-blue-800 to-slate-900 py-20">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-10 right-10 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />
          <div className="absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-4 py-1.5 text-sm text-amber-300 mb-4">
            <Star className="h-3.5 w-3.5" />
            Limited Seats Available
          </div>
          <h3 className="text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
            {content.admissionsCtaTitle}
          </h3>
          <p className="mx-auto mt-4 max-w-xl text-base text-blue-200/70">
            {content.admissionsCtaBody}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href="/admissions#apply-form"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-8 py-3.5 text-sm font-semibold text-blue-900 shadow-lg transition-all hover:bg-blue-50 hover:shadow-xl"
            >
              Apply Now
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href={`tel:${settings.phone.replace(/\s/g, '')}`}
              className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-8 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
            >
              <Phone className="h-4 w-4" />
              Call Us
            </a>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">Get in Touch</p>
            <h3 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">Contact Us</h3>
          </div>
          <div className="mt-14 grid gap-8 lg:grid-cols-3">
            <div className="flex items-start gap-4 rounded-xl border border-slate-200 p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <MapPin className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900">Address</h4>
                <p className="mt-1 text-sm text-slate-500">{settings.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-4 rounded-xl border border-slate-200 p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Phone className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900">Phone</h4>
                <p className="mt-1 text-sm text-slate-500">{settings.phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-4 rounded-xl border border-slate-200 p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Mail className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900">Email</h4>
                <p className="mt-1 text-sm text-slate-500">{settings.email}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {/* School Info */}
            <div>
              <Link href="/" className="flex items-center gap-3 transition-opacity hover:opacity-80">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-sm font-bold text-white">
                  {initials || 'DPA'}
                </div>
                <div>
                  <p className="font-bold text-white">{settings.schoolName}</p>
                  <p className="text-xs text-slate-500">IIT-JEE Coaching Centre</p>
                </div>
              </Link>
              <p className="mt-4 text-sm text-slate-400 leading-relaxed">
                {content.heroDescription}
              </p>
              <div className="mt-4 flex items-center gap-3">
                <a href="#" className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-slate-400 hover:bg-blue-700 hover:text-white transition-colors">
                  f
                </a>
                <a href="#" className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-slate-400 hover:bg-blue-500 hover:text-white transition-colors">
                  X
                </a>
                <a href="#" className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-slate-400 hover:bg-pink-600 hover:text-white transition-colors">
                  in
                </a>
                <a href="#" className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-slate-400 hover:bg-red-600 hover:text-white transition-colors">
                  <Globe className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-semibold text-white mb-4">Quick Links</h4>
              <ul className="space-y-2.5 text-sm">
                {[
                  { label: 'About Us', href: '/about' },
                  { label: 'Academics', href: '/academics' },
                  { label: 'Admissions', href: '/admissions' },
                  { label: 'Facilities', href: '/facilities' },
                  { label: 'Gallery', href: '/gallery' },
                  { label: 'Contact', href: '/contact' },
                ].map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className="text-slate-400 hover:text-white transition-colors">{link.label}</a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Useful Links */}
            <div>
              <h4 className="font-semibold text-white mb-4">Useful Links</h4>
              <ul className="space-y-2.5 text-sm">
                {[
                  { label: 'Fee Payment', href: '/login' },
                  { label: 'Online Portal', href: '/login' },
                  { label: 'Exam Results', href: '/login' },
                  { label: 'School Calendar', href: '/academics' },
                  { label: 'Transport Routes', href: '/facilities' },
                  { label: 'Career Opportunities', href: '/contact' },
                ].map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className="text-slate-400 hover:text-white transition-colors">{link.label}</a>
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
                  {settings.address}
                </li>
                <li className="flex items-center gap-2 text-slate-400">
                  <Phone className="h-4 w-4 shrink-0 text-slate-500" />
                  {settings.phone}
                </li>
                <li className="flex items-center gap-2 text-slate-400">
                  <Mail className="h-4 w-4 shrink-0 text-slate-500" />
                  {settings.email}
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
              &copy; {new Date().getFullYear()} {settings.schoolName}. All rights reserved.
            </p>
            <p className="text-xs text-slate-500">
              Powered by{' '}
              <span className="font-semibold text-blue-400">EduClave</span>
              {' '}&mdash;{' '}
              <a href="https://codingclave.com" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition-colors">
                CodingClave
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
