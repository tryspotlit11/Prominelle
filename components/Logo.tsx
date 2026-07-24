export default function Logo({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className="shrink-0"
      aria-hidden
    >
      <defs>
        <linearGradient id="rr-grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F766E" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>

      {/* Rings */}
      <circle cx="16" cy="16" r="14.5" stroke="url(#rr-grad)" strokeWidth="2" />
      <circle cx="16" cy="16" r="9.5" stroke="#0F766E" strokeOpacity="0.35" strokeWidth="1.5" />
      <circle cx="16" cy="16" r="4.5" stroke="#0F766E" strokeOpacity="0.18" strokeWidth="1.5" />

      {/* Rotating sweep wedge + leading edge */}
      <g>
        <path d="M16 16 L16 1.5 A14.5 14.5 0 0 1 23.4 3.9 Z" fill="url(#rr-grad)" fillOpacity="0.22" />
        <line x1="16" y1="16" x2="16" y2="1.5" stroke="url(#rr-grad)" strokeWidth="2" strokeLinecap="round" />
        <animateTransform
          attributeName="transform"
          type="rotate"
          from="0 16 16"
          to="360 16 16"
          dur="4.5s"
          repeatCount="indefinite"
        />
      </g>

      {/* Center + blip */}
      <circle cx="16" cy="16" r="2.2" fill="url(#rr-grad)" />
      <circle cx="22" cy="8.5" r="2" fill="#0F766E">
        <animate attributeName="opacity" values="1;0.15;1" dur="2.2s" repeatCount="indefinite" />
      </circle>
    </svg>
  );
}
