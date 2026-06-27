'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle, XCircle } from 'lucide-react';
import { Button, Card, CardTitle, CardDescription, Alert, Badge } from '@/components/ui';

const eligibilityQuestions = [
  { id: 'e1', question: 'Are you 18 years of age or older?', required: true },
  { id: 'e2', question: 'Are you currently pregnant or breastfeeding?', required: true },
  { id: 'e3', question: 'Do you reside in a state where telehealth is permitted for your condition?', required: true },
  { id: 'e4', question: 'Have you experienced chest pain or shortness of breath in the past 30 days?', required: true },
];

export default function EligibilityPage() {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, boolean | null>>({});
  const [result, setResult] = useState<'eligible' | 'ineligible' | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  function evaluateEligibility() {
    setIsLoading(true);
    setTimeout(() => {
      const values = Object.values(answers);
      const allAnswered = values.every((v) => v !== null && v !== undefined);
      if (!allAnswered) {
        setIsLoading(false);
        return;
      }
      const eligible = answers.e1 === true && answers.e2 === false && answers.e3 === true && answers.e4 === false;
      setResult(eligible ? 'eligible' : 'ineligible');
      setIsLoading(false);
    }, 600);
  }

  if (result) {
    return (
      <div className="page-container max-w-lg">
        <Card padding="lg" className="text-center">
          {result === 'eligible' ? (
            <>
              <CheckCircle className="mx-auto h-16 w-16 text-emerald-500" />
              <CardTitle className="mt-4">You&apos;re Eligible!</CardTitle>
              <CardDescription>
                Based on your responses, you qualify for telehealth services through CareConnect.
              </CardDescription>
              <Badge variant="success" className="mt-4">Eligible</Badge>
              <Button className="mt-6 w-full" onClick={() => router.push('/patient/consent')}>
                Continue to Consent Forms
              </Button>
            </>
          ) : (
            <>
              <XCircle className="mx-auto h-16 w-16 text-red-500" />
              <CardTitle className="mt-4">Not Eligible at This Time</CardTitle>
              <CardDescription>
                Based on your responses, we recommend seeking in-person care. Our support team can help find alternatives.
              </CardDescription>
              <Badge variant="danger" className="mt-4">Ineligible</Badge>
              <Button variant="outline" className="mt-6 w-full" onClick={() => router.push('/patient/messages')}>
                Contact Support
              </Button>
            </>
          )}
        </Card>
      </div>
    );
  }

  return (
    <div className="page-container max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Eligibility Screening</h1>
        <p className="mt-1 text-slate-500">Answer a few questions to confirm you qualify for care</p>
      </div>

      <Card padding="lg">
        <Alert variant="warning" title="Important">
          Please answer honestly. Inaccurate information may affect your care and safety.
        </Alert>

        <div className="mt-6 space-y-6">
          {eligibilityQuestions.map((q) => (
            <div key={q.id} className="rounded-lg border border-slate-200 p-4">
              <p className="font-medium text-slate-900">{q.question}</p>
              <div className="mt-3 flex gap-3">
                <Button
                  size="sm"
                  variant={answers[q.id] === true ? 'primary' : 'outline'}
                  onClick={() => setAnswers({ ...answers, [q.id]: true })}
                >
                  Yes
                </Button>
                <Button
                  size="sm"
                  variant={answers[q.id] === false ? 'primary' : 'outline'}
                  onClick={() => setAnswers({ ...answers, [q.id]: false })}
                >
                  No
                </Button>
              </div>
            </div>
          ))}
        </div>

        <Button
          className="mt-6 w-full"
          onClick={evaluateEligibility}
          isLoading={isLoading}
          disabled={Object.keys(answers).length < eligibilityQuestions.length}
        >
          Check Eligibility
        </Button>
      </Card>
    </div>
  );
}
