'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { loginSchema } from '@telehealth/shared';
import { Shield } from 'lucide-react';
import { Button, Input, Card, CardTitle, CardDescription, Alert } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import type { ApiError } from '@telehealth/shared';

export default function AdminLoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setApiError('');
    setErrors({});

    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsLoading(true);
    try {
      await login(email, password);
      router.push('/admin/dashboard');
    } catch (err) {
      const error = err as ApiError;
      setApiError(error.message || 'Invalid credentials');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 p-4">
      <Card className="w-full max-w-md" padding="lg">
        <div className="mb-6 flex flex-col items-center">
          <Shield className="h-10 w-10 text-primary-500" />
          <CardTitle className="mt-4 text-center">Admin Console</CardTitle>
          <CardDescription className="text-center">Authorized personnel only</CardDescription>
        </div>

        {apiError && <Alert variant="error" className="mb-4">{apiError}</Alert>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
          <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
          <Button type="submit" className="w-full" isLoading={isLoading}>Sign In</Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          <Link href="/" className="text-primary-600 hover:text-primary-700">Back to home</Link>
        </p>
      </Card>
    </div>
  );
}
