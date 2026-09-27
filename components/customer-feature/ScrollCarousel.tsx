"use client";

import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface CarouselItem {
  id: string;
  name: string;
  image_url: string;
  price?: number;
  description?: string;
}

interface ScrollCarouselProps {
  items: CarouselItem[];
  itemWidth?: number;
  gap?: number;
  showNavigation?: boolean;
  autoScroll?: boolean;
  autoScrollInterval?: number;
  onItemClick?: (item: CarouselItem) => void;
}

export default function ScrollCarousel({
  items,
  itemWidth = 160,
  gap = 16,
  showNavigation = true,
  autoScroll = false,
  autoScrollInterval = 5000,
  onItemClick,
}: ScrollCarouselProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const autoScrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const checkScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } =
        scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [items]);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.addEventListener("scroll", checkScroll);
      return () => {
        scrollContainerRef.current?.removeEventListener("scroll", checkScroll);
      };
    }
  }, []);

  useEffect(() => {
    if (autoScroll && canScrollRight) {
      autoScrollTimeoutRef.current = setTimeout(() => {
        scroll("right");
      }, autoScrollInterval);
    }

    return () => {
      if (autoScrollTimeoutRef.current) {
        clearTimeout(autoScrollTimeoutRef.current);
      }
    };
  }, [autoScroll, autoScrollInterval, canScrollRight]);

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = itemWidth + gap;
      const currentScroll = scrollContainerRef.current.scrollLeft;
      const targetScroll =
        direction === "left"
          ? currentScroll - scrollAmount
          : currentScroll + scrollAmount;

      scrollContainerRef.current.scrollTo({
        left: targetScroll,
        behavior: "smooth",
      });

      if (autoScrollTimeoutRef.current) {
        clearTimeout(autoScrollTimeoutRef.current);
      }
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex items-center justify-center py-12 text-center">
        <p className="text-base font-semibold text-[#212121]/60">
          No items available
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full">
      {/* Scroll Container */}
      <div
        ref={scrollContainerRef}
        className="flex gap-4 overflow-x-auto scroll-smooth scrollbar-hide"
        style={{
          scrollBehavior: "smooth",
          scrollSnapType: "x mandatory",
          WebkitOverflowScrolling: "touch",
        }}
      >
        {items.map((item) => (
          <div
            key={item.id}
            className="shrink-0 cursor-pointer transition-transform duration-200 hover:scale-105"
            style={{
              width: `${itemWidth}px`,
              scrollSnapAlign: "start",
              scrollSnapStop: "always",
            }}
            onClick={() => onItemClick?.(item)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                onItemClick?.(item);
              }
            }}
            aria-label={`${item.name} - ${item.price ? `₹${item.price}` : ""}`}
          >
            {/* Card */}
            <div className="bubble-card h-full rounded-[8px] border-2 border-[#212121] p-3 shadow-[3px_3px_0_rgba(33,33,33,0.2)] bg-white transition-shadow hover:shadow-[5px_5px_0_rgba(33,33,33,0.3)]">
              {/* Image Container */}
              <div className="relative mb-3 aspect-square w-full overflow-hidden rounded-[6px] bg-[#FCF8E8]">
                <Image
                  src={item.image_url}
                  alt={item.name}
                  fill
                  sizes={`${itemWidth}px`}
                  className="object-cover transition-transform duration-300 hover:scale-110"
                  loading="lazy"
                  onError={(e) => {
                    const img = e.target as HTMLImageElement;
                    img.src = "/placeholder-product.png";
                  }}
                />
              </div>

              {/* Content */}
              <div className="space-y-2">
                <h3 className="line-clamp-2 text-xs font-bold text-[#212121]">
                  {item.name}
                </h3>

                {item.price && (
                  <p className="text-sm font-black text-[#A62446]">
                    ₹{item.price.toFixed(0)}
                  </p>
                )}

                {item.description && (
                  <p className="line-clamp-1 text-xs font-semibold text-[#212121]/60">
                    {item.description}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Buttons */}
      {showNavigation && items.length > 3 && (
        <>
          {/* Left Button */}
          <button
            onClick={() => scroll("left")}
            disabled={!canScrollLeft}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 z-10 flex items-center justify-center w-10 h-10 rounded-full bg-white border-2 border-[#212121] shadow-[2px_2px_0_rgba(33,33,33,0.2)] transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:enabled:shadow-[3px_3px_0_rgba(33,33,33,0.3)]"
            aria-label="Scroll left"
          >
            <ChevronLeft size={20} className="text-[#212121]" />
          </button>

          {/* Right Button */}
          <button
            onClick={() => scroll("right")}
            disabled={!canScrollRight}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 z-10 flex items-center justify-center w-10 h-10 rounded-full bg-white border-2 border-[#212121] shadow-[2px_2px_0_rgba(33,33,33,0.2)] transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:enabled:shadow-[3px_3px_0_rgba(33,33,33,0.3)]"
            aria-label="Scroll right"
          >
            <ChevronRight size={20} className="text-[#212121]" />
          </button>
        </>
      )}

      {/* Scroll Indicator (optional) */}
      {items.length > 3 && (
        <div className="mt-3 flex justify-center gap-1">
          {Array.from({ length: Math.ceil(items.length / 3) }).map(
            (_, index) => (
              <div
                key={index}
                className="h-1 w-6 rounded-full bg-[#212121]/20 transition-colors"
                aria-hidden="true"
              />
            ),
          )}
        </div>
      )}

      {/* Hide scrollbar CSS */}
      <style jsx>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}
