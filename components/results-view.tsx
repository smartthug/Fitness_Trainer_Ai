"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GeneratedSessionPlan } from "@/types/fitness";
import { generatePlanPdf } from "@/lib/pdf";
import { formatPlanText, humanizeGoal } from "@/lib/plan-format";

type ResultsViewProps = {
  plan: GeneratedSessionPlan;
};

const PRICE_MAP: Record<GeneratedSessionPlan["level"], number> = {
  beginner: 399,
  intermediate: 499,
  advanced: 599,
};

const MAX_EXTRA_TIME_USES = 2;

function formatTimer(seconds: number) {
  const mins = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const secs = (seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

export default function ResultsView({ plan }: ResultsViewProps) {
  const router = useRouter();
  const formatted = formatPlanText(plan.plan);
  const [selectedPlan] = useState<GeneratedSessionPlan["level"]>(plan.level);
  const [basePrice] = useState<number>(PRICE_MAP[plan.level]);
  const [currentPrice, setCurrentPrice] = useState<number>(PRICE_MAP[plan.level]);
  const [isLocked, setIsLocked] = useState(true);
  const [isPaid, setIsPaid] = useState(false);
  const [timeLeft, setTimeLeft] = useState(150);
  const [extraTimeUsed, setExtraTimeUsed] = useState(0);
  const [isPaying, setIsPaying] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [showExpiryWarning, setShowExpiryWarning] = useState(false);

  const isLowTime = timeLeft <= 30;
  const canAddTime =
    !sessionExpired && !isPaid && timeLeft > 0 && extraTimeUsed < MAX_EXTRA_TIME_USES;

  const planLabel = useMemo(() => {
    return `${selectedPlan.charAt(0).toUpperCase()}${selectedPlan.slice(1)} Plan`;
  }, [selectedPlan]);
  const originalPrice = currentPrice + 300;

  useEffect(() => {
    if (!isLocked || isPaid || sessionExpired) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [isLocked, isPaid, sessionExpired]);

  useEffect(() => {
    if (timeLeft > 0 || isPaid || sessionExpired) return;

    setShowExpiryWarning(true);
    setSessionExpired(true);
    setIsLocked(true);
    setIsPaid(false);
    setIsPaying(false);
    setExtraTimeUsed(0);
    setPaymentError("");
    setTimeLeft(150);
    setCurrentPrice(basePrice);

    if (typeof window !== "undefined") {
      sessionStorage.removeItem("fitai-form-draft");
      sessionStorage.removeItem("fitai-generated-plan");
      sessionStorage.setItem("fitai-results-blocked", "1");
    }

    const timeout = setTimeout(() => {
      router.replace("/onboarding?expired=1");
    }, 1500);

    return () => clearTimeout(timeout);
  }, [timeLeft, isPaid, sessionExpired, router, basePrice]);

  const handleAddTime = () => {
    if (!canAddTime) return;
    setTimeLeft((prev) => prev + 30);
    setExtraTimeUsed((prev) => prev + 1);
    setCurrentPrice((prev) => prev + 59);
  };

  const handleFakePayment = async () => {
    if (timeLeft <= 0 || sessionExpired || isPaid || isPaying) return;
    setPaymentError("");
    setIsPaying(true);

    try {
      const response = await fetch("/api/fake-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: selectedPlan, price: currentPrice }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error ?? "Payment simulation failed.");
      }

      await new Promise((resolve) => setTimeout(resolve, 2000));
      setIsPaid(true);
      setIsLocked(false);
    } catch (error) {
      setPaymentError(error instanceof Error ? error.message : "Payment simulation failed.");
    } finally {
      setIsPaying(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 md:px-8">
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass-panel rounded-2xl p-6 md:p-8"
      >
        <p className="font-medium text-green-300">Your plan is ready 💪</p>
        <h1 className="mt-2 text-3xl font-bold md:text-4xl">Your AI Workout Plan</h1>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <motion.div
            animate={isLowTime && !isPaid ? { scale: [1, 1.05, 1] } : { scale: 1 }}
            transition={{
              duration: 0.8,
              repeat: isLowTime && !isPaid ? Number.POSITIVE_INFINITY : 0,
            }}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
              isLowTime && !isPaid
                ? "bg-red-500/15 text-red-300"
                : "bg-zinc-900/70 text-green-300"
            }`}
          >
            Unlock timer: {formatTimer(timeLeft)}
          </motion.div>
          {isLowTime && !isPaid ? (
            <p className="text-sm font-medium text-red-300">Hurry! Time is running out ⏳</p>
          ) : null}
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          <div className="rounded-xl border border-zinc-700 bg-zinc-900/60 p-4">
            <p className="text-xs uppercase text-zinc-400">Name</p>
            <p className="mt-1 font-semibold">{plan.name}</p>
          </div>
          <div className="rounded-xl border border-zinc-700 bg-zinc-900/60 p-4">
            <p className="text-xs uppercase text-zinc-400">BMI</p>
            <p className="mt-1 font-semibold">{plan.bmi}</p>
          </div>
          <div className="rounded-xl border border-zinc-700 bg-zinc-900/60 p-4">
            <p className="text-xs uppercase text-zinc-400">Goal</p>
            <p className="mt-1 font-semibold">{humanizeGoal(plan.goal)}</p>
          </div>
          <div className="rounded-xl border border-zinc-700 bg-zinc-900/60 p-4">
            <p className="text-xs uppercase text-zinc-400">Workout</p>
            <p className="mt-1 font-semibold">
              {plan.workoutType} / {plan.level}
            </p>
          </div>
        </div>
      </motion.section>

      <section className="relative mt-8">
        <div
          className={`transition-all duration-300 ${
            isLocked && !isPaid ? "pointer-events-none select-none blur-[3px]" : ""
          }`}
        >
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.12 }}
            className="glass-panel rounded-xl p-5"
          >
            <h2 className="text-lg font-semibold text-green-300">{formatted.title}</h2>
            {formatted.intro.length > 0 ? (
              <div className="mt-3 space-y-2 text-sm leading-7 text-zinc-300">
                {formatted.intro.slice(0, 3).map((line, index) => (
                  <p key={`${line}-${index}`}>{line}</p>
                ))}
              </div>
            ) : null}
          </motion.section>

          <section className="mt-6 grid gap-4 md:grid-cols-2">
            {formatted.sections.map((section, idx) => (
              <motion.article
                key={`${section.title}-${idx}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: 0.14 + idx * 0.03 }}
                className="glass-panel rounded-xl p-5"
              >
                <h3 className="text-base font-semibold text-green-300">{section.title}</h3>
                {section.paragraphs.length > 0 ? (
                  <div className="mt-2 space-y-2 text-sm text-zinc-300">
                    {section.paragraphs.slice(0, 3).map((line, pIdx) => (
                      <p key={`${line}-${pIdx}`}>{line}</p>
                    ))}
                  </div>
                ) : null}
                {section.bullets.length > 0 ? (
                  <ul className="mt-3 space-y-1.5 text-sm text-zinc-200">
                    {section.bullets.slice(0, 8).map((bullet, bIdx) => (
                      <li key={`${bullet}-${bIdx}`}>• {bullet}</li>
                    ))}
                  </ul>
                ) : null}
              </motion.article>
            ))}
          </section>

          {formatted.sections.length === 0 ? (
            <motion.section
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-panel mt-6 rounded-xl p-5"
            >
              <p className="whitespace-pre-wrap text-sm leading-7 text-zinc-200">{plan.plan}</p>
            </motion.section>
          ) : null}
        </div>

        {isLocked && !isPaid ? (
          <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/65 p-3 backdrop-blur-[2px] sm:p-4">
            <div className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl border border-zinc-700 bg-zinc-950/90 p-4 text-center shadow-2xl sm:p-6">
              <span className="inline-flex rounded-full border border-amber-300/40 bg-amber-300/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-200">
                Limited Offer - {formatTimer(timeLeft)}
              </span>
              <h3 className="text-2xl font-bold text-zinc-100">Unlock your full plan</h3>
              <p className="mt-2 text-zinc-300">{planLabel}</p>
              <div className="mt-2 flex items-end justify-center gap-2">
                <span className="text-sm text-zinc-400 line-through">₹{originalPrice}</span>
                <span className="text-2xl font-bold text-green-300 sm:text-3xl">₹{currentPrice}</span>
              </div>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-green-300">
                Final Price
              </p>
              <p className="mt-2 rounded-lg border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                ⚠️ If you miss this, you must start again. Hurry up!
              </p>

              <div className="mt-4 space-y-3 sm:mt-5">
                <button
                  type="button"
                  onClick={handleFakePayment}
                  disabled={isPaying || timeLeft <= 0 || sessionExpired}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-green-500 px-5 py-3 font-semibold text-black transition hover:bg-green-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isPaying ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent" />
                      Processing...
                    </>
                  ) : (
                    "Pay & Unlock"
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleAddTime}
                  disabled={!canAddTime || sessionExpired}
                  className="w-full rounded-xl border border-zinc-600 bg-zinc-900 px-5 py-3 font-semibold text-zinc-200 transition hover:border-zinc-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Add 30 seconds for ₹59 ({MAX_EXTRA_TIME_USES - extraTimeUsed} left)
                </button>
              </div>
              {paymentError ? <p className="mt-3 text-sm text-red-400">{paymentError}</p> : null}
            </div>
          </div>
        ) : null}
      </section>

      <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <button
          type="button"
          onClick={() => generatePlanPdf(plan)}
          disabled={!isPaid || sessionExpired}
          className="rounded-xl bg-green-500 px-6 py-3 font-semibold text-black transition hover:bg-green-400 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          Download Your Plan
        </button>
        {isPaid ? (
          <p className="text-sm font-medium text-green-300">
            Payment successful! Your plan is unlocked 💪
          </p>
        ) : (
          <p className="text-sm text-zinc-400">Complete simulated payment to download PDF.</p>
        )}
      </div>

      <AnimatePresence>
        {showExpiryWarning ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.25 }}
              className="w-full max-w-lg rounded-2xl border border-red-500/35 bg-red-500/10 p-6 text-center shadow-2xl backdrop-blur-md"
            >
              <p className="text-xl font-bold text-red-300">
                ⚠️ Time limit exceeded! You need to fill in your details again from the
                beginning.
              </p>
              <p className="mt-3 text-sm text-red-200">
                Time&apos;s up! Restart to generate your plan again.
              </p>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </main>
  );
}
