import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export default function SpotImageGallery({ images = [], spotName }) {
  const [activeIndex, setActiveIndex] = useState(null);

  useEffect(() => {
    if (activeIndex === null) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setActiveIndex(null);
      if (event.key === 'ArrowLeft') {
        setActiveIndex((current) => (current - 1 + images.length) % images.length);
      }
      if (event.key === 'ArrowRight') {
        setActiveIndex((current) => (current + 1) % images.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, images.length]);

  if (!images.length) return null;

  const activeImage = activeIndex === null ? null : images[activeIndex];
  const moveTo = (direction) => {
    setActiveIndex(
      (current) => (current + direction + images.length) % images.length
    );
  };

  return (
    <>
      <section
        aria-label={`${spotName} photo gallery`}
        className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8"
      >
        <h2 className="mb-1 text-xl font-bold text-[#0A2E52]">Spot gallery</h2>
        <p className="mb-4 text-sm text-slate-500">
          Select a photo to view it larger.
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((image, index) => (
            <button
              key={image.image_id || image.url}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Enlarge photo ${index + 1} of ${spotName}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1D5B96]"
            >
              <img
                src={image.url}
                alt={`${spotName} gallery photo ${index + 1}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
              />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/65 to-transparent px-3 pb-2 pt-6 text-left text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                View larger
              </span>
            </button>
          ))}
        </div>
      </section>

      {activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${spotName} photo ${activeIndex + 1} of ${images.length}`}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/90 p-4"
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            aria-label="Close enlarged photo"
            onClick={() => setActiveIndex(null)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </button>
          {images.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={(event) => {
                  event.stopPropagation();
                  moveTo(-1);
                }}
                className="absolute left-3 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:left-6"
              >
                <ChevronLeft className="h-7 w-7" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={(event) => {
                  event.stopPropagation();
                  moveTo(1);
                }}
                className="absolute right-3 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:right-6"
              >
                <ChevronRight className="h-7 w-7" />
              </button>
            </>
          )}
          <figure
            className="flex max-h-full max-w-full flex-col items-center gap-3"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={activeImage.url}
              alt={`${spotName} gallery photo ${activeIndex + 1}`}
              className="max-h-[78vh] max-w-full object-contain"
            />
            <figcaption className="text-sm text-white/85">
              Photo {activeIndex + 1} of {images.length}
            </figcaption>
          </figure>
        </div>
      )}
    </>
  );
}
