"use client";

import { forwardRef, InputHTMLAttributes } from "react";
import { motion } from "framer-motion";

type InputFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

const InputField = forwardRef<HTMLInputElement, InputFieldProps>(
  ({ label, id, error, className = "", ...props }, ref) => {
    return (
      <motion.div
        animate={
          error
            ? { x: [0, -8, 8, -6, 6, -3, 3, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.36 }}
      >
        <div className="relative">
          <input
            ref={ref}
            id={id}
            placeholder=" "
            className={`peer w-full rounded-lg border bg-gray-900 p-3 pt-5 text-sm text-zinc-100 outline-none transition-all duration-300 ${
              error
                ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/30"
                : "border-gray-700 focus:border-green-500 focus:ring-2 focus:ring-green-500/30"
            } ${className}`}
            {...props}
          />
          <label
            htmlFor={id}
            className="pointer-events-none absolute left-3 top-3 origin-left text-sm text-zinc-400 transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:text-zinc-500 peer-focus:top-2 peer-focus:scale-90 peer-focus:text-green-400 peer-not-placeholder-shown:top-2 peer-not-placeholder-shown:scale-90"
          >
            {label}
          </label>
        </div>
        {error ? <p className="mt-1 text-sm text-red-400">{error}</p> : null}
      </motion.div>
    );
  },
);

InputField.displayName = "InputField";

export default InputField;
