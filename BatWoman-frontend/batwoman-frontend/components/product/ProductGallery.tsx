
"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductMedia } from "@/types/product-detail";

interface ProductGalleryProps {
  media: ProductMedia[];
}

export default function ProductGallery({
  media = [],
}: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const startX = useRef<number | null>(null);
  const startY = useRef<number | null>(null);
  const isHorizontalDrag = useRef<boolean | null>(null);

  if (!media || media.length === 0) {
    return (
      <div className="flex aspect-[3/4] w-full items-center justify-center rounded-none border border-neutral-200 bg-[#f6f6f6]">
        <span className="text-xs font-light uppercase tracking-[0.25em] text-neutral-400">
          No Media Available
        </span>
      </div>
    );
  }

  const hasMultipleMedia = media.length > 1;
  const safeIndex = selectedIndex < media.length ? selectedIndex : 0;

  const goToSlide = (index: number) => {
    if (!hasMultipleMedia) return;

    const clamped = Math.max(0, Math.min(index, media.length - 1));
    setSelectedIndex(clamped);
  };

  const handleNext = () => {
    if (!hasMultipleMedia) return;
    setSelectedIndex((current) => (current + 1) % media.length);
  };

  const handlePrevious = () => {
    if (!hasMultipleMedia) return;

    setSelectedIndex(
      (current) => (current - 1 + media.length) % media.length
    );
  };

  // Unified pointer/touch start
  const handleDragStart = (clientX: number, clientY: number) => {
    if (!hasMultipleMedia) return;

    startX.current = clientX;
    startY.current = clientY;
    isHorizontalDrag.current = null;
    setIsDragging(true);
  };

  // Unified pointer/touch move with rubber-band resistance at edges
  const handleDragMove = (clientX: number, clientY: number) => {
    if (
      startX.current === null ||
      startY.current === null ||
      !isDragging
    ) {
      return;
    }

    const deltaX = clientX - startX.current;
    const deltaY = clientY - startY.current;

    // Lock gesture axis on first significant movement
    if (isHorizontalDrag.current === null) {
      if (Math.abs(deltaX) > 6 || Math.abs(deltaY) > 6) {
        isHorizontalDrag.current = Math.abs(deltaX) > Math.abs(deltaY);
      }
    }

    if (!isHorizontalDrag.current) return;

    // Apply rubber-band resistance if pulling past the first or last slide
    const isAtStartEdge = safeIndex === 0 && deltaX > 0;
    const isAtEndEdge = safeIndex === media.length - 1 && deltaX < 0;

    if (isAtStartEdge || isAtEndEdge) {
      setDragOffset(deltaX * 0.3);
    } else {
      setDragOffset(deltaX);
    }
  };

  // Unified pointer/touch release
  const handleDragEnd = () => {
    if (!isDragging) return;

    const containerWidth = containerRef.current?.offsetWidth || 300;
    const swipeThreshold = Math.min(65, containerWidth * 0.18);

    if (
      isHorizontalDrag.current &&
      Math.abs(dragOffset) > swipeThreshold
    ) {
      if (dragOffset < 0 && safeIndex < media.length - 1) {
        goToSlide(safeIndex + 1);
      } else if (dragOffset > 0 && safeIndex > 0) {
        goToSlide(safeIndex - 1);
      }
    }

    startX.current = null;
    startY.current = null;
    isHorizontalDrag.current = null;
    setIsDragging(false);
    setDragOffset(0);
  };

  const progressPercentage = ((safeIndex + 1) / media.length) * 100;

  return (
    <div className="flex w-full flex-col-reverse items-start gap-4 sm:flex-row sm:gap-6">
      {/* SIDE THUMBNAILS (Desktop left column, Mobile bottom row) */}
      {hasMultipleMedia && (
        <div className="no-scrollbar flex w-full shrink-0 gap-2.5 overflow-x-auto sm:w-auto sm:flex-col sm:gap-3 sm:overflow-y-auto">
          {media.map((item, index) => {
            const isSelected = safeIndex === index;

            return (
              <button
                key={item.id || index}
                type="button"
                onClick={() => goToSlide(index)}
                className={`relative h-[68px] w-[54px] shrink-0 cursor-pointer overflow-hidden rounded-none bg-[#f6f6f6] transition-all duration-300 sm:h-[96px] sm:w-[76px] ${
                  isSelected
                    ? "ring-1 ring-black ring-offset-2 opacity-100"
                    : "opacity-50 hover:opacity-90"
                }`}
                aria-label={`Select product image view ${index + 1}`}
                aria-pressed={isSelected}
              >
                {item.mediaType === "IMAGE" ? (
                  <img
                    src={item.mediaUrl}
                    alt={item.altText || `Thumbnail ${index + 1}`}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover object-top"
                  />
                ) : (
                  <video
                    src={item.mediaUrl}
                    className="h-full w-full object-cover"
                    muted
                    playsInline
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* MAIN INTERACTIVE SLIDER */}
      <div
        ref={containerRef}
        className={`group relative aspect-[3/4] w-full flex-1 overflow-hidden rounded-none bg-[#f6f6f6] select-none touch-pan-y ${
          hasMultipleMedia
            ? isDragging
              ? "cursor-grabbing"
              : "cursor-grab"
            : ""
        }`}
        // Touch events
        onTouchStart={(e) =>
          handleDragStart(e.touches[0].clientX, e.touches[0].clientY)
        }
        onTouchMove={(e) =>
          handleDragMove(e.touches[0].clientX, e.touches[0].clientY)
        }
        onTouchEnd={handleDragEnd}
        onTouchCancel={handleDragEnd}
        // Desktop mouse drag events
        onMouseDown={(e) => {
          e.preventDefault();
          handleDragStart(e.clientX, e.clientY);
        }}
        onMouseMove={(e) => handleDragMove(e.clientX, e.clientY)}
        onMouseUp={handleDragEnd}
        onMouseLeave={handleDragEnd}
      >
        {/* SLIDING TRACK */}
        <div
          className="flex h-full w-full will-change-transform"
          style={{
            transform: `translate3d(calc(-${safeIndex * 100}% + ${dragOffset}px), 0, 0)`,
            transition: isDragging
              ? "none"
              : "transform 550ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          {media.map((item, index) => {
            const isActive = index === safeIndex;

            return (
              <div
                key={item.id || index}
                className="relative h-full w-full shrink-0 overflow-hidden"
              >
                {item.mediaType === "IMAGE" ? (
                  <img
                    src={item.mediaUrl}
                    alt={item.altText || `Product view ${index + 1}`}
                    fetchPriority={index === 0 ? "high" : "auto"}
                    draggable={false}
                    className={`h-full w-full object-cover object-top transition-transform duration-700 ease-out ${
                      isActive ? "scale-100" : "scale-[1.03]"
                    }`}
                  />
                ) : (
                  <video
                    src={item.mediaUrl}
                    className="h-full w-full object-cover object-top"
                    autoPlay
                    muted
                    loop
                    playsInline
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* EDITORIAL SLIDE COUNTER */}
        {hasMultipleMedia && (
          <div className="pointer-events-none absolute bottom-4 right-4 z-10 bg-white/85 px-2.5 py-1 backdrop-blur-xs">
            <span className="text-[10px] font-normal tracking-[0.22em] text-neutral-900">
              {String(safeIndex + 1).padStart(2, "0")} /{" "}
              {String(media.length).padStart(2, "0")}
            </span>
          </div>
        )}

        {/* HAIRLINE BOTTOM PROGRESS BAR */}
        {hasMultipleMedia && (
          <div className="absolute inset-x-0 bottom-0 z-10 h-[2px] bg-black/10">
            <div
              className="h-full bg-neutral-900 transition-all duration-500 ease-out"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        )}

        {/* PREMIUM DESKTOP NAVIGATION */}
        {hasMultipleMedia && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handlePrevious();
              }}
              aria-label="Previous product image"
              className="
                absolute left-4 top-1/2 z-20
                hidden h-11 w-11 -translate-y-1/2
                items-center justify-center
                rounded-full
                border border-[#D8C5A5]/70
                bg-white/90 text-[#6F5940]
                shadow-[0_3px_15px_rgba(0,0,0,0.08)]
                backdrop-blur-md
                opacity-0
                transition-all duration-300 ease-out
                hover:scale-110 hover:border-[#A98B65]
                hover:bg-[#A98B65] hover:text-white
                hover:shadow-[0_5px_20px_rgba(0,0,0,0.15)]
                active:scale-95
                focus-visible:outline-none
                focus-visible:ring-2 focus-visible:ring-[#A98B65]
                group-hover:opacity-100 sm:flex
              "
            >
              <ChevronLeft size={18} strokeWidth={1.3} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              aria-label="Next product image"
              className="
                absolute right-4 top-1/2 z-20
                hidden h-11 w-11 -translate-y-1/2
                items-center justify-center
                rounded-full
                border border-[#D8C5A5]/70
                bg-white/90 text-[#6F5940]
                shadow-[0_3px_15px_rgba(0,0,0,0.08)]
                backdrop-blur-md
                opacity-0
                transition-all duration-300 ease-out
                hover:scale-110 hover:border-[#A98B65]
                hover:bg-[#A98B65] hover:text-white
                hover:shadow-[0_5px_20px_rgba(0,0,0,0.15)]
                active:scale-95
                focus-visible:outline-none
                focus-visible:ring-2 focus-visible:ring-[#A98B65]
                group-hover:opacity-100 sm:flex
              "
            >
              <ChevronRight size={18} strokeWidth={1.3} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
