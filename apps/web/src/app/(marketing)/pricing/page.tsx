import Link from 'next/link';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

const plans = [
  {
    name: 'Essential',
    price: '$29',
    period: '/month',
    description: 'Perfect for occasional care needs',
    features: [
      '1 virtual consultation per month',
      'Secure messaging with providers',
      'Digital health records',
      'Prescription management',
    ],
    cta: 'Get started',
    highlighted: false,
  },
  {
    name: 'Complete Care',
    price: '$79',
    period: '/month',
    description: 'Comprehensive ongoing care',
    features: [
      'Unlimited async messaging',
      '2 video consultations per month',
      'Priority provider queue',
      'Pharmacy delivery included',
      'Care coordination support',
    ],
    cta: 'Start free trial',
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'For organizations and care networks',
    features: [
      'Multi-provider networks',
      'Admin dashboard & analytics',
      'Custom integrations & webhooks',
      'Dedicated account manager',
      'SLA & compliance reporting',
    ],
    cta: 'Contact sales',
    highlighted: false,
  },
];

export default function PricingPage() {
  return (
    <div className="py-16">
      <div className="page-container">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="section-heading">Simple, transparent pricing</h1>
          <p className="section-subheading">
            Choose the plan that fits your care needs. All plans include HIPAA-compliant security.
          </p>
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-3">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={plan.highlighted ? 'border-brand-500 shadow-elevated ring-2 ring-brand-500/20' : ''}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{plan.name}</CardTitle>
                  {plan.highlighted && <Badge variant="brand">Most popular</Badge>}
                </div>
                <CardDescription>{plan.description}</CardDescription>
                <div className="mt-4">
                  <span className="text-4xl font-bold text-surface-900">{plan.price}</span>
                  <span className="text-surface-500">{plan.period}</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-surface-600">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Link href="/register" className="w-full">
                  <Button
                    variant={plan.highlighted ? 'primary' : 'outline'}
                    className="w-full"
                  >
                    {plan.cta}
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
