import type { ReactNode } from 'react';

type BubbleCardTone = 'paper' | 'maroon' | 'orange' | 'yellow';

interface BubbleCardProps {
  children: ReactNode;
  className?: string;
  tone?: BubbleCardTone;
}

const toneClass: Record<BubbleCardTone, string> = {
  paper: '',
  maroon: 'bubble-card-maroon',
  orange: 'bubble-card-orange',
  yellow: 'bubble-card-yellow',
};

export default function BubbleCard({
  children,
  className = '',
  tone = 'paper',
}: BubbleCardProps) {
  return (
    <div className={`bubble-card ${toneClass[tone]} ${className}`}>
      {children}
    </div>
  );
}
