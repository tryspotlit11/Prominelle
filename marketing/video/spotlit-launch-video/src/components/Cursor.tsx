import React from "react";

/** A plain system pointer. It does things; it never decorates. */
export const Cursor: React.FC<{ x: number; y: number; size: number; press?: number; opacity?: number }> = ({ x, y, size, press = 0, opacity = 1 }) => (
  <svg
    width={size}
    height={size * 1.4}
    viewBox="0 0 20 28"
    style={{
      position: "absolute",
      left: x,
      top: y,
      opacity,
      transform: `scale(${1 - press * 0.1})`,
      transformOrigin: "0 0",
      overflow: "visible",
      filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.55))",
    }}
  >
    <path d="M1.5 1.5v21.2l5.6-5.3 3.5 8.2 3.9-1.7-3.5-8h7.6z" fill="#fafafa" stroke="#0a0a0a" strokeWidth="1.3" strokeLinejoin="round" />
  </svg>
);
