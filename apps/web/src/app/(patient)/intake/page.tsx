'use client';

import { useState } from 'react';
import { submitIntakeSchema } from '@telehealth/shared';
import { api, ApiError } from '@/lib/api';
import { PageState } from '@/components/PageState';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { asArray } from '@/lib/utils';

interface IntakeQuestion {
  id: string;
  text: string;
  type: 'text' | 'boolean' | 'select';
  options?: string[];
  required?: boolean;
}

const DEFAULT_QUESTIONS: IntakeQuestion[] = [
  { id: '00000000-0000-0000-0000-000000000001', text: 'What is your primary reason for seeking care?', type: 'text', required: true },
  { id: '00000000-0000-0000-0000-000000000002', text: 'Do you have any known allergies?', type: 'text' },
  { id: '00000000-0000-0000-0000-000000000003', text: 'Are you currently taking any medications?', type: 'boolean' },
  { id: '00000000-0000-0000-0000-000000000004', text: 'List current medications', type: 'text' },
];

export default function IntakePage() {
  const [answers, setAnswers] = useState<Record<string, string | boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (formId: string, questions: IntakeQuestion[]) => {
    setError(null);
    const answerList = questions.map((q) => ({
      questionId: q.id,
      answer: answers[q.id] ?? '',
    }));

    const result = submitIntakeSchema.safeParse({ formId, answers: answerList });
    if (!result.success) {
      setError('Please complete all required fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.submitIntake(result.data);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to submit intake.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <Alert variant="success" title="Intake submitted">
        Your health intake form has been submitted. A provider will review your information shortly.
      </Alert>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Health intake</h1>
        <p className="mt-1 text-surface-500">Tell us about your health history and current concerns.</p>
      </div>

      <PageState load={() => api.getIntakeForm()}>
        {(form) => {
          const formId = (form.id as string) || '00000000-0000-0000-0000-000000000000';
          const questions = asArray<IntakeQuestion>(form.questions).length > 0
            ? asArray<IntakeQuestion>(form.questions)
            : DEFAULT_QUESTIONS;

          return (
            <Card>
              <CardHeader>
                <CardTitle>{(form.title as string) || 'Medical intake questionnaire'}</CardTitle>
                <CardDescription>All information is kept confidential and HIPAA-protected.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {error && <Alert variant="error">{error}</Alert>}

                {questions.map((q) => (
                  <div key={q.id}>
                    <label className="mb-1.5 block text-sm font-medium text-surface-700">
                      {q.text}
                      {q.required && <span className="text-red-500"> *</span>}
                    </label>
                    {q.type === 'boolean' ? (
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2 text-sm">
                          <input type="radio" name={q.id} checked={answers[q.id] === true} onChange={() => setAnswers((a) => ({ ...a, [q.id]: true }))} />
                          Yes
                        </label>
                        <label className="flex items-center gap-2 text-sm">
                          <input type="radio" name={q.id} checked={answers[q.id] === false} onChange={() => setAnswers((a) => ({ ...a, [q.id]: false }))} />
                          No
                        </label>
                      </div>
                    ) : (
                      <textarea
                        className="block w-full rounded-lg border border-surface-300 px-3 py-2 text-sm"
                        rows={3}
                        value={(answers[q.id] as string) || ''}
                        onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                      />
                    )}
                  </div>
                ))}

                <Button onClick={() => handleSubmit(formId, questions)} isLoading={isSubmitting}>
                  Submit intake
                </Button>
              </CardContent>
            </Card>
          );
        }}
      </PageState>
    </div>
  );
}
