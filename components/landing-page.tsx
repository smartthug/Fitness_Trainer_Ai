"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import HeroCanvas from "@/components/hero-canvas";

const features = [
  {
    title: "Personalized Plan",
    description: "Built around your body metrics, level, and weekly schedule.",
  },
  {
    title: "AI Workout Engine",
    description: "Generates practical plans for home or gym in under 30 seconds.",
  },
  {
    title: "Trackable Output",
    description: "Clean day-wise structure with sets, reps, and recovery tips.",
  },
];

const stats = [
  { label: "Plan generation", value: "< 30s" },
  { label: "Demo conversion flow", value: "High intent" },
  { label: "Workout options", value: "Home + Gym" },
];

const steps = [
  {
    title: "Step 1 - Enter details",
    desc: "Fill your profile, fitness level, and goal in a guided flow.",
  },
  {
    title: "Step 2 - Generate AI plan",
    desc: "FitAI builds your personalized weekly split instantly.",
  },
  {
    title: "Step 3 - Unlock and download",
    desc: "Review your preview and export your polished PDF plan.",
  },
];

const testimonials = [
  {
    name: "Aisha M.",
    quote: "FitAI Trainer gave me direction. I finally stayed consistent for 8 weeks.",
  },
  {
    name: "Daniel K.",
    quote: "The home workout split was exactly what I needed with my busy schedule.",
  },
  {
    name: "Rina T.",
    quote: "Simple, clean, and motivating. The PDF plan is super handy.",
  },
];

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.35 },
  transition: { duration: 0.6 },
};

export default function LandingPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8 md:py-12">
      <section>
        <motion.div {...fadeUp} transition={{ duration: 0.8 }}>
          <HeroCanvas />
        </motion.div>
        <motion.div
          {...fadeUp}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="mt-5 flex flex-col items-center justify-center gap-4 text-center sm:mt-6"
        >
          <p className="max-w-2xl text-sm text-zinc-300 md:text-base">
            Get a personalized AI workout plan based on your level, goals, and schedule.
          </p>
          <div className="flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/onboarding"
              className="inline-flex w-full justify-center rounded-xl bg-green-500 px-6 py-3 font-semibold text-black transition hover:bg-green-400 sm:w-auto"
            >
              Get Started
            </Link>
            <span className="text-sm text-zinc-400">No payment gateway integration required</span>
          </div>
          <div className="grid w-full max-w-3xl gap-3 sm:grid-cols-3">
            {stats.map((stat) => (
              <motion.div
                key={stat.label}
                whileHover={{ y: -3 }}
                className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3"
              >
                <p className="text-lg font-bold text-green-300">{stat.value}</p>
                <p className="text-xs text-zinc-400">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      <section className="mt-20">
        <motion.h2 {...fadeUp} className="text-2xl font-semibold md:text-3xl">
          How it works
        </motion.h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {steps.map((step, index) => (
            <motion.article
              key={step.title}
              {...fadeUp}
              transition={{ duration: 0.55, delay: index * 0.08 }}
              whileHover={{ y: -5 }}
              className="glass-panel rounded-2xl p-5"
            >
              <h3 className="text-lg font-semibold text-green-300">{step.title}</h3>
              <p className="mt-2 text-sm text-zinc-300">{step.desc}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="mt-20">
        <motion.h2 {...fadeUp} className="text-2xl font-semibold md:text-3xl">
          Features built for consistent results
        </motion.h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {features.map((feature) => (
            <motion.article
              key={feature.title}
              {...fadeUp}
              className="glass-panel rounded-2xl p-5"
            >
              <h3 className="text-lg font-semibold text-green-300">{feature.title}</h3>
              <p className="mt-2 text-sm text-zinc-300">{feature.description}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="mt-20">
        <motion.h2 {...fadeUp} className="text-2xl font-semibold md:text-3xl">
          Testimonials
        </motion.h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {testimonials.map((item) => (
            <motion.blockquote
              key={item.name}
              {...fadeUp}
              className="glass-panel rounded-2xl p-5"
            >
              <p className="text-zinc-200">“{item.quote}”</p>
              <footer className="mt-4 text-sm font-medium text-green-300">{item.name}</footer>
            </motion.blockquote>
          ))}
        </div>
      </section>

      <motion.section
        {...fadeUp}
        className="glass-panel mt-20 rounded-3xl p-8 text-center md:p-12"
      >
        <h2 className="text-2xl font-semibold md:text-3xl">
          Start your transformation with FitAI Trainer
        </h2>
        <p className="mt-3 text-zinc-300">
          Build your plan in under 2 minutes and download it instantly.
        </p>
        <Link
          href="/onboarding"
          className="mt-6 inline-flex rounded-xl bg-green-500 px-6 py-3 font-semibold text-black transition hover:bg-green-400"
        >
          Get Started
        </Link>
      </motion.section>
    </main>
  );
}
