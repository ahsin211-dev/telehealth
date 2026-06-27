'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui';

export function MarketingHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <Heart className="h-7 w-7 text-primary-600" />
          <span className="text-xl font-bold text-slate-900">CareConnect</span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          <Link href="/#features" className="text-sm font-medium text-slate-600 hover:text-primary-600">
            Features
          </Link>
          <Link href="/pricing" className="text-sm font-medium text-slate-600 hover:text-primary-600">
            Pricing
          </Link>
          <Link href="/patient/login" className="text-sm font-medium text-slate-600 hover:text-primary-600">
            Patient Login
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/patient/register">
            <Button size="sm">Get Started</Button>
          </Link>
        </div>
      </div>
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <Heart className="h-6 w-6 text-primary-600" />
              <span className="font-bold text-slate-900">CareConnect</span>
            </div>
            <p className="mt-3 text-sm text-slate-500">
              HIPAA-compliant telehealth platform connecting patients with licensed providers.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900">Patients</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li><Link href="/patient/register" className="hover:text-primary-600">Sign Up</Link></li>
              <li><Link href="/patient/login" className="hover:text-primary-600">Login</Link></li>
              <li><Link href="/pricing" className="hover:text-primary-600">Pricing</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900">Providers</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li><Link href="/provider/login" className="hover:text-primary-600">Provider Login</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900">Legal</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li><a href="#" className="hover:text-primary-600">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-primary-600">Terms of Service</a></li>
              <li><a href="#" className="hover:text-primary-600">HIPAA Notice</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-slate-100 pt-8 text-center text-sm text-slate-400">
          &copy; {new Date().getFullYear()} CareConnect Health. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
