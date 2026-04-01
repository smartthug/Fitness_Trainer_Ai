"use client";

import { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";

type StepWrapperProps = {
  stepKey: number;
  shakeKey: number;
  children: ReactNode;
};

export default function StepWrapper({ stepKey, shakeKey, children }: StepWrapperProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={stepKey}
        initial={{ opacity: 0, x: 50 }}
        animate={{
          opacity: 1,
          x: 0,
        }}
        exit={{ opacity: 0, x: -50 }}
        transition={{ duration: 0.28 }}
      >
        <motion.div
          key={shakeKey > 0 ? shakeKey : `stable-${stepKey}`}
          animate={shakeKey > 0 ? { x: [0, -10, 10, -8, 8, -4, 4, 0] } : { x: 0 }}
          transition={{ duration: 0.35 }}
        >
          {children}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
