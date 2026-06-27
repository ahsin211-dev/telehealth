'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { ApiError } from '@/lib/api';
import { Alert } from '@/components/ui/Alert';
import { LoadingPage } from '@/components/ui/LoadingSpinner';
import { Button } from '@/components/ui/Button';

interface PageStateProps<T> {
  load: () => Promise<T>;
  children: (data: T) => ReactNode;
  loadingMessage?: string;
  emptyMessage?: string;
}

export function PageState<T>({ load, children, loadingMessage }: PageStateProps<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await load();
      setData(result);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Something went wrong. Please try again.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (isLoading) return <LoadingPage message={loadingMessage} />;

  if (error) {
    return (
      <div className="space-y-4">
        <Alert variant="error" title="Unable to load data">
          {error}
        </Alert>
        <Button onClick={fetchData}>Try again</Button>
      </div>
    );
  }

  if (data === null) return null;

  return <>{children(data)}</>;
}
