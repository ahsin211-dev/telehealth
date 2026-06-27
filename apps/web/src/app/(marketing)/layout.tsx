import { Navbar } from '@/components/layout/Navbar';

const marketingLinks = [
  { href: '/', label: 'Home' },
  { href: '/pricing', label: 'Pricing' },
];

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar links={marketingLinks} />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-surface-200 bg-white py-12">
        <div className="page-container">
          <div className="grid gap-8 md:grid-cols-4">
            <div>
              <p className="font-semibold text-brand-700">TeleHealth Connect</p>
              <p className="mt-2 text-sm text-surface-500">
                Modern telehealth for patients and care teams.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-surface-900">Product</p>
              <ul className="mt-3 space-y-2 text-sm text-surface-600">
                <li><a href="/pricing" className="hover:text-brand-600">Pricing</a></li>
                <li><a href="/register" className="hover:text-brand-600">Get started</a></li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold text-surface-900">Legal</p>
              <ul className="mt-3 space-y-2 text-sm text-surface-600">
                <li><a href="#" className="hover:text-brand-600">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-brand-600">Terms of Service</a></li>
                <li><a href="#" className="hover:text-brand-600">HIPAA Notice</a></li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold text-surface-900">Support</p>
              <ul className="mt-3 space-y-2 text-sm text-surface-600">
                <li><a href="mailto:support@telehealthconnect.com" className="hover:text-brand-600">Contact us</a></li>
              </ul>
            </div>
          </div>
          <p className="mt-8 border-t border-surface-100 pt-8 text-center text-sm text-surface-400">
            © {new Date().getFullYear()} TeleHealth Connect. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
