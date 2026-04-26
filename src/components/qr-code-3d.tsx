"use client";

import React from "react";
import { motion } from "framer-motion";

export function QRCode3D() {
  return (
    <motion.div
      className="relative w-full h-96 flex items-center justify-center"
      initial={{ opacity: 0, scale: 0.8 }}
      whileInView={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      viewport={{ once: true }}
    >
      <svg
        viewBox="0 0 300 300"
        className="w-full max-w-sm h-auto drop-shadow-2xl pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="qrGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="50%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
          <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="5" dy="5" stdDeviation="8" floodOpacity="0.3" />
            <feDropShadow
              dx="10"
              dy="10"
              stdDeviation="15"
              floodOpacity="0.15"
            />
          </filter>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 3D Perspective Background */}
        <polygon
          points="20,150 150,30 280,150 150,270"
          fill="#f3f4f6"
          filter="url(#shadow)"
          opacity="0.6"
        />

        {/* Main QR Code Container with 3D effect */}
        <g filter="url(#shadow)">
          {/* Right face (3D depth) */}
          <rect
            x="80"
            y="80"
            width="140"
            height="140"
            fill="url(#qrGradient)"
            opacity="0.4"
            transform="skewY(3)"
          />

          {/* Front face */}
          <rect
            x="75"
            y="75"
            width="140"
            height="140"
            fill="white"
            stroke="url(#qrGradient)"
            strokeWidth="3"
            rx="8"
          />
        </g>

        {/* QR Code Pattern */}
        <g>
          {/* Position Detection Patterns - Top Left */}
          <rect x="85" y="85" width="30" height="30" fill="#1f2937" />
          <rect x="90" y="90" width="20" height="20" fill="white" />
          <rect x="95" y="95" width="10" height="10" fill="#1f2937" />

          {/* Position Detection Patterns - Top Right */}
          <rect x="185" y="85" width="30" height="30" fill="#1f2937" />
          <rect x="190" y="90" width="20" height="20" fill="white" />
          <rect x="195" y="95" width="10" height="10" fill="#1f2937" />

          {/* Position Detection Patterns - Bottom Left */}
          <rect x="85" y="185" width="30" height="30" fill="#1f2937" />
          <rect x="90" y="190" width="20" height="20" fill="white" />
          <rect x="95" y="195" width="10" height="10" fill="#1f2937" />

          {/* Data pattern - Deterministic QR-like pattern */}
          {[...Array(25)].map((_, i) => {
            const x = 85 + (i % 7) * 20;
            const y = 85 + Math.floor(i / 7) * 20;
            // Use a simple, deterministic pattern based on position
            // This ensures the same pattern on server and client
            const isBlack = (i + Math.floor(i / 7)) % 3 === 0;
            return (
              <rect
                key={i}
                x={x}
                y={y}
                width="8"
                height="8"
                fill={isBlack ? "#1f2937" : "white"}
              />
            );
          })}

          {/* Timing pattern lines */}
          <line
            x1="85"
            y1="125"
            x2="215"
            y2="125"
            stroke="#374151"
            strokeWidth="2"
          />
          <line
            x1="125"
            y1="85"
            x2="125"
            y2="215"
            stroke="#374151"
            strokeWidth="2"
          />
        </g>

        {/* Scanning indicator lines */}
        <g filter="url(#glow)">
          <line
            x1="75"
            y1="75"
            x2="215"
            y2="75"
            stroke="url(#qrGradient)"
            strokeWidth="2"
            opacity="0.8"
          >
            <animate
              attributeName="y1"
              from="75"
              to="215"
              dur="3s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="y2"
              from="75"
              to="215"
              dur="3s"
              repeatCount="indefinite"
            />
          </line>
          <line
            x1="75"
            y1="75"
            x2="215"
            y2="75"
            stroke="url(#qrGradient)"
            strokeWidth="2"
            opacity="0.6"
          >
            <animate
              attributeName="y1"
              from="75"
              to="215"
              dur="3s"
              repeatCount="indefinite"
              begin="0.1s"
            />
            <animate
              attributeName="y2"
              from="75"
              to="215"
              dur="3s"
              repeatCount="indefinite"
              begin="0.1s"
            />
          </line>
        </g>

        {/* Corner accents */}
        <circle
          cx="75"
          cy="75"
          r="4"
          fill="url(#qrGradient)"
          filter="url(#glow)"
        />
        <circle
          cx="215"
          cy="75"
          r="4"
          fill="url(#qrGradient)"
          filter="url(#glow)"
        />
        <circle
          cx="75"
          cy="215"
          r="4"
          fill="url(#qrGradient)"
          filter="url(#glow)"
        />
        <circle
          cx="215"
          cy="215"
          r="4"
          fill="url(#qrGradient)"
          filter="url(#glow)"
        />
      </svg>

      {/* Animated scan particles */}
      <motion.div
        className="absolute pointer-events-none"
        style={{
          width: "256px",
          height: "256px",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
        }}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <div className="relative w-full h-full">
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute inset-0 border-2 border-transparent rounded-lg"
              style={{
                borderTopColor: "#3b82f6",
                borderRightColor: "#8b5cf6",
              }}
              animate={{ rotate: 360 }}
              transition={{
                duration: 4 + i * 0.5,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
