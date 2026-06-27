'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Card, CardTitle, CardDescription, Alert } from '@/components/ui';

const intakeQuestions = [
  {
    id: 'q1',
    question: 'What is the primary reason for your visit today?',
    type: 'select' as const,
    options: ['Weight management', 'Hair loss', 'Skin conditions', 'Mental health', 'Other'],
  },
  {
    id: 'q2',
    question: 'Are you currently taking any prescription medications?',
    type: 'radio' as const,
    options: ['Yes', 'No'],
  },
  {
    id: 'q3',
    question: 'Please list any known allergies (medications, foods, etc.)',
    type: 'textarea' as const,
  },
  {
    id: 'q4',
    question: 'Have you been diagnosed with any of the following?',
    type: 'checkbox' as const,
    options: ['Diabetes', 'Heart disease', 'High blood pressure', 'Thyroid disorder', 'None of the above'],
  },
  {
    id: 'q5',
    question: 'What is your current height and weight?',
    type: 'text' as const,
    placeholder: 'e.g., 5\'10", 175 lbs',
  },
];

export default function IntakePage() {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const question = intakeQuestions[currentStep];
  const progress = ((currentStep + 1) / intakeQuestions.length) * 100;

  function handleNext() {
    if (currentStep < intakeQuestions.length - 1) {
      setCurrentStep((s) => s + 1);
    } else {
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        router.push('/patient/eligibility');
      }, 800);
    }
  }

  return (
    <div className="page-container max-w-2xl">
      <div className="mb-8">
        <div className="mb-2 h-2 rounded-full bg-slate-200">
          <div className="h-2 rounded-full bg-primary-600 transition-all" style={{ width: `${progress}%` }} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Medical Intake</h1>
        <p className="mt-1 text-slate-500">
          Question {currentStep + 1} of {intakeQuestions.length}
        </p>
      </div>

      <Card padding="lg">
        <CardTitle>{question.question}</CardTitle>
        <CardDescription>Your answers help our providers deliver safe, personalized care.</CardDescription>

        <div className="mt-6">
          {question.type === 'select' && (
            <select
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              value={(answers[question.id] as string) || ''}
              onChange={(e) => setAnswers({ ...answers, [question.id]: e.target.value })}
            >
              <option value="">Select an option</option>
              {question.options?.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          )}

          {question.type === 'radio' && (
            <div className="space-y-2">
              {question.options?.map((o) => (
                <label key={o} className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 cursor-pointer hover:bg-slate-50">
                  <input
                    type="radio"
                    name={question.id}
                    value={o}
                    checked={answers[question.id] === o}
                    onChange={() => setAnswers({ ...answers, [question.id]: o })}
                  />
                  {o}
                </label>
              ))}
            </div>
          )}

          {question.type === 'checkbox' && (
            <div className="space-y-2">
              {question.options?.map((o) => {
                const selected = (answers[question.id] as string[]) || [];
                return (
                  <label key={o} className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={selected.includes(o)}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? [...selected, o]
                          : selected.filter((s) => s !== o);
                        setAnswers({ ...answers, [question.id]: next });
                      }}
                    />
                    {o}
                  </label>
                );
              })}
            </div>
          )}

          {question.type === 'textarea' && (
            <textarea
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm min-h-[120px]"
              placeholder="Enter your response..."
              value={(answers[question.id] as string) || ''}
              onChange={(e) => setAnswers({ ...answers, [question.id]: e.target.value })}
            />
          )}

          {question.type === 'text' && (
            <input
              type="text"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder={question.placeholder}
              value={(answers[question.id] as string) || ''}
              onChange={(e) => setAnswers({ ...answers, [question.id]: e.target.value })}
            />
          )}
        </div>

        <Alert variant="info" className="mt-6">
          All information is encrypted and shared only with your assigned care team.
        </Alert>

        <div className="mt-6 flex gap-3">
          {currentStep > 0 && (
            <Button variant="outline" onClick={() => setCurrentStep((s) => s - 1)}>
              Back
            </Button>
          )}
          <Button className="flex-1" onClick={handleNext} isLoading={isLoading}>
            {currentStep < intakeQuestions.length - 1 ? 'Next' : 'Submit Intake'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
