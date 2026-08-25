import Image from 'next/image';
import Link from 'next/link';

interface BrandLogoProps {
  compact?: boolean;
  href?: string;
  className?: string;
}

export default function BrandLogo({
  compact = false,
  href,
  className = '',
}: BrandLogoProps) {
  const logo = (
    <span className={`flex items-center gap-3 ${className}`}>
      <span className="relative block h-12 w-32 overflow-hidden rounded-[6px] border-2 border-[#212121] bg-[#FCF8E8] sm:h-14 sm:w-40 flex items-center justify-center pb-2">
        <Image
          src="/brand/logo-dark-mode.png"
          alt="Bubble-G logo"
          height={48}
          width={150}
          className="object-contain "
          priority
        />
      </span>
      {!compact && (
        <span className="hidden leading-tight sm:block">
          <span className="block text-sm font-black uppercase text-[#A62446]">
            Bubble-G
          </span>
          <span className="block text-xs font-bold text-[#212121]">
            Local retail, online ease
          </span>
        </span>
      )}
    </span>
  );

  if (!href) {
    return logo;
  }

  return (
    <Link href={href} aria-label="Go to Bubble-G home">
      {logo}
    </Link>
  );
}
