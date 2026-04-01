"use client";

import { FormEvent, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { AiPlanRequest, UserGoal, UserLevel, UserWorkoutType } from "@/types/fitness";
import InputField from "@/components/form/input-field";
import OptionCard from "@/components/form/option-card";
import ProgressBar from "@/components/form/progress-bar";
import StepWrapper from "@/components/form/step-wrapper";

const TOTAL_STEPS = 3;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FormState = {
  name: string;
  email: string;
  height: string;
  weight: string;
  level: "" | UserLevel;
  workoutType: "" | UserWorkoutType;
  daysPerWeek: 3 | 4 | 5 | 6;
  goal: "" | UserGoal;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

export default function MultiStepForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    height: "",
    weight: "",
    level: "",
    workoutType: "",
    daysPerWeek: 4,
    goal: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [shakeKey, setShakeKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const heightRef = useRef<HTMLInputElement>(null);
  const weightRef = useRef<HTMLInputElement>(null);
  const firstLevelRef = useRef<HTMLButtonElement>(null);
  const firstWorkoutTypeRef = useRef<HTMLButtonElement>(null);
  const daysRef = useRef<HTMLSelectElement>(null);
  const firstGoalRef = useRef<HTMLButtonElement>(null);

  const isNextDisabled = useMemo(() => {
    if (step === 1) {
      return !form.name.trim() || !form.email.trim() || !form.height.trim() || !form.weight.trim();
    }
    if (step === 2) {
      return !form.level || !form.workoutType;
    }
    return !form.goal;
  }, [form, step]);

  const focusFirstError = (stepErrors: FormErrors) => {
    if (stepErrors.name) {
      nameRef.current?.focus();
      return;
    }
    if (stepErrors.email) {
      emailRef.current?.focus();
      return;
    }
    if (stepErrors.height) {
      heightRef.current?.focus();
      return;
    }
    if (stepErrors.weight) {
      weightRef.current?.focus();
      return;
    }
    if (stepErrors.level) {
      firstLevelRef.current?.focus();
      return;
    }
    if (stepErrors.workoutType) {
      firstWorkoutTypeRef.current?.focus();
      return;
    }
    if (stepErrors.daysPerWeek) {
      daysRef.current?.focus();
      return;
    }
    if (stepErrors.goal) {
      firstGoalRef.current?.focus();
    }
  };

  const validateStep = (targetStep: number): FormErrors => {
    const nextErrors: FormErrors = {};

    if (targetStep === 1) {
      if (!form.name.trim()) {
        nextErrors.name = "Name is required";
      }
      if (!form.email.trim()) {
        nextErrors.email = "Email is required";
      } else if (!EMAIL_REGEX.test(form.email.trim())) {
        nextErrors.email = "Enter a valid email";
      }
      if (!form.height.trim() || Number(form.height) <= 0) {
        nextErrors.height = "Enter a valid height";
      }
      if (!form.weight.trim() || Number(form.weight) <= 0) {
        nextErrors.weight = "Enter a valid weight";
      }
    }

    if (targetStep === 2) {
      if (!form.level) {
        nextErrors.level = "Please select your fitness level";
      }
      if (!form.workoutType) {
        nextErrors.workoutType = "Please select workout type";
      }
      if (![3, 4, 5, 6].includes(form.daysPerWeek)) {
        nextErrors.daysPerWeek = "Days per week must be 3 to 6";
      }
    }

    if (targetStep === 3 && !form.goal) {
      nextErrors.goal = "Please select your goal";
    }

    return nextErrors;
  };

  const handleNext = () => {
    const nextErrors = validateStep(step);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setShakeKey((prev) => prev + 1);
      focusFirstError(nextErrors);
      return;
    }

    setErrors({});
    setStep((prev) => Math.min(TOTAL_STEPS, prev + 1));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    setIsSuccess(false);

    const nextErrors = validateStep(step);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setShakeKey((prev) => prev + 1);
      focusFirstError(nextErrors);
      return;
    }

    setLoading(true);

    try {
      const payload: AiPlanRequest = {
        name: form.name.trim(),
        email: form.email.trim(),
        height: Number(form.height),
        weight: Number(form.weight),
        level: form.level as UserLevel,
        workoutType: form.workoutType as UserWorkoutType,
        daysPerWeek: form.daysPerWeek,
        goal: form.goal as UserGoal,
      };

      const planResponse = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const generated = await planResponse.json();
      if (!planResponse.ok) {
        throw new Error(generated.error ?? "Unable to generate plan.");
      }

      if (typeof window !== "undefined") {
        sessionStorage.removeItem("fitai-results-blocked");
        sessionStorage.setItem(
          "fitai-generated-plan",
          JSON.stringify({
            ...payload,
            bmi: generated.bmi,
            goal: generated.goal,
            plan: generated.plan,
          }),
        );
      }

      setIsSuccess(true);
      setTimeout(() => {
        router.push("/results");
      }, 700);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong.");
      setShakeKey((prev) => prev + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-md rounded-2xl border border-green-500/20 bg-gradient-to-b from-[#050706] to-[#062814] p-6 shadow-xl md:p-8"
    >
      <ProgressBar step={step} total={TOTAL_STEPS} />

      <div className="mt-6">
        <StepWrapper stepKey={step} shakeKey={shakeKey}>
          <div className="space-y-4">
            {step === 1 ? (
              <>
                <h2 className="text-xl font-semibold text-zinc-100">Your Basics</h2>
                <InputField
                  ref={nameRef}
                  id="name"
                  label="Name"
                  value={form.name}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, name: e.target.value }));
                    setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  error={errors.name}
                />
                <InputField
                  ref={emailRef}
                  id="email"
                  label="Email"
                  type="email"
                  value={form.email}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, email: e.target.value }));
                    setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  error={errors.email}
                />
                <InputField
                  ref={heightRef}
                  id="height"
                  label="Height (cm)"
                  type="number"
                  min={1}
                  value={form.height}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, height: e.target.value }));
                    setErrors((prev) => ({ ...prev, height: undefined }));
                  }}
                  error={errors.height}
                />
                <InputField
                  ref={weightRef}
                  id="weight"
                  label="Weight (kg)"
                  type="number"
                  min={1}
                  value={form.weight}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, weight: e.target.value }));
                    setErrors((prev) => ({ ...prev, weight: undefined }));
                  }}
                  error={errors.weight}
                />
              </>
            ) : null}

            {step === 2 ? (
              <>
                <h2 className="text-xl font-semibold text-zinc-100">Training Preferences</h2>
                <p className="text-sm text-zinc-400">Fitness level</p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    { label: "Beginner", value: "beginner" },
                    { label: "Intermediate", value: "intermediate" },
                    { label: "Advanced", value: "advanced" },
                  ].map((item, index) => (
                    <OptionCard
                      key={item.value}
                      label={item.label}
                      selected={form.level === item.value}
                      buttonRef={index === 0 ? firstLevelRef : undefined}
                      onClick={() => {
                        setForm((prev) => ({
                          ...prev,
                          level: item.value as UserLevel,
                        }));
                        setErrors((prev) => ({ ...prev, level: undefined }));
                      }}
                    />
                  ))}
                </div>
                {errors.level ? <p className="text-sm text-red-400">{errors.level}</p> : null}

                <p className="pt-2 text-sm text-zinc-400">Workout type</p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Home", value: "home" },
                    { label: "Gym", value: "gym" },
                  ].map((item, index) => (
                    <OptionCard
                      key={item.value}
                      label={item.label}
                      selected={form.workoutType === item.value}
                      buttonRef={index === 0 ? firstWorkoutTypeRef : undefined}
                      onClick={() => {
                        setForm((prev) => ({
                          ...prev,
                          workoutType: item.value as UserWorkoutType,
                        }));
                        setErrors((prev) => ({ ...prev, workoutType: undefined }));
                      }}
                    />
                  ))}
                </div>
                {errors.workoutType ? (
                  <p className="text-sm text-red-400">{errors.workoutType}</p>
                ) : null}

                <label className="block text-sm text-zinc-300">
                  Days per week
                  <select
                    ref={daysRef}
                    value={form.daysPerWeek}
                    onChange={(e) => {
                      setForm((prev) => ({
                        ...prev,
                        daysPerWeek: Number(e.target.value) as FormState["daysPerWeek"],
                      }));
                      setErrors((prev) => ({ ...prev, daysPerWeek: undefined }));
                    }}
                    className={`mt-2 w-full rounded-lg border bg-gray-900 p-3 transition-all duration-300 outline-none ${
                      errors.daysPerWeek
                        ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/30"
                        : "border-gray-700 focus:border-green-500 focus:ring-2 focus:ring-green-500/30"
                    }`}
                  >
                    {[3, 4, 5, 6].map((day) => (
                      <option key={day} value={day}>
                        {day}
                      </option>
                    ))}
                  </select>
                </label>
                {errors.daysPerWeek ? (
                  <p className="text-sm text-red-400">{errors.daysPerWeek}</p>
                ) : null}
              </>
            ) : null}

            {step === 3 ? (
              <>
                <h2 className="text-xl font-semibold text-zinc-100">Your Goal</h2>
                <p className="text-sm text-zinc-400">Select one goal to continue.</p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    { label: "Weight Loss", value: "weight_loss" },
                    { label: "Weight Gain", value: "weight_gain" },
                    { label: "Muscle Build", value: "muscle_build" },
                  ].map((item, index) => (
                    <OptionCard
                      key={item.value}
                      label={item.label}
                      selected={form.goal === item.value}
                      buttonRef={index === 0 ? firstGoalRef : undefined}
                      onClick={() => {
                        setForm((prev) => ({
                          ...prev,
                          goal: item.value as UserGoal,
                        }));
                        setErrors((prev) => ({ ...prev, goal: undefined }));
                      }}
                    />
                  ))}
                </div>
                {errors.goal ? <p className="text-sm text-red-400">{errors.goal}</p> : null}
              </>
            ) : null}
          </div>
        </StepWrapper>
      </div>

      {submitError ? <p className="mt-4 text-sm text-red-400">{submitError}</p> : null}

      <div className="mt-6 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => setStep((prev) => Math.max(1, prev - 1))}
          disabled={step === 1 || loading}
          className="rounded-lg border border-gray-700 px-4 py-3 text-sm text-zinc-100 transition-all duration-300 hover:border-gray-500 disabled:opacity-40 sm:w-auto"
        >
          Back
        </button>

        <div className="w-full flex-1">
          {step < TOTAL_STEPS ? (
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={handleNext}
              disabled={loading || isNextDisabled}
              className="w-full rounded-lg bg-green-500 py-3 font-semibold text-black transition-all duration-300 hover:bg-green-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </motion.button>
          ) : (
            <motion.button
              type="submit"
              whileTap={{ scale: 0.98 }}
              disabled={loading || isNextDisabled}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-green-500 py-3 font-semibold text-black transition-all duration-300 hover:bg-green-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent" />
                  Generating Plan...
                </>
              ) : (
                "Generate Plan"
              )}
            </motion.button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isSuccess ? (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.28 }}
            className="mt-4 text-center text-sm font-medium text-green-400"
          >
            Your plan is ready 💪
          </motion.p>
        ) : null}
      </AnimatePresence>
    </form>
  );
}
