import { Metadata } from 'next';
import Header from '@/components/customer-feature/Header';

export const metadata: Metadata = {
  title: 'Customer | Bubble-G',
};

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header userType="customer" />
      <div className="bubble-page">
        {children}
      </div>
    </>
  );
}
