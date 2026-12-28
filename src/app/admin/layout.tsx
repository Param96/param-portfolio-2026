import type { Metadata } from 'next';
import AccountArea from '@/providers/AccountArea';

export const metadata: Metadata = {
  title: 'Portfolio CMS',
  alternates: { canonical: null },
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AccountArea>{children}</AccountArea>;
}
