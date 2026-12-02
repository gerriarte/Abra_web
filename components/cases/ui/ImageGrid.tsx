'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';

interface ImageGridProps {
  images?: string[];
  title?: string;
  description?: string;
  imageLink?: string;
}

/** Masonry gallery: every image keeps its natural proportion; columns fill top to bottom. */
export const ImageGrid: React.FC<ImageGridProps> = ({
  images = [],
  title = 'Visuales de Campaña',
  description,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const displayImages = images.length > 0 ? images : [
    'https://picsum.photos/1200/800?random=1',
    'https://picsum.photos/1200/800?random=2',
    'https://picsum.photos/1200/800?random=3',
    'https://picsum.photos/1200/800?random=4',
    'https://picsum.photos/1200/800?random=5',
    'https://picsum.photos/1200/800?random=6'
  ];
  const total = displayImages.length;

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedIndex((prev) => (prev !== null ? (prev - 1 + total) % total : null));
  };

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedIndex((prev) => (prev !== null ? (prev + 1) % total : null));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedIndex === null) return;
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowLeft') setSelectedIndex((prev) => (prev !== null ? (prev - 1 + total) % total : null));
      if (e.key === 'ArrowRight') setSelectedIndex((prev) => (prev !== null ? (prev + 1) % total : null));
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, total]);

  const caption = description || (images.length > 0
    ? 'Exploración visual del ecosistema digital diseñado para maximizar la conversión y el impacto.'
    : 'Detailed view of the interface components and design system.');

  return (
    <section className="py-40 bg-background px-6 relative z-20">
      <div className="container mx-auto max-w-7xl">
        <div className="mb-16 text-center">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-[10px] font-mono tracking-[0.5em] uppercase text-text-muted mb-4 block"
          >
            {title}
          </motion.span>
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: '100px' }}
            viewport={{ once: true }}
            className="h-px bg-white/10 mx-auto"
          />
          <p className="mx-auto mt-10 max-w-2xl text-sm font-light italic leading-relaxed text-text-secondary">{caption}</p>
        </div>

        {/* Masonry: CSS columns keep each image at its own height. */}
        <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
          {displayImages.map((src, index) => (
            <button
              key={`${src}-${index}`}
              type="button"
              onClick={() => setSelectedIndex(index)}
              className="group relative mb-6 block w-full break-inside-avoid overflow-hidden rounded-[1.5rem] border border-white/5 bg-surface/10 text-left cursor-zoom-in shadow-[0_30px_60px_-15px_rgba(0,0,0,0.4)]"
              aria-label={`Ver imagen ${index + 1} de ${total}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={encodeURI(src)}
                alt={`${title} ${index + 1}`}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-500 group-hover:bg-black/20">
                <Maximize2 className="text-white opacity-0 transition-opacity duration-500 group-hover:opacity-100" size={28} strokeWidth={1.5} />
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-2xl flex items-center justify-center p-4 md:p-12"
            onClick={() => setSelectedIndex(null)}
          >
            <button
              className="absolute top-8 right-8 text-white/50 hover:text-white transition-colors z-[110]"
              onClick={() => setSelectedIndex(null)}
            >
              <X size={32} strokeWidth={1.5} />
            </button>

            <button
              className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-all hover:scale-110 z-[110] bg-white/5 p-4 rounded-full backdrop-blur-md"
              onClick={handlePrev}
            >
              <ChevronLeft size={32} strokeWidth={1.5} />
            </button>
            <button
              className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-all hover:scale-110 z-[110] bg-white/5 p-4 rounded-full backdrop-blur-md"
              onClick={handleNext}
            >
              <ChevronRight size={32} strokeWidth={1.5} />
            </button>

            <motion.div
              key={selectedIndex}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }}
              className="relative max-w-7xl w-full max-h-full flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative w-full h-[85vh]">
                <Image
                  src={displayImages[selectedIndex]}
                  alt="Project Full View"
                  fill
                  className="object-contain rounded-xl shadow-[0_40px_120px_rgba(0,0,0,0.8)]"
                  sizes="100vw"
                />
              </div>

              <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 text-center">
                <span className="text-[10px] font-mono tracking-[0.4em] uppercase text-text-muted">
                  {selectedIndex + 1} / {total}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
