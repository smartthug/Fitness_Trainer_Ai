"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ResultsView from "@/components/results-view";
import { GeneratedSessionPlan } from "@/types/fitness";

export default function ResultsPage() {
  const router = useRouter();
  const [plan] = useState<GeneratedSessionPlan | null>(() => {
    if (typeof window === "undefined") return null;
    const blocked = sessionStorage.getItem("fitai-results-blocked");
    if (blocked === "1") {
      return null;
    }

    const raw = sessionStorage.getItem("fitai-generated-plan");
    if (!raw) return null;
    try {
      return JSON.parse(raw) as GeneratedSessionPlan;
    } catch {
      sessionStorage.removeItem("fitai-generated-plan");
      return null;
    }
  });

  useEffect(() => {
    if (!plan) {
      router.replace("/onboarding?expired=1");
    }
  }, [plan, router]);

  if (!plan) {
    return (
      <main className="mx-auto flex min-h-[60vh] w-full max-w-3xl items-center justify-center px-4">
        <p className="text-zinc-300">Loading your plan...</p>
      </main>
    );
  }

  return <ResultsView plan={plan} />;
}
