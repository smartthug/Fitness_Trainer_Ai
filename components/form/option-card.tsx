"use client";

import { Ref } from "react";
import { motion } from "framer-motion";

type OptionCardProps = {
  label: string;
  selected: boolean;
  onClick: () => void;
  buttonRef?: Ref<HTMLButtonElement>;
};

export default function OptionCard({ label, selected, onClick, buttonRef }: OptionCardProps) {
  return (
    <motion.button
      ref={buttonRef}
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      animate={selected ? { scale: 1.05 } : { scale: 1 }}
      transition={{ type: "spring", stiffness: 280, damping: 18 }}
      className={`rounded-xl border px-4 py-3 text-sm font-medium transition-all duration-300 ${
        selected
          ? "border-green-500 bg-green-500/10 text-green-400 shadow-md shadow-green-500/10"
          : "border-gray-700 bg-gray-900 text-zinc-100 hover:border-gray-500"
      }`}
    >
      {label}
    </motion.button>
  );
}
