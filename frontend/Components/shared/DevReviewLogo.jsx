'use client';

/**
 * DevReview brand mark ("Code Star") + wordmark.
 * Matches the Review Ledger theme and squircle app-icon identity.
 */
export function DevReviewMark({ size = 28, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 256 256"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="dr-mark-bg" x1="0" y1="0" x2="256" y2="256" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0D2833" />
          <stop offset="100%" stopColor="#051319" />
        </linearGradient>
        <linearGradient id="dr-mark-star" x1="128" y1="74" x2="128" y2="170" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFD166" />
          <stop offset="100%" stopColor="#D99B26" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="256" height="256" rx="58" fill="url(#dr-mark-bg)" />
      <rect
        x="3"
        y="3"
        width="250"
        height="250"
        rx="55"
        stroke="#2ED8C3"
        strokeOpacity="0.22"
        strokeWidth="6"
      />
      <g transform="translate(34, 34) scale(0.734375)">
        <path fill="#2ED8C3" d="M 68 62 L 86 80 L 38 128 L 86 176 L 68 194 L 2 128 Z" />
        <path fill="#2ED8C3" d="M 188 62 L 254 128 L 188 194 L 170 176 L 218 128 L 170 80 Z" />
        <polygon
          fill="url(#dr-mark-star)"
          points="128,74 142,106 178,110 151,134 158,170 128,152 98,170 105,134 78,110 114,106"
        />
      </g>
    </svg>
  );
}

export function DevReviewWordmark({
  className = 'text-xl',
  variant = 'default',
}) {
  const devColor =
    variant === 'on-accent'
      ? 'text-accent-ink'
      : variant === 'on-dark'
        ? 'text-white'
        : 'text-ink';

  const reviewColor =
    variant === 'on-accent'
      ? 'text-accent-ink/90'
      : variant === 'on-dark'
        ? 'text-[#2ED8C3]'
        : 'text-accent';

  return (
    <span
      className={`inline-flex items-baseline font-extrabold tracking-[-0.04em] leading-none select-none ${className}`}
    >
      <span className={devColor}>Dev</span>
      <span className={reviewColor}>Review</span>
      <span
        className="ml-0.5 inline-block h-[0.2em] w-[0.2em] rounded-full bg-[#F0B443] align-baseline"
        aria-hidden="true"
      />
    </span>
  );
}
