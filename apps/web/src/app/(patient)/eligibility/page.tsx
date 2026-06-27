'use client';

import { useState } from 'react';
import { submitEligibilitySchema } from '@telehealth/shared';
import { api, ApiError } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { asArray } from '@/lib/utils';

interface EligibilityQuestion {
  id: string;
  text: string;
  type: 'boolean' | 'text';
}

const DEFAULT_QUESTIONS: EligibilityQuestion[] = [
  { id: 'elig-1', text: 'Are you 18 years of age or older?', type: 'boolean' },
  { id: 'elig-2', text: 'Are you currently pregnant or breastfeeding?', type: 'boolean' },
  { id: 'elig-3', text: 'Do you have any conditions that would prevent telehealth treatment?', type: 'boolean' },
  { id: 'elig-4', text: 'What state are you currently located in?', type: 'text' },
];

export default function EligibilityPage() {
  const [answers, setAnswers] = useState<Record<string, string | boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<'eligible' | 'ineligible' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (questionnaireId: string, questions: EligibilityQuestion[]) => {
    setError(null);
    const answerList = questions.map((q) => ({
      questionId: q.id,
      answer: answers[q.id] ?? '',
    }));

    const parsed = submitEligibilitySchema.safeParse({ questionnaireId, answers: answerList });
    if (!parsed.success) {
      setError('Please answer all questions.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api.submitEligibility(parsed.data);
      setResult((response.eligible as boolean) ? 'eligible' : 'ineligible');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to check eligibility.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (result) {
    return (
      <Alert
        variant={result === 'eligible' ? 'success' : 'warning'}
        title={result === 'eligible' ? 'You are eligible!' : 'Additional review needed'}
      >
        {result === 'eligible'
          ? 'You meet the eligibility criteria. Proceed to sign consent forms to continue.'
          : 'A care coordinator will review your responses and contact you within 24 hours.'}
      </Alert>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Eligibility screening</h1>
        <p className="mt-1 text-surface-500">Answer a few questions to confirm you qualify for care.</p>
      </div>

      <PageState load={() => api.getEligibilityForm()}>
        {(form) => {
          const questionnaireId = (form.id as string) || '00000000-0000-0000-0000-000000000001';
          const questions = asArray<EligibilityQuestion>(form.questions).length > 0
            ? asArray<EligibilityQuestion>(form.questions)
            : DEFAULT_QUESTIONS;

          return (
            <Card>
              <CardHeader>
                <CardTitle>Eligibility questionnaire</CardTitle>
                <CardDescription>These questions help us ensure safe, appropriate care.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {error && <Alert variant="error">{error}</Alert>}

                {questions.map((q) => (
                  <div key={q.id}>
                    <label className="mb-2 block text-sm font-medium text-surface-700">{q.text}</label>
                    {q.type === 'boolean' ? (
                      <div className="flex gap-4">
                        {['Yes', 'No'].map((opt) => (
                          <label key={opt} className="flex items-center gap-2 text-sm">
                            <input
                              type="radio"
                              name={q.id}
                              checked={answers[q.id] === (opt === 'Yes')}
                              onChange={() => setAnswers((a) => ({ ...a, [q.id]: opt === 'Yes' }))}
                            />
                            {opt}
                          </label>
                        ))}
                      </div>
                    ) : (
                      <input
                        className="block w-full rounded-lg border border-surface-300 px-3 py-2 text-sm"
                        value={(answers[q.id] as string) || ''}
                        onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                      />
                    )}
                  </div>
                ))}

                <Button onClick={() => handleSubmit(questionnaireId, questions)} isLoading={isSubmitting}>
                  Check eligibility
                </Button>
              </CardContent>
            </Card>
          );
        }}
      </PageState>
    </div>
  );
}
