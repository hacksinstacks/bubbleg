import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Auth | Bubble-G',
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bubble-page flex min-h-screen items-center justify-center p-4">
      {children}
    </div>
  );
}
