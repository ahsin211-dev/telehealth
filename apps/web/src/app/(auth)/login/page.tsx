import { Suspense } from 'react';
import { LoadingPage } from '@/components/ui/LoadingSpinner';
import LoginForm from './LoginForm';

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingPage message="Loading..." />}>
      <LoginForm />
    </Suspense>
  );
}
