import React from 'react';

interface BrandMarkProps {
  compact?: boolean;
}

/**
 * Original restrained architectural KC monogram and Khan Constructions wordmark.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({ compact = false }) => {
  return (
    <span className="inline-flex items-center gap-3 select-none">
      <svg
        width={compact ? 30 : 38}
        height={compact ? 30 : 38}
        viewBox="0 0 42 42"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Ascending architectural towers forming subtle K motif */}
        <path
          d="M4 34V18.5L7.6 16V34H4Z"
          fill="#B88A55"
        />
        <path
          d="M9.6 34V10.5L13.4 8V34H9.6Z"
          fill="#D5AF79"
        />
        <path
          d="M15.4 34V13.5L18.8 11V34H15.4Z"
          fill="#B88A55"
        />
        {/* Clean architectural vertical divider inside monogram */}
        <path
          d="M18.8 22.8L24.8 15.2"
          stroke="#D5AF79"
          strokeWidth="2.4"
          strokeLinecap="square"
        />
        <path
          d="M18.8 22.2L25.2 33.4"
          stroke="#B88A55"
          strokeWidth="2.4"
          strokeLinecap="square"
        />
        {/* Minimal open C arch framing the structure */}
        <path
          d="M37.5 14.5A11 11 0 1 0 37.5 29.5"
          stroke="#F4F1EB"
          strokeOpacity="0.92"
          strokeWidth="2.1"
          strokeLinecap="square"
        />
      </svg>

      <span
        aria-hidden="true"
        className="h-7 w-px bg-[#F4F1EB]/35 shrink-0"
      />

      <span className="flex flex-col leading-none">
        <span
          className={`kc-font-display font-bold tracking-[0.14em] text-[#F4F1EB] ${
            compact ? 'text-[15px]' : 'text-[18px]'
          }`}
        >
          KHAN
        </span>
        <span
          className={`kc-font-sans font-medium uppercase tracking-[0.22em] text-[#F4F1EB]/88 mt-1 ${
            compact ? 'text-[9px]' : 'text-[10px]'
          }`}
        >
          CONSTRUCTIONS
        </span>
      </span>
    </span>
  );
};
