/* The Prominelle mark: a disc cut in two and shifted. Follows currentColor. Every standalone
   logo mark in the site and app renders through this component. */
export default function ProminelleMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="-2 2 62 60" aria-hidden="true" focusable="false" className={className}>
      <path fill="currentColor" d="M6 29A27 27 0 0 1 60 29ZM-2 35H52A27 27 0 0 1 -2 35Z" />
    </svg>
  );
}
