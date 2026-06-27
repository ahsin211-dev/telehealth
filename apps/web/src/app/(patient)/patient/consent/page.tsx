'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, CheckCircle } from 'lucide-react';
import { Button, Card, CardTitle, CardDescription, Alert } from '@/components/ui';

const consentForms = [
  {
    id: 'hipaa',
    title: 'HIPAA Authorization',
    description: 'Authorizes use and disclosure of your protected health information for treatment purposes.',
  },
  {
    id: 'telehealth',
    title: 'Telehealth Informed Consent',
    description: 'Acknowledges the benefits and limitations of receiving care via telehealth technology.',
  },
  {
    id: 'treatment',
    title: 'Treatment Consent',
    description: 'Consents to evaluation, diagnosis, and treatment by CareConnect licensed providers.',
  },
];

export default function ConsentPage() {
  const router = useRouter();
  const [signed, setSigned] = useState<Set<string>>(new Set());
  const [activeForm, setActiveForm] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(false);

  function startDrawing(e: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    setIsDrawing(true);
    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  }

  function draw(e: React.MouseEvent<HTMLCanvasElement>) {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.strokeStyle = '#0d9488';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function signForm(formId: string) {
    setSigned((prev) => new Set([...prev, formId]));
    setActiveForm(null);
  }

  function handleComplete() {
    if (signed.size < consentForms.length) return;
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      router.push('/patient/dashboard');
    }, 800);
  }

  return (
    <div className="page-container max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Consent Forms</h1>
        <p className="mt-1 text-slate-500">Review and sign required documents before your consultation</p>
      </div>

      <div className="space-y-4">
        {consentForms.map((form) => (
          <Card key={form.id} padding="md">
            <div className="flex items-start justify-between gap-4">
              <div className="flex gap-3">
                <FileText className="h-5 w-5 shrink-0 text-primary-600 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-slate-900">{form.title}</h3>
                  <p className="mt-1 text-sm text-slate-500">{form.description}</p>
                </div>
              </div>
              {signed.has(form.id) ? (
                <CheckCircle className="h-6 w-6 shrink-0 text-emerald-500" />
              ) : (
                <Button size="sm" variant="outline" onClick={() => setActiveForm(form.id)}>
                  Review & Sign
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>

      {activeForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-lg" padding="lg">
            <CardTitle>
              {consentForms.find((f) => f.id === activeForm)?.title}
            </CardTitle>
            <CardDescription className="mt-2 max-h-40 overflow-y-auto">
              By signing below, I acknowledge that I have read and understand this consent form.
              I agree to the terms outlined and authorize CareConnect to proceed with the described
              activities. This electronic signature is legally binding under the ESIGN Act.
            </CardDescription>

            <div className="mt-4">
              <p className="form-label">Draw your signature below</p>
              <canvas
                ref={canvasRef}
                width={400}
                height={120}
                className="w-full rounded-lg border-2 border-dashed border-slate-300 bg-white cursor-crosshair"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={() => setIsDrawing(false)}
                onMouseLeave={() => setIsDrawing(false)}
              />
            </div>

            <div className="mt-4 flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setActiveForm(null)}>
                Cancel
              </Button>
              <Button className="flex-1" onClick={() => signForm(activeForm)}>
                Sign Document
              </Button>
            </div>
          </Card>
        </div>
      )}

      <Alert variant="info" className="mt-6">
        {signed.size} of {consentForms.length} forms signed
      </Alert>

      <Button
        className="mt-4 w-full"
        disabled={signed.size < consentForms.length}
        isLoading={isLoading}
        onClick={handleComplete}
      >
        Complete Onboarding
      </Button>
    </div>
  );
}
