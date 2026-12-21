import React from 'react';
import { formatFramePath } from '../lib/frameMapping';

interface ConstructionCanvasProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  isFirstFrameReady: boolean;
  isCanvasSupported: boolean;
  posterFrame: number;
  interactive: boolean;
  className?: string;
}

/**
 * Layered instant poster image + interactive HTML5 Canvas 2D surface.
 * Ensures zero blank screen on initial load and seamless fallback if canvas
 * is unavailable or reduced motion is requested.
 */
export const ConstructionCanvas: React.FC<ConstructionCanvasProps> = ({
  canvasRef,
  isFirstFrameReady,
  isCanvasSupported,
  posterFrame,
  interactive,
  className = '',
}) => {
  const showCanvas = interactive && isCanvasSupported;
  const posterSrc = formatFramePath(posterFrame);

  return (
    <div className={`relative overflow-hidden bg-[#0D0E12] ${className}`}>
      {/* Immediate poster fallback so frame renders with zero blocking loader */}
      <img
        src={posterSrc}
        alt="Illustrative architectural construction sequence by Khan Constructions"
        width={1280}
        height={720}
        decoding="async"
        fetchPriority="high"
        className={`h-full w-full select-none object-cover object-[74%_50%] transition-opacity duration-300 ${
          showCanvas && isFirstFrameReady ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {showCanvas && (
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Scroll-controlled construction sequence showing foundation through completed luxury building"
          className={`absolute inset-0 block h-full w-full transition-opacity duration-300 ${
            isFirstFrameReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
};
