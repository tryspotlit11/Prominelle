import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {COLORS, SAFE} from "./theme";

export const SceneShell: React.FC<{children: React.ReactNode}> = ({children}) => {
  return (
    <AbsoluteFill
      style={{
        paddingLeft: SAFE.x,
        paddingRight: SAFE.x,
        paddingTop: SAFE.top,
        paddingBottom: SAFE.bottom,
        background:
          "radial-gradient(circle at top left, rgba(122,162,247,0.1), transparent 22%), radial-gradient(circle at bottom right, rgba(122,162,247,0.08), transparent 28%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.22,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
          maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.95), rgba(0,0,0,0.45))",
        }}
      />
      {children}
    </AbsoluteFill>
  );
};

export const Eyebrow: React.FC<{label: string}> = ({label}) => {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 16,
        alignSelf: "flex-start",
        border: `1px solid ${COLORS.border}`,
        padding: "18px 24px",
        color: COLORS.text,
        textTransform: "uppercase",
        letterSpacing: "0.28em",
        fontSize: 25,
        fontFamily:
          '"IBM Plex Mono", "SFMono-Regular", Consolas, "Liberation Mono", monospace',
        background: "rgba(10,12,16,0.72)",
      }}
    >
      <span
        style={{
          width: 16,
          height: 16,
          borderRadius: 999,
          background: COLORS.blue,
          boxShadow: "0 0 24px rgba(122,162,247,0.7)",
        }}
      />
      <span>{label}</span>
    </div>
  );
};

export const BrandWordmark: React.FC = () => {
  return (
    <div
      style={{
        fontSize: 38,
        lineHeight: 1,
        fontWeight: 590,
        letterSpacing: "-0.03em",
        color: COLORS.text,
        display: "inline-flex",
        alignItems: "baseline",
      }}
    >
      <span>Reach</span>
      <span style={{color: COLORS.muted}}>Radar</span>
    </div>
  );
};

export const BrandMark: React.FC<{size?: number}> = ({size = 112}) => {
  return (
    <Img
      src={staticFile("reachradar/icon.svg")}
      style={{
        width: size,
        height: size,
        objectFit: "contain",
      }}
    />
  );
};

export const BrandLockup: React.FC<{compact?: boolean}> = ({compact = false}) => {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: compact ? 16 : 22,
      }}
    >
      <BrandMark size={compact ? 44 : 78} />
      <div
        style={{
          fontSize: compact ? 28 : 52,
          lineHeight: 1,
          fontWeight: 590,
          letterSpacing: "-0.03em",
          color: COLORS.text,
          display: "inline-flex",
          alignItems: "baseline",
        }}
      >
        <span>Reach</span>
        <span style={{color: COLORS.muted}}>Radar</span>
      </div>
    </div>
  );
};

export const ScreenshotCard: React.FC<{
  src: string;
  width: number;
  height: number;
  zoomFrom?: number;
  zoomTo?: number;
  yFrom?: number;
  yTo?: number;
}> = ({src, width, height, zoomFrom = 1, zoomTo = 1, yFrom = 0, yTo = 0}) => {
  const frame = useCurrentFrame();
  const {durationInFrames, fps} = useVideoConfig();
  const scale = interpolate(frame, [0, durationInFrames], [zoomFrom, zoomTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const translateY = interpolate(frame, [0, durationInFrames], [yFrom, yTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const reveal = spring({
    frame,
    fps,
    config: {damping: 200, stiffness: 170},
  });

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 28,
        overflow: "hidden",
        border: `1px solid ${COLORS.border}`,
        boxShadow: "0 18px 60px rgba(0,0,0,0.45)",
        background: COLORS.panel,
        opacity: reveal,
        scale: 0.96 + reveal * 0.04,
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          scale,
          translate: `0 ${translateY}px`,
          transformOrigin: "center top",
        }}
      />
    </div>
  );
};

export const MetricPill: React.FC<{label: string; value: string; highlight?: boolean}> = ({
  label,
  value,
  highlight = false,
}) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 12,
        padding: "28px 26px",
        minWidth: 180,
        border: `1px solid ${highlight ? "rgba(122,162,247,0.5)" : COLORS.border}`,
        background: highlight ? COLORS.blueSoft : COLORS.panelSoft,
      }}
    >
      <div
        style={{
          fontFamily:
            '"IBM Plex Mono", "SFMono-Regular", Consolas, "Liberation Mono", monospace',
          color: COLORS.faint,
          fontSize: 22,
          letterSpacing: "0.22em",
          textTransform: "uppercase",
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 54,
          lineHeight: 1,
          fontWeight: 600,
          color: highlight ? COLORS.blue : COLORS.text,
        }}
      >
        {value}
      </div>
    </div>
  );
};

export const SceneCaption: React.FC<{text: string}> = ({text}) => {
  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.x,
        right: SAFE.x,
        bottom: SAFE.bottom - 26,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          maxWidth: 820,
          padding: "18px 24px",
          borderRadius: 22,
          border: `1px solid ${COLORS.border}`,
          background: "rgba(8,10,14,0.9)",
          boxShadow: "0 18px 40px rgba(0,0,0,0.28)",
        }}
      >
        <p
          style={{
            margin: 0,
            textAlign: "center",
            fontSize: 30,
            lineHeight: 1.35,
            color: COLORS.text,
          }}
        >
          {text}
        </p>
      </div>
    </div>
  );
};
