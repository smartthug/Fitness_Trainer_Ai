import MultiStepForm from "@/components/multi-step-form";

type OnboardingProps = {
  searchParams?: Promise<{ expired?: string }>;
};

export default async function OnboardingPage({ searchParams }: OnboardingProps) {
  const params = searchParams ? await searchParams : undefined;
  const isExpired = params?.expired === "1";

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-gradient-to-b from-black via-[#04120a] to-[#082213] px-4 py-10">
      <div className="w-full max-w-md text-center">
        <h1 className="text-3xl font-bold md:text-4xl">Build your personalized FitAI plan</h1>
        <p className="mt-3 text-zinc-300">
          Tell us a bit about your goals and get your weekly plan instantly.
        </p>
        {isExpired ? (
          <p className="mt-3 rounded-lg border border-red-500/50 bg-red-500/10 px-4 py-2 text-sm text-red-300">
            Session expired. Please start again.
          </p>
        ) : null}
        <div className="mt-8">
          <MultiStepForm />
        </div>
      </div>
    </main>
  );
}
