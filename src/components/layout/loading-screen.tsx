"use client";

import { motion } from "framer-motion";
import { Icons } from "@/components/icons";

export function LoadingScreen() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        ease: "easeOut",
        duration: 0.5,
      },
    },
  };

  // Animated QR code that starts plain and reveals color
  const AnimatedQRCode = () => (
    <svg
      viewBox="0 0 300 300"
      className="w-32 h-32 drop-shadow-lg"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient
          id="qrLoadingGradient"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <motion.stop
            offset="0%"
            stopColor="#1f2937"
            animate={{ stopColor: ["#1f2937", "#3b82f6", "#3b82f6"] }}
            transition={{ duration: 3, repeat: Infinity, times: [0, 0.6, 1] }}
          />
          <motion.stop
            offset="50%"
            stopColor="#1f2937"
            animate={{ stopColor: ["#1f2937", "#8b5cf6", "#8b5cf6"] }}
            transition={{ duration: 3, repeat: Infinity, times: [0, 0.6, 1] }}
          />
          <motion.stop
            offset="100%"
            stopColor="#1f2937"
            animate={{ stopColor: ["#1f2937", "#ec4899", "#ec4899"] }}
            transition={{ duration: 3, repeat: Infinity, times: [0, 0.6, 1] }}
          />
        </linearGradient>
      </defs>

      {/* Background */}
      <rect width="300" height="300" fill="white" rx="8" />

      {/* Position Detection Patterns - Top Left */}
      <rect x="20" y="20" width="60" height="60" fill="#1f2937" />
      <rect x="30" y="30" width="40" height="40" fill="white" />
      <rect x="40" y="40" width="20" height="20" fill="#1f2937" />

      {/* Position Detection Patterns - Top Right */}
      <rect x="220" y="20" width="60" height="60" fill="#1f2937" />
      <rect x="230" y="30" width="40" height="40" fill="white" />
      <rect x="240" y="40" width="20" height="20" fill="#1f2937" />

      {/* Position Detection Patterns - Bottom Left */}
      <rect x="20" y="220" width="60" height="60" fill="#1f2937" />
      <rect x="30" y="230" width="40" height="40" fill="white" />
      <rect x="40" y="240" width="20" height="20" fill="#1f2937" />

      {/* Data area with animating gradient */}
      <motion.g
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        {[...Array(100)].map((_, i) => {
          const x = 100 + (i % 10) * 18;
          const y = 100 + Math.floor(i / 10) * 18;
          const isPattern = (i + Math.floor(i / 10)) % 3 === 0;
          return (
            <rect
              key={i}
              x={x}
              y={y}
              width="12"
              height="12"
              fill={isPattern ? "url(#qrLoadingGradient)" : "#f3f4f6"}
              rx="2"
            />
          );
        })}
      </motion.g>

      {/* Animated scanning line */}
      <motion.line
        x1="100"
        y1="100"
        x2="200"
        y2="100"
        stroke="url(#qrLoadingGradient)"
        strokeWidth="3"
        animate={{ y1: [100, 200, 100], y2: [100, 200, 100] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      />
    </svg>
  );

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-background">
      <motion.div
        className="flex flex-col items-center gap-4"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants}>
          <AnimatedQRCode />
        </motion.div>

        <motion.h1
          variants={itemVariants}
          className="text-2xl font-bold tracking-tight text-primary font-headline mt-6"
        >
          UniIlorin VehiclePass
        </motion.h1>

        <motion.p
          variants={itemVariants}
          className="text-muted-foreground text-center max-w-xs"
        >
          Loading your secure vehicle verification system...
        </motion.p>

        {/* Loading indicator */}
        <motion.div variants={itemVariants} className="mt-8 flex gap-1">
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="h-2 w-2 rounded-full bg-primary"
              animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.2,
              }}
            />
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}
