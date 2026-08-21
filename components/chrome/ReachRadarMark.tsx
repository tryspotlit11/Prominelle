export default function ReachRadarMark({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        fill="currentColor"
        d="M8 8h31v8l-6 6H21v18l-6 7H8V8Z"
      />
      <path
        fill="currentColor"
        d="M44 21h12v35H26v-7l7-7h10V28l7-7h-6Z"
      />
      <circle cx="32" cy="32" r="5" className="fill-accent" />
    </svg>
  );
}
