import Link from 'next/link';
import { Check } from 'lucide-react';
import { Button, Card, Badge } from '@/components/ui';
import { MarketingHeader, MarketingFooter } from '@/components/layouts/MarketingShell';
import { formatCurrency } from '@/lib/utils';

const plans = [
  {
    name: 'Essential',
    price: 49,
    period: 'month',
    description: 'Perfect for occasional care needs',
    features: [
      '1 virtual consultation per month',
      'Secure messaging with providers',
      'Medical intake & eligibility screening',
      'Standard prescription delivery',
    ],
    cta: 'Start Essential',
    popular: false,
  },
  {
    name: 'Complete Care',
    price: 99,
    period: 'month',
    description: 'Our most popular plan for ongoing health management',
    features: [
      'Unlimited async consultations',
      '2 video visits per month',
      'Priority provider matching',
      'Free expedited shipping',
      'Lab order coordination',
      '24/7 care team support',
    ],
    cta: 'Start Complete Care',
    popular: true,
  },
  {
    name: 'Family',
    price: 179,
    period: 'month',
    description: 'Comprehensive care for up to 4 family members',
    features: [
      'Everything in Complete Care',
      'Up to 4 covered members',
      'Pediatric consultations',
      'Shared family health dashboard',
      'Dedicated care coordinator',
    ],
    cta: 'Start Family Plan',
    popular: false,
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen">
      <MarketingHeader />

      <section className="page-container py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-4xl font-bold text-slate-900">Simple, transparent pricing</h1>
          <p className="mt-4 text-lg text-slate-600">
            Choose the plan that fits your healthcare needs. All plans include HIPAA-compliant
            security and access to our licensed provider network.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-3">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={plan.popular ? 'relative border-primary-500 ring-2 ring-primary-500' : ''}
              padding="lg"
            >
              {plan.popular && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">Most Popular</Badge>
              )}
              <h3 className="text-xl font-bold text-slate-900">{plan.name}</h3>
              <p className="mt-2 text-sm text-slate-500">{plan.description}</p>
              <div className="mt-6">
                <span className="text-4xl font-bold text-slate-900">{formatCurrency(plan.price)}</span>
                <span className="text-slate-500">/{plan.period}</span>
              </div>
              <ul className="mt-8 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm text-slate-600">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link href="/patient/register" className="mt-8 block">
                <Button
                  className="w-full"
                  variant={plan.popular ? 'primary' : 'outline'}
                >
                  {plan.cta}
                </Button>
              </Link>
            </Card>
          ))}
        </div>

        <p className="mt-12 text-center text-sm text-slate-500">
          All plans include a 7-day free trial. Cancel anytime. FSA/HSA eligible.
        </p>
      </section>

      <MarketingFooter />
    </div>
  );
}
