import { Metadata } from 'next';
import Header from '@/components/customer-feature/Header';

export const metadata: Metadata = {
  title: 'Admin | Bubble-G',
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header userType="admin" />
      <div className="bubble-page">
        {children}
      </div>
    </>
  );
}
