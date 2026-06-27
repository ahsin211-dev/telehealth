import { ProviderShell } from '@/components/layouts/ProviderShell';

export default function ProviderLayout({ children }: { children: React.ReactNode }) {
  return <ProviderShell>{children}</ProviderShell>;
}
