import Link from 'next/link';
import {
  Video,
  Shield,
  Clock,
  Pill,
  ArrowRight,
  CheckCircle,
  Star,
} from 'lucide-react';
import { Button, Card } from '@/components/ui';
import { MarketingHeader, MarketingFooter } from '@/components/layouts/MarketingShell';

const features = [
  {
    icon: Video,
    title: 'Virtual Consultations',
    description: 'Connect with board-certified providers via secure HD video from the comfort of your home.',
  },
  {
    icon: Pill,
    title: 'Prescription Delivery',
    description: 'Get medications delivered to your door through our integrated pharmacy network.',
  },
  {
    icon: Shield,
    title: 'HIPAA Compliant',
    description: 'Your health data is encrypted end-to-end and stored in SOC 2 certified infrastructure.',
  },
  {
    icon: Clock,
    title: '24/7 Availability',
    description: 'Access care when you need it with same-day appointments and async messaging.',
  },
];

const testimonials = [
  {
    quote: 'CareConnect made getting my prescription so easy. I had a consultation within an hour.',
    author: 'Sarah M.',
    rating: 5,
  },
  {
    quote: 'As a busy professional, telehealth has been a game-changer. The platform is intuitive and secure.',
    author: 'James T.',
    rating: 5,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <MarketingHeader />

      <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-white to-accent-50">
        <div className="page-container py-20 lg:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center rounded-full bg-primary-100 px-4 py-1.5 text-sm font-medium text-primary-800">
              HIPAA-Compliant Telehealth
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Healthcare that fits{' '}
              <span className="text-primary-600">your life</span>
            </h1>
            <p className="mt-6 text-lg text-slate-600">
              Connect with licensed providers, complete your medical intake online, and receive
              prescriptions delivered to your door — all from one secure platform.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/patient/register">
                <Button size="lg">
                  Start Your Visit
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/pricing">
                <Button variant="outline" size="lg">
                  View Pricing
                </Button>
              </Link>
            </div>
            <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-slate-500">
              {['No insurance required', 'Same-day appointments', 'Free shipping'].map((item) => (
                <span key={item} className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-primary-600" />
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="page-container py-20">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-slate-900">Everything you need for virtual care</h2>
          <p className="mt-4 text-lg text-slate-600">
            A complete telehealth experience from intake to prescription delivery.
          </p>
        </div>
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <Card key={feature.title} className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100">
                <feature.icon className="h-6 w-6 text-primary-600" />
              </div>
              <h3 className="font-semibold text-slate-900">{feature.title}</h3>
              <p className="mt-2 text-sm text-slate-500">{feature.description}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="bg-slate-900 py-20">
        <div className="page-container">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <h2 className="text-3xl font-bold text-white">How it works</h2>
              <ol className="mt-8 space-y-6">
                {[
                  'Create your account and complete a brief medical intake',
                  'Meet with a licensed provider via secure video',
                  'Receive your prescription shipped directly to you',
                ].map((step, i) => (
                  <li key={step} className="flex gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-600 text-sm font-bold text-white">
                      {i + 1}
                    </span>
                    <p className="text-slate-300">{step}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="space-y-4">
              {testimonials.map((t) => (
                <Card key={t.author} className="bg-slate-800 border-slate-700">
                  <div className="flex gap-1">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="mt-3 text-slate-200">&ldquo;{t.quote}&rdquo;</p>
                  <p className="mt-2 text-sm text-slate-400">— {t.author}</p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="page-container py-20">
        <Card className="bg-gradient-to-r from-primary-600 to-accent-600 border-0 text-center text-white" padding="lg">
          <h2 className="text-3xl font-bold">Ready to take control of your health?</h2>
          <p className="mt-4 text-primary-100">
            Join thousands of patients who trust CareConnect for convenient, quality care.
          </p>
          <Link href="/patient/register" className="mt-8 inline-block">
            <Button size="lg" variant="secondary" className="bg-white text-primary-700 hover:bg-slate-100">
              Get Started Free
              <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </Card>
      </section>

      <MarketingFooter />
    </div>
  );
}
