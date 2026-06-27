import Link from 'next/link';
import {
  Video,
  Shield,
  Clock,
  Pill,
  ArrowRight,
  CheckCircle,
  Stethoscope,
  FileCheck,
  Calendar,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';

const features = [
  {
    icon: Video,
    title: 'Virtual Consultations',
    description: 'Connect with licensed providers via secure video, phone, or async messaging.',
  },
  {
    icon: Shield,
    title: 'HIPAA Compliant',
    description: 'Enterprise-grade security with end-to-end encryption for all health data.',
  },
  {
    icon: Clock,
    title: 'Same-Day Care',
    description: 'Get seen quickly with on-demand appointments and provider queue management.',
  },
  {
    icon: Pill,
    title: 'Integrated Pharmacy',
    description: 'Prescriptions sent directly to partner pharmacies with delivery tracking.',
  },
];

const steps = [
  { step: 1, title: 'Create your account', description: 'Sign up in minutes with basic health information.', icon: FileCheck },
  { step: 2, title: 'Complete intake', description: 'Answer health questions and verify eligibility.', icon: Stethoscope },
  { step: 3, title: 'Meet your provider', description: 'Schedule or join a virtual consultation.', icon: Calendar },
  { step: 4, title: 'Receive care', description: 'Get prescriptions, follow-ups, and ongoing support.', icon: CheckCircle },
];

export default function LandingPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-white to-blue-50">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMxNGI4YTYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDM0djItaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-50" />
        <div className="page-container relative py-20 lg:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-brand-100 px-4 py-1.5 text-sm font-medium text-brand-700">
              <Shield className="h-4 w-4" />
              HIPAA-compliant telehealth platform
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-surface-900 sm:text-5xl lg:text-6xl">
              Healthcare that meets you{' '}
              <span className="text-brand-600">where you are</span>
            </h1>
            <p className="mt-6 text-lg text-surface-600 sm:text-xl">
              Access licensed providers, manage prescriptions, and track your care journey — all from one secure platform.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/register">
                <Button size="lg" className="w-full sm:w-auto">
                  Start your care journey
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/pricing">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  View pricing
                </Button>
              </Link>
            </div>
            <p className="mt-6 text-sm text-surface-500">
              No insurance required to get started · Cancel anytime
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="page-container">
          <div className="text-center">
            <h2 className="section-heading">Everything you need for virtual care</h2>
            <p className="section-subheading mx-auto max-w-2xl">
              A complete telehealth experience designed for patients, providers, and care teams.
            </p>
          </div>
          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="transition-shadow hover:shadow-elevated">
                  <CardContent className="pt-6">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100">
                      <Icon className="h-6 w-6 text-brand-600" />
                    </div>
                    <h3 className="font-semibold text-surface-900">{feature.title}</h3>
                    <p className="mt-2 text-sm text-surface-600">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-surface-900 py-20 text-white">
        <div className="page-container">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">How it works</h2>
            <p className="mt-4 text-lg text-surface-300">
              From sign-up to ongoing care in four simple steps
            </p>
          </div>
          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="relative text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="mb-2 text-sm font-semibold text-brand-400">Step {item.step}</div>
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm text-surface-400">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="page-container">
          <Card className="overflow-hidden bg-gradient-to-r from-brand-600 to-brand-700 border-0">
            <CardContent className="px-8 py-12 text-center text-white lg:px-16 lg:py-16">
              <h2 className="text-3xl font-bold">Ready to take control of your health?</h2>
              <p className="mx-auto mt-4 max-w-xl text-brand-100">
                Join thousands of patients receiving convenient, quality care through TeleHealth Connect.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link href="/register">
                  <Button size="lg" variant="secondary" className="bg-white text-brand-700 hover:bg-brand-50">
                    Create free account
                  </Button>
                </Link>
                <Link href="/login">
                  <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                    Sign in
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}
