'use client';

import { useEffect } from 'react';

type ProtectedArtworkProps = {
  src: string;
  alt: string;
  className?: string;
};

export function ProtectedArtwork({ src, alt, className = '' }: ProtectedArtworkProps) {
  useEffect(() => {
    const preventBrowserSave = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && ['s', 'p', 'u'].includes(event.key.toLowerCase())) {
        event.preventDefault();
      }
      if (event.key === 'PrintScreen') event.preventDefault();
    };

    window.addEventListener('keydown', preventBrowserSave);
    return () => window.removeEventListener('keydown', preventBrowserSave);
  }, []);

  return (
    <div
      className={`protected-artwork ${className}`}
      onContextMenu={(event) => event.preventDefault()}
      onDragStart={(event) => event.preventDefault()}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        className="protected-artwork-image h-full w-full"
      />
      <div className="protected-artwork-overlay" aria-hidden="true" />
    </div>
  );
}
