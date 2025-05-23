
import React from "react";

const overlayStyle: React.CSSProperties = {
  pointerEvents: "none",
  position: "fixed",
  top: 0,
  left: 0,
  width: "100vw",
  height: "100vh",
  zIndex: 50,
  opacity: 0.16,
  backgroundImage:
    "repeating-linear-gradient(135deg, rgba(0,0,0,0.07) 0 2px, transparent 2px 32px), repeating-linear-gradient(-135deg, rgba(0,0,0,0.07) 0 2px, transparent 2px 32px), repeating-linear-gradient(90deg, rgba(200, 184, 48, 0.12) 0 1px, transparent 1px 60px)",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center"
};

const labelStyle: React.CSSProperties = {
  fontSize: 34,
  fontWeight: 700,
  letterSpacing: 3,
  color: "#ebb400",
  opacity: 0.13,
  textTransform: "uppercase",
  whiteSpace: "nowrap",
  userSelect: "none",
  transform: "rotate(-12deg)"
};

const WatermarkOverlay: React.FC<{ text?: string }> = ({
  text = "Protected • No Screenshot Allowed"
}) => (
  <div style={overlayStyle} aria-hidden="true">
    <div
      style={{
        ...labelStyle,
        // Repeat text every ~600px vertically for visual watermark effect
        position: "absolute",
        top: "10vh"
      }}
    >
      {text}
    </div>
    <div
      style={{
        ...labelStyle,
        position: "absolute",
        bottom: "16vh",
        left: "7vw",
        fontSize: 40
      }}
    >
      {text}
    </div>
    <div
      style={{
        ...labelStyle,
        position: "absolute",
        top: "46vh",
        left: "50vw",
        fontSize: 26
      }}
    >
      {text}
    </div>
  </div>
);

export default WatermarkOverlay;
